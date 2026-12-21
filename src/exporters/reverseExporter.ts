import {
  centsToPlainDecimal,
  normalizeIsoDate,
  parseDecimalToCents,
  type DateFormatHint
} from "../parsers/types";

export interface CsvColumnMap {
  date: number;
  amount: number; // -1 if using credit/debit
  credit: number;
  debit: number;
  payee: number;
  memo: number;
  iban: number;
  reference: number;
}

export interface GenericCsvData {
  delimiter: string;
  headers: string[];
  rows: string[][];
  suggestedMap: CsvColumnMap;
}

export interface ReverseRow {
  date: string; // YYYY-MM-DD
  amountCents: number; // signed
  payee: string;
  memo: string;
  iban: string;
  reference: string;
}

export type ReverseAccountType = "CHECKING" | "SAVINGS" | "CREDITCARD";

export interface ReverseMeta {
  accountId: string;
  bankId: string;
  currency: string;
  openingBalanceCents: number;
  accountType?: ReverseAccountType;
  intuBid?: string;
  msgId?: string;
}

export interface MapCsvOptions {
  dateFormat?: DateFormatHint;
  flipSign?: boolean;
}

function splitCsvLine(line: string, delim: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delim && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function detectDelimiter(sampleLine: string): string {
  const counts = [
    { d: ";", c: (sampleLine.match(/;/g) ?? []).length },
    { d: "\t", c: (sampleLine.match(/\t/g) ?? []).length },
    { d: ",", c: (sampleLine.match(/,/g) ?? []).length }
  ];
  counts.sort((a, b) => b.c - a.c);
  return counts[0].c > 0 ? counts[0].d : ",";
}

function guessColumn(headers: string[], patterns: RegExp[]): number {
  for (const pat of patterns) {
    const idx = headers.findIndex((h) => pat.test(h));
    if (idx !== -1) return idx;
  }
  return -1;
}

export function parseGenericCsv(csvText: string): GenericCsvData {
  const clean = csvText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = clean.split("\n").filter((l) => l.trim().length > 0);
  if (lines.length === 0) {
    return {
      delimiter: ",",
      headers: [],
      rows: [],
      suggestedMap: { date: -1, amount: -1, credit: -1, debit: -1, payee: -1, memo: -1, iban: -1, reference: -1 }
    };
  }

  const delimiter = detectDelimiter(lines[0]);
  const headers = splitCsvLine(lines[0], delimiter);
  const rows = lines.slice(1).map((l) => splitCsvLine(l, delimiter));

  const lower = headers.map((h) => h.toLowerCase());
  const suggestedMap: CsvColumnMap = {
    date: guessColumn(lower, [/^date$/, /booking|buchung|posted|datum/]),
    amount: guessColumn(lower, [/^amount$/, /umsatz|betrag|amt|value/]),
    credit: guessColumn(lower, [/credit|haben|inflow|deposit/]),
    debit: guessColumn(lower, [/debit|soll|outflow|withdraw/]),
    payee: guessColumn(lower, [/payee|counterparty|name|merchant|auftraggeber|empfaenger|vendor/]),
    memo: guessColumn(lower, [/memo|description|remittance|buchungstext|verwendungszweck|note/]),
    iban: guessColumn(lower, [/iban|account|gegenkonto/]),
    reference: guessColumn(lower, [/ref|fitid|endtoendid|beleg|check|id$/])
  };

  return { delimiter, headers, rows, suggestedMap };
}

export function mapCsvRows(
  data: GenericCsvData,
  map: CsvColumnMap,
  options: MapCsvOptions = {}
): ReverseRow[] {
  const dateFormat = options.dateFormat ?? "AUTO";
  const flipSign = options.flipSign ?? false;
  const result: ReverseRow[] = [];

  for (const r of data.rows) {
    const rawDate = map.date >= 0 ? r[map.date] ?? "" : "";
    const date = normalizeIsoDate(rawDate, dateFormat);
    if (!date) continue;

    let amountCents = 0;
    if (map.amount >= 0) {
      amountCents = parseDecimalToCents(r[map.amount]);
    } else {
      const cr = map.credit >= 0 ? Math.abs(parseDecimalToCents(r[map.credit])) : 0;
      const db = map.debit >= 0 ? Math.abs(parseDecimalToCents(r[map.debit])) : 0;
      amountCents = cr - db;
    }

    if (flipSign && amountCents !== 0) {
      amountCents = -amountCents;
    }

    result.push({
      date,
      amountCents,
      payee: (map.payee >= 0 ? r[map.payee] ?? "" : "").trim(),
      memo: (map.memo >= 0 ? r[map.memo] ?? "" : "").trim(),
      iban: (map.iban >= 0 ? r[map.iban] ?? "" : "").trim(),
      reference: (map.reference >= 0 ? r[map.reference] ?? "" : "").trim()
    });
  }
  return result;
}

function deterministicBaseFitId(row: ReverseRow, index: number): string {
  if (row.reference) {
    const cleaned = row.reference.replace(/[^A-Za-z0-9._-]/g, "").slice(0, 28);
    if (cleaned) return cleaned;
  }
  const base = `${row.date}|${row.amountCents}|${row.payee}|${index}`;
  let h = 2166136261;
  for (let i = 0; i < base.length; i++) {
    h ^= base.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `BX${(h >>> 0).toString(16).toUpperCase().padStart(8, "0")}-${index + 1}`;
}

function uniqueFitId(base: string, seen: Set<string>): { id: string; deduped: boolean } {
  if (!seen.has(base)) {
    seen.add(base);
    return { id: base, deduped: false };
  }
  let suffix = 2;
  while (seen.has(`${base.slice(0, 28)}-${suffix}`)) {
    suffix += 1;
  }
  const next = `${base.slice(0, 28)}-${suffix}`;
  seen.add(next);
  return { id: next, deduped: true };
}

function ofxSafe(s: string, maxLen = 64): string {
  return s.replace(/[<>&]/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

function xmlSafe(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export interface OfxBuildResult {
  text: string;
  dedupedFitIds: number;
}

function buildOfxOrQbo(rows: ReverseRow[], meta: ReverseMeta, isQbo: boolean): OfxBuildResult {
  const ccy = (meta.currency || "USD").toUpperCase();
  const bankId = meta.bankId || "021000021";
  const acctId = meta.accountId || "000123456789";
  const acctType = meta.accountType ?? "CHECKING";
  const isCc = acctType === "CREDITCARD";
  const intuBid = (meta.intuBid || "3000").replace(/[^0-9]/g, "") || "3000";

  const dates = rows.map((r) => r.date.replace(/-/g, "")).sort();
  const dtStart = `${dates[0] ?? "20261201"}000000`;
  const dtEnd = `${dates[dates.length - 1] ?? "20261201"}235959`;
  const nowStamp = `${dates[dates.length - 1] ?? "20261201"}120000`;

  const netCents = rows.reduce((acc, r) => acc + r.amountCents, 0);
  const closingCents = meta.openingBalanceCents + netCents;

  const seenFitIds = new Set<string>();
  let dedupedFitIds = 0;

  const trns = rows
    .map((r, idx) => {
      const trnType = r.amountCents >= 0 ? "CREDIT" : "DEBIT";
      // QuickBooks Web Connect strictly prefers 14-digit YYYYMMDDHHMMSS timestamps
      const dtPosted = `${r.date.replace(/-/g, "")}120000`;
      const amt = centsToPlainDecimal(r.amountCents, ".");
      const { id: fitId, deduped } = uniqueFitId(deterministicBaseFitId(r, idx), seenFitIds);
      if (deduped) dedupedFitIds += 1;

      const name = ofxSafe(r.payee || r.memo || "Transaction", 32);
      const memo = ofxSafe(r.memo, 255);
      return `<STMTTRN>
<TRNTYPE>${trnType}
<DTPOSTED>${dtPosted}
<TRNAMT>${amt}
<FITID>${fitId}
<NAME>${name}${memo ? `\n<MEMO>${memo}` : ""}
</STMTTRN>`;
    })
    .join("\n");

  const intuitBlock = isQbo ? `\n<INTU.BID>${intuBid}` : "";

  const bodyBlock = isCc
    ? `<CREDITCARDMSGSRSV1>
<CCSTMTTRNRS>
<TRNUID>1
<STATUS>
<CODE>0
<SEVERITY>INFO
</STATUS>
<CCSTMTRS>
<CURDEF>${ccy}
<CCACCTFROM>
<ACCTID>${ofxSafe(acctId, 22)}
</CCACCTFROM>
<BANKTRANLIST>
<DTSTART>${dtStart}
<DTEND>${dtEnd}
${trns}
</BANKTRANLIST>
<LEDGERBAL>
<BALAMT>${centsToPlainDecimal(closingCents, ".")}
<DTASOF>${nowStamp}
</LEDGERBAL>
</CCSTMTRS>
</CCSTMTTRNRS>
</CREDITCARDMSGSRSV1>`
    : `<BANKMSGSRSV1>
<STMTTRNRS>
<TRNUID>1
<STATUS>
<CODE>0
<SEVERITY>INFO
</STATUS>
<STMTRS>
<CURDEF>${ccy}
<BANKACCTFROM>
<BANKID>${ofxSafe(bankId, 22)}
<ACCTID>${ofxSafe(acctId, 22)}
<ACCTTYPE>${acctType}
</BANKACCTFROM>
<BANKTRANLIST>
<DTSTART>${dtStart}
<DTEND>${dtEnd}
${trns}
</BANKTRANLIST>
<LEDGERBAL>
<BALAMT>${centsToPlainDecimal(closingCents, ".")}
<DTASOF>${nowStamp}
</LEDGERBAL>
</STMTRS>
</STMTTRNRS>
</BANKMSGSRSV1>`;

  const text = `OFXHEADER:100
DATA:OFXSGML
VERSION:102
SECURITY:NONE
ENCODING:USASCII
CHARSET:1252
COMPRESSION:NONE
OLDFILEUID:NONE
NEWFILEUID:NONE

<OFX>
<SIGNONMSGSRSV1>
<SONRS>
<STATUS>
<CODE>0
<SEVERITY>INFO
</STATUS>
<DTSERVER>${nowStamp}
<LANGUAGE>ENG${intuitBlock}
</SONRS>
</SIGNONMSGSRSV1>
${bodyBlock}
</OFX>
`;

  return { text, dedupedFitIds };
}

export function exportToQboDetailed(rows: ReverseRow[], meta: ReverseMeta): OfxBuildResult {
  return buildOfxOrQbo(rows, meta, true);
}

export function exportToQbo(rows: ReverseRow[], meta: ReverseMeta): string {
  return buildOfxOrQbo(rows, meta, true).text;
}

export function exportToOfxDetailed(rows: ReverseRow[], meta: ReverseMeta): OfxBuildResult {
  return buildOfxOrQbo(rows, meta, false);
}

export function exportToOfx(rows: ReverseRow[], meta: ReverseMeta): string {
  return buildOfxOrQbo(rows, meta, false).text;
}

export function exportToCamt053(rows: ReverseRow[], meta: ReverseMeta): string {
  const ccy = (meta.currency || "EUR").toUpperCase();
  const iban = meta.accountId || "DE89370400440532013000";
  const bic = meta.bankId || "COBADEFFXXX";
  const netCents = rows.reduce((acc, r) => acc + r.amountCents, 0);
  const openingCents = meta.openingBalanceCents;
  const closingCents = openingCents + netCents;

  const sortedDates = rows.map((r) => r.date).sort();
  const firstDate = sortedDates[0] ?? "2026-12-01";
  const lastDate = sortedDates[sortedDates.length - 1] ?? firstDate;
  const msgId = meta.msgId ?? `BANKXML-${lastDate.replace(/-/g, "")}-001`;

  const opbdInd = openingCents < 0 ? "DBIT" : "CRDT";
  const clbdInd = closingCents < 0 ? "DBIT" : "CRDT";

  const seenIds = new Set<string>();
  const entriesXml = rows
    .map((r, idx) => {
      const ind = r.amountCents < 0 ? "DBIT" : "CRDT";
      const absAmt = centsToPlainDecimal(Math.abs(r.amountCents), ".");
      const { id: e2e } = uniqueFitId(deterministicBaseFitId(r, idx), seenIds);
      const partyTag = ind === "CRDT" ? "Dbtr" : "Cdtr";
      const acctTag = ind === "CRDT" ? "DbtrAcct" : "CdtrAcct";
      const ibanBlock = r.iban
        ? `<${acctTag}><Id><IBAN>${xmlSafe(r.iban.replace(/\s+/g, ""))}</IBAN></Id></${acctTag}>`
        : "";
      const nameBlock = r.payee
        ? `<${partyTag}><Nm>${xmlSafe(r.payee)}</Nm></${partyTag}>`
        : "";

      return `      <Ntry>
        <Amt Ccy="${xmlSafe(ccy)}">${absAmt}</Amt>
        <CdtDbtInd>${ind}</CdtDbtInd>
        <Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>${xmlSafe(r.date)}</Dt></BookgDt>
        <ValDt><Dt>${xmlSafe(r.date)}</Dt></ValDt>
        <NtryDtls>
          <TxDtls>
            <Refs><EndToEndId>${xmlSafe(e2e)}</EndToEndId></Refs>
            <Amt Ccy="${xmlSafe(ccy)}">${absAmt}</Amt>
            <CdtDbtInd>${ind}</CdtDbtInd>
            <RltdPties>${nameBlock}${ibanBlock}</RltdPties>
            <RmtInf><Ustrd>${xmlSafe(r.memo || r.payee || "Bank Entry")}</Ustrd></RmtInf>
          </TxDtls>
        </NtryDtls>
      </Ntry>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08">
  <BkToCstmrStmt>
    <GrpHdr>
      <MsgId>${xmlSafe(msgId)}</MsgId>
      <CreDtTm>${lastDate}T12:00:00Z</CreDtTm>
    </GrpHdr>
    <Stmt>
      <Id>${xmlSafe(msgId)}</Id>
      <CreDtTm>${lastDate}T12:00:00Z</CreDtTm>
      <Acct>
        <Id><IBAN>${xmlSafe(iban.replace(/\s+/g, ""))}</IBAN></Id>
        <Ccy>${xmlSafe(ccy)}</Ccy>
        <Svcr><FinInstnId><BICFI>${xmlSafe(bic)}</BICFI></FinInstnId></Svcr>
      </Acct>
      <Bal>
        <Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="${xmlSafe(ccy)}">${centsToPlainDecimal(Math.abs(openingCents), ".")}</Amt>
        <CdtDbtInd>${opbdInd}</CdtDbtInd>
        <Dt><Dt>${firstDate}</Dt></Dt>
      </Bal>
      <Bal>
        <Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="${xmlSafe(ccy)}">${centsToPlainDecimal(Math.abs(closingCents), ".")}</Amt>
        <CdtDbtInd>${clbdInd}</CdtDbtInd>
        <Dt><Dt>${lastDate}</Dt></Dt>
      </Bal>
${entriesXml}
    </Stmt>
  </BkToCstmrStmt>
</Document>
`;
}
