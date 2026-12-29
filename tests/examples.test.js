import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { readPages } from "../extract.js";
import { convert, tableRuns } from "../core.js";

const cases = {
  invoice: { tables: true },
  labels: { tables: true },
  running: { trimEdges: true },
  verse: { join: false },
  steps: {},
  compound: {},
  split: { hyphens: true },
  paragraphs: {},
  log: {},
};

for (const [name, settings] of Object.entries(cases)) {
  test("extract " + name + ".pdf", async () => {
    const path = (ext) => new URL("../examples/" + name + ext, import.meta.url);
    const file = new Blob([readFileSync(path(".pdf"))]);
    const pages = await readPages(file, () => {}, getDocument);
    const aligned = pages.flatMap((lines, i) =>
      tableRuns(lines).length ? [i + 1] : [],
    );
    assert.deepEqual(aligned, settings.tables || name === "log" ? [1] : []);
    const actual = convert(pages, {
      from: 1,
      to: pages.length,
      heading: true,
      breaks: true,
      join: true,
      hyphens: false,
      rawPages: new Set(aligned),
      ...settings,
    });
    assert.equal(actual, readFileSync(path(".md"), "utf8"));
  });
}

test("a column cannot switch alignment between rows", () => {
  const lines = [[140, 180], [140, 160], [120, 180]].map(([x, end], i) => ({
    height: 12,
    y: 100 - i * 16,
    cells: [{ x: 28, end: 65 }, { x, end }],
  }));
  assert.deepEqual(tableRuns(lines), []);
});
