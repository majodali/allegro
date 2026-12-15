// The tests of the specializer said in the one form (`specialization-case.ts`). `specialization-case.test.ts`
// holds them; `next/ext/show-trace.ts --case <name>` prints one with its whole trace.
//
// Whose: the kernel stream (lane R).

import { own, type SpecializationCase, type TraceCondition } from "./specialization-case.js";

/**
 * Since 2026-12-11 (docs/records/book-pass/conforming-type.md, section 24): the use of a value that is one of
 * two is carried into each. The last read told that a field is one of two values is of the value the program
 * hands on; the read after it is the same read made of one of the two, and is answered.
 */
const CARRIED: TraceCondition = {
  says: "after the last read told that a field is one of two values, the read is made of each and answered",
  holds: (lines) => {
    const reads = lines.filter((l) => l.did.what === "field");
    const last = reads.reduce((at, l, i) => (l.did.what === "field" && !l.did.answered && l.did.among === 2 ? i : at), -1);
    const next = reads[last + 1]?.did;
    return last >= 0 && next !== undefined && next.what === "field" && next.answered;
  },
};

export const CASES: readonly SpecializationCase[] = [
  {
    // The arguments of an operation carry the type written on them in view: the instance of the operation is made
    // knowing it. The call of `count` itself hands over what two instances gave, and nothing is known of that.
    name: "counted",
    program: ["count(n: Int, acc: Int): Int => if n == 0 then acc else count(n - 1, acc + 1)", "main(a: Int, b: Int): Int => count(b, a)", "entry(a, b) => main(value.typed(a, Int), value.typed(b, Int))"],
    specialized: "entry",
    calls: ["1, 3", "5, 0"],
    trace: [
      { says: "a call written in the program goes to an instance made knowing a field of what it hands over", holds: (lines) => lines.some((l) => own(l) && l.did.what === "sent" && l.did.applies.some((f) => f.field !== undefined)) },
      // Since 2026-12-09: what `n - 1` and `acc + 1` give is known of them where they are handed on (what an instance gives back).
      { says: "an instance's answer is found to carry a field", holds: (lines) => lines.some((l) => l.did.what === "done" && l.did.gives.length > 0) },
      { says: "the call of the function itself goes to an instance made knowing a field of each of the two things it hands over", holds: (lines) => lines.some((l) => own(l) && l.did.what === "sent" && l.did.applies.filter((f) => f.field !== undefined).length >= 2) },
      // Since 2026-12-09: the instance of the call of `count` asks what a call of itself carries, and is evaluated once more when that is found (a function that calls itself).
      { says: "an instance whose body calls it is evaluated once more, a call of itself found to carry a field", holds: (lines) => lines.some((l) => l.did.what === "again" && l.did.gives.length > 0) },
      { says: "a field of a conditional not decided is answered from its two branches", holds: (lines) => lines.some((l) => l.did.what === "field" && l.did.answered && l.did.rule === "what both branches carry") },
      // Since 2026-12-10: an instance whose body left a known value is that value where it is called (a known answer is the value).
      { says: "a call of an instance whose answer is known is that value", holds: (lines) => lines.some((l) => l.did.what === "sent" && l.did.answered) },
      { says: "a call written in the program goes to an instance that knows nothing", holds: (lines) => lines.some((l) => own(l) && l.did.what === "sent" && l.did.applies.length === 0) },
      { says: "no call written in the program stays a call", holds: (lines) => !lines.some((l) => own(l) && l.did.what === "left") },
    ],
  },
  {
    // A value handed down a recursion: the structure is known where the first call is opened, and the call inside
    // goes to one instance made for it, which the turns after meet again.
    name: "walked",
    program: ["Sq = Type.define({side: Int})", "walk(s: Sq, n: Int): Int => if n == 0 then s.side else walk(s, n - 1)", "walked(a, b) => walk(Sq(a), value.typed(b, Int))"],
    specialized: "walked",
    calls: ["7, 2", "9, 0"],
    trace: [
      { says: "a call written in the program meets the instance whose body is open", holds: (lines) => lines.some((l) => own(l) && l.did.what === "sent" && l.did.how === "open") },
      { says: "a call written in the program meets an instance made before", holds: (lines) => lines.some((l) => own(l) && l.did.what === "sent" && l.did.how === "made before") },
    ],
  },
  {
    // Work done after the call: the path that calls again is not the call's own answer, so nothing is said of
    // what the function gives, and no body is evaluated a second time.
    name: "summed",
    program: ["sum(n: Int): Int => if n == 0 then 0 else n + sum(n - 1)", "summed(a) => sum(value.typed(a, Int))"],
    specialized: "summed",
    calls: ["4", "0"],
    trace: [{ says: "no instance is evaluated once more", holds: (lines) => !lines.some((l) => l.did.what === "again") }],
  },
  {
    // Two things that change places at each call, of two types: the call inside is not a call of the same
    // instance, and what the function gives is not taken from the path that does not call again.
    name: "swapped",
    program: ["Sq = Type.define({side: Int})", "pick(n: Int, a, b) => if n == 0 then a else pick(n - 1, b, a)", "swapped(n, a) => pick(value.typed(n, Int), value.typed(a, Int), Sq(a))"],
    specialized: "swapped",
    calls: ["2, 7", "3, 7"],
    trace: [{ says: "no instance is evaluated once more", holds: (lines) => !lines.some((l) => l.did.what === "again") }],
  },
  {
    // A call written inside another, with another count of arguments: `Sq(a)` inside `either(n, a)`. Every call
    // goes through one function, handed the list of arguments written out. The list of one was known in no part
    // inside a call handed a list of two, so nothing said the type of what `Sq(a)` gives
    // (docs/records/book-pass/conforming-type.md, section 18).
    name: "either",
    program: ["Sq = Type.define({side: Int})", "Rect = Type.define({side: Int, other: Int})", "either(n: Int, a: Int) => if n == 0 then Sq(a) else Rect(a, a)", "picked(n, a) => either(value.typed(n, Int), value.typed(a, Int)).side + 1"],
    specialized: "picked",
    calls: ["1, 5", "0, 4"],
    trace: [
      { says: "each list of arguments written in the program is known in part", holds: (lines) => !lines.some((l) => own(l) && l.did.what === "met" && l.did.arguments.length === 2 && l.did.arguments[1].known === "none") },
      { says: "no read of a field of what the program makes goes unanswered", holds: (lines) => !lines.some((l) => own(l) && l.did.what === "field" && !l.did.answered) },
      CARRIED,
    ],
  },
  {
    // A function that calls itself and gives a value of one type on one path and of another on a second. What
    // its instance gives back holds the set of the two types, and the read of the type of its answer is told that
    // it is one of two (docs/records/book-pass/conforming-type.md, section 20). Every argument is worked out
    // anew at each call, so the call inside meets the instance whose body is open.
    name: "grown",
    program: [
      "Sq = Type.define({side: Int})",
      "Rect = Type.define({side: Int, other: Int})",
      "grow(n: Int, a: Int) => if n == 0 then Sq(a + 0) else if n == 1 then Rect(a + 0, a + 1) else grow(n - 2, a + 1)",
      "shown(n, a) => grow(value.typed(n, Int), value.typed(a, Int)).side + 1",
    ],
    specialized: "shown",
    calls: ["4, 5", "3, 5", "0, 5"],
    trace: [
      { says: "an instance's answer is found to carry a field with a set of two values", holds: (lines) => lines.some((l) => l.did.what === "done" && l.did.gives.some((g) => g.values.length === 2)) },
      { says: "a read of a field written in the program is told that the field is one of two values", holds: (lines) => lines.some((l) => own(l) && l.did.what === "field" && !l.did.answered && l.did.among === 2) },
      { says: "each fact told holds its one value among its values", holds: (lines) => lines.every((l) => l.did.what !== "done" || l.did.gives.every((g) => g.values.includes(g.value))) },
      CARRIED,
    ],
  },
  {
    // The same, with the argument handed on as it was handed in: `a` is the instance's own parameter where
    // `Sq(a)` hands it over, and what is known of it is a fact the instance was made knowing. A structure
    // with an entry such a fact is about is known in part (docs/records/book-pass/conforming-type.md, section 21).
    name: "picked",
    program: [
      "Sq = Type.define({side: Int})",
      "Rect = Type.define({side: Int, other: Int})",
      "pick(n: Int, a: Int) => if n == 0 then Sq(a) else if n == 1 then Rect(a, a) else pick(n - 2, a)",
      "shown(n, a) => pick(value.typed(n, Int), value.typed(a, Int)).side + 1",
    ],
    specialized: "shown",
    calls: ["4, 5", "3, 5", "0, 5"],
    trace: [
      { says: "an instance's answer is found to carry a field with a set of two values", holds: (lines) => lines.some((l) => l.did.what === "done" && l.did.gives.some((g) => g.values.length === 2)) },
      { says: "a read of a field written in the program is told that the field is one of two values", holds: (lines) => lines.some((l) => own(l) && l.did.what === "field" && !l.did.answered && l.did.among === 2) },
      CARRIED,
    ],
  },
  {
    // The same, with a type declared for the answer. The declaration leaves a claim around the call of the
    // function itself, which every turn would make of the one answer. The claim is left out of the loop
    // (docs/records/book-pass/conforming-type.md, sections 23.3 and 24).
    name: "checked",
    program: [
      "Sq = Type.define({side: Int})",
      "Rect = Type.define({side: Int, other: Int})",
      "pick(n: Int, a: Int): Any => if n == 0 then Sq(a) else if n == 1 then Rect(a, a) else pick(n - 2, a)",
      "shown(n, a) => pick(value.typed(n, Int), value.typed(a, Int)).side + 1",
    ],
    specialized: "shown",
    calls: ["4, 5", "3, 5", "0, 5"],
    trace: [CARRIED],
  },
  {
    // An array written out with an unknown in it, built in a loop of as many turns as the call says and then read
    // by place. The array's type is worked out from its item, so the function made writes the type at each
    // call. Found on 2026-12-11: the made function carried the type as it was left, with the unknown in it,
    // and printed nothing (next/kernel/fields.test.ts holds the kernel's part). It holds what every case
    // holds: the function made prints what the program as written prints.
    name: "built",
    program: [
      "Sq = Type.define({side: Int})",
      "build(n: Int, a: Int, out) => if n == 0 then out else build(n - 1, a, out.concat([Sq(a)]))",
      "total(xs, i: Int, acc: Int): Int => if i == xs.length then acc else total(xs, i + 1, acc + xs[i].side)",
      "shown(a, b) => total(build(value.typed(b, Int), value.typed(a, Int), []), 0, 0)",
    ],
    specialized: "shown",
    calls: ["5, 2", "5, 4", "5, 0"],
    // `out.concat([Sq(a)])` hands the method a list of one argument, and that argument is a list holding an
    // unknown: no entry of the list of arguments is known. Its shape is: one argument. Found on 2026-12-14: the
    // list was handed over as not known, the method's parameters were not bound, and a call of the made function took
    // 1,570 steps where it now takes 1,284. A structure written out is known by its shape where no entry is known.
    trace: [
      {
        says: "the call of concat hands over its list of arguments known in part, though no entry of it is known",
        holds: (lines) => lines.some((l) => l.at === "2:71" && l.did.what === "met" && l.did.arguments[1]?.known === "part" && l.did.arguments[1].unknowns === 1),
      },
      // `[].concat` is a method bound to the empty list: a structure of the function and the list, both there
      // before the specialization. Found on 2026-12-14: the instance of `member` left the function as an entry
      // not yet evaluated, so its answer was not taken for known and the method was handed on as not known. An
      // instance handed nothing unknown evaluates the entries of its answer ahead.
      {
        says: "the lookup of concat in the empty list is answered with a known value",
        holds: (lines) => lines.some((l) => l.at === "2:71" && l.did.what === "sent" && l.did.answered),
      },
      // The lookup of a name in a type's members walks them by a counter, calling itself. The loop of the
      // program is under a condition not decided, and found on 2026-12-14: under it the walk's call of itself
      // was left a call, with the members and the name both known, 19 times. A call of a function to itself met
      // under no condition more than its opening was under is opened, as a run would open it.
      {
        says: "no lookup of a known name in known members is left a call",
        holds: (lines) => !lines.some((l) => l.at.endsWith("members.alg:49:99") && l.did.what === "met" && l.did.arguments[0]?.known === "all" && l.did.arguments[1]?.known === "all"),
      },
      // Inside the loop `out` is not known and its type is. The lookup of `concat` then leaves a method bound to
      // `out`: a structure of the function, which is known, and of what the lookup was handed. Found on
      // 2026-12-14: a call of that lookup was handed on as not known, `concat` was not opened in the loop, and
      // nothing said the loop gives an `Array`. A call of an instance whose answer is a structure of what is
      // known and of what it was handed is that structure, written with what the call hands over
      // (docs/plans/knowledge.md, sections 6.10 and 6.11). The test of a plain structure asks the type before
      // the kind, so that the known type decides it.
      // The list is built by a loop that calls itself with `out.concat([Sq(a)])`: an entry put on what the list
      // was, in a loop of the library that copies one list onto another. Asked what every entry of the loop's
      // answer carries, the body each instance left is read, in its terms: an entry put, a field written, a
      // conditional, a call of the instance to itself, and an unknown of it, which is asked of the call. So the
      // loop that reads the list is made knowing that every entry carries the type `Sq`
      // (docs/plans/knowledge.md, sections 6.12 and 6.13), and `xs[i].side` looks `side` up in `Sq` while specializing.
      {
        says: "the loop that reads the list is made knowing the type every entry of the list carries",
        holds: (lines) => lines.some((l) => own(l) && l.did.what === "instance" && l.did.knows.some((k) => k.field === "items type")),
      },
      {
        says: "the loop that builds the list is found to give a value that carries a type",
        holds: (lines) => lines.some((l) => l.at === "2:55" && l.did.what === "done" && l.did.gives.some((g) => g.field === "type")),
      },
    ],
  },
  {
    // A loop that hands itself an array written out, holding what it was given: `[n]`. The array is typed
    // through a writer, and what a writer makes is not marked as made in the specialization. So the call took
    // `[n]` for a known argument, though it held the unknown `n` of the body around it; no two such calls were
    // alike, and every call made an instance: 1,235 of them before the 100,000 steps were spent, and no
    // function made. Such a structure is now known in part where the call is met inside a call of the same
    // function (`holdsAnUnknown` of next/kernel/machine.ts).
    name: "handed on",
    program: ["build(n, out) => if n == 0 then out else build(n - 1, [n])", "shown(n, a) => build(n, [a])[0]"],
    specialized: "shown",
    calls: ["2, 7", "0, 7", "5, 9"],
    trace: [
      { says: "the specialization ends with a function made", holds: (lines) => lines.some((l) => l.did.what === "ended" && l.did.outcome === "made") },
      { says: "fewer than 20 instances are made", holds: (lines) => lines.filter((l) => l.did.what === "instance").length < 20 },
    ],
  },
  // What every entry of a structure carries (docs/plans/knowledge.md, sections 6.12, 6.13 and 11.2). An entry
  // read by a place that is not known carries in a field what every entry carries there. The question is asked
  // of the expression left when the read is met, and answered by its head. The four cases that follow hold one
  // head each, and what is not answered.
  {
    // A list written out, read by a place not known: every entry written carries the type `Sq`, so the entry read
    // does, and `.side` is looked up in `Sq` while specializing.
    name: "any entry of a list written",
    program: ["Sq = Type.define({side: Int})", "shown(a, b) => [Sq(value.typed(a, Int)), Sq(value.typed(a, Int))][value.typed(b, Int)].side"],
    specialized: "shown",
    calls: ["5, 1", "7, 0"],
    trace: [
      { says: "the type of the entry read is answered by what every entry carries", holds: (lines) => lines.some((l) => l.did.what === "field" && l.did.field === "type" && l.did.answered && l.did.rule === "an entry by its place") },
    ],
  },
  {
    // One list or another by a condition not decided, each written out: every entry of either carries `Sq`.
    name: "any entry of one list or another",
    program: ["Sq = Type.define({side: Int})", "pick(a: Int, b: Int) => if b == 0 then [Sq(a)] else [Sq(a), Sq(a)]", "shown(a, b) => pick(value.typed(a, Int), value.typed(b, Int))[0].side"],
    specialized: "shown",
    calls: ["5, 1", "7, 0"],
    trace: [
      { says: "the type of the entry read is answered by what every entry carries", holds: (lines) => lines.some((l) => l.did.what === "field" && l.did.field === "type" && l.did.answered && l.did.rule === "an entry by its place") },
    ],
  },
  {
    // The same, and one list holds an entry of another type: the entries do not carry one type, and nothing is said.
    name: "entries of two types",
    program: ["Sq = Type.define({side: Int})", "Rc = Type.define({side: Int, other: Int})", "pick(a: Int, b: Int) => if b == 0 then [Sq(a)] else [Sq(a), Rc(a, 2)]", "shown(a, b) => pick(value.typed(a, Int), value.typed(b, Int))[b].side"],
    specialized: "shown",
    calls: ["5, 1", "7, 0"],
    trace: [
      { says: "no read is answered by what every entry carries", holds: (lines) => !lines.some((l) => l.did.what === "field" && l.did.answered && l.did.rule === "an entry by its place") },
    ],
  },
  {
    // A list built in a loop that puts an entry of one type on one path and of another type on another: what
    // the loop hands itself does not keep what was found of the list, and nothing is said of its entries.
    name: "a loop that puts two types",
    program: [
      "Sq = Type.define({side: Int})",
      "Rc = Type.define({side: Int, other: Int})",
      "mix(n: Int, a: Int, out) => if n == 0 then out else if n == 1 then mix(n - 1, a, out.concat([Sq(a)])) else mix(n - 1, a, out.concat([Rc(a, 2)]))",
      "total(xs, i: Int, acc: Int): Int => if i == xs.length then acc else total(xs, i + 1, acc + xs[i].side)",
      "shown(a, b) => total(mix(value.typed(b, Int), value.typed(a, Int), []), 0, 0)",
    ],
    specialized: "shown",
    calls: ["5, 2", "5, 3", "5, 0"],
    trace: [
      { says: "no instance is made knowing what every entry carries", holds: (lines) => !lines.some((l) => own(l) && l.did.what === "instance" && l.did.knows.some((k) => k.field === "items type")) },
    ],
  },
];
