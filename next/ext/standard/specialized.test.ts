// What `specialize` makes of a function of the standard language.
//
// Whose: the kernel stream (lane R). The first step of
// docs/records/book-pass/one-evaluation-proposal.md, ruled 2026-12-04:
// a claim that holds is knowledge. Its tests on small programs are in
// next/ext/specialize.test.ts; these hold what it and two rules found
// beside it do for a function with types.
//
// Each text is read in the usual configuration with three lines more
// handed: `spec`, which specializes; `narrowed`, a function with types
// written out by hand that writes each parameter's type on it after
// claiming it; and `turns`, which calls a function of two arguments a
// number of times. Steps for one call are the difference between 600
// turns and 100, over 500.

import { test } from "node:test";
import assert from "node:assert/strict";
import { runFile, type Ran } from "../run.js";
import { HANDED, LANGUAGE } from "./configuration.js";

const MORE = [
  "spec(f) => specialize(f, 100000)",
  "import value",
  "narrowed(a, b) => then(claim(standard.conforms(a, Int)), then(claim(standard.conforms(b, Int)), standard.returning(Int, standard.applied(`add, [value.typed(a, Int), value.typed(b, Int)]))))",
  // The shape a parameter's form writes, with no type written on the value: the claim, and the body as a function written in place.
  "unnarrowed(a, b) => then(claim(standard.conforms(a, Int)), (x => standard.applied(`add, [x, b]))(a))",
  "",
].join("\n");
const TEXT = ["add(a: Int, b: Int): Int => a + b", "first(a, b) => a", "turns(f, n, acc) => if n == 0 then acc else turns(f, n - 1, f(acc, 1))", ""].join("\n");
const ran = (lines: string): Ran => runFile("specialized/main.alg", (f) => (f === "specialized/main.alg" ? TEXT + lines : undefined), {}, undefined, LANGUAGE, HANDED + MORE);
const said = (r: Ran): string => JSON.stringify([r.lines, r.findings, r.refuted]);
// What is loaded or worked out once for a process is counted in the run that first needs it: the first run of a
// process takes about 350,000 steps more than the same run made again (measured 2026-12-06: 582,398 steps, then
// 232,291 each time). A difference between two runs must not have that between them, so the text is run once
// before the two runs that are measured. Without it the test of steps below, run by itself, measured 1,223 steps
// a call for 281.
/** The steps one call of `f` adds to a turn, and what 100 turns printed. `before` is bound first. */
const aCall = (before: string, f: string): { steps: number; printed: string } => {
  const [, few, many] = [100, 100, 600].map((n) => ran(`${before}print(turns(${f}, ${n}, 0))\n`));
  return { steps: (many.steps - few.steps) / 500, printed: said(few) };
};

// This test is first: what it holds shows only where the specialization is the first thing in the process to
// read the members of a type.
test("a function specialized with no type written on its parameter ends, and leaves a later run as it was", () => {
  // Two mends of 2026-12-08 (docs/records/book-pass/claim-knowledge.md section 10). Before the first, `specialize`
  // did not end in its budget here: the search of a type's members, in a function written in place, went on without
  // end. Before the second, the later run printed nothing and refused nothing: a function in a value of the program,
  // first read during the specialization, had been taken for one written in the body, and the program kept that.
  assert.equal(said(ran("fast = spec(unnarrowed)\nprint(fast(1, 2))\nprint(fast(fast(1, 2), 4))\n")), '[["3","7"],[],null]');
  assert.equal(ran('print(add("a", 1))\n').refuted, "a claim that is not true");
  assert.equal(said(ran("print(add(2, 1))\n")), '[["3"],[],null]');
});

test("a function with types, specialized, answers as it did and refuses what it refused", () => {
  assert.equal(said(ran("fast = spec(add)\nprint(fast(1, 2))\nprint(fast(fast(1, 2), 4))\n")), said(ran("print(add(1, 2))\nprint(add(add(1, 2), 4))\n")));
  const [made, written] = [ran('fast = spec(add)\nprint(fast("a", 1))\n'), ran('print(add("a", 1))\n')];
  assert.equal(made.refuted, "a claim that is not true");
  assert.equal(made.refuted, written.refuted);
});

test("narrowing leaves a loose type and a function's type as the value has them", () => {
  // A loose parameter keeps its own type: an Int taken as ~Float shows as an Int does, by its own method. A function handed in is still applied.
  const r = ran("shows(a: ~Float) => a.shown()\nprint(shows(2))\ncalls(f: Function, a: Int): Int => f(a, 1)\nprint(calls(add, 2))\nprint(calls(add, 2) instanceof Int)\n");
  assert.equal(said(r), '[["2","3","true"],[],null]');
});

test("specializing ends where what is left holds a type, whose method holds the type", () => {
  // `==` on numbers was applied before the function is specialized, so the type Int holds a method that holds
  // Int; `narrowed` leaves Int written in what is left. Before the mend in the kernel's `asBody` this did not end.
  const r = ran("fast = spec(narrowed)\nprint(turns(fast, 3, 0))\n");
  assert.equal(said(r), '[["3"],[],null]');
});

test("a field written on a value that is not known is known: the method is found and the answer's claim decided while specializing", (t) => {
  const none = aCall("", "first");
  const [typed, made] = [aCall("fast = spec(add)\n", "fast"), aCall("fast = spec(narrowed)\n", "fast")];
  const [written, hand] = [aCall("", "add"), aCall("", "narrowed")];
  t.diagnostic(`steps for one call, over a function that hands back its first argument: with types as written ${written.steps - none.steps}, specialized ${typed.steps - none.steps}; narrowed by hand as written ${hand.steps - none.steps}, specialized ${made.steps - none.steps}`);
  assert.equal(made.printed, '[["100"],[],null]');
  assert.equal(typed.printed, made.printed);
  // Measured 2026-12-04, before the form narrowed: 197 and 68; 195 and 31. The last condition then compared the two
  // specialized: the one narrowed by hand under 0.6 of the form's. Since the form narrows (ruled the same day) the
  // form's own is held instead, against the figure it had without narrowing. Measured with it: 271 and 40; 195 and 31.
  assert.ok(made.steps - none.steps < 45, `the narrowed function specialized takes ${made.steps - none.steps} steps a call`);
  assert.ok(typed.steps - none.steps < 0.7 * 68, `a function with types specialized takes ${typed.steps - none.steps} steps a call; 68 before its form narrowed`);
  assert.ok(written.steps - none.steps < 300, `a function with types as written takes ${written.steps - none.steps} steps a call`);
});
