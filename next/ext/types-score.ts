// The types score: how many pins of the present tree's programs hold on the new kernel.
//
// Whose: the kernel stream (lane R). The oracle of the fourth harness-decided
// trial: each program of
// the slice is run as it is written, in the usual configuration of the
// standard language (next/ext/standard/configuration.ts), and each line it
// prints is compared with the `// expect:` pin at the same place.
//
//   npx tsx next/ext/types-score.ts            every program: pins held, how it ended, steps
//   npx tsx next/ext/types-score.ts <file>...  the programs named
//
// A pin holds where the line printed at its place is the line pinned. A
// program that is refused prints nothing; one refuted on the way holds the
// pins before the refusal. Steps are recorded and are no gate.

import * as fs from "node:fs";
import { runStandard } from "./standard/configuration.js";

/** The programs of the slice, smallest need first. */
export const PROGRAMS: readonly string[] = ["next/corpus/programs/tests/logical.alg", "next/corpus/programs/tests/types.alg", "next/corpus/programs/tests/dot-access.alg", "next/corpus/programs/tests/objects.alg", "next/corpus/programs/tests/arrays.alg"];

/** One program's score. */
export interface Scored {
  readonly file: string;
  readonly pins: number;
  readonly held: number;
  /** Lines printed beyond the pins, or short of them: 0 where the program printed as many lines as it pins. */
  readonly lines: number;
  /** Why the program did not run whole: a finding, or the reason it was refuted. */
  readonly ended?: string;
  readonly steps: number;
}

/** The lines a program pins, in order: every `// expect:` comment, alone on a line or after code. */
export const pinsOf = (text: string): string[] => [...text.matchAll(/\/\/ expect: (.*)$/gm)].map((m) => m[1]);

/** Runs one program and compares what it printed with its pins. */
export function scored(file: string): Scored {
  const pins = pinsOf(fs.readFileSync(file, "utf8"));
  const r = runStandard(file);
  const ended = r.findings.length > 0 ? r.findings[0] : r.refuted;
  return { file, pins: pins.length, held: pins.filter((p, i) => r.lines[i] === p).length, lines: r.lines.length, steps: r.steps, ...(ended === undefined ? {} : { ended }) };
}

if (process.argv[1] !== undefined && import.meta.url === new URL(`file://${fs.realpathSync(process.argv[1])}`).href) {
  const asked = process.argv.slice(2);
  const all = (asked.length > 0 ? asked : PROGRAMS).map(scored);
  for (const s of all) console.log(`${String(s.held).padStart(3)} of ${String(s.pins).padStart(3)}  ${String(s.steps).padStart(9)}  ${s.file}${s.ended === undefined ? (s.lines === s.pins ? "" : `  (${s.lines} lines printed)`) : `  (${s.ended})`}`);
  console.log(`types score: ${all.reduce((n, s) => n + s.held, 0)} of ${all.reduce((n, s) => n + s.pins, 0)} pins hold; ${all.reduce((n, s) => n + s.steps, 0)} steps`);
}
