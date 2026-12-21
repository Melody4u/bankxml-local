import { describe, expect, it } from "vitest";
import { unzipSync, strFromU8 } from "fflate";
import { parseBankFile } from "../src/parsers/autoDetect";
import { parseCamt, parseCamtStatements } from "../src/parsers/camtParser";
import { parseMt940, parseMt940Statements } from "../src/parsers/mt940Parser";
import { parseOfx } from "../src/parsers/ofxParser";
import { parseTinyXml } from "../src/parsers/tinyXml";
import { decodeBankBytes, normalizeIsoDate, parseDecimalToCents } from "../src/parsers/types";
import { exportStatementsToXlsx } from "../src/exporters/xlsxExporter";
import {
  exportBatchZip,
  exportPerAccountZip,
  exportTransactionsToCsv
} from "../src/exporters/csvPresets";
import {
  exportToCamt053,
  exportToQboDetailed,
  mapCsvRows,
  parseGenericCsv
} from "../src/exporters/reverseExporter";
import { SAMPLE_BANK_PACK, SAMPLE_REVERSE_CSV } from "../src/samples/sampleFiles";

describe("BankXML Local deterministic parsers & exporters (hardened)", () => {
  it("parses EU/US decimals to exact integer cents without drift", () => {
    expect(parseDecimalToCents("1.234,56")).toBe(123456);
    expect(parseDecimalToCents("1,234.56")).toBe(123456);
    expect(parseDecimalToCents("-42,10")).toBe(-4210);
    expect(parseDecimalToCents("0.10") + parseDecimalToCents("0.20")).toBe(30);
    expect(parseDecimalToCents("(150.25)")).toBe(-15025);
  });

  it("tinyXml safely ignores DOCTYPE/XXE, strips namespace prefixes, and decodes entities", () => {
    const hostile = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE foo [ <!ENTITY xxe SYSTEM "file:///etc/passwd"> ]>
<!-- ignored comment -->
<ns:Document xmlns:ns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08">
  <ns:Amt Ccy="EUR">100.00</ns:Amt>
  <ns:Memo>M&uuml;ller &amp; S&ouml;hne &lt;Test&gt;</ns:Memo>
  <ns:Raw><![CDATA[A & B <C>]]></ns:Raw>
</ns:Document>`;
    const obj = parseTinyXml(hostile) as Record<string, Record<string, unknown>>;
    expect(obj["Document"]["@_xmlns"]).toBe("urn:iso:std:iso:20022:tech:xsd:camt.053.001.08");
    const amt = obj["Document"]["Amt"] as Record<string, string>;
    expect(amt["@_Ccy"]).toBe("EUR");
    expect(amt["#text"]).toBe("100.00");
    expect(obj["Document"]["Memo"]).toBe("M&uuml;ller & S&ouml;hne <Test>");
    expect(obj["Document"]["Raw"]).toBe("A & B <C>");
  });

  it("expands CAMT.053 split-batch TxDtls and detects 1-cent mismatch", () => {
    const camt = SAMPLE_BANK_PACK[0];
    const stmt = parseCamt(camt.name, camt.content);
    expect(stmt.format).toBe("CAMT.053");
    expect(stmt.schemaVersion).toBe("camt.053.001.08");
    expect(stmt.transactions.length).toBe(14);
    expect(stmt.transactions.filter((t) => t.isBatchChild).length).toBe(3);
    expect(stmt.audit.status).toBe("MATCH");
    expect(stmt.audit.deltaCents).toBe(0);

    const tampered = camt.content.replace("54802.46", "54802.47");
    const tamperedStmt = parseCamt("tampered.xml", tampered);
    expect(tamperedStmt.audit.status).toBe("MISMATCH");
    expect(tamperedStmt.audit.deltaCents).toBe(1);
  });

  it("excludes PDNG entries from CAMT CLBD balance check and splits multi-<Stmt> XML", () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08">
  <BkToCstmrStmt>
    <GrpHdr><MsgId>MULTI-1</MsgId></GrpHdr>
    <Stmt>
      <Id>S1</Id>
      <Acct><Id><IBAN>DE11111111111111111111</IBAN></Id><Ccy>EUR</Ccy></Acct>
      <Bal><Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">100.00</Amt><CdtDbtInd>CRDT</CdtDbtInd></Bal>
      <Bal><Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">150.00</Amt><CdtDbtInd>CRDT</CdtDbtInd></Bal>
      <Ntry><Amt Ccy="EUR">50.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts><BookgDt><Dt>2026-12-01</Dt></BookgDt></Ntry>
      <Ntry><Amt Ccy="EUR">999.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>PDNG</Cd></Sts><BookgDt><Dt>2026-12-02</Dt></BookgDt></Ntry>
    </Stmt>
    <Stmt>
      <Id>S2</Id>
      <Acct><Id><IBAN>DE22222222222222222222</IBAN></Id><Ccy>EUR</Ccy></Acct>
      <Bal><Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">200.00</Amt><CdtDbtInd>CRDT</CdtDbtInd></Bal>
      <Bal><Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">180.00</Amt><CdtDbtInd>CRDT</CdtDbtInd></Bal>
      <Ntry><Amt Ccy="EUR">20.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts><BookgDt><Dt>2026-12-01</Dt></BookgDt></Ntry>
    </Stmt>
  </BkToCstmrStmt>
</Document>`;

    const stmts = parseCamtStatements("multi_stmt.xml", xml);
    expect(stmts.length).toBe(2);
    expect(stmts[0].audit.status).toBe("MATCH");
    expect(stmts[0].audit.pendingCount).toBe(1);
    expect(stmts[0].audit.deltaCents).toBe(0);
    expect(stmts[1].accountId).toBe("DE22222222222222222222");
    expect(stmts[1].audit.status).toBe("MATCH");
    expect(stmts[1].audit.deltaCents).toBe(0);
  });

  it("parses mixed DE/NL MT940, decodes Windows-1252 umlauts, handles RC/RD, and splits multi-blocks", () => {
    const mt = SAMPLE_BANK_PACK[1];
    const stmt = parseMt940(mt.name, mt.content);
    expect(stmt.format).toBe("MT940");
    expect(stmt.transactions.length).toBe(8);
    expect(stmt.audit.status).toBe("MATCH");
    expect(stmt.audit.deltaCents).toBe(0);
    expect(stmt.transactions[0].counterpartyName).toBe("VandeBerg Logistics BV");
    expect(stmt.transactions[1].gvcCode).toBe("166");

    // Windows-1252 byte sequence for "Müller Büro Überweisung"
    const winBytes = new Uint8Array([
      0x4d, 0xfc, 0x6c, 0x6c, 0x65, 0x72, 0x20, 0x42, 0xfc, 0x72, 0x6f, 0x20, 0xdc, 0x62, 0x65, 0x72,
      0x77, 0x65, 0x69, 0x73, 0x75, 0x6e, 0x67
    ]);
    const decoded = decodeBankBytes(winBytes);
    expect(decoded.encoding).toBe("Windows-1252");
    expect(decoded.text).toBe("Müller Büro Überweisung");

    // Multi-block MT940 with RC (debit reversal) and RD (credit reversal)
    const multiMt = `:20:BLK1
:25:DE11111111111111111111
:60F:C261201EUR100,00
:61:2612021202RC25,00NTRFREF1
:86:166?00STORNO?20SVWZ+Ruecklastschrift?32Mueller GmbH
:62F:C261202EUR75,00
-
:20:BLK2
:25:DE22222222222222222222
:60F:C261201EUR50,00
:61:2612031203RD10,00NTRFREF2
:86:166?00STORNO?20SVWZ+Gutschrift?32Weber AG
:62F:C261203EUR60,00
-`;
    const stmts = parseMt940Statements("multi.sta", multiMt);
    expect(stmts.length).toBe(2);
    expect(stmts[0].transactions[0].amountCents).toBe(-2500);
    expect(stmts[0].audit.status).toBe("MATCH");
    expect(stmts[1].transactions[0].amountCents).toBe(1000);
    expect(stmts[1].audit.status).toBe("MATCH");
  });

  it("parses SGML OFX/QBO checking & credit card statements", () => {
    const qbo = SAMPLE_BANK_PACK[2];
    const stmt = parseOfx(qbo.name, qbo.content);
    expect(stmt.format).toBe("QBO");
    expect(stmt.accountType).toBe("CHECKING");
    expect(stmt.transactions.length).toBe(7);
    expect(stmt.audit.status).toBe("NO_BALANCE_TAG");
    expect(stmt.audit.closingBalanceCents).toBe(2481955);
  });

  it("parses PAIN.001 SEPA credit transfer initiation files", () => {
    const painXml = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.03">
  <CstmrCdtTrfInitn>
    <GrpHdr><MsgId>PAIN-MSG-01</MsgId></GrpHdr>
    <PmtInf>
      <ReqdExctnDt>2026-12-20</ReqdExctnDt>
      <DbtrAcct><Id><IBAN>DE89370400440532013000</IBAN></Id></DbtrAcct>
      <CdtTrfTxInf>
        <PmtId><EndToEndId>E2E-P1</EndToEndId></PmtId>
        <Amt><InstdAmt Ccy="EUR">1500.25</InstdAmt></Amt>
        <Cdtr><Nm>Vendor One GmbH</Nm></Cdtr>
        <CdtrAcct><Id><IBAN>DE12500105170648489890</IBAN></Id></CdtrAcct>
        <RmtInf><Ustrd>PO-901</Ustrd></RmtInf>
      </CdtTrfTxInf>
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>`;
    const stmts = parseBankFile("payroll_pain001.xml", painXml);
    expect(stmts[0].format).toBe("PAIN.001");
    expect(stmts[0].transactions[0].amountCents).toBe(-150025);
  });

  it("exports official DATEV EXTF 2-line header with correct Bank 1200 S/H polarity & per-account ZIP", () => {
    const stmts = SAMPLE_BANK_PACK.flatMap((f) => parseBankFile(f.name, f.content));
    const extf = exportTransactionsToCsv(stmts[0].transactions, "datev_extf");
    const lines = extf.replace(/^\uFEFF/, "").split("\r\n");
    expect(lines[0].startsWith('"EXTF";700;21;"Buchungsstapel";13;')).toBe(true);
    expect(lines[1]).toContain("Umsatz (ohne Soll/Haben-Kz);Soll/Haben-Kz;WKZ Umsatz");
    // CRDT 18500.00 on Bank 1200 => S (Soll), Belegdatum DDMM = 0212
    expect(lines[2]).toContain('18500,00;"S";"EUR";;;;"1200";"1590"'.replace(/"1200";"1590"/, "1200;1590"));
    expect(lines[2]).toContain(";0212;");
    // DBIT 4200.00 on Bank 1200 => H (Haben)
    expect(lines[3]).toContain('4200,00;"H";"EUR"');

    // Honest German CSV preset
    const deCsv = exportTransactionsToCsv(stmts[0].transactions, "german_csv");
    expect(deCsv).toContain("Buchungstag;Wertstellung;Betrag;Waehrung");
    expect(deCsv).toContain("-4200,00;EUR");

    // Per-account ZIP prevents mixing 3 accounts / 2 currencies
    const allTxs = stmts.flatMap((s) => s.transactions);
    const perAcct = exportPerAccountZip(allTxs, "datev_extf");
    expect(perAcct.fileCount).toBe(3);
    expect(Object.keys(unzipSync(perAcct.bytes)).length).toBe(3);

    // XLSX & Batch ZIP
    const xlsxBytes = exportStatementsToXlsx(stmts);
    const unzipped = unzipSync(xlsxBytes);
    expect(Object.keys(unzipped)).toContain("xl/worksheets/sheet2.xml");
    expect(strFromU8(unzipped["xl/worksheets/sheet2.xml"])).toContain("MATCH");
    expect(Object.keys(unzipSync(exportBatchZip(stmts, "datev_extf"))).length).toBe(3);
  });

  it("handles QBO 14-digit DTPOSTED, Credit Card CCSTMTRS, FITID deduplication, Flip Sign, and EU/US dates", () => {
    expect(normalizeIsoDate("03/04/2026", "EU")).toBe("2026-04-03");
    expect(normalizeIsoDate("03/04/2026", "US")).toBe("2026-03-04");

    const dupCsv = `Date,Amount,Payee,Memo,Reference
2026-12-01,100.00,Coffee Shop,Card charge,DUP-1
2026-12-02,50.00,Cloud Hosting,Card charge,DUP-1`;
    const parsed = parseGenericCsv(dupCsv);
    const flipped = mapCsvRows(parsed, parsed.suggestedMap, { flipSign: true });
    expect(flipped[0].amountCents).toBe(-10000);

    const qboRes = exportToQboDetailed(flipped, {
      accountId: "4111222233334444",
      bankId: "",
      currency: "USD",
      openingBalanceCents: 0,
      accountType: "CREDITCARD",
      intuBid: "3000"
    });
    expect(qboRes.dedupedFitIds).toBe(1);
    expect(qboRes.text).toContain("<CREDITCARDMSGSRSV1>");
    expect(qboRes.text).toContain("<CCSTMTRS>");
    expect(qboRes.text).toContain("<DTPOSTED>20261201120000");
    expect(qboRes.text).toContain("<FITID>DUP-1");
    expect(qboRes.text).toContain("<FITID>DUP-1-2");
    expect(qboRes.text).toContain("<INTU.BID>3000");

    const reParsed = parseOfx("card.qbo", qboRes.text);
    expect(reParsed.accountType).toBe("CREDITCARD");
    expect(reParsed.transactions.length).toBe(2);
    expect(reParsed.transactions[0].amountCents).toBe(-10000);

    // CAMT round-trip
    const csvData = parseGenericCsv(SAMPLE_REVERSE_CSV);
    const mapped = mapCsvRows(csvData, csvData.suggestedMap);
    const expectedNet = mapped.reduce((a, r) => a + r.amountCents, 0);
    const camtXml = exportToCamt053(mapped, {
      accountId: "DE89370400440532013000",
      bankId: "COBADEFFXXX",
      currency: "EUR",
      openingBalanceCents: 1000000
    });
    const rt = parseCamt("roundtrip.xml", camtXml);
    expect(rt.audit.status).toBe("MATCH");
    expect(rt.audit.closingBalanceCents).toBe(1000000 + expectedNet);
  });
});
