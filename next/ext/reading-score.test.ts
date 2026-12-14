// The engine's readings are the ones kept: the oracle of trial C, held by the suite.
//
// Whose: the kernel stream (lane R). Chunk C0 of
// docs/plans/harness-decided-trials.md section 11. next/ext/reading-score.ts
// reads each text of next/ext/reading/texts.json and writes what the
// engine gives as one text: every part of the tree, in its order, with
// every place, or the refusal with its words. A reading that loses a
// part, changes an order or moves a place differs from the one kept.
// Of fourteen faults put into the engine's own texts, on a copy of the
// tree, eleven were caught here. The other three are in parts neither
// language reads through, and the engine's own tests caught them
// (next/ext/ext.test.ts). The record of chunk C0 lists all fourteen.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { keptAt, listed, readings } from "./reading-score.js";

/** The files a worker of trial C may change: no text of the list is one. */
const BOUNDARY = ["engine", "grammar", "reader", "levels", "flat", "offside", "class", "map", "set", "names"].map((n) => `next/ext/lib/${n}.alg`);

test("the list of texts: each is there, none is a file trial C may change, and each has a tree kept", () => {
  const texts = listed();
  assert.ok(texts.length >= 30, `${texts.length} texts`);
  for (const t of texts) {
    assert.ok(fs.existsSync(t.file), t.file);
    assert.ok(!BOUNDARY.includes(t.file), `${t.file} is a file the trial may change`);
    assert.ok(fs.existsSync(keptAt(t)), `no tree kept for ${t.file} read as ${t.as}`);
  }
  // Both kinds of answer are in the list, and both languages.
  const kept = texts.map((t) => fs.readFileSync(keptAt(t), "utf8"));
  assert.ok(kept.filter((x) => x.startsWith("[\n failure: ")).length >= 8, "refusals");
  assert.ok(kept.filter((x) => x.startsWith("[\n headers: ")).length >= 18, "trees");
  assert.ok(texts.filter((t) => t.as === "standard").length >= 8, "texts read as the standard language");
  // No tree is kept for a text that left the list.
  const named = new Set(texts.map((t) => keptAt(t)));
  for (const f of fs.readdirSync("next/ext/reading/kept")) assert.ok(named.has(`next/ext/reading/kept/${f}`), `${f} is kept for no text of the list`);
});

test("every text of the list is read as it was: the tree, or the refusal, is the one kept", () => {
  const differing: string[] = [];
  for (const r of readings()) {
    const kept = fs.readFileSync(keptAt(r), "utf8");
    if (kept === r.given) continue;
    const [a, b] = [kept.split("\n"), r.given.split("\n")];
    const i = a.findIndex((line, n) => line !== b[n]);
    differing.push(`${r.file} read as ${r.as}, line ${i + 1}:\n  kept  ${(a[i] ?? "").slice(0, 300)}\n  given ${(b[i] ?? "").slice(0, 300)}`);
  }
  assert.deepEqual(differing, []);
});
