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
// claiming it, as the form of a parameter did until 2026-12-08; and `turns`, which calls a function of two arguments a
// number of times. Steps for one call are the difference between 200
// turns and 100, over 100 (600 and 100 over 500 until 2026-12-08: the same figure for three times the turns).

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
const TEXT = [
  "add(a: Int, b: Int): Int => a + b",
  "first(a, b) => a",
  "turns(f, n, acc) => if n == 0 then acc else turns(f, n - 1, f(acc, 1))",
  // Calls that know more of their arguments than a parameter's claim says (claim-knowledge.md section 4, part 2).
  "twice(a: Int, b: Int): Int => add(a, b)",
  "seen(a, b) => add(1, 2)",
  "three(a, b) => 3",
  "known(a, b) => add(a, 1)",
  "Sq = Type.define({side: Int})",
  "side_of(s: Sq): Int => s.side",
  "boxed(a, b) => side_of(Sq(a))",
  "claimed(a, b) => then(claim(standard.conforms(a, Int)), a)",
  // Arrays, and a parameter of an applied type (generic-types.md section 12).
  "count_of(xs: Array[Int]): Int => xs.length",
  "listed(a, b) => count_of([1, 2, 3])",
  "mapped(a, b) => count_of([1, 2, 3].map(x => x))",
  "partly(a, b) => count_of([a, 1, 2])",
  "plainly(a, b) => [a, 1, 2].length",
  // A generic type of the program's own (generic-types.md section 13).
  "Box = Type.generic(T => {item: T})",
  "item_of(x: Box[Int]): Int => x.item",
  "generic_boxed(a, b) => item_of(Box[Int](a))",
  // A value passed down the turns of a function that calls itself (conforming-type.md section 13).
  "walk(s: Sq, n: Int): Int => if n == 0 then s.side else walk(s, n - 1)",
  "walked(a, b) => walk(Sq(a), value.typed(b, Int))",
  "",
].join("\n");
const ran = (lines: string): Ran => runFile("specialized/main.alg", (f) => (f === "specialized/main.alg" ? TEXT + lines : undefined), {}, undefined, LANGUAGE, HANDED + MORE);
const said = (r: Ran): string => JSON.stringify([r.lines, r.findings, r.refuted]);
// What is loaded or worked out once for a process is counted in the run that first needs it: the first run of a
// process takes about 350,000 steps more than the same run made again (measured 2026-12-06: 582,398 steps, then
// 232,291 each time). A difference between two runs must not have that between them, so the text is run once
// before the two runs that are measured. Without it the test of steps below, run by itself, measured 1,223 steps
// a call for 281. The run before makes one turn: what is paid once is paid whatever the number of turns.
// Each text has its own run before: some of what is paid once is paid for a text, the first time a process runs it.
// With one run before for the whole process (tried 2026-12-08) a third of the figures moved: 1,314 for 1,355, and
// one below nothing.
/** The steps one call of `f` adds to a turn, and what 100 turns printed. `before` is bound first. */
// One text gives one figure, so a text measured in two tests is measured once.
const measured = new Map<string, { steps: number; printed: string }>();
const aCall = (before: string, f: string): { steps: number; printed: string } => {
  const was = measured.get(`${before}|${f}`);
  if (was !== undefined) return was;
  const [, few, many] = [1, 100, 200].map((n) => ran(`${before}print(turns(${f}, ${n}, 0))\n`));
  const m = { steps: (many.steps - few.steps) / 100, printed: said(few) };
  measured.set(`${before}|${f}`, m);
  return m;
};
// The steps of a call of a function that does nothing, which each test takes off.
const aCallOfNothing = (): { steps: number; printed: string } => aCall("", "first");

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

// Named "narrowing leaves a loose type and a function's type as the value has them" until 2026-12-08, when
// narrowing went (docs/records/book-pass/claim-knowledge.md section 11). What it holds is as it was.
test("a parameter keeps the type its value has: a loose type and a function's type among them", () => {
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
  const none = aCallOfNothing();
  const [typed, made] = [aCall("fast = spec(add)\n", "fast"), aCall("fast = spec(narrowed)\n", "fast")];
  const [written, hand] = [aCall("", "add"), aCall("", "narrowed")];
  t.diagnostic(`steps for one call, over a function that hands back its first argument: with types as written ${written.steps - none.steps}, specialized ${typed.steps - none.steps}; narrowed by hand as written ${hand.steps - none.steps}, specialized ${made.steps - none.steps}`);
  assert.equal(made.printed, '[["100"],[],null]');
  assert.equal(typed.printed, made.printed);
  // Measured 2026-12-04, before the form narrowed: 197 and 68; 195 and 31. The last condition then compared the two
  // specialized: the one narrowed by hand under 0.6 of the form's. Since the form narrows (ruled the same day) the
  // form's own is held instead, against the figure it had without narrowing. Measured with it: 271 and 40; 195 and 31.
  assert.ok(made.steps - none.steps < 45, `the narrowed function specialized takes ${made.steps - none.steps} steps a call`);
  // Until 2026-12-08 the form narrowed, and the form's own specialized was held under 0.7 of 68 (measured: 157 as
  // written and 44). Narrowing went that day by the ruling of 2026-12-07 (claim-knowledge.md sections 8 and 11):
  // with nothing known of its arguments a function with types searches for its method at each call, which the
  // maintainer accepted. Measured without narrowing: 133 as written and 80. Both are held where they are.
  assert.ok(typed.steps - none.steps < 90, `a function with types specialized takes ${typed.steps - none.steps} steps a call; 80 when narrowing went`);
  assert.ok(written.steps - none.steps < 150, `a function with types as written takes ${written.steps - none.steps} steps a call; 133 when narrowing went`);
});

test("a call that knows the exact type of an argument finds the method while specializing, with no type written on the value", (t) => {
  const none = aCallOfNothing();
  const over = (before: string, f: string): { steps: number; printed: string } => {
    const r = aCall(before, f);
    return { steps: r.steps - none.steps, printed: r.printed };
  };
  // Both arguments written out: nothing is left but the answer.
  const [seen, three] = [over("fast = spec(seen)\n", "fast"), over("", "three")];
  // An argument made in view, of a type the program defines: the member is read with no search. `claimed` is the
  // claim on the field alone, as written.
  const [boxedWritten, boxed, claimed] = [over("", "boxed"), over("fast = spec(boxed)\n", "fast"), over("", "claimed")];
  // One argument written out and one not known.
  const [knownWritten, known] = [over("", "known"), over("fast = spec(known)\n", "fast")];
  // Called from a function whose own parameters have types: what the caller claimed is not claimed again.
  const [twiceWritten, twice, alone] = [over("", "twice"), over("fast = spec(twice)\n", "fast"), over("fast = spec(add)\n", "fast")];
  t.diagnostic(`steps for one call, as written and specialized: both arguments written out ${three.steps} by hand, ${seen.steps}; an argument made in view ${boxedWritten.steps}, ${boxed.steps} (its claim alone as written ${claimed.steps}); one argument written out ${knownWritten.steps}, ${known.steps}; from a function with types ${twiceWritten.steps}, ${twice.steps} (the function called, alone, ${alone.steps})`);
  assert.equal(seen.printed, three.printed);
  assert.equal(boxed.printed, boxedWritten.printed);
  assert.equal(known.printed, knownWritten.printed);
  assert.equal(twice.printed, twiceWritten.printed);
  // Measured 2026-12-08: -17 and -17; 456, 22 and 86; 150 and 64; 219, 106 and 80.
  assert.ok(seen.steps <= three.steps + 2, `both arguments written out: ${seen.steps} steps a call, ${three.steps} by hand`);
  assert.ok(boxed.steps < 30 && boxed.steps < claimed.steps, `an argument made in view: ${boxed.steps} steps a call`);
  assert.ok(known.steps < alone.steps, `one argument written out: ${known.steps} steps a call, ${alone.steps} with neither known`);
  assert.ok(twice.steps < 0.6 * twiceWritten.steps, `from a function with types: ${twice.steps} steps a call, ${twiceWritten.steps} as written`);
});

test("an array made in view of a function that claims its elements: the claim is decided while specializing, and the pass over the elements is gone", (t) => {
  const none = aCallOfNothing();
  const over = (before: string, f: string): { steps: number; printed: string } => {
    const r = aCall(before, f);
    return { steps: r.steps - none.steps, printed: r.printed };
  };
  // Written out, each item known: typed by its items, and the claim is one comparison of names, decided.
  const [listedWritten, listed, three] = [over("", "listed"), over("fast = spec(listed)\n", "fast"), over("", "three")];
  // Given by a method, so typed `Array`: the claim asks each element, and each is known.
  const [mappedWritten, mapped] = [over("", "mapped"), over("fast = spec(mapped)\n", "fast")];
  // One item not known: the array's type waits for it. `plainly` is the same array with no claim.
  const [partlyWritten, partly, plainly] = [over("", "partly"), over("fast = spec(partly)\n", "fast"), over("", "plainly")];
  t.diagnostic(`steps for one call, as written and specialized: an array written out ${listedWritten.steps}, ${listed.steps} (${three.steps} by hand); an array a method gives ${mappedWritten.steps}, ${mapped.steps}; an array with an item not known ${partlyWritten.steps}, ${partly.steps} (${plainly.steps} with no claim, as written)`);
  assert.equal(listed.printed, listedWritten.printed);
  assert.equal(mapped.printed, mappedWritten.printed);
  assert.equal(partly.printed, partlyWritten.printed);
  // Measured 2026-12-08: -17, -17 and -17 by hand; -17 and -17; 675, 333 and 518. A call whose arguments are all
  // written out is worked out once as written too, so the first two show nothing left and no gain.
  assert.ok(listed.steps <= three.steps + 2, `an array written out: ${listed.steps} steps a call, ${three.steps} by hand`);
  assert.ok(mapped.steps <= three.steps + 2, `an array a method gives: ${mapped.steps} steps a call, ${three.steps} by hand`);
  assert.ok(partly.steps < 0.6 * partlyWritten.steps && partly.steps < plainly.steps, `an array with an item not known: ${partly.steps} steps a call, ${partlyWritten.steps} as written and ${plainly.steps} with no claim`);
});

test("a value of a type a generic type gives, made in view: the type is applied while specializing and the member is read with no search", (t) => {
  const none = aCallOfNothing();
  const over = (before: string, f: string): { steps: number; printed: string } => {
    const r = aCall(before, f);
    return { steps: r.steps - none.steps, printed: r.printed };
  };
  const [written, made, boxed] = [over("", "generic_boxed"), over("fast = spec(generic_boxed)\n", "fast"), over("fast = spec(boxed)\n", "fast")];
  t.diagnostic(`steps for one call: a value of Box[Int] made in view ${written.steps} as written, ${made.steps} specialized; a value of a type defined, specialized, ${boxed.steps}`);
  assert.equal(made.printed, written.printed);
  // Measured 2026-12-08: 1,424 as written, where the type is applied anew at each call, and 22 specialized; 22 for a type defined.
  assert.ok(made.steps < 30 && made.steps <= boxed.steps + 2, `a value of Box[Int] made in view: ${made.steps} steps a call specialized, ${boxed.steps} for a type defined`);
});

test("a function that calls a function already specialized is specialized within its budget, and answers as written", (t) => {
  // Until 2026-12-08 the second specialization did not end in 100,000 steps: given 3,000,000 it took 545,000 and left
  // 459,000 parts, where `add` took 9,200 and left 6,600 (docs/records/book-pass/conforming-type.md section 11.3).
  // Each instance written out for `add` was opened again at every call of it, and the instances call one another.
  const calls = 'print(f(1, 2))\nprint(f(1, "a"))\n';
  const written = ran(`once(a, b) => add(a, b)\nf = once\n${calls}`);
  const one = ran("fadd = spec(add)\nprint(fadd(1, 2))\n");
  const over = ran(`fadd = spec(add)\nprint(fadd(1, 2))\nonce(a, b) => fadd(a, b)\nf = spec(once)\n${calls}`);
  const [first, second] = [one.specializing?.steps ?? NaN, (over.specializing?.steps ?? NaN) - (one.specializing?.steps ?? NaN)];
  t.diagnostic(`specializing add took ${first} steps and left ${one.specializing?.parts} parts; the function over it took ${second} more and the two left ${over.specializing?.parts}`);
  assert.equal(JSON.stringify([over.lines.slice(1), over.findings, over.refuted]), said(written));
  assert.equal(over.specializing?.calls, 2);
  // Measured 2026-12-08: 9,235 steps for add, 3,586 more for the function over it; 9,279 parts in all.
  assert.ok(second < first, `the function over add took ${second} steps, add itself ${first}`);
  assert.ok((over.specializing?.parts ?? Infinity) < 2 * (one.specializing?.parts ?? 0), `${over.specializing?.parts} parts are left, ${one.specializing?.parts} by add alone`);
});

test("functions specialized one over another, four deep, each fit the budget: the steps do not grow with the depth", (t) => {
  const levels = [
    "fadd = spec(add)\nprint(fadd(1, 2))\n",
    "tw(a: Int, b: Int): Int => fadd(fadd(a, b), b)\nftw = spec(tw)\nprint(ftw(1, 2))\n",
    "main(a: Int, b: Int): Int => ftw(a, b) - b\nfm = spec(main)\nprint(fm(1, 2))\n",
    "entry(a, b) => fm(value.typed(a, Int), value.typed(b, Int))\nfe = spec(entry)\nprint(fe(1, 2))\n",
  ];
  const runs = levels.map((_, i) => ran(levels.slice(0, i + 1).join("")));
  const steps = runs.map((r, i) => (r.specializing?.steps ?? NaN) - (i === 0 ? 0 : (runs[i - 1].specializing?.steps ?? NaN)));
  t.diagnostic(`steps to specialize each level: ${steps.join(", ")}`);
  assert.equal(said(runs[3]), '[["3","5","3","3"],[],null]');
  assert.equal(runs[3].specializing?.calls, 4);
  // Measured 2026-12-08: see the diagnostic. Before, the second level did not end in its 100,000 steps.
  for (const s of steps) assert.ok(s < 25000, `a level took ${s} steps`);
});

test("a field a value carries in view is known in the instance a call of it is sent to", (t) => {
  // `walk` hands `s` on to itself under a condition that is not decided, so the call goes to a specialized
  // instance. Corrected 2026-12-09 from the trace (`show-trace.ts --case walked`): `s` is counted known at that
  // call, and the field fact is used at `n - 1`, whose instance is made knowing the type written on `n`.
  const none = aCallOfNothing();
  const [written, made] = [aCall("", "walked"), aCall("fast = spec(walked)\n", "fast")];
  t.diagnostic(`steps for one call: a value passed down two turns ${written.steps - none.steps} as written, ${made.steps - none.steps} specialized`);
  assert.equal(made.printed, written.printed);
  // Measured 2026-12-08: 972 as written and 218 specialized, where it was 261 with nothing known of `s`. The rest
  // is the turn's own arithmetic: `n - 1` is a call of an instance, and nothing is known of what that gives.
  assert.ok(made.steps - none.steps < 240, `${made.steps - none.steps} steps a call specialized, ${written.steps - none.steps} as written`);
});

test("a function made answers as written where a branch gives a structure made of what it was handed", () => {
  // `Rect(a, a)` goes to an instance whose body leaves a structure with two entries not evaluated yet, each an
  // expression over what that instance was handed. From 2026-12-10, when a known answer became the value, until
  // later that day, that structure was taken for a known answer and written in where the instance was called: the
  // function made then printed nothing for the branch. A structure with an entry left unevaluated is not a known
  // answer (docs/records/book-pass/what-is-known.md, section 24).
  const r = ran(
    [
      "Rect = Type.define({side: Int, other: Int})",
      "either(n: Int, a: Int) => if n == 0 then Sq(a) else Rect(a, a)",
      "picked(n, a) => either(value.typed(n, Int), value.typed(a, Int)).side + 1",
      "fast = spec(picked)",
      "print(picked(1, 5))",
      "print(picked(0, 4))",
      "print(fast(1, 5))",
      "print(fast(0, 4))",
      "",
    ].join("\n"),
  );
  assert.deepEqual(r.lines, ["6", "5", "6", "5"], said(r));
});

test("a list built in a loop and read in another: what is known of the list reaches the second loop", (t) => {
  // The program of case `built` (specialization-cases.ts). The list handed to the second loop is a conditional:
  // `[]` where the count is zero, or what the first loop gives. A read of its type is carried into each of the
  // two. Found on 2026-12-14: `[]` carries a type nothing had read yet, so the read of that side was answered
  // with an expression not evaluated, and what follows from the type was not decided. Three rules by the head of
  // what is asked (docs/plans/knowledge.md, section 11.2): a known value carries what it carries, and what it
  // carries is evaluated when asked; a conditional lists the fields both its branches list.
  const program = [
    "Sqb = Type.define({side: Int})",
    "buildb(n: Int, a: Int, out) => if n == 0 then out else buildb(n - 1, a, out.concat([Sqb(a)]))",
    "totalb(xs, i: Int, acc: Int): Int => if i == xs.length then acc else totalb(xs, i + 1, acc + xs[i].side)",
    "shownb(a, b) => totalb(buildb(value.typed(b, Int), value.typed(a, Int), []), 0, 0)",
    "",
  ].join("\n");
  const none = aCallOfNothing();
  const written = aCall(`${program}hb(a, b) => shownb(a - a + 5, 2)\n`, "hb");
  const made = aCall(`${program}fastb = spec(shownb)\nhb(a, b) => fastb(a - a + 5, 2)\n`, "hb");
  t.diagnostic(`steps for one call: a list of two built and summed ${written.steps - none.steps} as written, ${made.steps - none.steps} specialized`);
  assert.equal(made.printed, written.printed);
  // Measured 2026-12-14: 3,519 as written and 1,096 specialized; 1,210 before the three rules, and 1,610 that morning.
  // Then 818: the type of `[]` and the type `concat` gives were two values, and are one (`Array` of the library),
  // so the list carries one type whichever branch it came by, and the second loop's call of itself is told it.
  // Then 445: the loop that reads the list counts from a number written, and is now made knowing its counter is an Int.
  // Then 400: the loop that reads the list is made knowing that every entry of the list carries the type `Sqb`.
  assert.ok(made.steps - none.steps < 450, `${made.steps - none.steps} steps a call specialized, ${written.steps - none.steps} as written`);
});

test("a loop that counts from a number written is made knowing its counter's type", (t) => {
  // `i + 1` at the first call is `applied(add, [0, 1])`: a list written out, every entry of it known. Found on
  // 2026-12-14: such a list was handed over as not known, where a list with one entry not known is handed over
  // known in part. The method was found and applied to a list of which nothing was known, so nothing said the
  // answer is an Int, the loop was made knowing no type of `i`, and every turn looked up `==` and `+` anew:
  // 194 steps a turn. The list is known by its shape, its data handed over as not known with the fields it carries.
  const program = ["countc(n: Int, i: Int, acc: Int): Int => if i == n then acc else countc(n, i + 1, acc + 1)", "shownc(a, b) => countc(value.typed(b, Int), 0, value.typed(a, Int))", ""].join("\n");
  const steps = (turns: number): { made: number; written: number; printed: unknown } => {
    const written = aCall(`${program}hc(a, b) => shownc(a - a + 5, ${turns})\n`, "hc");
    const made = aCall(`${program}fastc = spec(shownc)\nhc(a, b) => fastc(a - a + 5, ${turns})\n`, "hc");
    assert.equal(made.printed, written.printed);
    return { made: made.steps, written: written.steps, printed: made.printed };
  };
  const [two, six] = [steps(2), steps(6)];
  const [made, written] = [(six.made - two.made) / 4, (six.written - two.written) / 4];
  t.diagnostic(`steps for one turn of a counting loop: ${written} as written, ${made} specialized`);
  // Measured 2026-12-14: 374 as written; 15 specialized, and 194 before.
  assert.ok(made < 40, `${made} steps a turn specialized, ${written} as written`);
});
