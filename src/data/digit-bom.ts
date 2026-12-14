import sheetCsv from "./sources/model-digit-lookup.csv?raw";
import { parseDigitSheet, type DigitConfig } from "./digit-sheet";

export type { DigitConfig, DigitLine } from "./digit-sheet";

/** Digit parts per model, read from src/data/sources/model-digit-lookup.csv. */
export const digitSheet = parseDigitSheet(sheetCsv);

/**
 * Models the digit sheet doesn't list yet. These two lines are carried over
 * from the earlier generated data and are NOT verified against the sheet;
 * the model page labels them as such. Delete an entry once the model is added
 * to the CSV.
 */
const notInSheet: Record<string, DigitConfig[]> = {
  LX3050: [{ name: "Red", lines: [{ qty: 2, part: "563-20-1416", description: "24IN FULL DIGIT, RED" }] }],
  LX3070: [
    {
      name: "Red",
      lines: [
        { qty: 2, part: "563-20-1632", description: "30IN DIGIT TOP BOARD, RED" },
        { qty: 2, part: "563-20-1625", description: "30IN DIGIT MIDDLE BOARD, RED" },
        { qty: 2, part: "563-20-1612", description: "30IN DIGIT BOTTOM BOARD, RED" },
      ],
    },
  ],
};

export type ModelDigits = { configs: DigitConfig[]; fromSheet: boolean };

export function digitsFor(modelId: string): ModelDigits {
  const fromSheet = digitSheet[modelId];
  if (fromSheet) return { configs: fromSheet, fromSheet: true };
  return { configs: notInSheet[modelId] ?? [], fromSheet: false };
}

/** Every digit line across all models and configurations. */
export function allDigitLines(): { modelId: string; config: string; part: string; description: string; qty: number | null }[] {
  const out: ReturnType<typeof allDigitLines> = [];
  for (const source of [digitSheet, notInSheet]) {
    for (const [modelId, configs] of Object.entries(source)) {
      if (source === notInSheet && digitSheet[modelId]) continue;
      for (const c of configs) for (const l of c.lines) out.push({ modelId, config: c.name, ...l });
    }
  }
  return out;
}
