import "./styles.css";
import { parseBankFile } from "./parsers/autoDetect";
import {
  decodeBankBytes,
  formatCents,
  parseDecimalToCents,
  type DateFormatHint,
  type ParsedStatement,
  type ParsedTransaction
} from "./parsers/types";
import { exportStatementsToXlsx } from "./exporters/xlsxExporter";
import {
  exportBatchZip,
  exportPerAccountZip,
  exportTransactionsToCsv,
  type CsvPreset
} from "./exporters/csvPresets";
import {
  exportToCamt053,
  exportToOfxDetailed,
  exportToQboDetailed,
  mapCsvRows,
  parseGenericCsv,
  type CsvColumnMap,
  type GenericCsvData,
  type ReverseAccountType
} from "./exporters/reverseExporter";
import { SAMPLE_BANK_PACK, SAMPLE_REVERSE_CSV } from "./samples/sampleFiles";

type TabId = "parse" | "reverse";
type ReverseFormat = "camt053" | "qbo" | "ofx";

interface AppState {
  activeTab: TabId;
  statements: ParsedStatement[];
  fileFilter: string;
  dirFilter: "ALL" | "CRDT" | "DBIT";
  searchQuery: string;
  lastExportPreview: { label: string; text: string } | null;
  toast: { message: string; level: "ok" | "warn" | "error" } | null;

  csvFileName: string;
  csvData: GenericCsvData | null;
  csvMap: CsvColumnMap;
  csvDateFormat: DateFormatHint;
  csvFlipSign: boolean;
  reverseFormat: ReverseFormat;
  reverseAccountType: ReverseAccountType;
  reverseIntuBid: string;
  reverseAccountId: string;
  reverseBankId: string;
  reverseCurrency: string;
  reverseOpeningBalance: string;
}

const state: AppState = {
  activeTab: "parse",
  statements: [],
  fileFilter: "ALL",
  dirFilter: "ALL",
  searchQuery: "",
  lastExportPreview: null,
  toast: null,

  csvFileName: "",
  csvData: null,
  csvMap: { date: -1, amount: -1, credit: -1, debit: -1, payee: -1, memo: -1, iban: -1, reference: -1 },
  csvDateFormat: "AUTO",
  csvFlipSign: false,
  reverseFormat: "qbo",
  reverseAccountType: "CHECKING",
  reverseIntuBid: "3000",
  reverseAccountId: "DE89370400440532013000",
  reverseBankId: "COBADEFFXXX",
  reverseCurrency: "EUR",
  reverseOpeningBalance: "10000.00"
};

let toastTimer: number | null = null;

function showToast(message: string, level: "ok" | "warn" | "error" = "ok"): void {
  state.toast = { message, level };
  if (toastTimer) window.clearTimeout(toastTimer);
  render();
  toastTimer = window.setTimeout(() => {
    state.toast = null;
    render();
  }, 5500);
}

function escapeHtml(s: string | number | undefined | null): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function getFilteredTransactions(): ParsedTransaction[] {
  const q = state.searchQuery.trim().toLowerCase();
  const rows: ParsedTransaction[] = [];
  for (const s of state.statements) {
    if (state.fileFilter !== "ALL" && s.fileName !== state.fileFilter) continue;
    for (const tx of s.transactions) {
      if (state.dirFilter !== "ALL" && tx.direction !== state.dirFilter) continue;
      if (q) {
        const hay = `${tx.counterpartyName} ${tx.counterpartyIban} ${tx.remittanceInfo} ${tx.endToEndId} ${tx.bookingDate}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      rows.push(tx);
    }
  }
  return rows;
}

function ingestBankFiles(
  files: Array<{ name: string; content: string; encoding?: "UTF-8" | "Windows-1252" }>,
  replace = false
): void {
  const next = replace ? [] : [...state.statements];
  const errors: string[] = [];
  let loadedStmtCount = 0;
  let win1252Count = 0;

  for (const f of files) {
    try {
      const parsedStmts = parseBankFile(f.name, f.content);
      for (const stmt of parsedStmts) {
        if (f.encoding) stmt.encoding = f.encoding;
        if (f.encoding === "Windows-1252") win1252Count += 1;
        const existingIdx = next.findIndex((s) => s.fileName === stmt.fileName);
        if (existingIdx >= 0) next[existingIdx] = stmt;
        else next.push(stmt);
        loadedStmtCount += 1;
      }
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
    }
  }

  state.statements = next;
  state.fileFilter = "ALL";
  state.lastExportPreview = null;
  if (errors.length > 0) {
    showToast(errors[0], "error");
  } else {
    const totalTx = next.reduce((acc, s) => acc + s.transactions.length, 0);
    const encNote = win1252Count > 0 ? ` · Win-1252 decoded` : "";
    showToast(`Parsed ${loadedStmtCount} statement(s) · ${totalTx} tx locally (0 bytes uploaded)${encNote}.`);
  }
  render();
}

function loadSampleBankPack(): void {
  ingestBankFiles(SAMPLE_BANK_PACK, true);
}

function loadSampleCsv(): void {
  state.csvFileName = "sample_bank_export.csv";
  const parsed = parseGenericCsv(SAMPLE_REVERSE_CSV);
  state.csvData = parsed;
  state.csvMap = { ...parsed.suggestedMap };
  state.csvDateFormat = "AUTO";
  state.csvFlipSign = false;
  showToast(`Loaded sample CSV (${parsed.rows.length} rows) with auto-detected mapping.`);
}

function generateReverseOutput(): {
  text: string;
  filename: string;
  mime: string;
  mappedCount: number;
  dedupedFitIds: number;
} {
  if (!state.csvData) {
    return { text: "", filename: "", mime: "text/plain", mappedCount: 0, dedupedFitIds: 0 };
  }
  const rows = mapCsvRows(state.csvData, state.csvMap, {
    dateFormat: state.csvDateFormat,
    flipSign: state.csvFlipSign
  });
  const openingBalanceCents = parseDecimalToCents(state.reverseOpeningBalance);
  const meta = {
    accountId: state.reverseAccountId.trim(),
    bankId: state.reverseBankId.trim(),
    currency: state.reverseCurrency.trim().toUpperCase() || "EUR",
    openingBalanceCents,
    accountType: state.reverseAccountType,
    intuBid: state.reverseIntuBid.trim() || "3000"
  };
  const base = (state.csvFileName || "statement").replace(/\.[^.]+$/, "");

  if (state.reverseFormat === "qbo") {
    const built = exportToQboDetailed(rows, meta);
    return {
      text: built.text,
      filename: `${base}${state.reverseAccountType === "CREDITCARD" ? "_cc" : ""}.qbo`,
      mime: "application/vnd.intu.qbo",
      mappedCount: rows.length,
      dedupedFitIds: built.dedupedFitIds
    };
  }
  if (state.reverseFormat === "ofx") {
    const built = exportToOfxDetailed(rows, meta);
    return {
      text: built.text,
      filename: `${base}.ofx`,
      mime: "application/x-ofx",
      mappedCount: rows.length,
      dedupedFitIds: built.dedupedFitIds
    };
  }
  return {
    text: exportToCamt053(rows, meta),
    filename: `${base}_camt053.xml`,
    mime: "application/xml",
    mappedCount: rows.length,
    dedupedFitIds: 0
  };
}

function handleCsvExport(preset: CsvPreset): void {
  const txs = getFilteredTransactions();
  if (txs.length === 0) return;

  const labelMap: Record<CsvPreset, string> = {
    standard: "Standard CSV",
    datev_extf: "DATEV EXTF Buchungsstapel (v700/21)",
    german_csv: "German CSV (;)",
    quickbooks: "QuickBooks 3-Col CSV",
    xero: "Xero Bank CSV"
  };

  const accounts = new Set(txs.map((t) => t.accountId || "UNKNOWN"));
  const currencies = new Set(txs.map((t) => (t.currency || "EUR").toUpperCase()));

  // Prevent merging multiple bank accounts or currencies into one corrupt accounting import
  if (accounts.size > 1 || currencies.size > 1) {
    const zipRes = exportPerAccountZip(txs, preset);
    const zipName = `BankXML_${preset}_PerAccount_${zipRes.fileCount}files.zip`;
    state.lastExportPreview = {
      label: `${labelMap[preset]} — split into ${zipRes.fileCount} files in ZIP (previewing ${zipRes.firstFileName})`,
      text: zipRes.firstCsvText.replace(/^\uFEFF/, "").split(/\r?\n/).slice(0, 9).join("\n")
    };
    downloadBlob(new Blob([toArrayBuffer(zipRes.bytes)], { type: "application/zip" }), zipName);
    showToast(
      `${accounts.size} accounts / ${currencies.size} currencies detected — exported per-account CSVs in ZIP to prevent mixed import.`,
      "warn"
    );
    return;
  }

  const csv = exportTransactionsToCsv(txs, preset);
  const fileName = `BankXML_${preset}_${txs.length}tx.csv`;
  state.lastExportPreview = {
    label: `${labelMap[preset]} (${txs.length} rows)`,
    text: csv.replace(/^\uFEFF/, "").split(/\r?\n/).slice(0, 9).join("\n")
  };
  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), fileName);
  showToast(`Exported ${fileName} locally.`);
}

function handleXlsxExport(): void {
  if (state.statements.length === 0) return;
  const bytes = exportStatementsToXlsx(state.statements);
  const fileName = `BankXML_AuditPack_${state.statements.length}stmts.xlsx`;
  downloadBlob(
    new Blob([toArrayBuffer(bytes)], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    }),
    fileName
  );
  showToast(`Exported ${fileName} (Transactions + Balance_Audit sheets).`);
}

function handleBatchZipExport(): void {
  if (state.statements.length === 0) return;
  const bytes = exportBatchZip(state.statements, "datev_extf");
  const fileName = `BankXML_DATEV_EXTF_Batch_${state.statements.length}files.zip`;
  downloadBlob(new Blob([toArrayBuffer(bytes)], { type: "application/zip" }), fileName);
  showToast(`Exported ${fileName} (${state.statements.length} DATEV EXTF files).`);
}

function renderAuditCard(stmt: ParsedStatement): string {
  const a = stmt.audit;
  const cardClass = a.status === "MATCH" ? "match" : a.status === "MISMATCH" ? "mismatch" : "no-bal";
  const batchCount = stmt.transactions.filter((t) => t.isBatchChild).length;

  const badgeHtml =
    a.status === "MATCH"
      ? `<span class="badge badge-match">✓ BALANCED (Δ ${escapeHtml(formatCents(0, stmt.currency))})</span>`
      : a.status === "MISMATCH"
      ? `<span class="badge badge-mismatch">⚠ MISMATCH (Δ ${escapeHtml(formatCents(a.deltaCents ?? 0, stmt.currency))})</span>`
      : `<span class="badge badge-info">ℹ LEDGERBAL ONLY</span>`;

  return `
    <div class="audit-card ${cardClass}">
      <div class="audit-title-row">
        <div class="audit-filename" title="${escapeHtml(stmt.fileName)}">${escapeHtml(stmt.fileName)}</div>
        ${badgeHtml}
      </div>
      <div class="audit-meta">
        <span class="badge badge-neutral">${escapeHtml(stmt.format)}</span>
        <span>${escapeHtml(stmt.schemaVersion)}</span>
        <span>· ${escapeHtml(stmt.accountId)}</span>
        <span>· ${stmt.transactions.length} tx</span>
        <span>· ${stmt.parseTimeMs} ms</span>
        ${stmt.encoding === "Windows-1252" ? `<span class="badge badge-neutral">Win-1252</span>` : ""}
        ${batchCount > 0 ? `<span class="badge badge-batch">Split-Batch: ${batchCount}</span>` : ""}
        ${a.pendingCount > 0 ? `<span class="badge badge-pdng">PDNG: ${a.pendingCount} excl.</span>` : ""}
      </div>
      <div class="audit-formula">${escapeHtml(a.formulaText)}</div>
    </div>
  `;
}

function renderParseTab(): string {
  const filtered = getFilteredTransactions();
  const hasData = state.statements.length > 0;
  const totalCount = state.statements.reduce((acc, s) => acc + s.transactions.length, 0);
  const balancedCount = state.statements.filter((s) => s.audit.status === "MATCH").length;

  const dropzoneHtml = `
    <div class="card compact-pad">
      <div id="bankDropzone" class="dropzone ${hasData ? "compact" : ""}">
        <div>
          <h3 class="dropzone-title">${
            hasData
              ? "Drop more bank statements to append to batch"
              : "Drop CAMT.053, CAMT.052/054, PAIN.001, MT940, OFX, QBO, or QFX files"
          }</h3>
          <p class="dropzone-desc">
            Zero-dependency deterministic parsing in local memory — zero PDF OCR, zero uploads, Windows-1252 safe, PDNG-aware balance audit.
          </p>
        </div>
        <div class="dropzone-actions">
          <input id="bankFileInput" type="file" multiple accept=".xml,.sta,.mt940,.m940,.940,.ofx,.qbo,.qfx,.txt" style="display:none" />
          <button id="btnSelectBankFiles" class="btn">Choose Files…</button>
          <button id="btnLoadSamplePack" class="btn btn-primary">⚡ Load 3-Bank Sample Pack</button>
          ${hasData ? `<button id="btnClearStatements" class="btn btn-ghost">Clear</button>` : ""}
        </div>
      </div>
      ${
        hasData
          ? ""
          : `
      <div class="feature-grid">
        <div class="feature-box">
          <h4>Split-Batch &amp; Multi-Stmt Audit</h4>
          <p>Unpacks nested <code>NtryDtls → TxDtls</code> batches, separates multi-<code>&lt;Stmt&gt;</code> XMLs, and excludes <code>PDNG</code> items from <code>CLBD</code> checks.</p>
        </div>
        <div class="feature-box">
          <h4>DE &amp; NL MT940 + Win-1252</h4>
          <p>Parses Sparkasse/Deutsche Bank <code>?20..?63</code> (GVC, SVWZ+, EREF+) &amp; ING <code>/NAME/</code> tags with automatic UTF-8 → Windows-1252 fallback.</p>
        </div>
        <div class="feature-box">
          <h4>Real DATEV EXTF &amp; Multi-Account Guard</h4>
          <p>Official 2-line <code>EXTF;700;21</code> header (<code>Konto 1200</code>: CRDT=<code>S</code>, DBIT=<code>H</code>), plus auto per-account ZIP splitting when accounts/currencies mix.</p>
        </div>
        <div class="feature-box">
          <h4>QBO Credit Card &amp; Safe FITIDs</h4>
          <p>Reverse-converts CSV to <code>.QBO</code> (14-digit <code>DTPOSTED</code>, Checking or <code>CCSTMTRS</code> Credit Card), <code>.OFX</code>, or <code>CAMT.053</code> with FITID deduplication.</p>
        </div>
      </div>
      <div class="native-bar">
        <span><strong>Why Native Mac App ($29.99 One-Time)?</strong> This browser preview verifies the engine — the sandboxed macOS app removes the OS network entitlement (auditable Air-Gap), adds Finder right-click / 100+ file folder batching, and handles 50 MB+ statements natively.</span>
      </div>`
      }
    </div>
  `;

  if (!hasData) return dropzoneHtml;

  const auditCards = state.statements.map(renderAuditCard).join("");
  const fileOptions = state.statements
    .map(
      (s) =>
        `<option value="${escapeHtml(s.fileName)}" ${
          state.fileFilter === s.fileName ? "selected" : ""
        }>${escapeHtml(s.fileName)} (${s.format})</option>`
    )
    .join("");

  const rowsHtml = filtered
    .slice(0, 500)
    .map((tx) => {
      const amtClass = tx.amountCents >= 0 ? "amt-pos" : "amt-neg";
      const amtText = formatCents(tx.amountCents, tx.currency);
      return `
        <tr>
          <td class="mono" style="white-space:nowrap">${escapeHtml(tx.bookingDate)}</td>
          <td>
            <span class="badge ${tx.direction === "CRDT" ? "badge-match" : "badge-neutral"}">${tx.direction}</span>
            ${tx.entryStatus === "PDNG" || tx.entryStatus === "INFO" ? `<span class="badge badge-pdng" style="margin-left:3px">${tx.entryStatus}</span>` : ""}
          </td>
          <td class="num-col ${amtClass}">${escapeHtml(amtText)}</td>
          <td>
            <strong>${escapeHtml(tx.counterpartyName || "—")}</strong>
            ${tx.isBatchChild ? `<span class="badge badge-batch" style="margin-left:5px">Batch</span>` : ""}
            ${tx.counterpartyIban ? `<div class="mono" style="color:var(--text-soft)">${escapeHtml(tx.counterpartyIban)}</div>` : ""}
          </td>
          <td class="truncate" title="${escapeHtml(tx.remittanceInfo)}">${escapeHtml(tx.remittanceInfo || "—")}</td>
          <td class="mono" style="color:var(--text-soft)">${escapeHtml(tx.endToEndId || "—")}</td>
          <td class="mono" style="color:var(--text-soft)">${escapeHtml(tx.sourceFormat)}</td>
        </tr>
      `;
    })
    .join("");

  const previewHtml = state.lastExportPreview
    ? `
      <div style="margin-top:10px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
          <strong style="font-size:11.5px;color:var(--text-muted)">Last Export Preview — ${escapeHtml(state.lastExportPreview.label)}</strong>
          <button id="btnClosePreview" class="btn btn-ghost" style="padding:2px 7px;font-size:11px;">Hide</button>
        </div>
        <pre class="preview-box" style="max-height:175px;">${escapeHtml(state.lastExportPreview.text)}</pre>
      </div>
    `
    : "";

  return `
    ${dropzoneHtml}
    <div class="audit-grid">${auditCards}</div>
    <div class="card compact-pad">
      <div class="toolbar-row">
        <div class="filter-controls">
          <input id="searchInput" class="input" style="min-width:215px;" type="text" placeholder="Search payee, IBAN, memo…" value="${escapeHtml(state.searchQuery)}" />
          <select id="fileFilter" class="select">
            <option value="ALL">All Statements (${state.statements.length})</option>
            ${fileOptions}
          </select>
          <select id="dirFilter" class="select">
            <option value="ALL" ${state.dirFilter === "ALL" ? "selected" : ""}>All Dir</option>
            <option value="CRDT" ${state.dirFilter === "CRDT" ? "selected" : ""}>Credits (+)</option>
            <option value="DBIT" ${state.dirFilter === "DBIT" ? "selected" : ""}>Debits (−)</option>
          </select>
        </div>
        <div class="export-controls">
          <button id="btnExportXlsx" class="btn btn-success">Excel (.xlsx)</button>
          <button id="btnExportDatevExtf" class="btn">DATEV EXTF</button>
          <button id="btnExportGermanCsv" class="btn">German CSV (;)</button>
          <button id="btnExportQboCsv" class="btn">QuickBooks CSV</button>
          <button id="btnExportXero" class="btn">Xero CSV</button>
          <button id="btnExportZip" class="btn">Batch ZIP</button>
        </div>
      </div>

      <div class="summary-strip">
        <span>Showing <strong>${filtered.length}</strong> of <strong>${totalCount}</strong> transactions</span>
        <span>·</span>
        <span>Audited Balanced: <strong>${balancedCount} / ${state.statements.filter((s) => s.audit.hasBalances).length}</strong></span>
        <span>·</span>
        <span>Zero-CVE XML Parser · <strong>0 bytes uploaded</strong></span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Dir</th>
              <th style="text-align:right">Amount</th>
              <th>Counterparty / IBAN</th>
              <th>Remittance Info</th>
              <th>Ref / FITID</th>
              <th>Format</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || `<tr><td colspan="7" style="text-align:center;color:var(--text-soft);padding:20px;">No matching transactions.</td></tr>`}
          </tbody>
        </table>
      </div>
      ${filtered.length > 500 ? `<p style="font-size:11px;color:var(--text-soft);margin:6px 0 0;">Displaying first 500 rows for smooth rendering. Exports include all ${filtered.length} rows.</p>` : ""}
      ${previewHtml}
    </div>
  `;
}

function renderColumnSelect(label: string, key: keyof CsvColumnMap): string {
  const headers = state.csvData?.headers ?? [];
  const options = [
    `<option value="-1" ${state.csvMap[key] === -1 ? "selected" : ""}>(None)</option>`,
    ...headers.map(
      (h, idx) =>
        `<option value="${idx}" ${state.csvMap[key] === idx ? "selected" : ""}>${escapeHtml(h)}</option>`
    )
  ].join("");

  return `
    <div class="field">
      <label>${escapeHtml(label)}</label>
      <select class="select map-select" data-map-key="${key}">
        ${options}
      </select>
    </div>
  `;
}

function renderReverseTab(): string {
  const hasCsv = state.csvData !== null;
  const output = hasCsv
    ? generateReverseOutput()
    : { text: "", filename: "", mime: "", mappedCount: 0, dedupedFitIds: 0 };

  return `
    <div class="card compact-pad">
      <div id="csvDropzone" class="dropzone ${hasCsv ? "compact" : ""}">
        <div>
          <h3 class="dropzone-title">${
            hasCsv
              ? `Loaded: ${escapeHtml(state.csvFileName)} (${state.csvData!.rows.length} rows, delimiter "${state.csvData!.delimiter === "\t" ? "\\t" : state.csvData!.delimiter}")`
              : "Reverse Convert CSV → QuickBooks (.QBO) / .OFX / ISO 20022 CAMT.053"
          }</h3>
          <p class="dropzone-desc">
            14-digit DTPOSTED timestamps, Checking or Credit Card (<code>CCSTMTRS</code>), FITID deduplication, date-order hint &amp; Flip Sign toggle.
          </p>
        </div>
        <div class="dropzone-actions">
          <input id="csvFileInput" type="file" accept=".csv,.tsv,.txt" style="display:none" />
          <button id="btnSelectCsvFile" class="btn">Choose CSV…</button>
          <button id="btnLoadSampleCsv" class="btn btn-primary">⚡ Load Sample Bank CSV</button>
        </div>
      </div>
    </div>

    ${
      !hasCsv
        ? ""
        : `
    <div class="reverse-grid">
      <div class="card rev-panel">
        <div class="section-label">
          <span>1. Column Mapping</span>
          <label class="check-row"><input id="chkFlipSign" type="checkbox" ${state.csvFlipSign ? "checked" : ""} /> Flip Sign (±)</label>
        </div>
        <div class="field-grid">
          ${renderColumnSelect("Date *", "date")}
          ${renderColumnSelect("Signed Amount", "amount")}
          ${renderColumnSelect("Credit (Opt)", "credit")}
          ${renderColumnSelect("Debit (Opt)", "debit")}
          ${renderColumnSelect("Payee / Name", "payee")}
          ${renderColumnSelect("Memo", "memo")}
          ${renderColumnSelect("IBAN (Opt)", "iban")}
          ${renderColumnSelect("Ref / FITID", "reference")}
        </div>

        <div class="section-label"><span>2. Account &amp; Format Options</span></div>
        <div class="field-grid">
          <div class="field">
            <label>Date Order</label>
            <select id="revDateFmt" class="select">
              <option value="AUTO" ${state.csvDateFormat === "AUTO" ? "selected" : ""}>Auto Detect</option>
              <option value="EU" ${state.csvDateFormat === "EU" ? "selected" : ""}>EU (DD/MM/YYYY)</option>
              <option value="US" ${state.csvDateFormat === "US" ? "selected" : ""}>US (MM/DD/YYYY)</option>
              <option value="ISO" ${state.csvDateFormat === "ISO" ? "selected" : ""}>ISO (YYYY-MM-DD)</option>
            </select>
          </div>
          <div class="field">
            <label>Account Type</label>
            <select id="revAcctType" class="select">
              <option value="CHECKING" ${state.reverseAccountType === "CHECKING" ? "selected" : ""}>Checking Bank</option>
              <option value="SAVINGS" ${state.reverseAccountType === "SAVINGS" ? "selected" : ""}>Savings Bank</option>
              <option value="CREDITCARD" ${state.reverseAccountType === "CREDITCARD" ? "selected" : ""}>Credit Card (CCSTMTRS)</option>
            </select>
          </div>
        </div>
        <div class="field-grid-3">
          <div class="field">
            <label>Account ID / IBAN</label>
            <input id="revAccountId" class="input mono" value="${escapeHtml(state.reverseAccountId)}" />
          </div>
          <div class="field">
            <label>BIC / BankID</label>
            <input id="revBankId" class="input mono" value="${escapeHtml(state.reverseBankId)}" />
          </div>
          <div class="field">
            <label>Ccy / BID</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
              <input id="revCurrency" class="input mono" maxlength="3" title="Currency" value="${escapeHtml(state.reverseCurrency)}" />
              <input id="revIntuBid" class="input mono" maxlength="6" title="INTU.BID (3000 = Wells Fargo)" value="${escapeHtml(state.reverseIntuBid)}" />
            </div>
          </div>
        </div>
        <div class="field">
          <label>Opening Balance (OPBD)</label>
          <input id="revOpening" class="input mono" value="${escapeHtml(state.reverseOpeningBalance)}" />
        </div>

        <div class="section-label"><span>3. Output Format &amp; Verify</span></div>
        <div class="segmented" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr);">
          <button class="seg-btn rev-fmt-btn ${state.reverseFormat === "camt053" ? "active" : ""}" data-fmt="camt053">CAMT.053</button>
          <button class="seg-btn rev-fmt-btn ${state.reverseFormat === "qbo" ? "active" : ""}" data-fmt="qbo">.QBO (QB)</button>
          <button class="seg-btn rev-fmt-btn ${state.reverseFormat === "ofx" ? "active" : ""}" data-fmt="ofx">.OFX</button>
        </div>

        <div class="rev-actions">
          <button id="btnDownloadReverse" class="btn btn-primary" style="justify-content:center;">
            Download ${escapeHtml(output.filename)}
          </button>
          <button id="btnVerifyRoundTrip" class="btn btn-success" style="justify-content:center;">
            ✓ Verify in Tab 1
          </button>
        </div>
      </div>

      <div class="card rev-panel">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div>
            <strong style="font-size:13px;">Live Output Preview</strong>
            <span class="mono" style="margin-left:6px;color:var(--text-soft);">${escapeHtml(output.filename)}</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            ${output.dedupedFitIds > 0 ? `<span class="badge badge-info">${output.dedupedFitIds} FITID deduped</span>` : ""}
            <span class="badge badge-match">${output.mappedCount} tx mapped</span>
          </div>
        </div>
        <pre class="preview-box">${escapeHtml(output.text)}</pre>
      </div>
    </div>`
    }
  `;
}

function bindEvents(): void {
  document.getElementById("tabParse")?.addEventListener("click", () => {
    state.activeTab = "parse";
    render();
  });
  document.getElementById("tabReverse")?.addEventListener("click", () => {
    state.activeTab = "reverse";
    render();
  });

  // Tab 1 events — use ArrayBuffer + decodeBankBytes for Windows-1252 safety
  const readBrowserFiles = async (fileList: File[]) => {
    return Promise.all(
      fileList.map(async (f) => {
        const buf = await f.arrayBuffer();
        const { text, encoding } = decodeBankBytes(buf);
        return { name: f.name, content: text, encoding };
      })
    );
  };

  const bankInput = document.getElementById("bankFileInput") as HTMLInputElement | null;
  document.getElementById("btnSelectBankFiles")?.addEventListener("click", () => bankInput?.click());
  bankInput?.addEventListener("change", async () => {
    if (!bankInput.files || bankInput.files.length === 0) return;
    ingestBankFiles(await readBrowserFiles(Array.from(bankInput.files)), false);
  });

  const bankDz = document.getElementById("bankDropzone");
  bankDz?.addEventListener("dragover", (e) => {
    e.preventDefault();
    bankDz.classList.add("dragover");
  });
  bankDz?.addEventListener("dragleave", () => bankDz.classList.remove("dragover"));
  bankDz?.addEventListener("drop", async (e) => {
    e.preventDefault();
    bankDz.classList.remove("dragover");
    const files = Array.from(e.dataTransfer?.files ?? []);
    if (files.length === 0) return;
    ingestBankFiles(await readBrowserFiles(files), false);
  });

  document.getElementById("btnLoadSamplePack")?.addEventListener("click", loadSampleBankPack);
  document.getElementById("btnClearStatements")?.addEventListener("click", () => {
    state.statements = [];
    state.lastExportPreview = null;
    render();
  });

  const searchInput = document.getElementById("searchInput") as HTMLInputElement | null;
  searchInput?.addEventListener("input", () => {
    state.searchQuery = searchInput.value;
    const cursor = searchInput.selectionStart;
    render();
    const el = document.getElementById("searchInput") as HTMLInputElement | null;
    if (el) {
      el.focus();
      if (cursor !== null) el.setSelectionRange(cursor, cursor);
    }
  });

  const fileFilter = document.getElementById("fileFilter") as HTMLSelectElement | null;
  fileFilter?.addEventListener("change", () => {
    state.fileFilter = fileFilter.value;
    render();
  });

  const dirFilter = document.getElementById("dirFilter") as HTMLSelectElement | null;
  dirFilter?.addEventListener("change", () => {
    state.dirFilter = dirFilter.value as AppState["dirFilter"];
    render();
  });

  document.getElementById("btnExportXlsx")?.addEventListener("click", handleXlsxExport);
  document.getElementById("btnExportDatevExtf")?.addEventListener("click", () => handleCsvExport("datev_extf"));
  document.getElementById("btnExportGermanCsv")?.addEventListener("click", () => handleCsvExport("german_csv"));
  document.getElementById("btnExportQboCsv")?.addEventListener("click", () => handleCsvExport("quickbooks"));
  document.getElementById("btnExportXero")?.addEventListener("click", () => handleCsvExport("xero"));
  document.getElementById("btnExportZip")?.addEventListener("click", handleBatchZipExport);
  document.getElementById("btnClosePreview")?.addEventListener("click", () => {
    state.lastExportPreview = null;
    render();
  });

  // Tab 2 events
  const loadCsvFile = async (f: File) => {
    const buf = await f.arrayBuffer();
    const { text } = decodeBankBytes(buf);
    state.csvFileName = f.name;
    const parsed = parseGenericCsv(text);
    state.csvData = parsed;
    state.csvMap = { ...parsed.suggestedMap };
    render();
  };

  const csvInput = document.getElementById("csvFileInput") as HTMLInputElement | null;
  document.getElementById("btnSelectCsvFile")?.addEventListener("click", () => csvInput?.click());
  csvInput?.addEventListener("change", async () => {
    const f = csvInput.files?.[0];
    if (f) await loadCsvFile(f);
  });

  const csvDz = document.getElementById("csvDropzone");
  csvDz?.addEventListener("dragover", (e) => {
    e.preventDefault();
    csvDz.classList.add("dragover");
  });
  csvDz?.addEventListener("dragleave", () => csvDz.classList.remove("dragover"));
  csvDz?.addEventListener("drop", async (e) => {
    e.preventDefault();
    csvDz.classList.remove("dragover");
    const f = e.dataTransfer?.files?.[0];
    if (f) await loadCsvFile(f);
  });

  document.getElementById("btnLoadSampleCsv")?.addEventListener("click", loadSampleCsv);

  document.querySelectorAll<HTMLSelectElement>(".map-select").forEach((sel) => {
    sel.addEventListener("change", () => {
      const key = sel.dataset.mapKey as keyof CsvColumnMap;
      state.csvMap[key] = Number(sel.value);
      render();
    });
  });

  document.getElementById("chkFlipSign")?.addEventListener("change", (e) => {
    state.csvFlipSign = (e.target as HTMLInputElement).checked;
    render();
  });
  document.getElementById("revDateFmt")?.addEventListener("change", (e) => {
    state.csvDateFormat = (e.target as HTMLSelectElement).value as DateFormatHint;
    render();
  });
  document.getElementById("revAcctType")?.addEventListener("change", (e) => {
    const nextType = (e.target as HTMLSelectElement).value as ReverseAccountType;
    state.reverseAccountType = nextType;
    if (
      nextType === "CREDITCARD" &&
      (state.reverseAccountId === "DE89370400440532013000" || !state.reverseAccountId.trim())
    ) {
      state.reverseAccountId = "4111-XXXX-XXXX-8842";
      state.reverseBankId = "";
      state.reverseCurrency = "USD";
      state.reverseIntuBid = "3000";
    } else if (
      nextType !== "CREDITCARD" &&
      state.reverseAccountId === "4111-XXXX-XXXX-8842"
    ) {
      state.reverseAccountId = "DE89370400440532013000";
      state.reverseBankId = "COBADEFFXXX";
      state.reverseCurrency = "EUR";
    }
    render();
  });
  document.getElementById("revAccountId")?.addEventListener("change", (e) => {
    state.reverseAccountId = (e.target as HTMLInputElement).value;
    render();
  });
  document.getElementById("revBankId")?.addEventListener("change", (e) => {
    state.reverseBankId = (e.target as HTMLInputElement).value;
    render();
  });
  document.getElementById("revCurrency")?.addEventListener("change", (e) => {
    state.reverseCurrency = (e.target as HTMLInputElement).value.toUpperCase();
    render();
  });
  document.getElementById("revIntuBid")?.addEventListener("change", (e) => {
    state.reverseIntuBid = (e.target as HTMLInputElement).value;
    render();
  });
  document.getElementById("revOpening")?.addEventListener("change", (e) => {
    state.reverseOpeningBalance = (e.target as HTMLInputElement).value;
    render();
  });

  document.querySelectorAll<HTMLButtonElement>(".rev-fmt-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.reverseFormat = btn.dataset.fmt as ReverseFormat;
      render();
    });
  });

  document.getElementById("btnDownloadReverse")?.addEventListener("click", () => {
    const out = generateReverseOutput();
    if (!out.text) return;
    downloadBlob(new Blob([out.text], { type: out.mime }), out.filename);
    showToast(`Downloaded ${out.filename} locally.`);
  });

  document.getElementById("btnVerifyRoundTrip")?.addEventListener("click", () => {
    const out = generateReverseOutput();
    if (!out.text) return;
    state.activeTab = "parse";
    ingestBankFiles([{ name: out.filename, content: out.text, encoding: "UTF-8" }], true);
  });
}

function render(): void {
  const root = document.getElementById("app");
  if (!root) return;

  const toastClass =
    state.toast?.level === "error"
      ? "error"
      : state.toast?.level === "warn"
      ? "warn"
      : "";

  root.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div class="brand-group">
          <div class="brand-icon">BX</div>
          <div>
            <h1 class="brand-title">BankXML Local</h1>
            <div class="brand-subtitle">CAMT.053 · MT940 · OFX · QBO Bidirectional Converter &amp; Balance Auditor</div>
          </div>
        </div>
        <div class="topbar-badges">
          <span class="pill pill-airgap">🔒 0-Byte Local · Air-Gapped (connect-src 'none')</span>
          <span class="pill pill-price">Mac App Store — $29.99 One-Time (No Subscription) Preview</span>
        </div>
      </header>

      <div class="tab-bar-wrap">
        <div class="segmented">
          <button id="tabParse" class="seg-btn ${state.activeTab === "parse" ? "active" : ""}">
            Parse &amp; Audit → Excel / DATEV EXTF / QBO
          </button>
          <button id="tabReverse" class="seg-btn ${state.activeTab === "reverse" ? "active" : ""}">
            Reverse Convert: CSV → QBO / OFX / CAMT.053
          </button>
        </div>
        ${
          state.toast
            ? `<div class="status-toast ${toastClass}" title="${escapeHtml(state.toast.message)}">${escapeHtml(state.toast.message)}</div>`
            : ""
        }
      </div>

      <main class="main-container">
        ${state.activeTab === "parse" ? renderParseTab() : renderReverseTab()}
      </main>

      <footer class="footer-note">
        Strict GDPR / Zero-Upload architecture: zero-CVE pure-TS XML parser, no servers, no PDF OCR, no tracking scripts. All parsing runs deterministically in local memory.
      </footer>
    </div>
  `;

  bindEvents();
}

render();
