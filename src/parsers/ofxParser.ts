import {
  buildBalanceAudit,
  centsToNumber,
  normalizeIsoDate,
  parseDecimalToCents,
  type BankFormat,
  type Direction,
  type ParsedStatement,
  type ParsedTransaction
} from "./types";

function extractTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}>\\s*([^<\\r\\n]+)`, "i");
  const m = block.match(re);
  if (!m) return "";
  return m[1]
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .trim();
}

export function parseOfx(fileName: string, text: string): ParsedStatement {
  const startMs = performance.now();
  const ext = fileName.toLowerCase().split(".").pop() ?? "";
  const format: BankFormat = ext === "qbo" ? "QBO" : ext === "qfx" ? "QFX" : "OFX";

  const isXml = /^\s*<\?xml/i.test(text) || /<\?OFX/i.test(text);
  const isCreditCard = /<CCSTMTRS>|<CCACCTFROM>|<CREDITCARDMSGSRSV1>/i.test(text);
  const schemaVersion = `${isXml ? "OFX 2.x XML" : "OFX 1.x SGML"}${isCreditCard ? " · CC" : ""}`;

  const currency = (extractTag(text, "CURDEF") || "USD").toUpperCase();
  const bankId =
    extractTag(text, "BANKID") || extractTag(text, "INTU.BID") || (isCreditCard ? "CC" : "");
  const accountId = extractTag(text, "ACCTID") || "UNKNOWN";

  const ledgerBlockMatch = text.match(
    /<LEDGERBAL>([\s\S]*?)(?:<\/LEDGERBAL>|<AVAILBAL>|<\/STMTRS>|<\/CCSTMTRS>|$)/i
  );
  const ledgerAmtRaw = ledgerBlockMatch ? extractTag(ledgerBlockMatch[1], "BALAMT") : "";
  const closingCents = ledgerAmtRaw ? parseDecimalToCents(ledgerAmtRaw) : null;

  const transactions: ParsedTransaction[] = [];
  const stmtTrnBlocks =
    text.match(/<STMTTRN>[\s\S]*?(?=<\/STMTTRN>|<STMTTRN>|<\/BANKTRANLIST>|<LEDGERBAL>)/gi) ?? [];
  let txCounter = 0;

  for (const blk of stmtTrnBlocks) {
    txCounter += 1;
    const rawAmt = extractTag(blk, "TRNAMT");
    const signedCents = parseDecimalToCents(rawAmt);
    const direction: Direction = signedCents < 0 ? "DBIT" : "CRDT";
    const dtPosted = normalizeIsoDate(extractTag(blk, "DTPOSTED"));
    const dtUser = normalizeIsoDate(extractTag(blk, "DTUSER")) || dtPosted;
    const fitId = extractTag(blk, "FITID");
    const name = extractTag(blk, "NAME");
    const memo = extractTag(blk, "MEMO");
    const checkNum = extractTag(blk, "CHECKNUM");
    const trnType = extractTag(blk, "TRNTYPE");

    const remiParts = [memo, checkNum ? `CHK:${checkNum}` : "", !memo && trnType ? trnType : ""].filter(
      Boolean
    );

    transactions.push({
      id: `${fileName}#${fitId || txCounter}`,
      sourceFile: fileName,
      sourceFormat: format,
      accountId,
      bookingDate: dtPosted,
      valueDate: dtUser,
      amount: centsToNumber(signedCents),
      amountCents: signedCents,
      currency,
      direction,
      counterpartyName: name,
      counterpartyIban: "",
      remittanceInfo: remiParts.join(" · "),
      endToEndId: fitId,
      entryStatus: "BOOK"
    });
  }

  const warnings: string[] = [];
  if (closingCents !== null) {
    warnings.push("OFX/QBO provides closing LEDGERBAL only (no opening balance tag).");
  }
  const audit = buildBalanceAudit(null, closingCents, transactions, currency);

  return {
    fileName,
    format,
    schemaVersion,
    accountId,
    accountType: isCreditCard ? "CREDITCARD" : "CHECKING",
    bankId,
    currency,
    statementId: accountId !== "UNKNOWN" ? `${format}-${accountId.slice(-4)}` : fileName,
    transactions,
    audit,
    warnings,
    parseTimeMs: Math.round((performance.now() - startMs) * 100) / 100
  };
}
