export type BankFormat =
  | "CAMT.053"
  | "CAMT.052"
  | "CAMT.054"
  | "PAIN.001"
  | "MT940"
  | "MT942"
  | "OFX"
  | "QBO"
  | "QFX"
  | "CSV";

export type Direction = "CRDT" | "DBIT";

export type EntryStatus = "BOOK" | "PDNG" | "INFO";

export type AuditStatus = "MATCH" | "MISMATCH" | "NO_BALANCE_TAG";

export type DateFormatHint = "AUTO" | "EU" | "US" | "ISO";

export interface ParsedTransaction {
  id: string;
  sourceFile: string;
  sourceFormat: BankFormat;
  accountId: string;
  bookingDate: string; // YYYY-MM-DD
  valueDate: string; // YYYY-MM-DD
  amount: number; // signed decimal (display convenience)
  amountCents: number; // signed integer cents (authoritative)
  currency: string;
  direction: Direction;
  counterpartyName: string;
  counterpartyIban: string;
  remittanceInfo: string;
  endToEndId: string;
  gvcCode?: string;
  isBatchChild?: boolean;
  entryStatus?: EntryStatus;
}

export interface BalanceAudit {
  hasBalances: boolean;
  openingBalanceCents: number | null;
  closingBalanceCents: number | null;
  totalCreditsCents: number;
  totalDebitsCents: number; // positive magnitude
  computedClosingCents: number | null;
  deltaCents: number | null;
  pendingCount: number;
  status: AuditStatus;
  formulaText: string;
}

export interface ParsedStatement {
  fileName: string;
  format: BankFormat;
  schemaVersion: string;
  accountId: string;
  accountType?: "CHECKING" | "SAVINGS" | "CREDITCARD";
  bankId: string;
  currency: string;
  statementId: string;
  encoding?: "UTF-8" | "Windows-1252";
  transactions: ParsedTransaction[];
  audit: BalanceAudit;
  warnings: string[];
  parseTimeMs: number;
}

export function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

/**
 * Decode raw bank file bytes using strict UTF-8 first, falling back to
 * Windows-1252 (common for legacy German Sparkasse/Volksbank MT940 .sta files
 * containing ä, ö, ü, ß).
 */
export function decodeBankBytes(bytes: ArrayBuffer | Uint8Array): {
  text: string;
  encoding: "UTF-8" | "Windows-1252";
} {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  try {
    const utf8 = new TextDecoder("utf-8", { fatal: true });
    return { text: utf8.decode(view), encoding: "UTF-8" };
  } catch {
    const win1252 = new TextDecoder("windows-1252");
    return { text: win1252.decode(view), encoding: "Windows-1252" };
  }
}

/**
 * Parse a decimal string (EU "1.234,56" or US "1,234.56" or "-123.45")
 * into exact signed integer cents without IEEE-754 floating-point drift.
 */
export function parseDecimalToCents(raw: string | number | undefined | null): number {
  if (raw === undefined || raw === null) return 0;
  let s = String(raw).trim();
  if (!s) return 0;

  s = s.replace(/[A-Za-z€$£¥CHF\s\u00A0]/g, "");

  let negative = false;
  if (s.startsWith("(") && s.endsWith(")")) {
    negative = true;
    s = s.slice(1, -1);
  }
  if (s.startsWith("-")) {
    negative = !negative;
    s = s.slice(1);
  } else if (s.startsWith("+")) {
    s = s.slice(1);
  }
  if (s.endsWith("-")) {
    negative = !negative;
    s = s.slice(0, -1);
  }

  s = s.replace(/[^0-9.,]/g, "");
  if (!s) return 0;

  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  let normalized = s;

  if (lastComma > -1 && lastDot > -1) {
    if (lastComma > lastDot) {
      normalized = s.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = s.replace(/,/g, "");
    }
  } else if (lastComma > -1) {
    const parts = s.split(",");
    if (parts.length === 2 && parts[1].length <= 2) {
      normalized = `${parts[0]}.${parts[1]}`;
    } else if (parts.length === 2 && parts[1].length === 3 && parts[0].length >= 1) {
      normalized = `${parts[0]}${parts[1]}`;
    } else {
      normalized = s.replace(/,/g, "");
    }
  } else if (lastDot > -1) {
    const parts = s.split(".");
    if (parts.length > 2) {
      const last = parts.pop()!;
      normalized = last.length <= 2 ? `${parts.join("")}.${last}` : `${parts.join("")}${last}`;
    }
  }

  const [intPartRaw, fracPartRaw = ""] = normalized.split(".");
  const intPart = intPartRaw.replace(/^0+/, "") || "0";
  const paddedFrac = (fracPartRaw + "00").slice(0, 2);
  let cents = Number(intPart) * 100 + Number(paddedFrac);

  if (fracPartRaw.length > 2 && Number(fracPartRaw[2]) >= 5) {
    cents += 1;
  }

  if (!Number.isFinite(cents)) return 0;
  return negative && cents !== 0 ? -cents : cents;
}

export function centsToNumber(cents: number): number {
  return cents / 100;
}

export function centsToPlainDecimal(cents: number, decimalSep: "." | "," = "."): string {
  const neg = cents < 0;
  const abs = Math.abs(Math.trunc(cents));
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, "0");
  return `${neg ? "-" : ""}${whole}${decimalSep}${frac}`;
}

export function currencySymbol(currency: string): string {
  switch ((currency || "").toUpperCase()) {
    case "EUR":
      return "€";
    case "USD":
      return "$";
    case "GBP":
      return "£";
    case "CHF":
      return "CHF ";
    case "JPY":
      return "¥";
    default:
      return currency ? `${currency.toUpperCase()} ` : "";
  }
}

export function formatCents(
  cents: number,
  currency = "EUR",
  style: "en" | "de" = "en"
): string {
  const neg = cents < 0;
  const abs = Math.abs(Math.trunc(cents));
  const whole = String(Math.floor(abs / 100));
  const frac = String(abs % 100).padStart(2, "0");
  const thSep = style === "de" ? "." : ",";
  const decSep = style === "de" ? "," : ".";
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, thSep);
  const sym = currencySymbol(currency);
  return `${neg ? "-" : ""}${sym}${grouped}${decSep}${frac}`;
}

export function buildBalanceAudit(
  openingCents: number | null,
  closingCents: number | null,
  txs: ParsedTransaction[],
  currency: string
): BalanceAudit {
  let totalCreditsCents = 0;
  let totalDebitsCents = 0;
  let pendingCount = 0;

  for (const tx of txs) {
    if (tx.entryStatus === "PDNG" || tx.entryStatus === "INFO") {
      pendingCount += 1;
      continue;
    }
    if (tx.amountCents >= 0) {
      totalCreditsCents += tx.amountCents;
    } else {
      totalDebitsCents += Math.abs(tx.amountCents);
    }
  }

  const pendingNote = pendingCount > 0 ? ` · ${pendingCount} PDNG excl.` : "";

  if (openingCents !== null && closingCents !== null) {
    const computedClosingCents = openingCents + totalCreditsCents - totalDebitsCents;
    const deltaCents = closingCents - computedClosingCents;
    const status: AuditStatus = deltaCents === 0 ? "MATCH" : "MISMATCH";
    const formulaText = `OPBD ${formatCents(openingCents, currency)} + CRDT ${formatCents(
      totalCreditsCents,
      currency
    )} − DBIT ${formatCents(totalDebitsCents, currency)} = ${formatCents(
      computedClosingCents,
      currency
    )} (CLBD ${formatCents(closingCents, currency)}, Δ ${formatCents(deltaCents, currency)})${pendingNote}`;

    return {
      hasBalances: true,
      openingBalanceCents: openingCents,
      closingBalanceCents: closingCents,
      totalCreditsCents,
      totalDebitsCents,
      computedClosingCents,
      deltaCents,
      pendingCount,
      status,
      formulaText
    };
  }

  const closingLabel =
    closingCents !== null ? ` · LEDGERBAL ${formatCents(closingCents, currency)}` : "";
  return {
    hasBalances: false,
    openingBalanceCents: openingCents,
    closingBalanceCents: closingCents,
    totalCreditsCents,
    totalDebitsCents,
    computedClosingCents: null,
    deltaCents: null,
    pendingCount,
    status: "NO_BALANCE_TAG",
    formulaText: `CRDT ${formatCents(totalCreditsCents, currency)} − DBIT ${formatCents(
      totalDebitsCents,
      currency
    )}${closingLabel}${pendingNote}`
  };
}

export function normalizeIsoDate(
  raw: string | undefined | null,
  hint: DateFormatHint = "AUTO"
): string {
  if (!raw) return "";
  const s = String(raw).trim();

  // YYYY-MM-DD or ISO datetime
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;

  // YYYYMMDD...
  const compactMatch = s.match(/^(\d{4})(\d{2})(\d{2})/);
  if (compactMatch) return `${compactMatch[1]}-${compactMatch[2]}-${compactMatch[3]}`;

  // DD.MM.YYYY (German/EU)
  const deMatch = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (deMatch) {
    return `${deMatch[3]}-${deMatch[2].padStart(2, "0")}-${deMatch[1].padStart(2, "0")}`;
  }

  // Slash dates: DD/MM/YYYY vs MM/DD/YYYY
  const slashMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (slashMatch) {
    const a = Number(slashMatch[1]);
    const b = Number(slashMatch[2]);
    const year = slashMatch[3];
    if (hint === "EU" || (hint === "AUTO" && a > 12 && b <= 12)) {
      return `${year}-${String(b).padStart(2, "0")}-${String(a).padStart(2, "0")}`;
    }
    return `${year}-${String(a).padStart(2, "0")}-${String(b).padStart(2, "0")}`;
  }

  // Dash DD-MM-YYYY or MM-DD-YYYY
  const dashMatch = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/);
  if (dashMatch) {
    const a = Number(dashMatch[1]);
    const b = Number(dashMatch[2]);
    const year = dashMatch[3];
    if (hint === "US" || (hint === "AUTO" && b > 12 && a <= 12)) {
      return `${year}-${String(a).padStart(2, "0")}-${String(b).padStart(2, "0")}`;
    }
    return `${year}-${String(b).padStart(2, "0")}-${String(a).padStart(2, "0")}`;
  }

  return s;
}
