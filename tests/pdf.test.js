import test from "node:test";
import assert from "node:assert/strict";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { readFileSync } from "node:fs";
import { readPages } from "../extract.js";
import { convert, tableRuns } from "../core.js";
test("real PDF extraction preserves the table on page two with a local override", async () => {
  const load = (name) => readFileSync(new URL("../" + name, import.meta.url));
  const pages = await readPages(
    new Blob([load("field-notes.pdf")]),
    () => {},
    getDocument,
  );
  const opts = {
    from: 1,
    to: 2,
    heading: true,
    breaks: true,
    join: true,
    hyphens: false,
  };
  assert.deepEqual(
    pages.map((x) => tableRuns(x).length),
    [0, 1],
  );
  const table = convert(pages, { ...opts, tables: true, trimEdges: true });
  assert.match(table, /\| 08:00 \| Inner \| 12\.8 \|/);
  assert.doesNotMatch(table, /TIDAL POOLS/);
  assert.match(table, /North wall/);
  assert.equal(
    convert(pages, { ...opts, rawPages: new Set([2]) }),
    load("expected.md").toString(),
  );
  assert.match(convert(pages, opts), /12\.3 08:00/);
  assert.match(
    convert(pages, { ...opts, from: 2, rawPages: new Set([2]) }),
    /12\.3\n08:00/,
  );
});
