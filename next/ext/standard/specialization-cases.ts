// The tests of the specializer said in the one form (`specialization-case.ts`). `specialization-case.test.ts`
// holds them; `next/ext/show-trace.ts --case <name>` prints one with its whole trace.
//
// Whose: the kernel stream (lane R).

import { own, type SpecializationCase } from "./specialization-case.js";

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
];
