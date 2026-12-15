import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCsv, parseDigitSheet } from "./digit-sheet.ts";

const SHEET = readFileSync(new URL("./sources/model-digit-lookup.csv", import.meta.url), "utf8");

describe("parseCsv", () => {
  it("keeps commas inside quotes and handles CRLF", () => {
    assert.deepEqual(parseCsv('a,"b, c",d\r\n1,"say ""hi""",3\r\n'), [
      ["a", "b, c", "d"],
      ["1", 'say "hi"', "3"],
    ]);
  });
});

describe("parseDigitSheet", () => {
  it("groups rows by model and configuration, Red before Amber", () => {
    const sheet = parseDigitSheet(
      "model_number,configuration,digit_part_number,digit_description,quantity_per_digit_set\n" +
        'LX1,Amber,P2,"11IN, AMBER",5\nLX1,Red,P1,"11IN, RED",5\nLX2,Standard,P3,X,\n',
    );
    assert.deepEqual(
      sheet.LX1.map((c) => c.name),
      ["Red", "Amber"],
    );
    assert.deepEqual(sheet.LX1[0].lines, [{ part: "P1", description: "11IN, RED", qty: 5 }]);
    assert.equal(sheet.LX2[0].lines[0].qty, null, "a blank quantity stays visible as unknown");
  });

  it("rejects a sheet with a renamed column", () => {
    assert.throws(() => parseDigitSheet("model,configuration\nLX1,Red\n"), /model_number/);
  });

  it("reads the real sheet", () => {
    const sheet = parseDigitSheet(SHEET);
    const lines = Object.values(sheet).flatMap((cs) => cs.flatMap((c) => c.lines));
    assert.equal(Object.keys(sheet).length, 181);
    assert.equal(lines.length, 1243);
    for (const line of lines) assert.match(line.part, /^\d{3}-\d{2}-\d{4}$/, line.part);
    assert.deepEqual(
      sheet.LX1750.find((c) => c.name === "Red")?.lines.map((l) => [l.part, l.qty]),
      [
        ["563-20-1010", 31],
        ["563-20-1160", 1],
        ["563-20-1170", 1],
        ["563-20-1296", 5],
      ],
    );
  });
});
