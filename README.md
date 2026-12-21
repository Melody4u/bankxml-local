# BankXML Local

Air-gapped, zero-upload bidirectional converter and exact integer-cent balance auditor for structured bank files. Runs 100% locally in the browser with `CSP: connect-src 'none'`, zero servers, zero PDF OCR, and only one runtime dependency (`fflate`).

## Supported Formats

- **Parse & Audit (input):**
  - ISO 20022 `CAMT.053`, `CAMT.052`, `CAMT.054` (splits multi-`<Stmt>` XML files, expands `NtryDtls -> TxDtls` batches, excludes `PDNG`/`INFO` entries from `CLBD` checks)
  - ISO 20022 `PAIN.001` SEPA credit transfer initiation files
  - SWIFT `MT940` / `MT942` (German `?20..?63` subfields including `GVC`/`SVWZ+`/`EREF+`, Dutch `/NAME/`/`/IBAN/`/`/REMI/` tags, `UTF-8 -> Windows-1252` fallback for umlauts, `RC`/`RD` reversals, multi-block splitting)
  - `OFX`, `QBO`, `QFX` (both SGML 1.x and XML 2.x, Checking and Credit Card `<CCSTMTRS>`)
- **Export:**
  - Multi-sheet Excel (`.xlsx`: `Transactions` + `Balance_Audit`)
  - Official 2-line `DATEV EXTF Buchungsstapel` (`v700/21/13`, SKR03 Bank `1200`: `CRDT=S`, `DBIT=H`, `DDMM`)
  - Plain `German CSV (;)` for Excel / ASCII wizard imports
  - QuickBooks Online 3-column CSV, Xero CSV, standard CSV
  - Automatic per-account / per-currency `.zip` splitting when mixed statements are exported
- **Reverse Convert (CSV -> Bank Format):**
  - `.QBO` / `.OFX` (14-digit `DTPOSTED`, Checking / Savings / Credit Card `CCSTMTRS`, configurable `INTU.BID`, `EU`/`US`/`ISO` date order hint, `Flip Sign`, deterministic `FITID` deduplication)
  - Valid `camt.053.001.08` XML with computed `OPBD`/`CLBD` balances

## Security & Architecture

- **Custom XML Parser (`src/parsers/tinyXml.ts`):** Non-recursive stack-based TypeScript parser designed specifically for ISO 20022 messages. Ignores `<!DOCTYPE>` / XXE declarations, strips namespace prefixes, decodes entities, and preserves all leaf values as exact strings (`0` npm audit vulnerabilities).
- **Exact Integer-Cent Reconciliation:** Every balance audit (`OPBD + CRDT - DBIT = CLBD`) executes in signed integer cents to prevent IEEE-754 floating-point drift.
- **Zero-Network Bundle:** Enforced via `<meta http-equiv="Content-Security-Policy" content="... connect-src 'none'; ...">`. No CDNs, analytics, or external fonts.

## Benchmark

Measured with `npm run bench` (5,000 `CAMT.053` + 2,000 `MT940` transactions parsed, reconciled, and exported to 2-sheet `.xlsx` + `DATEV EXTF`):

- `CAMT.053` (5,000 tx): ~48 ms (`MATCH`, delta `0`)
- `MT940` (2,000 tx): ~8 ms (`MATCH`, delta `0`)
- 2-sheet `.xlsx` export: ~131 ms (~499 KB)
- `DATEV EXTF` CSV (7,000 rows): ~12 ms (~641 KB)
- Total elapsed: ~198 ms (Peak RSS ~168 MB, Heap ~43 MB)

## Local Development

```bash
npm install
npm test        # Vitest unit & round-trip suite (9 tests)
npm run bench   # 7,000-tx stress benchmark
npm run build   # Static bundle into dist/
npm run preview # Serve locally at http://127.0.0.1:8789/
```

## Status

This repository is an early local engine prototype built to validate workflow demand before packaging as a sandboxed native macOS utility (OS-level network entitlement removed, Finder batch folders, large-file native speed). Feedback on real-world bank dialect edge cases is welcome via Issues.
