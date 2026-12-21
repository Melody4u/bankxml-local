import { strToU8, zipSync } from "fflate";
import { centsToPlainDecimal, type ParsedStatement, type ParsedTransaction } from "../parsers/types";

export type CsvPreset = "standard" | "datev_extf" | "german_csv" | "quickbooks" | "xero";

function csvEscape(val: string | number | undefined | null, delim: string, quoteStrings = false): string {
  const s = String(val ?? "");
  if (quoteStrings) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  if (s.includes(delim) || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function isoToDeDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : iso;
}

function isoToUsDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[2]}/${m[3]}/${m[1]}` : iso;
}

function isoToDdmm(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}${m[2]}` : "";
}

function isoToCompact(iso: string): string {
  return iso.replace(/-/g, "").slice(0, 8);
}

/**
 * Exports transactions into strict accounting CSV presets:
 * - datev_extf: Official DATEV EXTF Buchungsstapel format (v700/21/13) with
 *   2-line header, Konto=1200 (SKR03 Bank), Gegenkonto=1590 (Durchlaufend),
 *   and bank-account double-entry polarity (CRDT = S / Soll, DBIT = H / Haben).
 * - german_csv: Honest generic German semicolon CSV for Excel / DATEV ASCII wizard.
 */
export function exportTransactionsToCsv(txs: ParsedTransaction[], preset: CsvPreset): string {
  const bom = "\uFEFF";

  if (preset === "datev_extf") {
    const d = ";";
    const dates = txs.map((t) => isoToCompact(t.bookingDate)).filter((s) => /^\d{8}$/.test(s)).sort();
    const minDate = dates[0] ?? "20261201";
    const maxDate = dates[dates.length - 1] ?? minDate;
    const wjBeginn = `${minDate.slice(0, 4)}0101`;
    const createdStamp = `${maxDate}120000000`;
    const currency = (txs[0]?.currency || "EUR").toUpperCase();

    // Line 1: Official DATEV EXTF metadata header (31 fields)
    const metaLine = [
      '"EXTF"',
      "700",
      "21",
      '"Buchungsstapel"',
      "13",
      createdStamp,
      "",
      '"BX"',
      '"BankXML"',
      "",
      "10001", // Beraternummer placeholder
      "10001", // Mandantennummer placeholder
      wjBeginn,
      "4", // Sachkontenlänge
      minDate,
      maxDate,
      '"BankXML Local Export"',
      "",
      "1",
      "0",
      "0",
      `"${currency}"`,
      "",
      "",
      "",
      "",
      '"03"', // SKR03
      "",
      "",
      "",
      ""
    ].join(d);

    // Line 2: Official Buchungsstapel column headers (primary 14 fields)
    const colLine = [
      "Umsatz (ohne Soll/Haben-Kz)",
      "Soll/Haben-Kz",
      "WKZ Umsatz",
      "Kurs",
      "Basis-Umsatz",
      "WKZ Basis-Umsatz",
      "Konto",
      "Gegenkonto (ohne BU-Schlüssel)",
      "BU-Schlüssel",
      "Belegdatum",
      "Belegfeld 1",
      "Belegfeld 2",
      "Skonto",
      "Buchungstext"
    ].join(d);

    // Line 3+: Double-entry postings on SKR03 Bank 1200 (CRDT -> S/Soll, DBIT -> H/Haben)
    const rows = txs.map((tx) => {
      const absCents = Math.abs(tx.amountCents);
      const sh = tx.amountCents >= 0 ? "S" : "H";
      const beleg1 = (tx.endToEndId || "").replace(/\s+/g, " ").trim().slice(0, 36);
      const text = [tx.counterpartyName, tx.remittanceInfo]
        .filter(Boolean)
        .join(" - ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 60);

      return [
        centsToPlainDecimal(absCents, ","),
        csvEscape(sh, d, true),
        csvEscape(tx.currency.toUpperCase(), d, true),
        "",
        "",
        "",
        "1200", // SKR03 Bank
        "1590", // SKR03 Durchlaufende Posten (placeholder for Steuerberater mapping)
        "",
        isoToDdmm(tx.bookingDate),
        csvEscape(beleg1, d, true),
        "",
        "",
        csvEscape(text, d, true)
      ].join(d);
    });

    return bom + [metaLine, colLine, ...rows].join("\r\n");
  }

  if (preset === "german_csv") {
    const d = ";";
    const header = [
      "Buchungstag",
      "Wertstellung",
      "Betrag",
      "Waehrung",
      "Auftraggeber/Empfaenger",
      "IBAN",
      "Verwendungszweck",
      "EndToEndId",
      "GVC",
      "Status"
    ].join(d);

    const rows = txs.map((tx) =>
      [
        isoToDeDate(tx.bookingDate),
        isoToDeDate(tx.valueDate),
        centsToPlainDecimal(tx.amountCents, ","),
        tx.currency,
        tx.counterpartyName,
        tx.counterpartyIban,
        tx.remittanceInfo,
        tx.endToEndId,
        tx.gvcCode ?? "",
        tx.entryStatus ?? "BOOK"
      ]
        .map((v) => csvEscape(v, d))
        .join(d)
    );
    return bom + [header, ...rows].join("\r\n");
  }

  if (preset === "quickbooks") {
    const d = ",";
    const header = ["Date", "Description", "Amount"].join(d);
    const rows = txs.map((tx) => {
      const desc = [tx.counterpartyName, tx.remittanceInfo].filter(Boolean).join(" - ");
      return [isoToUsDate(tx.bookingDate), desc, centsToPlainDecimal(tx.amountCents, ".")]
        .map((v) => csvEscape(v, d))
        .join(d);
    });
    return bom + [header, ...rows].join("\r\n");
  }

  if (preset === "xero") {
    const d = ",";
    const header = ["*Date", "*Amount", "Payee", "Description", "Reference", "Check Number"].join(d);
    const rows = txs.map((tx) =>
      [
        tx.bookingDate,
        centsToPlainDecimal(tx.amountCents, "."),
        tx.counterpartyName,
        tx.remittanceInfo,
        tx.endToEndId,
        ""
      ]
        .map((v) => csvEscape(v, d))
        .join(d)
    );
    return bom + [header, ...rows].join("\r\n");
  }

  const d = ",";
  const header = [
    "Booking Date",
    "Value Date",
    "Direction",
    "Amount",
    "Currency",
    "Counterparty",
    "IBAN",
    "Remittance Info",
    "EndToEndId",
    "Status",
    "Format",
    "Account",
    "Source File"
  ].join(d);

  const rows = txs.map((tx) =>
    [
      tx.bookingDate,
      tx.valueDate,
      tx.direction,
      centsToPlainDecimal(tx.amountCents, "."),
      tx.currency,
      tx.counterpartyName,
      tx.counterpartyIban,
      tx.remittanceInfo,
      tx.endToEndId,
      tx.entryStatus ?? "BOOK",
      tx.sourceFormat,
      tx.accountId,
      tx.sourceFile
    ]
      .map((v) => csvEscape(v, d))
      .join(d)
  );
  return bom + [header, ...rows].join("\r\n");
}

function safeFileSlug(s: string): string {
  return s.replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^_+|_+$/g, "") || "account";
}

/**
 * Exports per-account/currency CSV files into a single ZIP so different banks
 * or currencies are never merged into one broken accounting import file.
 */
export function exportPerAccountZip(txs: ParsedTransaction[], preset: CsvPreset): {
  bytes: Uint8Array;
  fileCount: number;
  firstFileName: string;
  firstCsvText: string;
} {
  const groups = new Map<string, ParsedTransaction[]>();
  for (const tx of txs) {
    const key = `${tx.accountId || "UNKNOWN"}__${(tx.currency || "EUR").toUpperCase()}`;
    const arr = groups.get(key);
    if (arr) arr.push(tx);
    else groups.set(key, [tx]);
  }

  const files: Record<string, Uint8Array> = {};
  let firstFileName = "";
  let firstCsvText = "";

  for (const [key, list] of groups.entries()) {
    const fname = `${safeFileSlug(key)}_${preset}.csv`;
    const csv = exportTransactionsToCsv(list, preset);
    files[fname] = strToU8(csv);
    if (!firstFileName) {
      firstFileName = fname;
      firstCsvText = csv;
    }
  }

  return {
    bytes: zipSync(files, { level: 6 }),
    fileCount: groups.size,
    firstFileName,
    firstCsvText
  };
}

export function exportBatchZip(statements: ParsedStatement[], preset: CsvPreset): Uint8Array {
  const files: Record<string, Uint8Array> = {};
  const used = new Set<string>();
  for (const s of statements) {
    const base = safeFileSlug(s.fileName.replace(/\.[^.]+$/, ""));
    let fname = `${base}_${preset}.csv`;
    let suffix = 2;
    while (used.has(fname)) {
      fname = `${base}_${suffix}_${preset}.csv`;
      suffix += 1;
    }
    used.add(fname);
    files[fname] = strToU8(exportTransactionsToCsv(s.transactions, preset));
  }
  return zipSync(files, { level: 6 });
}
