import { strToU8, zipSync } from "fflate";
import { centsToPlainDecimal, type ParsedStatement, type ParsedTransaction } from "../parsers/types";

function escapeXml(raw: string | number | undefined | null): string {
  return String(raw ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colLetter(indexZeroBased: number): string {
  let n = indexZeroBased;
  let s = "";
  while (n >= 0) {
    s = String.fromCharCode((n % 26) + 65) + s;
    n = Math.floor(n / 26) - 1;
  }
  return s;
}

type CellValue = { type: "str"; value: string } | { type: "num"; value: number };

function buildSheetXml(rows: CellValue[][], colWidths: number[]): string {
  const colsXml = colWidths
    .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
    .join("");

  const rowsXml = rows
    .map((row, rIdx) => {
      const rNum = rIdx + 1;
      const styleAttr = rIdx === 0 ? ` s="1"` : "";
      const cellsXml = row
        .map((cell, cIdx) => {
          const ref = `${colLetter(cIdx)}${rNum}`;
          if (cell.type === "num" && Number.isFinite(cell.value)) {
            const numStyle = rIdx === 0 ? styleAttr : ` s="2"`;
            return `<c r="${ref}" t="n"${numStyle}><v>${cell.value}</v></c>`;
          }
          const txt = escapeXml(cell.type === "str" ? cell.value : "");
          return `<c r="${ref}" t="inlineStr"${styleAttr}><is><t xml:space="preserve">${txt}</t></is></c>`;
        })
        .join("");
      return `<row r="${rNum}">${cellsXml}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
</worksheet>`;
}

export function exportStatementsToXlsx(statements: ParsedStatement[]): Uint8Array {
  const allTxs: ParsedTransaction[] = statements.flatMap((s) => s.transactions);

  const txRows: CellValue[][] = [
    [
      "Booking Date",
      "Value Date",
      "Direction",
      "Amount",
      "Currency",
      "Counterparty",
      "IBAN",
      "Remittance Info",
      "EndToEndId / FITID",
      "Format",
      "Account",
      "Split-Batch",
      "Source File"
    ].map((h) => ({ type: "str", value: h }))
  ];

  for (const tx of allTxs) {
    txRows.push([
      { type: "str", value: tx.bookingDate },
      { type: "str", value: tx.valueDate },
      { type: "str", value: tx.direction },
      { type: "num", value: Number(centsToPlainDecimal(tx.amountCents, ".")) },
      { type: "str", value: tx.currency },
      { type: "str", value: tx.counterpartyName },
      { type: "str", value: tx.counterpartyIban },
      { type: "str", value: tx.remittanceInfo },
      { type: "str", value: tx.endToEndId },
      { type: "str", value: tx.sourceFormat },
      { type: "str", value: tx.accountId },
      { type: "str", value: tx.isBatchChild ? "YES" : "" },
      { type: "str", value: tx.sourceFile }
    ]);
  }

  const auditRows: CellValue[][] = [
    [
      "File Name",
      "Format",
      "Schema Version",
      "Account / IBAN",
      "Currency",
      "Tx Count",
      "Opening Balance",
      "Total Credits",
      "Total Debits",
      "Computed Closing",
      "Reported Closing",
      "Delta",
      "Audit Status",
      "Parse Time (ms)"
    ].map((h) => ({ type: "str", value: h }))
  ];

  for (const s of statements) {
    const a = s.audit;
    auditRows.push([
      { type: "str", value: s.fileName },
      { type: "str", value: s.format },
      { type: "str", value: s.schemaVersion },
      { type: "str", value: s.accountId },
      { type: "str", value: s.currency },
      { type: "num", value: s.transactions.length },
      a.openingBalanceCents !== null
        ? { type: "num", value: Number(centsToPlainDecimal(a.openingBalanceCents, ".")) }
        : { type: "str", value: "N/A" },
      { type: "num", value: Number(centsToPlainDecimal(a.totalCreditsCents, ".")) },
      { type: "num", value: Number(centsToPlainDecimal(-a.totalDebitsCents, ".")) },
      a.computedClosingCents !== null
        ? { type: "num", value: Number(centsToPlainDecimal(a.computedClosingCents, ".")) }
        : { type: "str", value: "N/A" },
      a.closingBalanceCents !== null
        ? { type: "num", value: Number(centsToPlainDecimal(a.closingBalanceCents, ".")) }
        : { type: "str", value: "N/A" },
      a.deltaCents !== null
        ? { type: "num", value: Number(centsToPlainDecimal(a.deltaCents, ".")) }
        : { type: "str", value: "N/A" },
      { type: "str", value: a.status },
      { type: "num", value: s.parseTimeMs }
    ]);
  }

  const sheet1 = buildSheetXml(txRows, [13, 13, 10, 14, 9, 26, 28, 42, 22, 11, 24, 11, 30]);
  const sheet2 = buildSheetXml(auditRows, [32, 11, 18, 26, 9, 10, 16, 16, 16, 17, 17, 12, 16, 14]);

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Transactions" sheetId="1" r:id="rId1"/>
    <sheet name="Balance_Audit" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1F2937"/></patternFill></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
    <xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
  </cellXfs>
</styleSheet>`;

  return zipSync(
    {
      "[Content_Types].xml": strToU8(contentTypes),
      "_rels/.rels": strToU8(rootRels),
      "xl/workbook.xml": strToU8(workbook),
      "xl/_rels/workbook.xml.rels": strToU8(workbookRels),
      "xl/styles.xml": strToU8(styles),
      "xl/worksheets/sheet1.xml": strToU8(sheet1),
      "xl/worksheets/sheet2.xml": strToU8(sheet2)
    },
    { level: 1 }
  );
}
