import { parseTinyXml } from "./tinyXml";
import {
  asArray,
  buildBalanceAudit,
  centsToNumber,
  normalizeIsoDate,
  parseDecimalToCents,
  type BankFormat,
  type Direction,
  type EntryStatus,
  type ParsedStatement,
  type ParsedTransaction
} from "./types";

function extractText(node: unknown): string {
  if (node === undefined || node === null) return "";
  if (typeof node === "string" || typeof node === "number") return String(node).trim();
  if (typeof node === "object") {
    const rec = node as Record<string, unknown>;
    if ("#text" in rec) return String(rec["#text"] ?? "").trim();
  }
  return "";
}

function extractAmountAndCurrency(
  amtNode: unknown,
  fallbackCurrency: string
): { cents: number; currency: string } {
  if (amtNode === undefined || amtNode === null) {
    return { cents: 0, currency: fallbackCurrency };
  }
  if (typeof amtNode === "object") {
    const rec = amtNode as Record<string, unknown>;
    const rawVal = extractText(rec);
    const ccy = String(rec["@_Ccy"] ?? rec["@_ccy"] ?? fallbackCurrency).trim() || fallbackCurrency;
    return { cents: parseDecimalToCents(rawVal), currency: ccy };
  }
  return { cents: parseDecimalToCents(String(amtNode)), currency: fallbackCurrency };
}

function extractSchemaVersion(docNode: Record<string, unknown>, xmlText: string): string {
  const xmlns = String(docNode["@_xmlns"] ?? "");
  if (xmlns) {
    const match = xmlns.match(/(camt\.\d{3}\.\d{3}\.\d{2}|pain\.\d{3}\.\d{3}\.\d{2})/i);
    if (match) return match[1].toLowerCase();
    return xmlns;
  }
  const rawMatch = xmlText.match(/(camt\.\d{3}\.\d{3}\.\d{2}|pain\.\d{3}\.\d{3}\.\d{2})/i);
  return rawMatch ? rawMatch[1].toLowerCase() : "ISO 20022 XML";
}

function extractEntryStatus(entry: Record<string, unknown>): EntryStatus {
  const sts = entry["Sts"];
  let raw = "";
  if (typeof sts === "string") {
    raw = sts.trim().toUpperCase();
  } else if (sts && typeof sts === "object") {
    raw = extractText((sts as Record<string, unknown>)["Cd"]).toUpperCase();
  }
  if (raw === "PDNG") return "PDNG";
  if (raw === "INFO") return "INFO";
  return "BOOK";
}

function extractRemittance(rmtNode: unknown): string {
  if (!rmtNode || typeof rmtNode !== "object") return "";
  const rec = rmtNode as Record<string, unknown>;
  const parts: string[] = [];
  for (const u of asArray(rec["Ustrd"])) {
    const t = extractText(u);
    if (t) parts.push(t);
  }
  for (const s of asArray(rec["Strd"])) {
    if (s && typeof s === "object") {
      const sRec = s as Record<string, unknown>;
      const cdtrRefInf = sRec["CdtrRefInf"] as Record<string, unknown> | undefined;
      const ref = extractText(cdtrRefInf?.["Ref"]);
      if (ref) parts.push(`REF:${ref}`);
      const addtl = asArray(sRec["AddtlRmtInf"]).map(extractText).filter(Boolean);
      parts.push(...addtl);
    }
  }
  return parts.join(" | ").trim();
}

function extractCounterparty(
  rltdPties: Record<string, unknown> | undefined,
  direction: Direction
): { name: string; iban: string } {
  if (!rltdPties) return { name: "", iban: "" };

  const primaryParty = direction === "CRDT" ? rltdPties["Dbtr"] : rltdPties["Cdtr"];
  const primaryAcct = direction === "CRDT" ? rltdPties["DbtrAcct"] : rltdPties["CdtrAcct"];
  const fallbackParty = direction === "CRDT" ? rltdPties["Cdtr"] : rltdPties["Dbtr"];
  const fallbackAcct = direction === "CRDT" ? rltdPties["CdtrAcct"] : rltdPties["DbtrAcct"];

  const pickName = (party: unknown): string => {
    if (!party || typeof party !== "object") return "";
    const p = party as Record<string, unknown>;
    const direct = extractText(p["Nm"]);
    if (direct) return direct;
    const pty = p["Pty"] as Record<string, unknown> | undefined;
    return extractText(pty?.["Nm"]);
  };

  const pickIban = (acct: unknown): string => {
    if (!acct || typeof acct !== "object") return "";
    const id = (acct as Record<string, unknown>)["Id"] as Record<string, unknown> | undefined;
    if (!id) return "";
    const iban = extractText(id["IBAN"]);
    if (iban) return iban;
    const othr = id["Othr"] as Record<string, unknown> | undefined;
    return extractText(othr?.["Id"]);
  };

  const name = pickName(primaryParty) || pickName(fallbackParty);
  const iban = pickIban(primaryAcct) || pickIban(fallbackAcct);
  return { name, iban };
}

function parsePain001(
  fileName: string,
  root: Record<string, unknown>,
  schemaVersion: string,
  startMs: number
): ParsedStatement[] {
  const warnings: string[] = [];
  const grpHdr = (root["GrpHdr"] ?? {}) as Record<string, unknown>;
  const msgId = extractText(grpHdr["MsgId"]) || fileName;
  const pmtInfs = asArray(root["PmtInf"] as Record<string, unknown> | Record<string, unknown>[]);
  const transactions: ParsedTransaction[] = [];

  let accountId = "";
  let bankId = "";
  let currency = "EUR";
  let txCounter = 0;

  for (const pmt of pmtInfs) {
    const dbtrAcct = pmt["DbtrAcct"] as Record<string, unknown> | undefined;
    const dbtrId = dbtrAcct?.["Id"] as Record<string, unknown> | undefined;
    const pmtAccount =
      extractText(dbtrId?.["IBAN"]) ||
      extractText((dbtrId?.["Othr"] as Record<string, unknown> | undefined)?.["Id"]);
    if (!accountId && pmtAccount) accountId = pmtAccount;

    const dbtrAgt = pmt["DbtrAgt"] as Record<string, unknown> | undefined;
    const finInst = dbtrAgt?.["FinInstnId"] as Record<string, unknown> | undefined;
    const pmtBic = extractText(finInst?.["BICFI"]) || extractText(finInst?.["BIC"]);
    if (!bankId && pmtBic) bankId = pmtBic;

    const reqDate = normalizeIsoDate(
      extractText(pmt["ReqdExctnDt"]) ||
        extractText((pmt["ReqdExctnDt"] as Record<string, unknown> | undefined)?.["Dt"])
    );

    const txList = asArray(
      pmt["CdtTrfTxInf"] as Record<string, unknown> | Record<string, unknown>[]
    );
    for (const tx of txList) {
      txCounter += 1;
      const amtObj = tx["Amt"] as Record<string, unknown> | undefined;
      const { cents: absCents, currency: txCcy } = extractAmountAndCurrency(
        amtObj?.["InstdAmt"],
        currency
      );
      if (txCcy) currency = txCcy;

      const signedCents = -Math.abs(absCents);
      const pmtId = tx["PmtId"] as Record<string, unknown> | undefined;
      const endToEndId = extractText(pmtId?.["EndToEndId"]);
      const cdtr = tx["Cdtr"] as Record<string, unknown> | undefined;
      const cdtrAcct = tx["CdtrAcct"] as Record<string, unknown> | undefined;
      const cdtrId = cdtrAcct?.["Id"] as Record<string, unknown> | undefined;

      transactions.push({
        id: `${fileName}#${txCounter}`,
        sourceFile: fileName,
        sourceFormat: "PAIN.001",
        accountId: pmtAccount || accountId,
        bookingDate: reqDate,
        valueDate: reqDate,
        amount: centsToNumber(signedCents),
        amountCents: signedCents,
        currency: txCcy || currency,
        direction: "DBIT",
        counterpartyName: extractText(cdtr?.["Nm"]),
        counterpartyIban: extractText(cdtrId?.["IBAN"]),
        remittanceInfo: extractRemittance(tx["RmtInf"]),
        endToEndId: endToEndId === "NOTPROVIDED" ? "" : endToEndId,
        isBatchChild: txList.length > 1,
        entryStatus: "BOOK"
      });
    }
  }

  warnings.push("PAIN.001 is a payment initiation file (no opening/closing balance tags).");
  const audit = buildBalanceAudit(null, null, transactions, currency);

  return [
    {
      fileName,
      format: "PAIN.001",
      schemaVersion,
      accountId: accountId || "UNKNOWN",
      bankId,
      currency,
      statementId: msgId,
      transactions,
      audit,
      warnings,
      parseTimeMs: Math.round((performance.now() - startMs) * 100) / 100
    }
  ];
}

export function parseCamtStatements(fileName: string, xmlText: string): ParsedStatement[] {
  const startMs = performance.now();
  const parsed = parseTinyXml(xmlText) as Record<string, unknown>;
  const doc = (parsed["Document"] ?? parsed) as Record<string, unknown>;
  const schemaVersion = extractSchemaVersion(doc, xmlText);

  if (doc["CstmrCdtTrfInitn"]) {
    return parsePain001(
      fileName,
      doc["CstmrCdtTrfInitn"] as Record<string, unknown>,
      schemaVersion,
      startMs
    );
  }

  let format: BankFormat = "CAMT.053";
  let container: Record<string, unknown> | undefined;
  let stmtKey = "Stmt";

  if (doc["BkToCstmrStmt"]) {
    format = "CAMT.053";
    container = doc["BkToCstmrStmt"] as Record<string, unknown>;
    stmtKey = "Stmt";
  } else if (doc["BkToCstmrAcctRpt"]) {
    format = "CAMT.052";
    container = doc["BkToCstmrAcctRpt"] as Record<string, unknown>;
    stmtKey = "Rpt";
  } else if (doc["BkToCstmrDbtCdtNtfctn"]) {
    format = "CAMT.054";
    container = doc["BkToCstmrDbtCdtNtfctn"] as Record<string, unknown>;
    stmtKey = "Ntfctn";
  } else {
    throw new Error(`Unsupported ISO 20022 root element in "${fileName}".`);
  }

  const grpHdr = (container["GrpHdr"] ?? {}) as Record<string, unknown>;
  const msgId = extractText(grpHdr["MsgId"]) || fileName;
  const stmts = asArray(container[stmtKey] as Record<string, unknown> | Record<string, unknown>[]);
  const multiStmt = stmts.length > 1;
  const results: ParsedStatement[] = [];

  for (let stmtIdx = 0; stmtIdx < stmts.length; stmtIdx++) {
    const stmt = stmts[stmtIdx];
    const stmtStartMs = stmtIdx === 0 ? startMs : performance.now();
    const displayFileName = multiStmt ? `${fileName} [#${stmtIdx + 1}]` : fileName;
    const warnings: string[] = [];
    const transactions: ParsedTransaction[] = [];

    const statementId = extractText(stmt["Id"]) || msgId;
    const acct = stmt["Acct"] as Record<string, unknown> | undefined;
    const acctIdObj = acct?.["Id"] as Record<string, unknown> | undefined;
    const accountId =
      extractText(acctIdObj?.["IBAN"]) ||
      extractText((acctIdObj?.["Othr"] as Record<string, unknown> | undefined)?.["Id"]) ||
      "UNKNOWN";

    let currency = extractText(acct?.["Ccy"]) || "EUR";
    const acctCcy = extractText(acct?.["Ccy"]);

    const svcr = acct?.["Svcr"] as Record<string, unknown> | undefined;
    const finInst = svcr?.["FinInstnId"] as Record<string, unknown> | undefined;
    const bankId = extractText(finInst?.["BICFI"]) || extractText(finInst?.["BIC"]);

    let openingCents: number | null = null;
    let closingCents: number | null = null;

    const bals = asArray(stmt["Bal"] as Record<string, unknown> | Record<string, unknown>[]);
    for (const bal of bals) {
      const tp = bal["Tp"] as Record<string, unknown> | undefined;
      const cdOrPrtry = tp?.["CdOrPrtry"] as Record<string, unknown> | undefined;
      const code = extractText(cdOrPrtry?.["Cd"]).toUpperCase();
      const { cents: absCents, currency: balCcy } = extractAmountAndCurrency(bal["Amt"], currency);
      if (balCcy && !acctCcy) currency = balCcy;

      const ind = extractText(bal["CdtDbtInd"]).toUpperCase();
      const signedCents = ind === "DBIT" ? -Math.abs(absCents) : Math.abs(absCents);

      if ((code === "OPBD" || code === "PRCD") && openingCents === null) {
        openingCents = signedCents;
      } else if (code === "CLBD") {
        closingCents = signedCents;
      }
    }

    let txCounter = 0;
    let pendingExcluded = 0;
    const entries = asArray(stmt["Ntry"] as Record<string, unknown> | Record<string, unknown>[]);
    for (const entry of entries) {
      const entryStatus = extractEntryStatus(entry);
      const entryDirRaw = extractText(entry["CdtDbtInd"]).toUpperCase();
      const entryDir: Direction = entryDirRaw === "DBIT" ? "DBIT" : "CRDT";
      const { cents: entryAbsCents, currency: entryCcy } = extractAmountAndCurrency(
        entry["Amt"],
        currency
      );
      if (entryCcy) currency = entryCcy;

      const bookDt = entry["BookgDt"] as Record<string, unknown> | undefined;
      const valDt = entry["ValDt"] as Record<string, unknown> | undefined;
      const bookingDate = normalizeIsoDate(extractText(bookDt?.["Dt"]) || extractText(bookDt?.["DtTm"]));
      const valueDate = normalizeIsoDate(
        extractText(valDt?.["Dt"]) || extractText(valDt?.["DtTm"]) || bookingDate
      );
      const entryInfo = extractText(entry["AddtlNtryInf"]);

      const ntryDtlsList = asArray(
        entry["NtryDtls"] as Record<string, unknown> | Record<string, unknown>[]
      );
      const allTxDtls: Record<string, unknown>[] = [];
      for (const nd of ntryDtlsList) {
        const txs = asArray(nd["TxDtls"] as Record<string, unknown> | Record<string, unknown>[]);
        allTxDtls.push(...txs);
      }

      if (allTxDtls.length > 0) {
        const isBatch = allTxDtls.length > 1;
        for (const td of allTxDtls) {
          txCounter += 1;
          if (entryStatus === "PDNG" || entryStatus === "INFO") pendingExcluded += 1;

          const tdDirRaw = extractText(td["CdtDbtInd"]).toUpperCase();
          const dir: Direction =
            tdDirRaw === "DBIT" ? "DBIT" : tdDirRaw === "CRDT" ? "CRDT" : entryDir;

          const tdAmtNode =
            td["Amt"] ??
            ((td["AmtDtls"] as Record<string, unknown> | undefined)?.["TxAmt"] as
              | Record<string, unknown>
              | undefined)?.["Amt"];

          let txAbsCents = 0;
          let txCcy = entryCcy || currency;
          if (tdAmtNode !== undefined) {
            const parsedAmt = extractAmountAndCurrency(tdAmtNode, txCcy);
            txAbsCents = parsedAmt.cents;
            txCcy = parsedAmt.currency;
          } else if (allTxDtls.length === 1) {
            txAbsCents = entryAbsCents;
          } else {
            warnings.push(`Batch child missing Amt under entry ${entryInfo || txCounter}.`);
          }

          const signedCents = dir === "DBIT" ? -Math.abs(txAbsCents) : Math.abs(txAbsCents);
          const refs = td["Refs"] as Record<string, unknown> | undefined;
          const endToEndId = extractText(refs?.["EndToEndId"]);
          const cp = extractCounterparty(td["RltdPties"] as Record<string, unknown> | undefined, dir);
          const rmt = extractRemittance(td["RmtInf"]) || extractText(td["AddtlTxInf"]) || entryInfo;

          transactions.push({
            id: `${displayFileName}#${txCounter}`,
            sourceFile: displayFileName,
            sourceFormat: format,
            accountId,
            bookingDate,
            valueDate,
            amount: centsToNumber(signedCents),
            amountCents: signedCents,
            currency: txCcy,
            direction: dir,
            counterpartyName: cp.name,
            counterpartyIban: cp.iban,
            remittanceInfo: rmt,
            endToEndId: endToEndId === "NOTPROVIDED" ? "" : endToEndId,
            isBatchChild: isBatch,
            entryStatus
          });
        }
      } else {
        txCounter += 1;
        if (entryStatus === "PDNG" || entryStatus === "INFO") pendingExcluded += 1;
        const signedCents = entryDir === "DBIT" ? -Math.abs(entryAbsCents) : Math.abs(entryAbsCents);
        transactions.push({
          id: `${displayFileName}#${txCounter}`,
          sourceFile: displayFileName,
          sourceFormat: format,
          accountId,
          bookingDate,
          valueDate,
          amount: centsToNumber(signedCents),
          amountCents: signedCents,
          currency: entryCcy || currency,
          direction: entryDir,
          counterpartyName: "",
          counterpartyIban: "",
          remittanceInfo: entryInfo,
          endToEndId: extractText(entry["AcctSvcrRef"]),
          entryStatus
        });
      }
    }

    if (pendingExcluded > 0) {
      warnings.push(
        `Excluded ${pendingExcluded} pending/info (PDNG/INFO) item(s) from CLBD reconciliation.`
      );
    }

    const audit = buildBalanceAudit(openingCents, closingCents, transactions, currency);

    results.push({
      fileName: displayFileName,
      format,
      schemaVersion,
      accountId,
      bankId,
      currency,
      statementId,
      transactions,
      audit,
      warnings,
      parseTimeMs: Math.round((performance.now() - stmtStartMs) * 100) / 100
    });
  }

  return results;
}

export function parseCamt(fileName: string, xmlText: string): ParsedStatement {
  const stmts = parseCamtStatements(fileName, xmlText);
  return stmts[0];
}
