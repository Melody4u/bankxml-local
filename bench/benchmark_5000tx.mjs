import { build } from "esbuild";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const tmpDir = mkdtempSync(path.join(tmpdir(), "bankxml-bench-"));
const entryCode = `
export { parseCamt } from "${path.join(root, "src/parsers/camtParser.ts").replace(/\\/g, "/")}";
export { parseMt940 } from "${path.join(root, "src/parsers/mt940Parser.ts").replace(/\\/g, "/")}";
export { exportStatementsToXlsx } from "${path.join(root, "src/exporters/xlsxExporter.ts").replace(/\\/g, "/")}";
export { exportTransactionsToCsv } from "${path.join(root, "src/exporters/csvPresets.ts").replace(/\\/g, "/")}";
`;

const outfile = path.join(tmpDir, "bundle.mjs");

try {
  await build({
    stdin: {
      contents: entryCode,
      resolveDir: root,
      loader: "ts"
    },
    bundle: true,
    platform: "node",
    format: "esm",
    outfile,
    logLevel: "silent"
  });

  const { parseCamt, parseMt940, exportStatementsToXlsx, exportTransactionsToCsv } = await import(
    pathToFileURL(outfile).href
  );

  // Generate 5,000-tx CAMT.053 XML
  const camtCount = 5000;
  let camtNetCents = 0;
  const camtEntries = [];
  for (let i = 1; i <= camtCount; i++) {
    const isCredit = i % 3 === 0;
    const cents = 1000 + (i % 97) * 13 + (i % 7);
    camtNetCents += isCredit ? cents : -cents;
    const amtStr = `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
    const ind = isCredit ? "CRDT" : "DBIT";
    const day = String(((i - 1) % 28) + 1).padStart(2, "0");
    camtEntries.push(`<Ntry><Amt Ccy="EUR">${amtStr}</Amt><CdtDbtInd>${ind}</CdtDbtInd><BookgDt><Dt>2026-12-${day}</Dt></BookgDt><NtryDtls><TxDtls><Refs><EndToEndId>E2E-${i}</EndToEndId></Refs><Amt Ccy="EUR">${amtStr}</Amt><CdtDbtInd>${ind}</CdtDbtInd><RltdPties><${isCredit ? "Dbtr" : "Cdtr"}><Nm>Vendor ${i}</Nm></${isCredit ? "Dbtr" : "Cdtr"}></RltdPties><RmtInf><Ustrd>Invoice ${i} batch reconciliation</Ustrd></RmtInf></TxDtls></NtryDtls></Ntry>`);
  }
  const camtOpening = 100000000; // 1,000,000.00
  const camtClosing = camtOpening + camtNetCents;
  const fmtPlain = (c) => `${Math.floor(Math.abs(c) / 100)}.${String(Math.abs(c) % 100).padStart(2, "0")}`;
  const camtXml = `<?xml version="1.0" encoding="UTF-8"?><Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08"><BkToCstmrStmt><GrpHdr><MsgId>BENCH-5K</MsgId></GrpHdr><Stmt><Id>S-5K</Id><Acct><Id><IBAN>DE89370400440532013000</IBAN></Id><Ccy>EUR</Ccy></Acct><Bal><Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">${fmtPlain(camtOpening)}</Amt><CdtDbtInd>CRDT</CdtDbtInd></Bal><Bal><Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">${fmtPlain(camtClosing)}</Amt><CdtDbtInd>${camtClosing < 0 ? "DBIT" : "CRDT"}</CdtDbtInd></Bal>${camtEntries.join("")}</Stmt></BkToCstmrStmt></Document>`;

  // Generate 2,000-tx MT940
  const mtCount = 2000;
  let mtNetCents = 0;
  const mtLines = [
    ":20:BENCHMT2000",
    ":25:NL91INGB0004171643",
    ":60F:C261201EUR500000,00"
  ];
  for (let i = 1; i <= mtCount; i++) {
    const isCredit = i % 4 === 0;
    const cents = 500 + (i % 89) * 17;
    mtNetCents += isCredit ? cents : -cents;
    const amtDe = `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, "0")}`;
    const day = String(((i - 1) % 28) + 1).padStart(2, "0");
    mtLines.push(`:61:2612${day}12${day}${isCredit ? "CR" : "DR"}${amtDe}NTRFREF${i}`);
    mtLines.push(`:86:166?00SEPA?20SVWZ+Bench Invoice ${i}?31DE55500700100920123400?32Partner ${i}`);
  }
  const mtClosing = 50000000 + mtNetCents;
  const fmtDe = (c) => `${Math.floor(Math.abs(c) / 100)},${String(Math.abs(c) % 100).padStart(2, "0")}`;
  mtLines.push(`:62F:${mtClosing < 0 ? "D" : "C"}261228EUR${fmtDe(mtClosing)}`);
  mtLines.push("-");
  const mtText = mtLines.join("\n");

  const t0 = performance.now();
  const camtStmt = parseCamt("bench_5000.xml", camtXml);
  const t1 = performance.now();
  const mtStmt = parseMt940("bench_2000.sta", mtText);
  const t2 = performance.now();
  const xlsx = exportStatementsToXlsx([camtStmt, mtStmt]);
  const t3 = performance.now();
  const datevCsv = exportTransactionsToCsv([...camtStmt.transactions, ...mtStmt.transactions], "datev_extf");
  const t4 = performance.now();

  const totalMs = t4 - t0;
  const mem = process.memoryUsage();
  const rssMb = (mem.rss / 1024 / 1024).toFixed(1);
  const heapMb = (mem.heapUsed / 1024 / 1024).toFixed(1);

  console.log("=== BankXML Local Stress Benchmark (7,000 tx) ===");
  console.log(`CAMT.053 (5,000 tx): ${(t1 - t0).toFixed(1)} ms | status=${camtStmt.audit.status} | delta=${camtStmt.audit.deltaCents}`);
  console.log(`MT940    (2,000 tx): ${(t2 - t1).toFixed(1)} ms | status=${mtStmt.audit.status} | delta=${mtStmt.audit.deltaCents}`);
  console.log(`XLSX export (2 sheets): ${(t3 - t2).toFixed(1)} ms | size=${(xlsx.byteLength / 1024).toFixed(1)} KB`);
  console.log(`DATEV CSV (7,000 rows): ${(t4 - t3).toFixed(1)} ms | size=${(datevCsv.length / 1024).toFixed(1)} KB`);
  console.log(`Total elapsed: ${totalMs.toFixed(1)} ms | Peak RSS: ${rssMb} MB | Heap: ${heapMb} MB`);

  if (
    camtStmt.transactions.length !== camtCount ||
    mtStmt.transactions.length !== mtCount ||
    camtStmt.audit.status !== "MATCH" ||
    mtStmt.audit.status !== "MATCH" ||
    camtStmt.audit.deltaCents !== 0 ||
    mtStmt.audit.deltaCents !== 0 ||
    totalMs >= 3000
  ) {
    console.error("BENCHMARK_FAIL");
    process.exit(1);
  }
  console.log("BENCHMARK_PASS");
} finally {
  rmSync(tmpDir, { recursive: true, force: true });
}
