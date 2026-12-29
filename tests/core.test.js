import test from "node:test";
import assert from "node:assert/strict";
import { convert } from "../core.js";
const page = [
  { text: "Title", height: 20, y: 90 },
  { text: "Parti-", height: 10, y: 70 },
  { text: "cles", height: 10, y: 58 },
];
test("reconstructs heading and split word", () =>
  assert.equal(
    convert([page], { from: 1, to: 1, heading: true, join: true }),
    "# Title\n\nParticles\n",
  ));
test("preserves page numbers", () =>
  assert.match(
    convert([[], page], { from: 2, to: 2, breaks: true }),
    /Page 2/,
  ));
test("rejects inverted range", () =>
  assert.throws(() => convert([page], { from: 2, to: 1 })));

test("preserves a compound at a line break when requested", () => {
  const lines = ["well-", "known"].map((text, i) => ({
    text,
    y: 20 - i * 10,
    height: 10,
  }));
  assert.equal(
    convert([lines], { from: 1, to: 1, join: true, hyphens: false }),
    "well-known\n",
  );
});
