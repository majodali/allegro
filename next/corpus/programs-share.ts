// The run of every program under next/corpus/allegretto/, dealt into shares.
//
// Each program is one test: the lines it prints, how it ends and what it
// yields are the ones its pins state. Reading a text of the standard
// language takes the engine about 65 ms a line, so the programs together
// take minutes. They are dealt into SHARES files, programs-<n>.test.ts, so
// the shares of the suite (next/tools/test-shard.ts) can run them side by
// side. The deal is by size: the programs longest first, each to the next
// share in turn. Every program is in exactly one share.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "fs";
import * as path from "path";
import { programFiles, runProgram } from "./allegretto.js";

/** How many shares the programs are dealt into. */
export const SHARES = 6;

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const text = (file: string): string => fs.readFileSync(path.join(ROOT, file), "utf8");

/** The programs of share `share`, from 1 to SHARES. */
export function shareOf(share: number, files: string[] = programFiles(ROOT), size: (file: string) => number = (f) => text(f).length): string[] {
  const dealt = [...files].sort((a, b) => size(b) - size(a) || (a < b ? -1 : 1));
  return dealt.filter((_, i) => i % SHARES === share - 1).sort();
}

/** Registers one test for each program of the share. */
export function programTests(share: number): void {
  for (const file of shareOf(share)) {
    test(`program ${file}: the lines it prints, how it ends, and what it yields`, async () => {
      const run = await runProgram(text(file), file);
      // A text the driver refuses has findings, and its end states one of them; any other has none.
      if (run.findings.length > 0) assert.match(run.pins.end ?? "", /^refused: /);
      assert.deepEqual(run.lines, run.pins.lines);
      assert.ok(run.pins.end !== undefined, "every program states how it ends");
      assert.equal(run.end, run.pins.end);
      if (run.pins.yields !== undefined) assert.deepEqual(run.yields, run.pins.yields);
      assert.deepEqual(run.problems, []);
    });
  }
}
