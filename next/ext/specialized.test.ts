// The engine specialized over Allegretto's whole grammar reads as the engine does.
//
// Whose: the kernel stream (lane R). Step 3 of the engine proposal of chunk K16
// of docs/plans/book-pass.md section 7. The comparison is
// next/ext/specialized.ts.
//
// Both readers over every `.alg` under next/ take most of an hour: too long
// for a run of the suite. So the suite compares a part: texts that are read,
// one that no reading goes on in, and one the engine refuses for its line
// `use`. The whole is compared by
//
//   npx tsx next/ext/specialized.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { readByBoth } from "./specialized.js";

// This test runs on the machine alone, as next/ext/readers.test.ts does: the engine outgrows the host's stack
// on the reference kernel.

const PART = [
  "next/corpus/allegretto/m3/module-empty/empty.alg",
  "next/corpus/allegretto/m3/module-recursive/math.alg",
  "next/corpus/allegretto/m3/structure.alg",
  "next/corpus/allegretto/m3/multiline.alg",
  "next/corpus/allegretto/m3/parse-error.alg",
  "next/ext/examples/uses.main.alg",
];

test("the engine specialized over Allegretto's whole grammar gives the engine's line for each text of a part, in no more steps", (t) => {
  const all = readByBoth(PART.map((f) => fs.readFileSync(f, "utf8")));
  let [engine, made, trees, none] = [0, 0, 0, 0];
  all.each.forEach((c, i) => {
    assert.equal(c.made, c.engine, PART[i]);
    assert.ok(c.madeSteps <= c.engineSteps, `${PART[i]}: ${c.madeSteps} steps where the engine takes ${c.engineSteps}`);
    engine += c.engineSteps;
    made += c.madeSteps;
    if (c.engine.startsWith("(module")) trees++;
    else none++;
  });
  t.diagnostic(`${PART.length} texts: ${made} steps where the engine takes ${engine}; ${all.specializing} to specialize`);
  // The part holds both: a text that is read, and a text that gives no tree.
  assert.ok(trees >= 4 && none >= 2, `${trees} trees, ${none} without`);
});
