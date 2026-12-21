import {
  buildBalanceAudit,
  centsToNumber,
  parseDecimalToCents,
  type BankFormat,
  type Direction,
  type ParsedStatement,
  type ParsedTransaction
} from "./types";

function yymmddToIso(yymmdd: string): string {
  if (!/^\d{6}$/.test(yymmdd)) return yymmdd;
  const yy = Number(yymmdd.slice(0, 2));
  const year = yy >= 70 ? 1900 + yy : 2000 + yy;
  return `${year}-${yymmdd.slice(2, 4)}-${yymmdd.slice(4, 6)}`;
}

function parseBalanceTag(raw: string): { cents: number; currency: string; date: string } | null {
  const m = raw.trim().match(/^([CD])(\d{6})([A-Z]{3})([0-9.,]+)$/);
  if (!m) return null;
  const ind = m[1];
  const date = yymmddToIso(m[2]);
  const currency = m[3];
  const absCents = Math.abs(parseDecimalToCents(m[4]));
  return {
    cents: ind === "D" ? -absCents : absCents,
    currency,
    date
  };
}

interface Tag86Parsed {
  counterpartyName: string;
  counterpartyIban: string;
  remittanceInfo: string;
  endToEndId: string;
  gvcCode?: string;
}

function parseTag86(raw: string): Tag86Parsed {
  const cleaned = raw.replace(/\r?\n/g, "");

  // Dialect 1: German SEPA structured (?20..?63, leading 3-digit GVC code)
  const deMatch = cleaned.match(/^(\d{3})(\?\d{2}.*)$/);
  if (deMatch) {
    const gvcCode = deMatch[1];
    const body = deMatch[2];
    const fields = new Map<number, string>();
    const tokenRe = /\?(\d{2})([^?]*)/g;
    let tok: RegExpExecArray | null;
    while ((tok = tokenRe.exec(body)) !== null) {
      fields.set(Number(tok[1]), tok[2]);
    }

    const nameParts = [fields.get(32) ?? "", fields.get(33) ?? ""].join("").trim();
    const iban = (fields.get(31) ?? "").trim();

    const remiChunks: string[] = [];
    for (let k = 20; k <= 29; k++) {
      if (fields.has(k)) remiChunks.push(fields.get(k)!);
    }
    for (let k = 60; k <= 63; k++) {
      if (fields.has(k)) remiChunks.push(fields.get(k)!);
    }
    const remiJoined = remiChunks.join("").trim();

    let endToEndId = "";
    let cleanRemi = remiJoined;
    const erefMatch = remiJoined.match(/EREF\+([^+]+?)(?=(?:KREF|MREF|CRED|SVWZ|ABWA|ABWE)\+|$)/);
    if (erefMatch) endToEndId = erefMatch[1].trim();
    const svwzMatch = remiJoined.match(/SVWZ\+(.+?)(?=(?:ABWA|ABWE|KREF|MREF|CRED|EREF)\+|$)/);
    if (svwzMatch) cleanRemi = svwzMatch[1].trim();

    return {
      counterpartyName: nameParts,
      counterpartyIban: iban,
      remittanceInfo: cleanRemi || remiJoined,
      endToEndId,
      gvcCode
    };
  }

  // Dialect 2: Dutch / European /TAG/ format (ING, Rabobank, ABN AMRO)
  if (/\/(NAME|IBAN|REMI|EREF|CNTP)\//.test(cleaned)) {
    const extractSlash = (tag: string): string => {
      const re = new RegExp(`/${tag}/([^/]+)`, "i");
      const m = cleaned.match(re);
      return m ? m[1].trim() : "";
    };

    const name = extractSlash("NAME") || extractSlash("CNTP");
    const iban = extractSlash("IBAN");
    const remi = extractSlash("REMI") || extractSlash("USTD");
    const eref = extractSlash("EREF") || extractSlash("PREF");

    return {
      counterpartyName: name,
      counterpartyIban: iban,
      remittanceInfo: remi || cleaned.trim(),
      endToEndId: eref
    };
  }

  return {
    counterpartyName: "",
    counterpartyIban: "",
    remittanceInfo: cleaned.replace(/\s+/g, " ").trim(),
    endToEndId: ""
  };
}

interface RawBlock {
  tag: string;
  value: string;
}

function splitIntoStatementGroups(text: string): RawBlock[][] {
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  const groups: RawBlock[][] = [];
  let currentGroup: RawBlock[] = [];
  let currentTag = "";
  let currentLines: string[] = [];

  const flushTag = () => {
    if (currentTag) {
      currentGroup.push({ tag: currentTag, value: currentLines.join("\n").trim() });
      currentTag = "";
      currentLines = [];
    }
  };

  const flushGroup = () => {
    flushTag();
    if (currentGroup.length > 0) {
      groups.push(currentGroup);
      currentGroup = [];
    }
  };

  for (const line of lines) {
    const m = line.match(/^:(\d{2}[A-Z]?):(.*)$/);
    if (m) {
      flushTag();
      // Start a new statement group when :20: appears after existing blocks
      if (m[1] === "20" && currentGroup.some((b) => b.tag === "60F" || b.tag === "60M" || b.tag === "62F")) {
        flushGroup();
      }
      currentTag = m[1];
      currentLines = [m[2]];
    } else if (line.trim() === "-") {
      flushGroup();
    } else if (currentTag) {
      currentLines.push(line);
    }
  }
  flushGroup();

  return groups;
}

export function parseMt940Statements(fileName: string, text: string): ParsedStatement[] {
  const startMs = performance.now();
  const groups = splitIntoStatementGroups(text);
  const multi = groups.length > 1;
  const results: ParsedStatement[] = [];

  for (let gIdx = 0; gIdx < groups.length; gIdx++) {
    const blocks = groups[gIdx];
    const displayFileName = multi ? `${fileName} [#${gIdx + 1}]` : fileName;
    const grpStart = gIdx === 0 ? startMs : performance.now();

    let format: BankFormat = "MT940";
    let statementId = displayFileName;
    let accountId = "";
    let currency = "EUR";
    let openingCents: number | null = null;
    let closingCents: number | null = null;
    const warnings: string[] = [];
    const transactions: ParsedTransaction[] = [];
    let txCounter = 0;

    for (let i = 0; i < blocks.length; i++) {
      const blk = blocks[i];
      if (blk.tag === "20" && statementId === displayFileName && blk.value) {
        statementId = blk.value;
      } else if (blk.tag === "25" && !accountId && blk.value) {
        accountId = blk.value.replace(/\s+/g, "");
      } else if ((blk.tag === "60F" || blk.tag === "60M") && openingCents === null) {
        const bal = parseBalanceTag(blk.value);
        if (bal) {
          openingCents = bal.cents;
          currency = bal.currency;
        }
      } else if (blk.tag === "62F" || blk.tag === "62M") {
        const bal = parseBalanceTag(blk.value);
        if (bal) {
          closingCents = bal.cents;
          if (!currency) currency = bal.currency;
        }
      } else if (blk.tag === "34F") {
        format = "MT942";
      } else if (blk.tag === "61") {
        const line61 = blk.value.replace(/\n/g, "").trim();
        const m61 = line61.match(
          /^(\d{6})(\d{4})?(RC|RD|C|D)([A-Z])?([0-9]+,[0-9]{0,2}|[0-9]+\.[0-9]{0,2}|[0-9]+)([NFS][A-Z0-9]{3})(.*)$/
        );
        if (!m61) {
          warnings.push(`Unparsed :61: line: ${line61}`);
          continue;
        }

        txCounter += 1;
        const valueDate = yymmddToIso(m61[1]);
        let bookingDate = valueDate;
        if (m61[2]) {
          const valMonth = Number(m61[1].slice(2, 4));
          const valYear = Number(valueDate.slice(0, 4));
          const bookMonth = Number(m61[2].slice(0, 2));
          const bookDay = m61[2].slice(2, 4);
          let bookYear = valYear;
          if (valMonth === 12 && bookMonth === 1) bookYear += 1;
          else if (valMonth === 1 && bookMonth === 12) bookYear -= 1;
          bookingDate = `${bookYear}-${m61[2].slice(0, 2)}-${bookDay}`;
        }

        // RC (reversal of credit) => debit (-); RD (reversal of debit) => credit (+)
        const dcMark = m61[3];
        const isDebit = dcMark === "D" || dcMark === "RC";
        const direction: Direction = isDebit ? "DBIT" : "CRDT";
        const absCents = Math.abs(parseDecimalToCents(m61[5]));
        const signedCents = isDebit ? -absCents : absCents;
        const refRaw = m61[7].split("//")[0].trim();

        let parsed86: Tag86Parsed = {
          counterpartyName: "",
          counterpartyIban: "",
          remittanceInfo: "",
          endToEndId: ""
        };

        if (i + 1 < blocks.length && blocks[i + 1].tag === "86") {
          parsed86 = parseTag86(blocks[i + 1].value);
          i += 1;
        }

        transactions.push({
          id: `${displayFileName}#${txCounter}`,
          sourceFile: displayFileName,
          sourceFormat: format,
          accountId: accountId || "UNKNOWN",
          bookingDate,
          valueDate,
          amount: centsToNumber(signedCents),
          amountCents: signedCents,
          currency,
          direction,
          counterpartyName: parsed86.counterpartyName,
          counterpartyIban: parsed86.counterpartyIban,
          remittanceInfo: parsed86.remittanceInfo || (refRaw === "NONREF" ? "" : refRaw),
          endToEndId: parsed86.endToEndId || (refRaw === "NONREF" ? "" : refRaw),
          gvcCode: parsed86.gvcCode,
          entryStatus: "BOOK"
        });
      }
    }

    const audit = buildBalanceAudit(openingCents, closingCents, transactions, currency);

    results.push({
      fileName: displayFileName,
      format,
      schemaVersion: "SWIFT MT940",
      accountId: accountId || "UNKNOWN",
      bankId: "",
      currency,
      statementId,
      transactions,
      audit,
      warnings,
      parseTimeMs: Math.round((performance.now() - grpStart) * 100) / 100
    });
  }

  return results;
}

export function parseMt940(fileName: string, text: string): ParsedStatement {
  const stmts = parseMt940Statements(fileName, text);
  return stmts[0];
}
