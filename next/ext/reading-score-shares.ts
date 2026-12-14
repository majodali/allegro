// The readings of next/ext/reading-score.ts, held in shares: one test for each share, each in a test file of
// its own (next/ext/reading-score.test.ts and reading-score-2 to -4.test.ts), so that the shares run side by
// side. Together the shares are the whole list, each text in exactly one.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { keptAt, listed, readings, type Listed } from "./reading-score.js";

/** How many shares the list is read in. */
export const SHARES = 4;

/** The texts of one share: every fourth text of the list, from the share's own place. */
export const shareOf = (share: number, texts: readonly Listed[] = listed()): Listed[] => texts.filter((_, i) => i % SHARES === share);

/** Registers the test of one share: each of its texts is read as it was. */
export function heldAsKept(share: number): void {
  test(`every text of the list is read as it was: the tree, or the refusal, is the one kept (share ${share + 1} of ${SHARES})`, () => {
    const texts = shareOf(share);
    assert.ok(texts.length > 0, "a share holds a text");
    const differing: string[] = [];
    for (const r of readings(texts)) {
      const kept = fs.readFileSync(keptAt(r), "utf8");
      if (kept === r.given) continue;
      const [a, b] = [kept.split("\n"), r.given.split("\n")];
      const i = a.findIndex((line, n) => line !== b[n]);
      differing.push(`${r.file} read as ${r.as}, line ${i + 1}:\n  kept  ${(a[i] ?? "").slice(0, 300)}\n  given ${(b[i] ?? "").slice(0, 300)}`);
    }
    assert.deepEqual(differing, []);
  });
}
