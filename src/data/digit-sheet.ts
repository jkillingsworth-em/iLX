/**
 * Reader for the model → digit part lookup sheet
 * (src/data/sources/model-digit-lookup.csv).
 *
 * The CSV is the source of truth for which digit boards each model uses. To
 * change a model's digits, edit the CSV; nothing here holds digit data.
 *
 * Columns: model_number, configuration, digit_part_number, digit_description,
 * quantity_per_digit_set. `configuration` is "Red" / "Amber" for outdoor
 * boards built in either color, "Standard" when there is one build, and
 * "One only" where the quantities are for a single unit (shot clocks).
 */

export type DigitLine = {
  part: string;
  description: string;
  /** null when the sheet leaves the quantity blank. */
  qty: number | null;
};

export type DigitConfig = {
  /** As written in the sheet: "Red", "Amber", "Standard", "One only"… */
  name: string;
  lines: DigitLine[];
};

export type DigitSheet = Record<string, DigitConfig[]>;

const COLUMNS = [
  "model_number",
  "configuration",
  "digit_part_number",
  "digit_description",
  "quantity_per_digit_set",
] as const;

/** Minimal RFC 4180 CSV: quoted fields, doubled quotes, CRLF or LF. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((f) => f.trim() !== ""));
}

/** Red first, then Amber, then anything else in sheet order. */
const CONFIG_ORDER = ["Red", "Amber"];

export function parseDigitSheet(text: string): DigitSheet {
  const [header, ...rows] = parseCsv(text.replace(/^\uFEFF/, ""));
  const index = COLUMNS.map((name) => {
    const at = header?.findIndex((h) => h.trim().toLowerCase() === name) ?? -1;
    if (at < 0) throw new Error(`Digit sheet is missing the "${name}" column`);
    return at;
  });

  const sheet: DigitSheet = {};
  for (const row of rows) {
    const [model, config, part, description, qtyText] = index.map((i) => (row[i] ?? "").trim());
    if (!model) continue;
    const id = model.toUpperCase();
    const qty = /^\d+$/.test(qtyText) ? Number(qtyText) : null;
    const configs = (sheet[id] ??= []);
    let entry = configs.find((c) => c.name === config);
    if (!entry) {
      entry = { name: config || "Standard", lines: [] };
      configs.push(entry);
    }
    entry.lines.push({ part, description, qty });
  }

  for (const configs of Object.values(sheet)) {
    configs.sort((a, b) => rank(a.name) - rank(b.name));
  }
  return sheet;
}

function rank(name: string): number {
  const i = CONFIG_ORDER.indexOf(name);
  return i < 0 ? CONFIG_ORDER.length : i;
}
