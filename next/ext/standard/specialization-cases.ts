// The tests of the specializer said in the one form (`specialization-case.ts`). `specialization-case.test.ts`
// holds them; `next/ext/show-trace.ts --case <name>` prints one with its whole trace.
//
// Whose: the kernel stream (lane R).

import type { SpecializationCase } from "./specialization-case.js";

export const CASES: readonly SpecializationCase[] = [
  {
    // The arguments of an operation carry the type written on them in view: the instance of the operation is made
    // knowing it. The call of `count` itself hands over what two instances gave, and nothing is known of that.
    name: "counted",
    program: ["count(n: Int, acc: Int): Int => if n == 0 then acc else count(n - 1, acc + 1)", "main(a: Int, b: Int): Int => count(b, a)", "entry(a, b) => main(value.typed(a, Int), value.typed(b, Int))"],
    specialized: "entry",
    calls: ["1, 3", "5, 0"],
    trace: {
      has: [
        /^\s*1:63 {2}call of applied met under 1 condition not decided; arguments 0: known; 1: known in part, 2 not known, carrying type$/,
        /^\s*1:63 {2}-> instance \d+ \(made for this call\), knowing type of .* is \{name: "Int"/,
        /^\s*1:57 {2}call of applied met under 1 condition not decided; arguments 0: known; 1: not known$/,
        /^\s*1:57 {2}-> instance \d+ \(made for this call\), knowing nothing$/,
      ],
      // The call of `count` is never left a call of `applied` as written.
      hasNot: [/^\s*1:57 {2}-> stays a call/],
    },
  },
  {
    // A value handed down a recursion: the structure is known where the first call is opened, and the call inside
    // goes to one instance made for it, which the turns after meet again.
    name: "walked",
    program: ["Sq = Type.define({side: Int})", "walk(s: Sq, n: Int): Int => if n == 0 then s.side else walk(s, n - 1)", "walked(a, b) => walk(Sq(a), value.typed(b, Int))"],
    specialized: "walked",
    calls: ["7, 2", "9, 0"],
    trace: {
      has: [/^\s*2:56 {2}call of applied met under 1 condition not decided; arguments 0: known; 1: known in part, 1 not known$/, /^\s*2:56 {2}-> instance \d+ \(its body is open\), knowing nothing$/, /^\s*2:56 {2}-> instance \d+ \(made before\), knowing nothing$/],
    },
  },
];
