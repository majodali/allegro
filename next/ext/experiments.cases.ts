// The cases of the experiments: programs where a large gain from specialization is hoped for.
//
// Whose: the kernel stream (lane R). The tests are in `experiments.test.ts`, which says what a
// case is and how it is measured. `show-experiment.ts` prints one case: the program, what
// `specialize` makes of it, the one written by hand, and the measure.

export interface Case {
  /** What the case is, in a few words. */
  readonly what: string;
  /** What it is expected to ask of the specializer. */
  readonly asks: string;
  /** The module's lines. It exports `spec` and `hand`. */
  readonly lines: readonly string[];
  /** The arguments, each an expression of the module's text. */
  readonly given: readonly string[];
  /** Set where the function made is on par already, with what that does and does not show. */
  readonly onPar?: string;
}

// A byte is read by the shipped primitive `text.byte`, in one step, as the engine's terminals read it
// (`next/ext/lib/grammar.alg`). Until 2026-12-05 the cases wrote the read out in the arithmetic of bit
// positions, four steps: the code written by hand paid it at every byte and the engine did not, and
// exported code would not have it (the maintainer, 2026-12-05).
const BYTE = "byte = text.byte";
/** The read written out, for the one case whose subject is an expression of several steps read more than once. */
const BYTE_WRITTEN = "byte(t, at) => if at * 8 >= bits.length(t) then 0 - 1 else bits.int(bits.slice(t, at * 8, 8))";
const SCAN = [
  BYTE,
  "digit(b) => b >= 48 && b < 58",
  "ds(t, at) => if digit(byte(t, at)) then ds(t, at + 1) else at",
  "some(t, at) => if at < 0 then at else if digit(byte(t, at)) then ds(t, at + 1) else 0 - 1",
  "ended(t, at) => if at < 0 then 0 - 1 else if at * 8 == bits.length(t) then 1 else 0 - 1",
  "accepts(r) => if is_failure(r) then 0 - 1 else 1",
];
const LIST = (...xs: number[]): string => xs.reduceRight((t, x) => `{h: ${x}, t: ${t}}`, "[]");

export const CASES: Record<string, Case> = {
  float: {
    what: "the engine over a grammar of a floating-point literal, against a scanner written by hand",
    asks: "carrying a use into the branches; learning from a condition; the engine's own text",
    lines: [
      "import engine",
      "import grammar",
      ...SCAN,
      'digits = grammar.run("digits", "09")',
      'float = grammar.grammar(`float, {float: grammar.seq([digits, grammar.opt(grammar.seq([grammar.lit("."), digits])), grammar.opt(grammar.seq([grammar.one("e", "eeEE"), grammar.opt(grammar.one("sign", "++--")), digits])), grammar.end])})',
      "p = engine.prepared(float)",
      "export spec = t => accepts(engine.parses(p, t))",
      "frac(t, at) => if at < 0 then at else if byte(t, at) == 46 then some(t, at + 1) else at",
      "signed(t, at) => if byte(t, at) == 43 || byte(t, at) == 45 then at + 1 else at",
      "expo(t, at) => if at < 0 then at else if byte(t, at) == 101 || byte(t, at) == 69 then some(t, signed(t, at + 1)) else at",
      "export hand = t => ended(t, expo(t, frac(t, some(t, 0))))",
    ],
    given: ['"3.14"', '"12345"', '"1e10"', '"6.02e+23"', '"1."', '"abc"', '""'],
  },
  arithmetic: {
    what: "the engine over sums and products with brackets, against a reader written by hand",
    asks: "the same, and a rule that begins with itself read as a loop",
    lines: [
      "import engine",
      "import grammar",
      ...SCAN,
      'number = grammar.run("number", "09")',
      'arith = grammar.grammar(`all, {all: grammar.seq([grammar.ref(`sum), grammar.end]), sum: grammar.alt([grammar.seq([grammar.ref(`sum), grammar.lit("+"), grammar.ref(`product)]), grammar.ref(`product)]), product: grammar.alt([grammar.seq([grammar.ref(`product), grammar.lit("*"), grammar.ref(`atom)]), grammar.ref(`atom)]), atom: grammar.alt([number, grammar.seq([grammar.lit("("), grammar.ref(`sum), grammar.lit(")")])])})',
      "p = engine.prepared(arith)",
      "export spec = t => accepts(engine.parses(p, t))",
      "atom(t, at) => if at < 0 then at else if digit(byte(t, at)) then ds(t, at + 1) else if byte(t, at) == 40 then closed(t, sum(t, at + 1)) else 0 - 1",
      "closed(t, at) => if at < 0 then at else if byte(t, at) == 41 then at + 1 else 0 - 1",
      "product(t, at) => more_products(t, atom(t, at))",
      "more_products(t, at) => if at < 0 then at else if byte(t, at) == 42 then more_products(t, atom(t, at + 1)) else at",
      "sum(t, at) => more_sums(t, product(t, at))",
      "more_sums(t, at) => if at < 0 then at else if byte(t, at) == 43 then more_sums(t, product(t, at + 1)) else at",
      "export hand = t => ended(t, sum(t, 0))",
    ],
    given: ['"1+2*3"', '"(1+2)*3"', '"12*(3+4*5)+6"', '"1+"', '""'],
  },
  format: {
    what: "a text put together after a known format",
    asks: "nothing new: the format is walked by its parts",
    lines: [
      'fmt(f, a) => if f.k == `end then "" else if f.k == `lit then f.s ++ fmt(f.next, a) else a ++ fmt(f.next, a)',
      'form = {k: `lit, s: "x=", next: {k: `arg, next: {k: `lit, s: ", again ", next: {k: `arg, next: {k: `end}}}}}',
      "export spec = a => fmt(form, a)",
      'export hand = a => "x=" ++ a ++ ", again " ++ a',
    ],
    given: ['"7"', '"seventy"', '""'],
    onPar: "by the measure of 2026-12-10 it is: 0.91 in steps, 1.00 in depth",
  },
  interpreter: {
    what: "a small language with a loop, run on a known program and an unknown number",
    asks: "nothing new for the straight part; the loop is a specialized instance",
    lines: [
      "run(p, x) => if p.k == `end then x else if p.k == `add then run(p.next, x + p.n) else if p.k == `mul then run(p.next, x * p.n) else if x < p.limit then run(p, run(p.body, x)) else run(p.next, x)",
      "prog = {k: `while, limit: 100, body: {k: `add, n: 3, next: {k: `mul, n: 2, next: {k: `end}}}, next: {k: `add, n: 1, next: {k: `end}}}",
      "export spec = x => run(prog, x)",
      "loop(x) => if x < 100 then loop((x + 3) * 2) else x + 1",
      "export hand = x => loop(x)",
    ],
    given: ["1", "5", "200"],
    onPar: "since 2026-12-05 a specialized instance that does not come to call itself is written in where it is called: the two straight parts of the program are in the loop, as the hand wrote them",
  },
  shape: {
    what: "a structure compared, entry by entry, with one that is known",
    asks: "a number worked out anew that is bounded by a known count",
    lines: [
      "alike(a, b, i) => i == count(a) || (get(a, key(a, i)) == get(b, key(a, i)) && alike(a, b, i + 1))",
      "model = {x: 1, y: 2, z: 3}",
      "export spec = r => alike(model, r, 0)",
      "export hand = r => r.x == 1 && r.y == 2 && r.z == 3",
    ],
    given: ["{x: 1, y: 2, z: 3}", "{x: 1, y: 5, z: 3}", "{x: 0, y: 2, z: 3}"],
  },
  handed: {
    what: "two known functions each applied to every item of a list, and the items added up",
    asks: "a function written in place handed on; two passes over a list made one",
    lines: [
      "map(f, l) => if count(l) == 0 then [] else {h: f(l.h), t: map(f, l.t)}",
      "total(l) => if count(l) == 0 then 0 else l.h + total(l.t)",
      "export spec = l => total(map(x => x * 2, map(x => x + 1, l)))",
      "go(l) => if count(l) == 0 then 0 else (l.h + 1) * 2 + go(l.t)",
      "export hand = l => go(l)",
    ],
    given: [LIST(1, 2, 3), LIST(5, 4, 3, 2, 1, 0, 9, 8), "[]"],
  },
  running_total: {
    what: "a sum that calls itself and then adds, against a loop with a running total",
    asks: "a proved law: that adding is associative",
    lines: ["sum_to(n) => if n == 0 then 0 else n + sum_to(n - 1)", "export spec = n => sum_to(n)", "acc(n, s) => if n == 0 then s else acc(n - 1, s + n)", "export hand = n => acc(n, 0)"],
    given: ["10", "100"],
  },
  fib: {
    what: "the Fibonacci numbers as first written, against a loop",
    asks: "remembering results, and the arithmetic relation between neighbouring calls",
    lines: ["fib(n) => if n < 2 then n else fib(n - 1) + fib(n - 2)", "export spec = n => fib(n)", "step(n, a, b) => if n == 0 then a else step(n - 1, b, a + b)", "export hand = n => step(n, 0, 1)"],
    given: ["10", "15"],
  },
  condition: {
    what: "a test made again inside the branch where it is already decided",
    asks: "learning from a condition",
    lines: [BYTE, "export spec = t => if byte(t, 0) == 47 then (if byte(t, 0) == 47 then 1 else 2) else (if byte(t, 0) == 47 then 3 else 4)", "export hand = t => if byte(t, 0) == 47 then 1 else 4"],
    given: ['"/"', '"x"', '""'],
    onPar: "since 2026-12-09 a branch knows how its condition came out. The function made takes the steps of the one written by hand and is one level less deep",
  },
  into_branches: {
    what: "a result of one of two known shapes, tested by the caller",
    asks: "carrying a use into the branches of what it uses",
    lines: [
      BYTE,
      "found(t) => if byte(t, 0) == 47 then {ok: true, at: 1} else {ok: false, at: 0}",
      "after(r) => if r.ok then r.at + 10 else 0 - 1",
      "export spec = t => after(found(t))",
      "export hand = t => if byte(t, 0) == 47 then 11 else 0 - 1",
    ],
    given: ['"/"', '"x"', '""'],    onPar: "since 2026-12-05 a use of a choice between two known values is carried into its branches. The function made takes fewer steps than the one written by hand: `0 - 1` is worked out",
  },
  identity: {
    what: "arithmetic that comes to nothing once a number is known",
    asks: "arithmetic identities",
    lines: ["moved(at, by, scale) => (at + by - by) * scale", "export spec = at => moved(at, 0, 1)", "export hand = at => at"],
    given: ["0", "7", "1000"],
  },
  joined: {
    what: "one byte read by four tests",
    asks: "equal expressions joined",
    lines: [
      BYTE_WRITTEN,
      "export spec = t => if byte(t, 0) == 10 then 1 else if byte(t, 0) == 11 then 2 else if byte(t, 0) == 12 then 4 else if byte(t, 0) == 13 then 5 else 3",
      "pick(b) => if b == 10 then 1 else if b == 11 then 2 else if b == 12 then 4 else if b == 13 then 5 else 3",
      "export hand = t => pick(byte(t, 0))",
    ],
    given: ['"x"', '""'],
    onPar: "since 2026-12-05 equal expressions left in one body are one value: the byte is read once. The function made takes fewer steps than the one written by hand, and is as deep",
  },
  known_in_part: {
    what: "rules found by name in a structure that also holds the text, as the engine's context does",
    asks: "structures known in shape and unknown in parts",
    lines: [
      BYTE,
      "named(c, name, at) => step(c, get(c.rules, name), at)",
      "step(c, p, at) => if p.k == `end then at else if byte(c.text, at) == p.b then named(c, p.then, at + 1) else 0 - 1",
      "rules = {first: {k: `b, b: 47, then: `second}, second: {k: `b, b: 47, then: `third}, third: {k: `b, b: 32, then: `last}, last: {k: `end}}",
      "export spec = t => named({text: t, rules: rules}, `first, 0)",
      "export hand = t => if byte(t, 0) == 47 then (if byte(t, 1) == 47 then (if byte(t, 2) == 32 then 3 else 0 - 1) else 0 - 1) else 0 - 1",
    ],
    given: ['"// x"', '"//x"', '"/"', '""'],
    onPar: "since 2026-12-05 a structure is known in part and a symbol is known: the function made is the three tests and nothing else. Until the cases read a byte in one step it was one level deeper than the one written by hand, which called a function to read a byte where the function made had the read written in",
  },
  one_or_none: {
    what: "a result of one of two shapes with parts not known, read by the caller",
    asks: "carrying a use into the branches of what it uses",
    lines: [
      BYTE,
      "found(t, at) => if byte(t, at) == 47 then {rs: {h: {end: at + 1}, t: []}, far: 0 - 1} else {rs: [], far: at}",
      "after(p) => if count(p.rs) == 0 then 0 - 1 - p.far else p.rs.h.end + 10",
      'export spec = at => after(found("a/b", at))',
      'export hand = at => if byte("a/b", at) == 47 then at + 11 else 0 - 1 - at',
    ],
    given: ["0", "1", "2"],
    onPar: "since 2026-12-15 a read of a choice between two structures written is the choice between what each holds there. The function made is the test and the two answers, and no structure is made",
  },
  gate_then_test: {
    what: "a byte tested against a set, then tested again where the first test passed, as the engine's gate and terminal do",
    asks: "learning from a condition",
    lines: [
      "byte(t, at) => if at * 8 >= bits.length(t) then 0 - 1 else text.byte(t, at)",
      "has(lo, b) => b >= 0 && b < lo",
      "none_at(at) => {rs: [], far: at}",
      "one_at(end) => {rs: {h: {end: end}, t: []}, far: 0 - 1}",
      "read(c, g, at) => if g.op == `gate then gate(c, g, at) else if g.op == `seq then as_seq(sequence(c, g.items, at)) else terminal(c, g, at, if has(g.lo, byte(c.text, at)) then 1 else 0 - 1)",
      "terminal(c, g, at, n) => if n < 0 then none_at(at) else one_at(at + n)",
      "as_seq(p) => {rs: p.rs, far: p.far}",
      "sequence(c, items, at) => if count(items) == 0 then one_at(at) else link(c, items, read(c, items.h, at))",
      "link(c, items, p) => if count(p.rs) == 0 then p else sequence(c, items.t, p.rs.h.end)",
      "gate(c, g, at) => if has(g.lo, byte(c.text, at)) then read(c, g.item, at) else none_at(at)",
      "t1 = {op: `term, lo: 70}",
      "g = {op: `gate, lo: 70, item: {op: `seq, items: {h: t1, t: {h: {op: `gate, lo: 50, item: {op: `seq, items: {h: {op: `term, lo: 50}, t: []}}}, t: []}}}}",
      "end(p) => if count(p.rs) == 0 then 0 - 1 else p.rs.h.end",
      "export spec = t => end(read({text: t, top: g}, g, 0))",
      "export hand = t => if has(70, byte(t, 0)) then (if has(50, byte(t, 1)) then 2 else 0 - 1) else 0 - 1",
    ],
    given: ['"E+"', '"e+"', '"E"', '""'],
  },
  chosen_twice: {
    what: "a number chosen by a test of two parts, then tested and used",
    asks: "learning from a condition",
    lines: [
      BYTE,
      "has(lo, b) => b >= 0 && b < lo",
      "moved(at, n) => if n < 0 then 0 - 1 else at + n",
      'export spec = at => moved(at, if has(70, byte("e+E", at)) then 1 else 0 - 1)',
      'export hand = at => if has(70, byte("e+E", at)) then at + 1 else 0 - 1',
    ],
    given: ["0", "1", "2"],
  },
};
