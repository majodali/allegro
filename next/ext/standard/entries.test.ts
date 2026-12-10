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
/** The guard against a specializing that runs away, for every program: half the steps `spec` gives, and a count of parts no program here comes near. */
const GUARD = { steps: 50_000, parts: 20_000 };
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
  // The run before the two measured makes one turn: what is paid once in a process is paid whatever the number of turns.
  const [, few, many] = [1, 100, 200].map((n) => ran(text(n)));
  return { steps: (many.steps - few.steps) / 100, printed: said(few), specializing: few.specializing };
};

interface Program {
  readonly name: string;
  readonly lines: readonly string[];
  /** Why the program specialized early does not answer, where it does not: the test of it is then one hoped for. */
  readonly earlyFails?: string;
  /** From its entry: the most of the steps as written a call may take. A tenth where not said. */
  readonly entry?: { readonly part: number };
}

// Found 2026-12-08 with this harness, and mended the same day: a function that calls a function already specialized,
// made of one with types, did not fit its budget. Numbers and arrays, specialized early, gave no function. The
// tests of the mend are in specialized.test.ts.

const PROGRAMS: readonly Program[] = [
  // Numbers: a function with types that calls another.
  { name: "numbers", lines: ["add(a: Int, b: Int): Int => a + b", "twice(a: Int, b: Int): Int => add(add(a, b), b)", "main(a: Int, b: Int): Int => twice(a, b) - b"] },
  // A type the program defines: a value made in the body and read in a function that claims it.
  { name: "shapes", lines: ["Sq = Type.define({side: Int})", "area(s: Sq): Int => s.side * s.side", "grow(s: Sq, n: Int): Sq => Sq(s.side + n)", "main(a: Int, b: Int): Int => a + area(grow(Sq(b), 0))"] },
  // An array written out with items that are not known, handed to a function that claims its elements.
  { name: "arrays", lines: ["total(xs: Array[Int]): Int => xs.reduce((s, x) => s + x, 0)", "main(a: Int, b: Int): Int => total([a, b, 0])"] },
  // A function that calls itself, as many times as an argument that is not known says.
  { name: "counted", lines: ["count(n: Int, acc: Int): Int => if n == 0 then acc else count(n - 1, acc + 1)", "main(a: Int, b: Int): Int => count(b, a)"], entry: { part: 0.4 } },
];

let floor: number | undefined;
const none = (): number => (floor ??= aCall([], "first").steps);
const row = (k: string, m: Measured): string => {
  const s = m.specializing;
  return `${k} ${m.steps - none()} steps a call${s === undefined ? "" : ` (specialize: ${s.calls} calls, ${s.steps} steps, ${s.instances} instances, ${s.parts} parts left, ${s.written} written)`}`;
};

// A program as written is measured once, for both of its tests.
const writtenOf = new Map<Program, Measured>();
const asWritten = (p: Program): Measured => {
  let m = writtenOf.get(p);
  if (m === undefined) writtenOf.set(p, (m = aCall([...p.lines, ENTRY], "entry")));
  return m;
};

for (const p of PROGRAMS) {
  test(`${p.name}: specialized from its entry, the program answers as written, in a small part of the steps`, (t) => {
    const written = asWritten(p);
    const entry = aCall([...p.lines, ENTRY, "fast = spec(entry)"], "fast");
    t.diagnostic(`${p.name}: ${row("written", written)}; ${row("entry", entry)}`);
    assert.equal(written.printed, '[["100"],[],null]');
    assert.equal(entry.printed, written.printed);
    // What `specialize` took is said where a run specialized, and not where it did not.
    assert.equal(written.specializing, undefined);
    assert.equal(entry.specializing?.calls, 1);
    // Until 2026-12-10 this asked that some instance was made too. Those were of the functions specialized where
    // they were made; a program whose every call is opened where it is written makes none.
    assert.ok((entry.specializing?.parts ?? 0) > 0, JSON.stringify(entry.specializing));
    // Measured 2026-12-08, steps a call as written and from the entry: numbers 611 and 21; shapes 1,355 and 21;
    // arrays 1,124 and 20. `specialize` took 6,612, 7,365 and 5,266 steps, made 80, 92 and 64 instances, and left
    // 33 or 34 parts: the count of one program differed by one between two runs. With the mend of the same day,
    // shapes and arrays leave 47. Counted, whose function calls itself: 771 and 345, 11,465 steps, 101 instances
    // and 5,225 parts. Each turn of it checks the claims of its parameters again, and that is left.
    // With a field fact across a call (the same day): counted takes 267 steps a call, in 17,000 steps of `specialize`.
    // With what an instance gives back (2026-12-09): counted takes 80 steps a call, in 25,864 steps of `specialize`,
    // and leaves 11,195 parts. Its bound on the share of the steps as written stays 0.4: the figure is told, not held.
    // With a function that calls itself (2026-12-09): 49 steps a call, in 18,511 steps of `specialize`, 8,012 parts left.
    // With a known answer as the value (2026-12-10): 33 steps a call, in 8,028 steps of `specialize`, 3,910 parts left, 81 written.
    // With a call of the function itself told by where it is written (2026-12-10): 31 steps a call, in 13,171 steps of `specialize`, 110 instances.
    // Ruled 2026-12-09: a bound on the steps to specialize and on the parts left is a guard against a specializing
    // that runs away, and one loose bound serves every program. Until then each program had its own (15,000 steps
    // and 100 parts; 20,000 and 8,000 for counted). The figures are reported, and the gain is the condition.
    t.diagnostic(`${p.name}: specialize took ${entry.specializing?.steps} steps and left ${entry.specializing?.parts} parts; ${entry.specializing?.written} are written out`);
    const most = { part: p.entry?.part ?? 0.1, parts: GUARD.parts, steps: GUARD.steps };
    assert.ok(entry.steps - none() < most.part * (written.steps - none()), `${entry.steps - none()} steps a call from the entry, ${written.steps - none()} as written`);
    assert.ok((entry.specializing?.steps ?? Infinity) < most.steps, `specialize took ${entry.specializing?.steps} steps`);
    assert.ok((entry.specializing?.parts ?? Infinity) < most.parts, `${entry.specializing?.parts} parts are left`);
    // The parts written out are told beside the parts left (2026-12-10): an instance put in place of its call, or
    // dropped, is not written. Measured then: numbers 33 left and 38 written, shapes 47 and 52, arrays 47 and 51,
    // counted 8,024 and 174. What is written is under the same guard, and is something.
    const out = entry.specializing?.written ?? 0;
    assert.ok(out > 0 && out < most.parts, `${out} parts are written out`);
  });

  test(`${p.name}: specialized early, and early and then from its entry, the program answers as written`, p.earlyFails === undefined ? {} : { todo: `hoped for; asks: ${p.earlyFails}` }, (t) => {
    const written = asWritten(p);
    const first = aCall([...early([...p.lines, ENTRY])], "entry");
    const both = aCall([...early([...p.lines, ENTRY]), "fast = spec(entry)"], "fast");
    t.diagnostic(`${p.name}: ${row("early", first)}; ${row("both", both)}`);
    assert.equal(first.printed, written.printed, "early");
    assert.equal(both.printed, written.printed, "both");
    // Measured 2026-12-08, steps a call early, and the steps all the specializations of the text took: numbers 21
    // and 45,207; shapes 21 and 32,395; arrays 20 and 52,181; counted 199 and 37,780. Until the mend of that day
    // numbers and arrays gave no function: a function over one already specialized did not fit its 100,000 steps.
    for (const m of [first, both]) {
      assert.ok(m.steps - none() < 0.5 * (written.steps - none()), `${m.steps - none()} steps a call specialized early, ${written.steps - none()} as written`);
      assert.ok((m.specializing?.steps ?? Infinity) < 80000, `the specializations took ${m.specializing?.steps} steps`);
    }
  });
}
