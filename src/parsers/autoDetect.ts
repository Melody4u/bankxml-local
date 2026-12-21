import { parseCamtStatements } from "./camtParser";
import { parseMt940Statements } from "./mt940Parser";
import { parseOfx } from "./ofxParser";
import type { ParsedStatement } from "./types";

export function parseBankFile(fileName: string, text: string): ParsedStatement[] {
  const clean = text.replace(/^\uFEFF/, "").trim();
  const ext = fileName.toLowerCase().split(".").pop() ?? "";
  const head = clean.slice(0, 2000);

  if (
    /BkToCstmrStmt|BkToCstmrAcctRpt|BkToCstmrDbtCdtNtfctn|CstmrCdtTrfInitn/i.test(head) ||
    /urn:iso:std:iso:20022:tech:xsd:(camt|pain)/i.test(head)
  ) {
    return parseCamtStatements(fileName, clean);
  }

  if (
    /OFXHEADER|<OFX>|<STMTTRN>|<CCSTMTRS>/i.test(head) ||
    ext === "ofx" ||
    ext === "qbo" ||
    ext === "qfx"
  ) {
    return [parseOfx(fileName, clean)];
  }

  if (
    /(^|\n):(?:20|60F|60M|61):/m.test(head) ||
    ext === "sta" ||
    ext === "mt940" ||
    ext === "m940" ||
    ext === "940"
  ) {
    return parseMt940Statements(fileName, clean);
  }

  if (ext === "xml") {
    return parseCamtStatements(fileName, clean);
  }

  throw new Error(
    `Could not detect bank format for "${fileName}". Supported: CAMT.053/052/054, PAIN.001, MT940/942, OFX/QBO/QFX.`
  );
}
