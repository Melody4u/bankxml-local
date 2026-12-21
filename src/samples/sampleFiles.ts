export interface SampleFile {
  name: string;
  content: string;
}

// 1) Sparkasse DE CAMT.053.001.08 — 12 transactions (includes 3-item split-batch SEPA payroll)
// OPBD: 42500.00
// Credits: 18500.00 + 4200.50 + 1290.00 + 3800.00 + 640.25 = 28430.75
// Debits: (4200.00 + 3850.00 + 3450.00) + 1890.40 + 425.10 + 79.99 + 1240.00 + 312.80 + 680.00 = 16128.29
// CLBD: 42500.00 + 28430.75 - 16128.29 = 54802.46 (Delta = €0.00)
const SPARKASSE_CAMT053 = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08">
  <BkToCstmrStmt>
    <GrpHdr>
      <MsgId>SPK-2026-12-00142</MsgId>
      <CreDtTm>2026-12-18T18:30:00Z</CreDtTm>
    </GrpHdr>
    <Stmt>
      <Id>2026-12-00142</Id>
      <Acct>
        <Id><IBAN>DE89370400440532013000</IBAN></Id>
        <Ccy>EUR</Ccy>
        <Svcr><FinInstnId><BICFI>BELADEBEXXX</BICFI></FinInstnId></Svcr>
      </Acct>
      <Bal>
        <Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="EUR">42500.00</Amt>
        <CdtDbtInd>CRDT</CdtDbtInd>
        <Dt><Dt>2026-12-01</Dt></Dt>
      </Bal>
      <Bal>
        <Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="EUR">54802.46</Amt>
        <CdtDbtInd>CRDT</CdtDbtInd>
        <Dt><Dt>2026-12-18</Dt></Dt>
      </Bal>
      <Ntry>
        <Amt Ccy="EUR">18500.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-02</Dt></BookgDt><ValDt><Dt>2026-12-02</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>INV-2026-8841</EndToEndId></Refs>
          <Amt Ccy="EUR">18500.00</Amt><CdtDbtInd>CRDT</CdtDbtInd>
          <RltdPties><Dbtr><Nm>Bauer Maschinenbau GmbH</Nm></Dbtr><DbtrAcct><Id><IBAN>DE44500105175407324931</IBAN></Id></DbtrAcct></RltdPties>
          <RmtInf><Ustrd>Rechnung RE-2026-8841 Q4 Consulting</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">11500.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-04</Dt></BookgDt><ValDt><Dt>2026-12-04</Dt></ValDt>
        <AddtlNtryInf>SEPA Sammelueberweisung Lohn/Gehalt</AddtlNtryInf>
        <NtryDtls>
          <TxDtls>
            <Refs><EndToEndId>PAY-2026-12-A1</EndToEndId></Refs>
            <Amt Ccy="EUR">4200.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
            <RltdPties><Cdtr><Nm>Anna Weber</Nm></Cdtr><CdtrAcct><Id><IBAN>DE12500105170648489890</IBAN></Id></CdtrAcct></RltdPties>
            <RmtInf><Ustrd>Gehalt Dezember 2026</Ustrd></RmtInf>
          </TxDtls>
          <TxDtls>
            <Refs><EndToEndId>PAY-2026-12-A2</EndToEndId></Refs>
            <Amt Ccy="EUR">3850.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
            <RltdPties><Cdtr><Nm>Lukas Hartmann</Nm></Cdtr><CdtrAcct><Id><IBAN>DE02120300000000202051</IBAN></Id></CdtrAcct></RltdPties>
            <RmtInf><Ustrd>Gehalt Dezember 2026</Ustrd></RmtInf>
          </TxDtls>
          <TxDtls>
            <Refs><EndToEndId>PAY-2026-12-A3</EndToEndId></Refs>
            <Amt Ccy="EUR">3450.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
            <RltdPties><Cdtr><Nm>Marie Klein</Nm></Cdtr><CdtrAcct><Id><IBAN>DE91100000000123456789</IBAN></Id></CdtrAcct></RltdPties>
            <RmtInf><Ustrd>Gehalt Dezember 2026</Ustrd></RmtInf>
          </TxDtls>
        </NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">1890.40</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-05</Dt></BookgDt><ValDt><Dt>2026-12-05</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>MREF-RENT-202612</EndToEndId></Refs>
          <Amt Ccy="EUR">1890.40</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Keller Immobilien AG</Nm></Cdtr><CdtrAcct><Id><IBAN>DE68210501700012345678</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Buero Miete Dezember 2026</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">4200.50</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-07</Dt></BookgDt><ValDt><Dt>2026-12-07</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>INV-2026-8849</EndToEndId></Refs>
          <Amt Ccy="EUR">4200.50</Amt><CdtDbtInd>CRDT</CdtDbtInd>
          <RltdPties><Dbtr><Nm>Rheinland Logistik KG</Nm></Dbtr><DbtrAcct><Id><IBAN>DE75512108001245126199</IBAN></Id></DbtrAcct></RltdPties>
          <RmtInf><Ustrd>RE-2026-8849 Systemaudit</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">425.10</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-09</Dt></BookgDt><ValDt><Dt>2026-12-09</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>AWS-EU-99102</EndToEndId></Refs>
          <Amt Ccy="EUR">425.10</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Hetzner Online GmbH</Nm></Cdtr><CdtrAcct><Id><IBAN>DE27100777770209299700</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Server Hosting Dez 2026</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">79.99</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-10</Dt></BookgDt><ValDt><Dt>2026-12-10</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>TEL-DE-4410</EndToEndId></Refs>
          <Amt Ccy="EUR">79.99</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Deutsche Telekom Business</Nm></Cdtr><CdtrAcct><Id><IBAN>DE08700901001234567890</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Glasfaser Business 1000</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">1290.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-11</Dt></BookgDt><ValDt><Dt>2026-12-11</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>INV-2026-8855</EndToEndId></Refs>
          <Amt Ccy="EUR">1290.00</Amt><CdtDbtInd>CRDT</CdtDbtInd>
          <RltdPties><Dbtr><Nm>Nordic Design Studio ApS</Nm></Dbtr><DbtrAcct><Id><IBAN>DK5000400440116243</IBAN></Id></DbtrAcct></RltdPties>
          <RmtInf><Ustrd>License Renewal 2027</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">1240.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-12</Dt></BookgDt><ValDt><Dt>2026-12-12</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>DATEV-2026-12</EndToEndId></Refs>
          <Amt Ccy="EUR">1240.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Steuerkanzlei Mueller &amp; Partner</Nm></Cdtr><CdtrAcct><Id><IBAN>DE62300209005310123456</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Laufende Buchhaltung November</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">3800.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-14</Dt></BookgDt><ValDt><Dt>2026-12-14</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>INV-2026-8862</EndToEndId></Refs>
          <Amt Ccy="EUR">3800.00</Amt><CdtDbtInd>CRDT</CdtDbtInd>
          <RltdPties><Dbtr><Nm>AlpenTech Solutions AG</Nm></Dbtr><DbtrAcct><Id><IBAN>AT611904300234573201</IBAN></Id></DbtrAcct></RltdPties>
          <RmtInf><Ustrd>ISO 20022 Migration Advisory</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">312.80</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-15</Dt></BookgDt><ValDt><Dt>2026-12-15</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>DB-RAIL-7721</EndToEndId></Refs>
          <Amt Ccy="EUR">312.80</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Deutsche Bahn Fernverkehr AG</Nm></Cdtr><CdtrAcct><Id><IBAN>DE05500105175407324999</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Dienstreise Muenchen ICE</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">640.25</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-17</Dt></BookgDt><ValDt><Dt>2026-12-17</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>REFUND-VAT-Q4</EndToEndId></Refs>
          <Amt Ccy="EUR">640.25</Amt><CdtDbtInd>CRDT</CdtDbtInd>
          <RltdPties><Dbtr><Nm>Finanzamt Mitte</Nm></Dbtr><DbtrAcct><Id><IBAN>DE20100000000010001500</IBAN></Id></DbtrAcct></RltdPties>
          <RmtInf><Ustrd>USt Erstattung Q4</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
      <Ntry>
        <Amt Ccy="EUR">680.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts>
        <BookgDt><Dt>2026-12-18</Dt></BookgDt><ValDt><Dt>2026-12-18</Dt></ValDt>
        <NtryDtls><TxDtls>
          <Refs><EndToEndId>INS-2026-99</EndToEndId></Refs>
          <Amt Ccy="EUR">680.00</Amt><CdtDbtInd>DBIT</CdtDbtInd>
          <RltdPties><Cdtr><Nm>Allianz Gewerbeversicherung</Nm></Cdtr><CdtrAcct><Id><IBAN>DE34700202700011223344</IBAN></Id></CdtrAcct></RltdPties>
          <RmtInf><Ustrd>Betriebshaftpflicht 2027</Ustrd></RmtInf>
        </TxDtls></NtryDtls>
      </Ntry>
    </Stmt>
  </BkToCstmrStmt>
</Document>`;

// 2) ING NL + German ?-tag mixed MT940 — 8 transactions
// OPBD: 15200.00
// Credits: 3450.00 + 2180.50 + 950.00 = 6580.50
// Debits: 642.30 + 189.00 + 1450.00 + 275.45 + 1120.00 = 3676.75
// CLBD: 15200.00 + 6580.50 - 3676.75 = 18103.75 (Delta = €0.00)
const ING_MT940 = `:20:INGBNL2A20261218
:25:NL91INGB0004171643
:28C:00214/001
:60F:C261201EUR15200,00
:61:2612021202CR3450,00NTRFNONREF//INV-NL-401
:86:/TRTP/SEPA OVERBOEKING/IBAN/NL20RABO0123456789/BIC/RABONL2U/NAME/VandeBerg Logistics BV/REMI/Invoice NL-401 December/EREF/EREF-NL-401
:61:2612041204DR642,30NTRFREF002
:86:166?00UEBERWEISUNG?20SVWZ+Rechnung 2026-4410 Cloud Backup?21EREF+DE-SPK-4410?30DEUTDEFFXXX?31DE55500700100920123400?32Berger IT Services GmbH
:61:2612061206CR2180,50NTRFNONREF//INV-NL-408
:86:/IBAN/NL44ABNA0417164300/NAME/Koster Media Studio/REMI/Web Analytics Retainer/EREF/EREF-NL-408
:61:2612081208DR189,00NMSCREF004
:86:/IBAN/NL02INGB0000123456/NAME/KPN Zakelijk/REMI/Fiber Internet December/EREF/KPN-DEC-26
:61:2612101210DR1450,00NTRFREF005
:86:116?00SEPA LASTSCHRIFT?20SVWZ+Bueromiete Amsterdam?21MREF+MND-883?31DE11200400000123456700?32Weber Workspace GmbH
:61:2612121212CR950,00NTRFNONREF//INV-NL-415
:86:/IBAN/BE68539007547034/NAME/Antwerp Trade NV/REMI/Export Compliance Check/EREF/EREF-BE-415
:61:2612151215DR275,45NMSCREF007
:86:/IBAN/NL18TRIO0198765432/NAME/NS Zakelijk/REMI/Rail Travel Q4/EREF/NS-2026-Q4
:61:2612171217DR1120,00NTRFREF008
:86:166?00UEBERWEISUNG?20SVWZ+Lohnsteuer Dez 2026?21EREF+FIN-DEC-26?31DE89100000000099988877?32Finanzamt Nord
:62F:C261218EUR18103,75
-`;

// 3) Chase US SGML QBO (no closing tags on leaf elements, LEDGERBAL only) — 7 transactions
const CHASE_QBO = `OFXHEADER:100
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
<STATUS><CODE>0<SEVERITY>INFO</STATUS>
<DTSERVER>20261218180000
<LANGUAGE>ENG
<INTU.BID>10898
</SONRS>
</SIGNONMSGSRSV1>
<BANKMSGSRSV1>
<STMTTRNRS>
<TRNUID>1001
<STATUS><CODE>0<SEVERITY>INFO</STATUS>
<STMTRS>
<CURDEF>USD
<BANKACCTFROM>
<BANKID>021000021
<ACCTID>8849201134
<ACCTTYPE>CHECKING
</BANKACCTFROM>
<BANKTRANLIST>
<DTSTART>20261201
<DTEND>20261218
<STMTTRN>
<TRNTYPE>CREDIT
<DTPOSTED>20261202
<TRNAMT>6400.00
<FITID>2026120201
<NAME>STRIPE TRANSFER
<MEMO>Weekly merchant payout
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261204
<TRNAMT>-249.00
<FITID>2026120401
<NAME>VERCEL PRO
<MEMO>Hosting renewal Dec 2026
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261206
<TRNAMT>-1280.50
<FITID>2026120601
<NAME>GUSTO PAYROLL
<MEMO>US contractor settlement
</STMTTRN>
<STMTTRN>
<TRNTYPE>CREDIT
<DTPOSTED>20261209
<TRNAMT>3250.00
<FITID>2026120901
<NAME>ACME CORP ACH
<MEMO>INV-US-2026-309 Retainer
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261211
<TRNAMT>-142.75
<FITID>2026121101
<NAME>GOOGLE WORKSPACE
<MEMO>Business Standard 10 seats
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261214
<TRNAMT>-58.20
<FITID>2026121401
<NAME>CLOUDFLARE INC
<MEMO>Domains and R2 storage
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261217
<TRNAMT>-410.00
<FITID>2026121701
<NAME>FEDEX EXPRESS
<MEMO>Priority shipping invoices
</STMTTRN>
</BANKTRANLIST>
<LEDGERBAL>
<BALAMT>24819.55
<DTASOF>20261218
</LEDGERBAL>
</STMTRS>
</STMTTRNRS>
</BANKMSGSRSV1>
</OFX>`;

export const SAMPLE_BANK_PACK: SampleFile[] = [
  { name: "Sparkasse_DE_2026_12_camt053.xml", content: SPARKASSE_CAMT053 },
  { name: "ING_NL_2026_12_mt940.sta", content: ING_MT940 },
  { name: "Chase_US_2026_12_statement.qbo", content: CHASE_QBO }
];

export const SAMPLE_REVERSE_CSV = `Date,Amount,Payee,Memo,IBAN,Reference
2026-12-01,8500.00,Nordwind AG,Invoice 2026-101 Software Audit,DE44500105175407324931,INV-101
2026-12-03,-1420.50,Studio Rent GmbH,Office Rent December 2026,DE68210501700012345678,RENT-12
2026-12-05,-299.00,Apple Developer,Annual Program Fee,US00APPLE00001,APPL-99
2026-12-07,4200.00,VandeBerg BV,Monthly Bookkeeping Retainer,NL20RABO0123456789,INV-102
2026-12-09,-184.25,Hetzner Online,Dedicated Server EU-Central,DE27100777770209299700,HTZ-1209
2026-12-11,-95.00,Cloudflare Inc,DNS & Zero Trust Plan,US00CF000002,CF-2026
2026-12-13,2650.75,Keller Partners,Year-End Reconciliation,DE62300209005310123456,INV-103
2026-12-15,-640.00,Deutsche Bahn,Q4 Rail Business Passes,DE05500105175407324999,DB-Q4
2026-12-17,-310.80,Allianz Business,Cyber Liability Insurance,DE34700202700011223344,INS-12
2026-12-18,1950.00,Alpine SaaS GmbH,ISO 20022 Schema Validation,AT611904300234573201,INV-104`;
