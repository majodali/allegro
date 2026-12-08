// One program specialized three ways: early, from its entry, and both.
//
// Whose: the kernel stream (lane R). The first step of the order of
// docs/records/book-pass/conforming-type.md section 8, ruled 2026-12-08:
// the counts, and the measure of the maintainer's hypothesis that every
// exact type is found on a path from an entry, so that specializing a
// function early adds nothing (docs/records/book-pass/claim-knowledge.md
// section 8).
//
// A harness for measuring, and no feature of a build. A program is a list
// of lines and the name of the function that is its entry. Four texts are
// made of it:
//
//   written   the lines as they are
//   early     each function specialized by itself, knowing nothing of its
//             arguments, and bound to its name; a function that calls
//             another calls the one specialized
//   entry     the lines as they are, and the entry specialized
//   both      early, and then the entry specialized
//
// The entry stands for the code under an effect: it is handed two values
// nothing is known of, writes the type `Int` on each, and calls the
// program. So an exact type is known from the entry on, and of nothing
// before it. Steps for one call are measured as
// next/ext/standard/specialized.test.ts measures them.

import { test } from "node:test";
import assert from "node:assert/strict";
import { runFile, type Ran } from "../run.js";
import { HANDED, LANGUAGE } from "./configuration.js";

const MORE = ["spec(f) => specialize(f, 100000)", "import value", ""].join("\n");
const COMMON = ["first(a, b) => a", "turns(f, n, acc) => if n == 0 then acc else turns(f, n - 1, f(acc, 1))", ""].join("\n");
const ENTRY = "entry(a, b) => main(value.typed(a, Int), value.typed(b, Int))";

/** Each function of the lines specialized by itself and bound to its name. A function's calls of itself stay calls of the function as written. */
const early = (lines: readonly string[]): string[] =>
  lines.flatMap((line) => {
    const name = /^([a-z_][a-z_0-9]*)\(/.exec(line)?.[1];
    if (name === undefined) return [line];
    // The line printed asks for the function, so each is specialized where it is bound, before any that calls it.
    return [line.replace(new RegExp(`\\b${name}\\b`, "g"), `${name}__w`), `${name} = spec(${name}__w)`, `print(${name} instanceof Function)`];
  });

const ran = (text: string): Ran => runFile("entries/main.alg", (f) => (f === "entries/main.alg" ? text : undefined), {}, undefined, LANGUAGE, HANDED + MORE);
// What the turns printed is the last line: a text that specializes early prints a line for each function before it.
const said = (r: Ran): string => JSON.stringify([r.lines.slice(-1), r.findings, r.refuted]);

interface Measured {
  readonly steps: number;
  readonly printed: string;
  readonly specializing: NonNullable<Ran["specializing"]> | undefined;
}
/** The steps one call of `f` adds to a turn; what 100 turns printed; and what the run's specializations took. The text is run once before the two runs measured, as in specialized.test.ts. */
const aCall = (lines: readonly string[], f: string): Measured => {
  const text = (n: number): string => `${COMMON}${lines.join("\n")}\nprint(turns(${f}, ${n}, 0))\n`;
  const [, few, many] = [100, 100, 600].map((n) => ran(text(n)));
  return { steps: (many.steps - few.steps) / 500, printed: said(few), specializing: few.specializing };
};

interface Program {
  readonly name: string;
  readonly lines: readonly string[];
  /** Why the program specialized early does not answer, where it does not: the test of it is then one hoped for. */
  readonly earlyFails?: string;
}

// Found 2026-12-08 with this harness. A function that calls a function already specialized, made of one with
// types, is specialized in far more steps than its budget: `once(a, b) => fadd(a, b)` with `fadd = spec(add)` took
// 543,000 steps and left 466,000 parts, where `add` took 9,000 and the same program from its entry 6,600 and 34.
const OVER_A_SPECIALIZED = "a function that calls one already specialized, made of a function with types, does not fit its budget";

const PROGRAMS: readonly Program[] = [
  // Numbers: a function with types that calls another.
  { name: "numbers", lines: ["add(a: Int, b: Int): Int => a + b", "twice(a: Int, b: Int): Int => add(add(a, b), b)", "main(a: Int, b: Int): Int => twice(a, b) - b"], earlyFails: OVER_A_SPECIALIZED },
  // A type the program defines: a value made in the body and read in a function that claims it.
  { name: "shapes", lines: ["Sq = Type.define({side: Int})", "area(s: Sq): Int => s.side * s.side", "grow(s: Sq, n: Int): Sq => Sq(s.side + n)", "main(a: Int, b: Int): Int => a + area(grow(Sq(b), 0))"] },
  // An array written out with items that are not known, handed to a function that claims its elements.
  { name: "arrays", lines: ["total(xs: Array[Int]): Int => xs.reduce((s, x) => s + x, 0)", "main(a: Int, b: Int): Int => total([a, b, 0])"], earlyFails: OVER_A_SPECIALIZED },
];

let floor: number | undefined;
const none = (): number => (floor ??= aCall([], "first").steps);
const row = (k: string, m: Measured): string => {
  const s = m.specializing;
  return `${k} ${m.steps - none()} steps a call${s === undefined ? "" : ` (specialize: ${s.calls} calls, ${s.steps} steps, ${s.instances} instances, ${s.parts} parts)`}`;
};

for (const p of PROGRAMS) {
  test(`${p.name}: specialized from its entry, the program answers as written, in a small part of the steps`, (t) => {
    const written = aCall([...p.lines, ENTRY], "entry");
    const entry = aCall([...p.lines, ENTRY, "fast = spec(entry)"], "fast");
    t.diagnostic(`${p.name}: ${row("written", written)}; ${row("entry", entry)}`);
    assert.equal(written.printed, '[["100"],[],null]');
    assert.equal(entry.printed, written.printed);
    // What `specialize` took is said where a run specialized, and not where it did not.
    assert.equal(written.specializing, undefined);
    assert.equal(entry.specializing?.calls, 1);
    assert.ok((entry.specializing?.instances ?? 0) > 0 && (entry.specializing?.parts ?? 0) > 0, JSON.stringify(entry.specializing));
    // Measured 2026-12-08, steps a call as written and from the entry: numbers 611 and 21; shapes 1,355 and 21;
    // arrays 1,124 and 20. `specialize` took 6,612, 7,365 and 5,266 steps, made 80, 92 and 64 instances, and left
    // 33 or 34 parts: the count of one program differed by one between two runs.
    assert.ok(entry.steps - none() < 0.1 * (written.steps - none()), `${entry.steps - none()} steps a call from the entry, ${written.steps - none()} as written`);
    assert.ok((entry.specializing?.steps ?? Infinity) < 15000, `specialize took ${entry.specializing?.steps} steps`);
    assert.ok((entry.specializing?.parts ?? Infinity) < 100, `${entry.specializing?.parts} parts are left`);
  });

  test(`${p.name}: specialized early, and early and then from its entry, the program answers as written`, p.earlyFails === undefined ? {} : { todo: `hoped for; asks: ${p.earlyFails}` }, (t) => {
    const written = aCall([...p.lines, ENTRY], "entry");
    const first = aCall([...early([...p.lines, ENTRY])], "entry");
    const both = aCall([...early([...p.lines, ENTRY]), "fast = spec(entry)"], "fast");
    t.diagnostic(`${p.name}: ${row("early", first)}; ${row("both", both)}`);
    assert.equal(first.printed, written.printed, "early");
    assert.equal(both.printed, written.printed, "both");
  });
}
