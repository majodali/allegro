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
  "",
].join("\n");
const TEXT = ["add(a: Int, b: Int): Int => a + b", "first(a, b) => a", "turns(f, n, acc) => if n == 0 then acc else turns(f, n - 1, f(acc, 1))", ""].join("\n");
const ran = (lines: string): Ran => runFile("specialized/main.alg", (f) => (f === "specialized/main.alg" ? TEXT + lines : undefined), {}, undefined, LANGUAGE, HANDED + MORE);
const said = (r: Ran): string => JSON.stringify([r.lines, r.findings, r.refuted]);
/** The steps one call of `f` adds to a turn, and what 100 turns printed. `before` is bound first. */
const aCall = (before: string, f: string): { steps: number; printed: string } => {
  const [few, many] = [100, 600].map((n) => ran(`${before}print(turns(${f}, ${n}, 0))\n`));
  return { steps: (many.steps - few.steps) / 500, printed: said(few) };
};

test("a function with types, specialized, answers as it did and refuses what it refused", () => {
  assert.equal(said(ran("fast = spec(add)\nprint(fast(1, 2))\nprint(fast(fast(1, 2), 4))\n")), said(ran("print(add(1, 2))\nprint(add(add(1, 2), 4))\n")));
  const [made, written] = [ran('fast = spec(add)\nprint(fast("a", 1))\n'), ran('print(add("a", 1))\n')];
  assert.equal(made.refuted, "a claim that is not true");
  assert.equal(made.refuted, written.refuted);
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
  // Measured 2026-12-04: 197 and 68; 195 and 31.
  assert.ok(made.steps - none.steps < 45, `the narrowed function specialized takes ${made.steps - none.steps} steps a call`);
  assert.ok(made.steps - none.steps < 0.6 * (typed.steps - none.steps), "narrowing is to save two of every five steps that are left without it");
});
