// The types of the standard language in a file of their own, and the three kinds of member.

import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { runFile, type Ran } from "./../run.js";
import { runStandard } from "./configuration.js";
import { standardNames } from "../shipped.js";

const told = (r: Ran): string => JSON.stringify({ lines: r.lines, findings: r.findings, refuted: r.refuted });
const under = (file: string): string | undefined => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : undefined);
/** A text of Allegretto beside nothing: the standard language's modules are the platform's. */
const inAllegretto = (text: string): Ran => runFile("members/main.alg", (file) => (file === "members/main.alg" ? text : undefined));
const standard = (text: string): Ran => runStandard("members/main.alg", (file) => (file === "members/main.alg" ? text : undefined));

// A module is as small as it can be with no dependency that goes round.
test("the standard language is seven modules: what a value carries, the members of a type, the types, a method by its sign, conformance, a type a program defines, and the notation", () => {
  assert.deepEqual(standardNames(), ["conformance", "defined", "members", "methods", "standard", "types", "value"]);
});

test("the claims about the types hold, on the modules as shipped built", () => {
  const r = runFile("next/ext/standard/types.claims.alg", under);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["held"]], told(r));
});

// A type made here, with a method and two computed members. A type holds one collection of members.
const PAIR = [
  "capability output",
  "import standard",
  "import value",
  "Pair = {name: \"Pair\", members: {plus: {kind: \`method, f: (p, n) => value.typed(p[0] + p[1] + n, standard.Int), symbols: [symbol(\"Pair::plus\")], given: true}, first: {kind: \`computed, get: p => value.typed(p[0], standard.Int)}, both: {kind: \`computed, get: p => value.typed(1, standard.Int)}}}",
  "pair = value.typed([3, 4], Pair)",
  "show(v) => output.write(standard.shown(v))",
].join("\n");

test("a computed member is worked out from the value when it is read, with no call", () => {
  const r = inAllegretto(`${PAIR}\nshow(standard.member(pair, \`first))\n`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3"]], told(r));
});

test("a method is given bound to the value: applied, it takes the value first and then the arguments written", () => {
  const r = inAllegretto(`${PAIR}\nbound = standard.member(pair, \`plus)\nshow(standard.applied(bound, [value.typed(10, standard.Int)]))\noutput.write(standard.type_of(bound).name)\n`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["17", "Function"]], told(r));
});

test("a computed member is read by its name, and a field of an object before a member of its type", () => {
  const r = inAllegretto(`${PAIR}\nshow(standard.member(pair, \`both))\n`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["1"]], told(r));
  const o = standard("o = {shown: 7}\nprint(o.shown)\n");
  assert.deepEqual([o.findings, o.refuted, o.lines], [[], undefined, ["7"]], told(o));
});

test("a member of no kind refuses, and names the member and the type", () => {
  const r = inAllegretto(`${PAIR}\nshow(standard.member(pair, \`absent))\n`);
  assert.equal(r.refuted, "no member absent on Pair", told(r));
});

test("in the standard language a method is read by its name and called: `x.shown()`, and the bound method kept and called later", () => {
  const r = standard("x = 41\nprint(x.shown())\nf = x.add\nprint(f(1))\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["41", "42"]], told(r));
});

test("Array.length is read with no call, and Object.keys is called: an Int, and the names in the order written", () => {
  const r = standard("a = [4, 5, 6]\nprint(a.length)\nk = {x: 1, y: 2}.keys()\nprint(k.length)\nprint(k.length + 1)\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3", "2", "3"]], told(r));
  const e = standard("print({}.keys().length)\n");
  assert.deepEqual([e.findings, e.refuted, e.lines], [[], undefined, ["0"]], told(e));
});

test("the members of String are read and called as written, in the standard language: the methods called", () => {
  const r = standard([
    "print(\"hello world\".slice(0, 5))", "print(\"hello\".indexOf(\"ll\"))", "print(\"hello\".indexOf(\"xyz\"))",
    "print(\"  hello  \".trim())", "print(\"hello\".startsWith(\"hel\"))", "print(\"hello\".endsWith(\"llo\"))", "print(\"hello\".includes(\"xyz\"))",
    "print(\"aabbcc\".replace(\"b\", \"x\"))", "print(\"hello\".toUpperCase())", "print(\"HELLO\".toLowerCase())", "print(\"hello\".charAt(1))", "print(\"ab\".repeat(3))",
    "s = \"a,b,c\".split(\",\")", "print(s.length)", "codes = \"ABC\".toCharCodes()", "print(codes.length)", "print(codes[0] + 1)",
  ].join("\n") + "\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["hello", "2", "-1", "hello", "true", "true", "false", "aaxxcc", "HELLO", "hello", "e", "ababab", "3", "3", "66"]], told(r));
});

test("toString of Int, Float and Bool gives the text each shows", () => {
  const r = standard("print(42.toString())\nprint(3.14.toString())\nprint(true.toString())\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["42", "3.14", "true"]], told(r));
});

test("a text method refuses an argument of another type, a negative place or count, and a cut at the empty text", () => {
  const refused = (text: string): string | undefined => standard(text).refuted;
  assert.equal(refused("print(\"hello\".indexOf(1))\n"), "no indexOf of String and Int");
  assert.equal(refused("print(\"hello\".startsWith(true))\n"), "no startsWith of String and Bool");
  assert.equal(refused("print(\"hello\".slice(-1, 3))\n"), "slice takes a number of at least 0");
  assert.equal(refused("print(\"hello\".charAt(-1))\n"), "charAt takes a number of at least 0");
  assert.equal(refused("print(\"ab\".repeat(-1))\n"), "repeat takes a number of at least 0");
  assert.equal(refused("print(\"ab\".split(\"\"))\n"), "a text is cut at an empty text");
  assert.equal(refused("print(\"ab\".replace(\"\", \"x\"))\n"), "a text is cut at an empty text");
  assert.equal(refused("print(\"ab\".repeat(1.5))\n"), "no repeat of Int and Float");
});

test("the sign + on two texts is String.add: it joins them, and refuses a second operand that is not a text", () => {
  const r = standard("print(\"hello\" + \" \" + \"world\")\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["hello world"]], told(r));
  const bad = standard("print(\"a\" + 1)\n");
  assert.equal(bad.refuted, "no + of String and Int", told(bad));
});

test("a text has a length, read with no call and counted in bytes", () => {
  const r = standard("print(\"abc\".length)\nprint(\"\".length)\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3", "0"]], told(r));
});

test("an entry of an object is read by its name, written as a text or as the symbol keys gives; a name it has not is refused", () => {
  const r = standard("p = {name: \"alice\", age: 30}\nprint(p[\"name\"])\nk = p.keys()\nprint(p[k[1]])\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["alice", "30"]], told(r));
  const none = standard("p = {name: \"alice\"}\nprint(p[\"nothing\"])\n");
  assert.equal(none.refuted, "no entry nothing on Object", told(none));
  const place = standard("p = {name: \"alice\"}\nprint(p[0])\n");
  assert.equal(place.refuted, "no entry by place on Object", told(place));
});

// Matching: the functions a `when` calls, and then the form.
const MATCHING = [
  "capability output",
  "import standard",
  "import value",
  "n(i) => value.typed(i, standard.Int)",
  "show(v) => output.write(standard.shown(v))",
  "m(v, p) => standard.matched(v, [standard.clause(p, [], () => n(1))], n(0 - 1))",
].join("\n");

test("a clause whose pattern fits gives what its function gives of the names bound, and where none fits what stands last is given, not evaluated otherwise", () => {
  const r = inAllegretto(`${MATCHING}
show(m(n(42), standard.exactly(n(42))))
show(m(n(42), standard.exactly(n(99))))
show(m(n(42), standard.any))
show(standard.matched(n(10), [standard.clause(standard.bound(\`k), [\`k], k => standard.applied(\`add, [k, n(5)]))], refuse("not evaluated")))
show(standard.matched(n(2), [standard.clause(standard.exactly(n(1)), [], () => n(10)), standard.clause(standard.exactly(n(2)), [], () => n(20)), standard.clause(standard.any, [], () => refuse("not evaluated"))], n(0)))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["1", "-1", "1", "15", "20"]], told(r));
});

test("an object fits a shape where it has each name and each entry fits; a name written twice binds once and must agree", () => {
  const r = inAllegretto(`${MATCHING}
point = standard.object({x: n(3), y: n(4)})
show(standard.matched(point, [standard.clause(standard.shaped({x: standard.bound(\`a), y: standard.bound(\`b)}), [\`b, \`a], (b, a) => standard.applied(\`sub, [b, a]))], n(0)))
show(m(point, standard.shaped({x: standard.any, z: standard.any})))
show(m(n(7), standard.shaped({x: standard.any})))
show(m(point, standard.shaped({x: standard.bound(\`a), y: standard.bound(\`a)})))
show(m(standard.object({x: n(3), y: n(3)}), standard.shaped({x: standard.bound(\`a), y: standard.bound(\`a)})))
show(m(point, standard.shaped({x: standard.exactly(n(3)), y: standard.shaped({})})))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["1", "-1", "-1", "-1", "1", "-1"]], told(r));
});

test("a guarded pattern fits where its pattern fits and its condition holds of what was bound", () => {
  const r = inAllegretto(`${MATCHING}
small = standard.guarded(standard.bound(\`k), [\`k], k => standard.applied(\`lt, [k, n(5)]))
show(m(n(3), small))
show(m(n(8), small))
show(m(n(3), standard.guarded(standard.exactly(n(4)), [], () => refuse("not evaluated"))))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["1", "-1", "-1"]], told(r));
});

test("a value no clause fits, with nothing to give, is refused, and the value is named", () => {
  const r = inAllegretto(`${MATCHING}\nshow(standard.matched_only(n(42), [standard.clause(standard.exactly(n(1)), [], () => n(1))]))\n`);
  assert.equal(r.refuted, "no pattern fits 42", told(r));
});

test("`when` on one line: a literal is compared, `_` fits anything, a name not bound is bound and one that is bound is compared", () => {
  const r = standard(`print(when 42 is 42 then 1 else 0)
print(when 42 is 99 then 1 else 0)
print(when 42 is _ then 99 else 0)
print(when 10 is n then n + 5 else 0)
known = 42
print(when 42 is known then 1 else 0)
print(when 41 is known then 1 else 0)
pick(q) => when q is 5 then q + 1 is _ then 0
print(pick(5))
print(pick(6))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["1", "0", "99", "15", "1", "0", "6", "0"]], told(r));
});

test("`when` with a clause to a line: the first that fits is taken, a `when` inside ends with its own lines, and a condition after `and` is asked", () => {
  const r = standard(`v = 2
m = when v
  is 1 then 10
  is 2 then 20
  is 3 then 30
print(m)
m2 = when 99
  is 1 then 10
  is other then other + 1
print(m2)
nested = when 1
  is 1 then when 10
    is 11 then 100
    is _ then 7
  is _ then 0
print(nested)
size(k) => when k
  is 0 then "none"
  is n and n < 5 then "few"
  is _ then "many"
print(size(0))
print(size(3))
print(size(8))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["20", "100", "7", "none", "few", "many"]], told(r));
});

test("`when` with a shape: a name alone is the entry of that name, a name with a pattern is matched further, and the names bound are the pattern's only", () => {
  const r = standard(`point = {x: 3, y: 4}
print(when point is {x, y} then x + y else 0)
print(when point is {x: px, y: py} then px * py else 0)
print(when point is {x: 3, y: {z}} then 1 else 0)
print(when point is {x, z} then 1 else 0)
describe(val) => when val
  is {x, y} then x + y
  is n then n
print(describe({x: 100, y: 200}))
print(describe(42))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["7", "12", "0", "0", "300", "42"]], told(r));
});

test("a function type in an annotation: `(A, B) => R` is `Function.of([A, B], R)`, the arrow takes all to its right, and a type may be applied to one", () => {
  const r = standard(`inc(x: Int): Int => x + 1
add(x: Int, y: Int): Int => x + y
apply1(f: (Int) => Int, x: Int): Int => f(x)
apply2(f: (Int, Int) => Int, a: Int, b: Int): Int => f(a, b)
run(f: () => Int): Int => f()
make_adder(n: Int): (Int) => Int =>
  (x: Int): Int => x + n
curried(f: (Int) => (Int) => Int, a: Int, b: Int): Int => (f(a))(b)
fns: Array[(Int) => Int] = [inc, inc]
print(apply1(inc, 41))
print(apply2(add, 3, 4))
print(run((): Int => 99))
print(curried(make_adder, 3, 4))
print(fns[0](5) + fns[1](5))
print([1, 2].map(x: Int => x * 2))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["42", "7", "99", "7", "12", "[2, 4]"]], told(r));
});

test("two arrays are equal where they have as many items and each equals the one in its place; an array equals nothing else", () => {
  const r = standard(`print([1, 2] == [1, 2])
print([1, 2] != [1, 2])
print([1, 2] == [1, 3])
print([1, 2] == [1])
print([[1, 2], [3]] == [[1, 2], [3]])
print([1] == 1)
print([] == [])
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "false", "false", "false", "true", "false", "true"]], told(r));
});

test("an Int and a Float are equal where the Int, as the nearest float, equals the Float, whichever is written first; no other two types coerce", () => {
  const r = standard(`print(1 == 1.0)
print(1.0 == 1)
print(2 == 1.0)
print(1 != 1.0)
print(1 != 2.0)
print(1 == "a")
print(1.5 == true)
print(true == 1)
print({x: 1} == {x: 1.0})
print({x: 2} == {x: 1.0})
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "true", "false", "false", "true", "false", "false", "false", "true", "false"]], told(r));
});

test("arrays of two types are not equal, whatever their items: `Array[Int]` and `Array[Float]` have no coercion", () => {
  const r = standard(`print([1, 2] == [1.0, 2.0])
print([1, 2] == [1, 2])
print([1] == [])
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["false", "true", "false"]], told(r));
});

test("two objects are equal where they have the same names and each entry equals the entry of its name, in whatever order", () => {
  const r = standard(`print({x: 1} == {x: 1})
print({x: 1, y: 2} == {y: 2, x: 1})
print({x: 1} == {x: 2})
print({x: 1} == {y: 1})
print({x: 1} == {x: 1, y: 2})
print({x: 1} == 1)
print({x: [1, {y: 2}]} == {x: [1, {y: 2}]})
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "true", "false", "false", "false", "false", "true"]], told(r));
});

test("an item whose type has no `eq` refuses the comparison of what holds it", () => {
  const r = standard(`f(x: Int): Int => x
print([f] == [f])
`);
  assert.equal(r.refuted, "no eq on Function", told(r));
});

test("an object shows its entries in the order written, and an error shows what was raised with it", () => {
  const r = standard(`print({x: 10, y: 20})
print({})
print({a: [1, {b: "t"}]})
print(error "something broke")
print([error "e"])
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["{x: 10, y: 20}", "{}", "{a: [1, {b: t}]}", "error(something broke)", "[error(e)]"]], told(r));
});

test("a binding with a type is started at its line: a type that does not hold refutes the text though nothing reads the name", () => {
  const unread = standard(`print("a")
x: Int = "no"
print("b")
`);
  assert.deepEqual([unread.refuted, unread.lines], ["a claim that is not true", ["a"]], told(unread));
  const inside = standard(`f(n: Int): Int =>
  k: Int = "no"
  n + 1
print(f(1))
`);
  assert.deepEqual([inside.refuted, inside.lines], ["a claim that is not true", []], told(inside));
  // A binding with no type keeps the rule: it is evaluated when something reads it.
  const plain = standard(`x = 1 / 0
print("ok")
`);
  assert.deepEqual([plain.findings, plain.refuted, plain.lines], [[], undefined, ["ok"]], told(plain));
});

test("a binding with a type is a binding of its block: one written below may be used by a binding above, and a statement above that needs it is refused", () => {
  const r = standard(`y = x + 1
x: Int = 5
print(y)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["6"]], told(r));
  const above = standard(`print(x)
x: Int = 5
`);
  assert.equal(above.findings.length, 1, told(above));
  assert.match(above.findings[0], /the statement at 1:1 needs x, which x <- … binds below it at 2:1/);
});

test("a binding of a function's body that nothing in the body reads is refused; one with a type, and the names a pattern binds, are not", () => {
  const r = standard(`f(c: Int): Int =>
  y = c + 1
  z = c + 2
  y
print(f(1))
`);
  assert.equal(r.findings.length, 1, told(r));
  assert.match(r.findings[0], /3:3: the name z is bound in this block and nothing in the block reads it$/);
  const kept = standard(`f(c: Int): Int =>
  k: Int = c
  when {a: c, b: 2} is {a, b} then a else 0
print(f(1))
`);
  assert.deepEqual([kept.findings, kept.refuted, kept.lines], [[], undefined, ["1"]], told(kept));
});

test("an array of functions written with types has a type: the functions' own, read as a type by its shape", () => {
  const r = standard(`inc(x: Int): Int => x + 1
fns = [inc, inc]
print(fns.length)
print(fns[1](5))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["2", "6"]], told(r));
});

test("a function type in an annotation is a claim: a function of another signature is refused", () => {
  const r = standard(`add(x: Int, y: Int): Int => x + y
apply1(f: (Int) => Int, x: Int): Int => f(x)
print(apply1(add, 41))
`);
  assert.equal(r.refuted !== undefined, true, told(r));
  assert.deepEqual(r.lines, []);
});

test("`when` with a shape: a name alone binds the entry whatever binds the name around it, and a name with a pattern still compares", () => {
  const r = standard(`x = 1
y = 0
point = {x: 3, y: 4}
print(when point is {x, y} then x + y else 0)
print(x + y)
print(when point is {x: x} then 1 else 0)
print(when point is {x: px, y} then px * y else 0)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["7", "1", "0", "12"]], told(r));
});

test("`when` reads the names around it in its clauses and in what a pattern compares with, and refuses where no line fits", () => {
  const r = standard(`b = 100
names = 1000
print(when 1 is n then n + b + names else 0)
limit = 4
print(when 5 is limit + 1 then 1 else 0)
print(when {x: 5} is {x: limit + 1} then 1 else 0)
none_fits = when 5
  is 1 then 1
print(none_fits)
`);
  assert.deepEqual([r.findings, r.lines], [[], ["1101", "1", "1"]], told(r));
  assert.equal(r.refuted, "no pattern fits 5", told(r));
});

// Conditions: `and` and `or` between expressions.
test("`and` and `or` give what `&&` and `||` give: they are looser than every sign, `or` is looser than `and`, and the second operand is evaluated only where it is needed", () => {
  const r = standard(`print(1 < 2 and 2 < 3)
print(1 < 2 and 3 < 2)
print(1 > 2 or 2 < 3)
print(1 == 1 and 2 == 2 || 3 == 4)
print(true or false and false)
print(false and false or true)
print(false and [1][9] == 1)
print(true or [1][9] == 1)
between = x => x > 1 and x < 5
print(between(3))
last = true and x => x + 1
print(last(4))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "false", "true", "true", "true", "true", "false", "true", "true", "5"]], told(r));
});

test("a clause's pattern ends at `and`, and the condition after it may hold `and` and `or`", () => {
  const r = standard(`size(k) => when k
  is 0 then "none"
  is n and n < 5 or n == 100 then "few"
  is n and n > 5 and n < 9 then "some"
  is _ then "many"
print(size(0))
print(size(3))
print(size(100))
print(size(7))
print(size(50))
print(when 3 is n and n > 1 and n < 5 then "in" else "out")
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["none", "few", "few", "some", "many", "in"]], told(r));
});

test("an `if` whose `then` and `else` stand on the lines after it takes a condition written with `and` and `or`", () => {
  const r = standard(`safe(arr, idx) =>
  if idx >= 0 and idx < 3
    then arr[idx]
    else error "index out of bounds"
print(safe([10, 20, 30], 1))
print(error of safe([10, 20, 30], 10))
inside(a) => if a > 0 and a < 10 or a == 99 then "in" else "out"
print(inside(5))
print(inside(99))
print(inside(50))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["20", "index out of bounds", "in", "in", "out"]], told(r));
});

// A pattern that names a type: by name in braces, by place in brackets.
const PAIR_TYPE = [
  MATCHING,
  "Pair = {name: \"Pair\", members: {invert: {kind: \`method, f: p => standard.array([p.a, p.b]), symbols: [symbol(\"Pair::invert\")], given: true}}}",
  "pair = value.typed({a: n(3), b: n(4)}, Pair)",
].join("\n");

test("by name, a value fits where it is of the type and has each entry named; with no name the type alone is asked", () => {
  const r = inAllegretto(`${PAIR_TYPE}
show(standard.matched(pair, [standard.clause(standard.of_type(Pair, {b: standard.bound(\`k)}), [\`k], k => k)], n(0)))
show(m(pair, standard.of_type(Pair, {c: standard.any})))
show(m(pair, standard.of_type(standard.Object, {a: standard.any})))
show(m(n(7), standard.of_type(Pair, {a: standard.any})))
show(m(n(7), standard.of_type(standard.Int, {})))
show(m(n(7), standard.of_type(standard.Int, {a: standard.any})))
show(m(pair, standard.of_type(Pair, {a: standard.exactly(n(3)), b: standard.exactly(n(5))})))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["4", "-1", "-1", "-1", "1", "-1", "-1"]], told(r));
});

test("by place, a value fits where it is of the type and each argument its type's `invert` gives fits the pattern in that place", () => {
  const r = inAllegretto(`${PAIR_TYPE}
show(standard.matched(pair, [standard.clause(standard.made_by(Pair, [standard.bound(\`x), standard.bound(\`y)]), [\`y, \`x], (y, x) => standard.applied(\`sub, [y, x]))], n(0)))
show(m(pair, standard.made_by(Pair, [standard.exactly(n(3)), standard.any])))
show(m(pair, standard.made_by(Pair, [standard.exactly(n(4)), standard.any])))
show(m(pair, standard.made_by(Pair, [standard.bound(\`x), standard.bound(\`x)])))
show(m(n(7), standard.made_by(Pair, [standard.any, standard.any])))
nested = value.typed({a: pair, b: n(9)}, Pair)
show(standard.matched(nested, [standard.clause(standard.made_by(Pair, [standard.made_by(Pair, [standard.any, standard.bound(\`k)]), standard.any]), [\`k], k => k)], n(0)))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["1", "1", "-1", "-1", "-1", "4"]], told(r));
});

test("by place, a type with no `invert` is refused whatever the value", () => {
  const r = inAllegretto(`${PAIR_TYPE}\nshow(m(n(7), standard.made_by(standard.Object, [standard.any])))\n`);
  assert.equal(r.refuted, "no invert on Object", told(r));
});

test("by place, a pattern that writes more places or fewer than `invert` gives arguments is refused", () => {
  const r = inAllegretto(`${PAIR_TYPE}\nshow(m(pair, standard.made_by(Pair, [standard.any])))\n`);
  assert.equal(r.refuted, "the invert of Pair gives 2 argument(s), and the pattern writes 1", told(r));
});

test("`T{x, y: P}` reads by name: the type is asked, the names bound are the pattern's, and a call in brackets is still compared", () => {
  const r = standard(`obj = {width: 5, height: 10}
print(when obj is Object{width, height} then width * height else 0)
print(when obj is Object{height: h} then h else 0)
print(when obj is Object{depth} then 1 else 0)
print(when 5 is Object{height: h} then h else 0)
print(when obj is Int{height: h} then h else 0)
print(when 5 is Int{} then 1 else 0)
kind(v) => when v
  is Int{} then "a number"
  is Object{width: 5, height: h} and h > 5 then "tall"
  is _ then "other"
print(kind(3))
print(kind(obj))
print(kind("a"))
next(x) => x + 1
print(when 6 is (next(5)) then 1 else 0)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["50", "10", "0", "0", "0", "1", "a number", "tall", "other", "1"]], told(r));
});

test("`T(a, b)` reads by place, and so is refused of an object, which has no `invert`", () => {
  const r = standard(`obj = {width: 5, height: 10}
print(when obj is Object(width, _) then width else 0)
`);
  assert.deepEqual(r.findings, [], told(r));
  assert.equal(r.refuted, "no invert on Object", told(r));
});

test("by place, a function that carries `invert` is asked of every value: it gives the arguments that make the value, or `none` where there are none", () => {
  const r = inAllegretto(`${PAIR_TYPE}
after = value.typed(k => standard.applied(\`add, [k, n(1)]), {name: "Function", params: [], returns: [], members: {invert: {kind: \`method, f: v => if standard.applied(\`gt, [v, n(0)]) then standard.array([standard.applied(\`sub, [v, n(1)])]) else standard.none, symbols: [symbol("Function::invert")], given: true}}})
show(standard.matched(n(5), [standard.clause(standard.made_by(after, [standard.bound(\`k)]), [\`k], k => k)], n(0 - 1)))
show(m(n(5), standard.made_by(after, [standard.exactly(n(4))])))
show(m(n(5), standard.made_by(after, [standard.exactly(n(3))])))
show(m(n(0), standard.made_by(after, [standard.any])))
show(standard.matched(n(2), [standard.clause(standard.made_by(after, [standard.made_by(after, [standard.bound(\`k)])]), [\`k], k => k)], n(0 - 1)))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["4", "1", "-1", "-1", "0"]], told(r));
});

test("by place, a function with no `invert` is refused whatever the value", () => {
  const r = inAllegretto(`${PAIR_TYPE}\nshow(m(n(7), standard.made_by(k => k, [standard.any])))\n`);
  assert.equal(r.refuted, "no invert on Function", told(r));
});

// The methods of an array (the fifth program of the types score, tests/arrays.alg).
test("`slice` gives the items from a place up to another, and a place past the end is the end", () => {
  const r = standard(`a = [1, 2, 3, 4, 5]
s = a.slice(1, 3)
print(s.length)
print(s[0])
print(s[1])
print(a.slice(3, 9).length)
print(a.slice(2, 1).length)
print(a.slice(0, 5).length)
print(a.length)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["2", "2", "3", "2", "0", "5", "5"]], told(r));
  const e = standard("print([1].slice(0 - 1, 1).length)\n");
  assert.equal(e.refuted, "slice takes a number of at least 0", told(e));
});

test("`concat` gives the items of one array and then those of another, and refuses what is no array", () => {
  const r = standard(`c = [1].concat([2, 3])
print(c.length)
print(c[0])
print(c[2])
print([].concat([]).length)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3", "1", "3", "0"]], told(r));
  const e = standard("print([1].concat(2).length)\n");
  assert.equal(e.refuted, "no concat of Array and Int", told(e));
});

test("`map` gives what a function gives of each item, and `filter` the items a function holds of, in their order: a function written there, one under a name, and one with types", () => {
  const r = standard(`d = [1, 2, 3].map(x => x * 2)
print(d.length)
print(d[0])
print(d[2])
square(x) => x * x
print([1, 2, 3, 4].map(square)[3])
cube(x: Int): Int => x * x * x
print([3].map(cube)[0])
big = [1, 5, 2, 4].filter(x => x > 3)
print(big.length)
print(big[0])
print(big[1])
print([1, 2, 3, 4, 5, 6].filter(x => x > 2).map(x => x * 10)[0])
print([].map(x => x).length)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3", "2", "6", "16", "27", "2", "5", "4", "30", "0"]], told(r));
});

test("`reduce` hands a function what it gave before and the next item, from the first value on and in the items' order", () => {
  const r = standard(`print([1, 2, 3, 4, 5].reduce((acc, x) => acc + x, 0))
print([1, 2, 3].reduce((acc, x) => acc * 10 + x, 0))
print([].reduce((acc, x) => acc + x, 7))
print(["a", "b"].reduce((acc, x) => acc + x, ">"))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["15", "123", "7", ">ab"]], told(r));
});

// Optional arguments: the last parameters may have a default, worked out from those before.
test("a parameter's default is given where the argument is not written, and is an expression of the parameters before it, those filled in among them", () => {
  const r = standard(`grow(x, by = 1) => x + by
print(grow(5))
print(grow(5, 10))
span(from: Int, to: Int = from + 2, step = to - from): Int => from + to + step
print(span(1))
print(span(1, 5))
print(span(1, 5, 100))
all(a = 1, b = a + 1) => a + b
print(all())
f = (x, y = x * 2) => x + y
print(f(4))
by = 1000
print(grow(1))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["6", "15", "6", "10", "106", "3", "12", "2"]], told(r));
});

test("an argument with no default that is not written is refused, and so is a default of the wrong type, and a parameter with no default after one that has one", () => {
  const few = standard("grow(x, by = 1) => x + by\nprint(grow())\n");
  assert.equal(few.refuted, "argument 1 of 2 is not written and has no default", told(few));
  const many = standard("grow(x, by = 1) => x + by\nprint(grow(1, 2, 3))\n");
  assert.equal(many.refuted, "a function of 2 parameter(s) was given 3 argument(s)", told(many));
  const typed = standard("label(x: Int, s: String = x): Int => x\nprint(label(1))\n");
  assert.notEqual(typed.refuted, undefined, told(typed));
  assert.deepEqual(typed.lines, [], told(typed));
  const order = standard("odd(x = 1, y) => x + y\nprint(odd(1, 2))\n");
  assert.equal(order.refuted, "a parameter with no default follows one that has a default", told(order));
});

test("a function with defaults handed to `map`, `filter` or `reduce` is applied with them, and so is a bound method", () => {
  const r = standard(`grow(x, by = 1) => x + by
print([1, 2].map(grow)[1])
print([0, 1].filter((x, limit = 0) => x > limit).length)
print([1, 2].reduce((acc, x, more = 10) => acc + x + more, 0))
cut = "hello".slice
print(cut(2))
print(cut(1, 3))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3", "1", "23", "llo", "el"]], told(r));
});

test("`slice` of an array and of a text without an end runs to the end, and `replace` without a count replaces every place and with one the first places only", () => {
  const r = standard(`a = [1, 2, 3, 4]
print(a.slice(1).length)
print(a.slice(1)[0])
print(a.slice(9).length)
print(a.slice(1, 2).length)
print("hello".slice(2))
print("hello".slice(1, 3))
print("aabbcc".replace("b", "x"))
print("aabbcc".replace("b", "x", 1))
print("aabbcc".replace("b", "x", 0))
print("aabbcc".replace("b", "x", 9))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3", "2", "0", "1", "llo", "el", "aaxxcc", "aaxbcc", "aabbcc", "aaxxcc"]], told(r));
});

// ---- A type is a value of the type `Type` ----

test("each type of the standard language is of the type `Type`, and `Type` is of itself; a value that is no type is not", () => {
  const r = standard(`print(Int instanceof Type)
print(Float instanceof Type)
print(String instanceof Type)
print(Bool instanceof Type)
print(Array instanceof Type)
print(Object instanceof Type)
print(Function instanceof Type)
print(None instanceof Type)
print(Error instanceof Type)
print(Type instanceof Type)
print(5 instanceof Type)
print(Int instanceof Int)
t: Type = String
print(t)
print(Type)
print(type of Int)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "true", "true", "true", "true", "true", "true", "true", "true", "true", "false", "false", "String", "Type", "Type"]], told(r));
});

test("two types are equal where they are one type, and a type equals no value that is not a type", () => {
  const r = standard(`print(Int == Int)
print(Int == Float)
print(Int == 5)
print(5 == Int)
print(Type == Type)
print(Type == Int)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "false", "false", "false", "true", "false"]], told(r));
});

test("`is T` compares with the type and `is T{}` asks the type of the value, in one `when`", () => {
  const r = standard(`pick(v) => when v
  is Int then "the type Int"
  is Type then "the type Type"
  is Int{} then "an Int"
  is Type{} then "another type"
  is _ then "other"
print(pick(Int))
print(pick(Type))
print(pick(5))
print(pick(Float))
print(pick("a"))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["the type Int", "the type Type", "an Int", "another type", "other"]], told(r));
});

test("the type of `Type` is `Type` however often it is asked", () => {
  const r = inAllegretto(`capability output
import standard
import value
of(v) => standard.type_of(v)
output.write(standard.shown(of(of(of(standard.Type)))))
output.write(standard.shown(standard.conforms(of(of(standard.Type)), standard.Type)))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["Type", "true"]], told(r));
});

// ---- A type a program defines ----

const POINT = "Point = Type.define({x: Int, y: Int})\n";
const refusedBy = (text: string): string | undefined => standard(text).refuted;

test("`Type.define` gives a type named by its binding; applied, it makes a value whose fields are read by name", () => {
  const r = standard(`${POINT}p = Point(3, 4)
print(p.x)
print(p.y)
print(p)
print(Point)
print(Point instanceof Type)
print(p instanceof Point)
print(p instanceof Object)
print(type of p)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3", "4", "Point(3, 4)", "Point", "true", "true", "false", "Point"]], told(r));
});

test("a value of a defined type is refused where the arguments are not the fields: their number, their types, a field that is not there", () => {
  assert.equal(refusedBy(`${POINT}print(Point(1))\n`), "Point takes 2 argument(s), and 1 are written");
  assert.equal(refusedBy(`${POINT}print(Point(1, "a"))\n`), "a claim that is not true");
  assert.equal(refusedBy(`${POINT}print(Point(1, 2).z)\n`), "no member z on Point");
  assert.equal(refusedBy("print(Int(3))\n"), "no new on Int");
});

test("`Type.define` refuses a spec that is no object, an entry that is no type and no function, and a bundle that is no type", () => {
  assert.equal(refusedBy("P = Type.define(5)\nprint(P)\n"), "the spec of Type.define is no Object");
  assert.equal(refusedBy("P = Type.define({x: 5})\nprint(P)\n"), "an entry of the spec of Type.define is no type and no function");
  // Any type may be drawn.
  assert.equal(refusedBy("P = Type.define({x: Int}, 5)\nprint(P)\n"), "a bundle of Type.define is no type");
});

test("two values of a defined type are equal where each field is; a pattern takes one apart by place and by name", () => {
  const r = standard(`${POINT}p = Point(3, 4)
print(p == Point(3, 4))
print(p == Point(3, 5))
print(p == 3)
print(when p is Point(a, b) then a + b else 0)
print(when p is Point{y} then y else 0)
print(when p is Point(3, b) then b else 0)
print(when 5 is Point(a, b) then 1 else 0)
Line = Type.define({from: Point, tag: String})
l = Line(p, "a")
print(l)
print(when l is Line(Point(a, b), t) then a * b else 0)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "false", "false", "7", "4", "4", "0", "Line(Point(3, 4), a)", "12"]], told(r));
});

test("a type is named by its fields where no binding holds its definition, and keeps its name under another binding; a type with no field has one value", () => {
  const r = standard(`${POINT}print(Type.define({a: String}))
Other = Point
print(Other)
make(t: Type, a, b) => t(a, b)
print(make(Other, 1, 2))
export Empty = Type.define({})
print(Empty())
print(Empty() == Empty())
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["{a: String}", "Point", "Point(1, 2)", "Empty()", "true"]], told(r));
});

test("a last parameter written after three dots takes the arguments left, as an array; it is the last and no parameter beside it has a default", () => {
  const r = standard(`all(first, ...more) => more.length
print(all(1))
print(all(1, 2, 3))
g = (...xs) => xs
print(g().length)
print(g(7, 8)[1])
print(g(7) instanceof Array)
print([1, 2].map((x, ...r) => x + r.length)[1])
typed(a: Int, ...more): Int => a + more.length
print(typed(1, 1, 1))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["0", "2", "0", "8", "true", "2", "3"]], told(r));
  assert.equal(refusedBy("f(...a, b) => 1\nprint(f(1))\n"), "a parameter that takes the rest is not the last");
  assert.equal(refusedBy("f(a = 1, ...b) => 1\nprint(f(1))\n"), "a function whose last parameter takes the rest has a default");
  assert.equal(refusedBy("f(a, b, ...c) => c.length\nprint(f(1))\n"), "argument 2 of 2 before the rest is not written");
});

// ---- Methods of a spec, and bundles ----

/** A program of the corpus, run as written; and the lines its `// expect:` comments pin, in order. */
const pinned = (file: string): { text: string; pins: string[] } => {
  const text = fs.readFileSync(file, "utf8");
  return { text, pins: [...text.matchAll(/\/\/ expect: (.*)$/gm)].map((m) => m[1]!) };
};

test("tests/mixins.alg, as it is written, prints what it pins: methods of a spec, a type drawn, a bundle of methods alone", () => {
  const { text, pins } = pinned("next/corpus/programs/tests/mixins.alg");
  const r = standard(text);
  assert.equal(pins.length, 8);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, pins], told(r));
});

test("a type that draws a type holds its fields before its own and its methods; the methods written in for a record are not drawn", () => {
  const r = standard(`P = Type.define({x: Int, y: Int, sum: (self) => self.x + self.y})
Q = Type.define({z: Int, all: (self) => self.sum() + self.z}, P)
q = Q(1, 2, 3)
print(q)
print(q.z)
print(q.sum())
print(q.all())
print(when q is Q(a, b, c) then c else 0)
print(q == Q(1, 2, 3))
print(q instanceof Q)
M = Type.define({m: (self) => 1})
B = Type.define({}, M)
C = Type.define({}, M)
D = Type.define({m: (self) => 5, eq: (a, b) => true, shown: (a) => "dee"}, B, C)
print(B().m())
print(D().m())
print(D() == 3)
print(D())
print(Type.define({m: (self) => 1, x: Int}))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["Q(1, 2, 3)", "3", "3", "6", "3", "true", "true", "1", "5", "true", "dee", "{m: Function, x: Int}"]], told(r));
});

test("a type with fields that draws a type whose values are no structures refuses, whether the spec or a type drawn has the fields", () => {
  const refusal = (t: string): string => `Type.define draws ${t}, whose values are no structures, into a type with fields`;
  assert.equal(refusedBy("Point = Type.define({x: Int, y: Int}, Int)\nprint(Point)\n"), refusal("Int"));
  assert.equal(refusedBy("Named = Type.define({name: String}, String)\nprint(Named)\n"), refusal("String"));
  assert.equal(refusedBy("P = Type.define({x: Int})\nQ = Type.define({m: (self) => 1}, P, Int)\nprint(Q)\n"), refusal("Int"));
  assert.equal(refusedBy("Pos = Int.where(n => n > 0)\nR = Type.define({x: Int}, Pos)\nprint(R)\n"), refusal("Pos"));
  const r = standard("Loud = Type.define({twice: (self) => 8}, Int)\nprint(Loud(4).twice())\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["8"]], told(r));
});

// One name drawn from two types does not refuse: the two are held apart.
test("drawing refuses a field drawn as two types, and a name that is a field and a method", () => {
  assert.equal(refusedBy("P = Type.define({x: Int})\nR = Type.define({x: String}, P)\nprint(R)\n"), "Type.define draws the field x as Int and as String");
  assert.equal(refusedBy("M = Type.define({x: (self) => 1})\nA = Type.define({x: Int}, M)\nprint(A)\n"), "x is a field and a method of one type");
});

// ---- One collection of members ----

test("a type holds one collection of members: a field's entry is its type, and a name is one member", () => {
  const r = standard(`P = Type.define({x: Int, m: (self) => self.x})
print(P.members.x.type)
print(P.members.x.type == Int)
print(P(4).m())
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["Int", "true", "4"]], told(r));
  assert.equal(refusedBy("P = Type.define({eq: Int})\nprint(P)\n"), "eq is a field and a method of one type");
  assert.equal(refusedBy("M = Type.define({x: Int})\nA = Type.define({x: (self) => 1}, M)\nprint(A)\n"), "x is a field and a method of one type");
  // A type that draws `String` is a type of bits, made from one text. A computed member is not drawn.
  assert.equal(refusedBy('A = Type.define({}, String)\nprint(A("ab").length)\n'), "no member length on A");
  assert.equal(refusedBy("A = Type.define({}, String)\nprint(A().length)\n"), "A takes 1 argument(s), and 0 are written");
});

// ---- Interfaces ----

for (const [file, count] of [["next/corpus/programs/tests/typed-types.alg", 9], ["next/corpus/programs/tests/interfaces.alg", 8]] as const) {
  test(`${file}, as it is written, prints what it pins`, () => {
    const { text, pins } = pinned(file);
    const r = standard(text);
    assert.equal(pins.length, count);
    assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, pins], told(r));
  });
}

const AB = `A = Interface.define({x: Int})
B = Interface.define({y: Int}, A)
P = Type.define({x: Int, y: Int}, B)
Q = Type.define({x: Int, y: Int})
p = P(1, 2)
q = Q(1, 2)
`;

test("a value conforms to an interface where its type drew it and defined its members; the same names written without drawing do not conform", () => {
  const r = standard(`${AB}print(p instanceof A)
print(p instanceof B)
print(q instanceof A)
print(q instanceof B)
print(B)
print(B instanceof Type)
print(5 instanceof A)
sum(v: A) => v.x + 1
print(sum(p))
same(v: B) => v
print(same(p))
print(same(p) instanceof P)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "true", "false", "false", "B", "true", "false", "2", "P(1, 2)", "true"]], told(r));
  assert.equal(refusedBy(`${AB}sum(v: A) => v.x\nprint(sum(q))\n`), "a claim that is not true");
});

test("a loose interface asks for the names and their types and not for the drawing", () => {
  const r = standard(`${AB}print(q instanceof ~A)
print(q instanceof ~B)
R = Type.define({x: String})
print(R("a") instanceof ~A)
print(5 instanceof ~A)
Printable = Interface.define({toString: Function})
print(42 instanceof ~Printable)
print("hello" instanceof ~Printable)
F = Type.define({toString: Int})
print(F(1) instanceof ~Printable)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "true", "false", "false", "true", "true", "false"]], told(r));
});

test("where an interface asks for a member of an interface, the member's type conforms as that one is written: drawn, or loose", () => {
  const r = standard(`S = Interface.define({show: Function})
N = Interface.define({inner: S})
M = Interface.define({inner: ~S})
T = Type.define({show: (self) => "t"}, S)
U = Type.define({show: (self) => "u"})
W = Type.define({inner: T})
X = Type.define({inner: U})
print(W(T()) instanceof ~N)
print(X(U()) instanceof ~N)
print(X(U()) instanceof ~M)
D = Type.define({inner: T}, N)
print(D(T()) instanceof N)
print(D(T()).inner.show())
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "false", "true", "true", "t"]], told(r));
  assert.equal(refusedBy('S = Interface.define({show: Function})\nN = Interface.define({inner: S})\nU = Type.define({show: (self) => "u"})\nD = Type.define({inner: U}, N)\nprint(D)\n'), "inner is asked for as S by N and written as U");
});

test("a type that draws an interface defines each member it asks for, of the type asked; an interface's spec holds types and functions and it draws interfaces only", () => {
  // A type that leaves a member asked for undefined is abstract: it refuses where a value is made, and not
  // where the type is defined.
  assert.equal(refusedBy("H = Interface.define({x: Int, show: Function})\nP = Type.define({y: Int}, H)\nprint(P)\nprint(P(1))\n"), "P holds x asked for and not defined");
  assert.equal(refusedBy("H = Interface.define({x: Int})\nP = Type.define({x: String}, H)\nprint(P)\n"), "x is asked for as Int by H and written as String");
  assert.equal(refusedBy("H = Interface.define({show: Function})\nP = Type.define({show: Int}, H)\nprint(P)\n"), "show is asked for as Function by H and written as Int");
  assert.equal(refusedBy("H = Interface.define({x: Int})\nP = Type.define({x: (self) => 1}, H)\nprint(P)\n"), "x is asked for as Int by H and written as a function");
  assert.equal(refusedBy("H = Interface.define({x: 5})\nprint(H)\n"), "an entry of the spec of Interface.define is no type and no function");
  assert.equal(refusedBy("H = Interface.define({x: Int}, Int)\nprint(H)\n"), "an interface draws interfaces only");
  // A name two interfaces ask does not refuse: the spec combines them.
});

// ---- Member symbols and one rule of conformance ----

test("a value conforms to each type its type drew, by one rule for concrete types, mixins and interfaces; and keeps its own type", () => {
  const r = standard(`P = Type.define({x: Int, area: (self) => 1})
Q = Type.define({y: Int, area: (self) => 2}, P)
M = Type.define({twice: (self) => self.x * 2})
R = Type.define({z: Int}, Q, M)
Lookalike = Type.define({x: Int, area: (self) => 1})
Empty = Type.define({})
q = Q(1, 2)
r = R(1, 2, 3)
print(q instanceof P)
print(P(1) instanceof Q)
print(r instanceof P)
print(r instanceof Q)
print(r instanceof M)
print(Lookalike(1) instanceof P)
print(q instanceof Empty)
area(p: P): Int => p.area()
print(area(q))
own(p: P) => p.y
print(own(q))
describe(v) => when v is P{x} then "a P" else "no P"
print(describe(r))
print(describe(Lookalike(1)))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "false", "true", "true", "true", "false", "false", "2", "2", "a P", "no P"]], told(r));
});

test("two members of one base name drawn from two types are held apart, and read by the symbol `A.symbol` gives", () => {
  const apart = "A = Type.define({x: Int})\nB = Type.define({x: Int})\nC = Type.define({y: Int}, A, B)\nc = C(1, 2, 3)\n";
  const r = standard(`${apart}print(c[A.symbol("x")])
print(c[B.symbol("x")])
print(c.y)
print(c instanceof A)
print(c instanceof B)
print(c)
M = Type.define({m: (self) => 1})
N = Type.define({m: (self) => 2})
K = Type.define({}, M, N)
k = K()
print(k[M.symbol("m")]())
print(k[N.symbol("m")]())
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["1", "2", "3", "true", "true", "C(1, 2, 3)", "1", "2"]], told(r));
  assert.equal(refusedBy(`${apart}print(c.x)\n`), "x names more than one member of C");
  assert.equal(refusedBy(`${apart}print(A.symbol("z"))\n`), "no member z on A has a symbol");
  assert.equal(refusedBy(`${apart}print(c[C.symbol("x")])\n`), "no member x on C has a symbol");
});

test("the spec combines the members of a base name it writes: one member, under the symbols of each, that conforms to each", () => {
  const r = standard(`A = Type.define({x: Int})
B = Type.define({x: Int})
D = Type.define({x: Int, y: Int}, A, B)
d = D(7, 8)
print(d)
print(d.x)
print(d[A.symbol("x")])
print(d[B.symbol("x")])
print(d instanceof A)
print(d instanceof B)
Shown = Interface.define({toString: Function})
Named = Interface.define({toString: Function})
T = Type.define({toString: (self) => "t"}, Shown, Named)
t = T()
print(t.toString())
print(t instanceof Shown)
print(t instanceof Named)
M = Type.define({m: (self) => 1})
N = Type.define({m: (self) => 2})
K = Type.define({m: (self) => 3}, M, N)
print(K().m())
print(K() instanceof M)
print(K() instanceof N)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["D(7, 8)", "7", "7", "7", "true", "true", "t", "true", "true", "3", "true", "true"]], told(r));
  assert.equal(refusedBy("A = Type.define({x: Int})\nB = Type.define({x: String})\nD = Type.define({x: Int}, A, B)\nprint(D)\n"), "Type.define draws the field x as String and as Int");
});

test("a member drawn twice under one symbol is one member, and the one drawn last stands", () => {
  const r = standard(`A = Type.define({x: Int, area: (self) => 1})
B = Type.define({area: (self) => 2}, A)
C = Type.define({}, A)
D = Type.define({}, C, B)
E = Type.define({}, B, C)
print(D(5))
print(D(5).area())
print(E(5).area())
print(D(5) instanceof A)
print(D(5) instanceof B)
H = Interface.define({show: Function})
P = Type.define({show: (self) => "p"}, H)
S = Type.define({}, P, H)
print(S().show())
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["D(5)", "2", "1", "true", "true", "p"]], told(r));
});

// A type with fields cannot draw `Int`: what is held of conformance is of a type with fields that draws nothing.
test("a type with fields does not conform to `Int`: its values are structures", () => {
  const point = "Point = Type.define({x: Int, y: Int})\np = Point(3, 4)\n";
  const r = standard(`${point}print(p instanceof Int)\nprint(3 instanceof Int)\nprint(3 instanceof String)\n`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["false", "true", "false"]], told(r));
  assert.equal(standard(`${point}f(n: Int): Int => n\nprint(f(p))\n`).refuted, "a claim that is not true");
});

// The second operand conforms to the type, and need not be of it by name: `1 + Loud(4)` is accepted, as a
// parameter typed `Int` accepts the same value.
test("a sign of a built-in type takes a second operand that conforms to the type: a value of a type that draws it, and not one of another type of bits", () => {
  const loud = "Loud = Type.define({twice: (self) => self + self}, Int)\nPos = Int.where(n => n > 0)\n";
  const r = standard(`${loud}print(Loud(4) + 1)\nprint(1 + Loud(4))\nprint(Loud(4) + Loud(4))\nprint(Loud(4).twice())\nprint(10 - Pos(3))\nprint(2 < Loud(4))\nprint("abc".slice(0, Loud(2)))\n`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["5", "5", "8", "8", "7", "true", "ab"]], told(r));
  assert.equal(refusedBy(`${loud}print(1 + 1.5)\n`), "no + of Int and Float");
  assert.equal(refusedBy(`${loud}Wide = Type.define({w: (self) => 1}, Float)\nprint(1 + Wide(1.5))\n`), "no + of Int and Wide");
  assert.equal(refusedBy(`${loud}P = Type.define({x: Int})\nprint(1 + P(2))\n`), "no + of Int and P");
});

// Signatures.
test("`Function.of` writes a signature with no body, and a function conforms to it by its own signature", () => {
  const r = standard(`F = Function.of([Int, Int], Bool)
print(F)
lt(a: Int, b: Int): Bool => a < b
print(lt instanceof F)
print(lt instanceof Function)
plain = (a, b) => a < b
print(plain instanceof F)
print(plain instanceof Function)
one(a: Int): Bool => a < 1
print(one instanceof F)
wide(a, b): Bool => true
print(wide instanceof F)
open(a: Int, b: Int) => a < b
print(open instanceof F)
print(lt instanceof Function.of([Int, Int], Int))
print(lt instanceof Function.of([Int, String], Bool))
uses(f: Function.of([Int, Int], Bool)): Bool => f(1, 2)
print(uses(lt))
print(5 instanceof F)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined,
    ["Function.of([Int, Int], Bool)", "true", "true", "false", "true", "false", "true", "false", "false", "false", "true", "false"]], told(r));
  assert.equal(refusedBy("F = Function.of(5, Int)\nprint(F)\n"), "the parameters of Function.of are no Array");
  assert.equal(refusedBy("F = Function.of([Int, 5], Int)\nprint(F)\n"), "a parameter of Function.of is no type");
  assert.equal(refusedBy("F = Function.of([Int], 5)\nprint(F)\n"), "what Function.of returns is no type");
});

test("an override conforms to the signature of the method it overrides, the first parameter apart; a field written again conforms to the field's type", () => {
  const P = "P = Type.define({x: Int, scale: (p, k: Int): Int => p.x * k})\n";
  const r = standard(`${P}Q = Type.define({y: Int, scale: (q, k: Int): Int => q.y * k}, P)
print(Q(1, 2).scale(3))
W = Type.define({scale: (q, k): Int => 7}, P)
print(W(1).scale(3))
print(W(1) instanceof P)
A = Type.define({a: Int})
B = Type.define({b: Int}, A)
H = Type.define({inner: A})
N = Type.define({inner: B}, H)
print(N(B(1, 2)).inner.b)
print(N(B(1, 2)) instanceof H)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["6", "7", "true", "2", "true"]], told(r));
  assert.equal(refusedBy(`${P}Q = Type.define({scale: (q, k: String): Int => 1}, P)\nprint(Q)\n`), "scale of P is Function.of([_, Int], Int) and is written as Function.of([_, String], Int)");
  assert.equal(refusedBy(`${P}Q = Type.define({scale: (q, k: Int): String => "s"}, P)\nprint(Q)\n`), "scale of P is Function.of([_, Int], Int) and is written as Function.of([_, Int], String)");
  assert.equal(refusedBy(`${P}Q = Type.define({scale: (q, k: Int) => 1}, P)\nprint(Q)\n`), "scale of P is Function.of([_, Int], Int) and is written as Function.of([_, Int], _)");
  assert.equal(refusedBy(`${P}Q = Type.define({scale: (q): Int => 1}, P)\nprint(Q)\n`), "scale of P is Function.of([_, Int], Int) and is written as Function.of([_], Int)");
  assert.equal(refusedBy(`${P}Q = Type.define({scale: (q, k) => 1}, P)\nprint(Q)\n`), "scale of P is Function.of([_, Int], Int) and is written as a function with no types");
  assert.equal(refusedBy("A = Type.define({a: Int})\nB = Type.define({b: Int}, A)\nH = Type.define({inner: B})\nN = Type.define({inner: A}, H)\nprint(N)\n"), "Type.define draws the field inner as B and as A");
});

test("an interface asks for a signature, by `Function.of` or by a function whose body is not read; a type defines it and a loose interface compares it", () => {
  const Shape = "Shape = Interface.define({area: (s): Int => 0, scale: Function.of([Object, Int], Int)})\n";
  const r = standard(`${Shape}Sq = Type.define({side: Int, area: (s): Int => s.side * s.side, scale: (s, k: Int): Int => s.side * k}, Shape)
q = Sq(3)
print(q.area())
print(q.scale(2))
print(q instanceof Shape)
L = Type.define({area: (s): Int => 1, scale: (s, k: Int): Int => k})
print(L() instanceof ~Shape)
M = Type.define({area: (s): String => "m", scale: (s, k: Int): Int => k})
print(M() instanceof ~Shape)
K = Type.define({area: (s) => 1, scale: (s, k: Int): Int => k})
print(K() instanceof ~Shape)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["9", "6", "true", "true", "false", "false"]], told(r));
  assert.equal(refusedBy(`${Shape}T = Type.define({area: (s): String => "a", scale: (s, k: Int): Int => k}, Shape)\nprint(T)\n`), "area is asked for as Function.of([_], Int) by Shape and written as Function.of([_], String)");
  assert.equal(refusedBy(`${Shape}T = Type.define({area: (s): Int => 1, scale: (s, k) => k}, Shape)\nprint(T)\n`), "scale is asked for as Function.of([Object, Int], Int) by Shape and written as a function with no types");
  assert.equal(refusedBy(`${Shape}T = Type.define({area: (s): Int => 1, scale: Int}, Shape)\nprint(T)\n`), "scale is asked for as Function.of([Object, Int], Int) by Shape and written as Int");
});

test("a type that holds a member asked for and not defined is abstract: it is a type, it makes no value, and a type that draws it and defines the member does", () => {
  const Shape = "Shape = Type.define({name: String, area: Function.of([Object], Int), twice: (s): Int => s.area() * 2})\n";
  const r = standard(`${Shape}print(Shape)
Sq = Type.define({side: Int, area: (s): Int => s.side * s.side}, Shape)
q = Sq("sq", 3)
print(q.area())
print(q.twice())
print(q instanceof Shape)
I = Interface.define({show: Function})
print(I)
J = Interface.define({more: Int}, I)
T = Type.define({more: Int, show: (t) => "t"}, J)
print(T(1) instanceof I)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["Shape", "9", "18", "true", "I", "true"]], told(r));
  assert.equal(refusedBy(`${Shape}print(Shape("s"))\n`), "Shape holds area asked for and not defined");
  assert.equal(refusedBy(`${Shape}Sq = Type.define({side: Int, area: (s): String => "a"}, Shape)\nprint(Sq)\n`), "area is asked for as Function.of([Object], Int) by Shape and written as Function.of([_], String)");
  assert.equal(refusedBy(`${Shape}J = Interface.define({more: Int}, Shape)\nprint(J)\n`), "an interface draws interfaces only");
});

// Constrained types.
test("a constrained type holds its base's members and a constraint: a value of the base conforms where the constraint holds of it", () => {
  const r = standard(`PositiveInt = Int.where(n => n > 0)
print(PositiveInt)
print(5 instanceof PositiveInt)
print(0 instanceof PositiveInt)
print("a" instanceof PositiveInt)
half(n: PositiveInt): Int => n / 2
print(half(8))
Small = PositiveInt.where(n => n < 10)
print(Small)
print(5 instanceof Small)
print(50 instanceof Small)
Even = Int.where(n => n % 2 == 0)
print(3 instanceof Even)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["PositiveInt", "true", "false", "false", "4", "Small", "true", "false", "false"]], told(r));
  assert.equal(standard("PositiveInt = Int.where(n => n > 0)\nhalf(n: PositiveInt): Int => n / 2\nprint(half(0))\n").refuted, "a claim that is not true");
  assert.equal(refusedBy("P = Int.where(5)\nprint(P)\n"), "the constraint of where is no function");
});

test("a constrained type makes a value of its own type, which conforms to its base; a constraint it holds is known, and another is asked of the value", () => {
  const r = standard(`PositiveInt = Int.where(n => n > 0)
Small = PositiveInt.where(n => n < 10)
Even = Int.where(n => n % 2 == 0)
p = PositiveInt(7)
print(p)
print(p + 1)
print(p instanceof Int)
print(p instanceof PositiveInt)
print(Small(3) instanceof PositiveInt)
print(PositiveInt(3) instanceof Small)
print(PositiveInt(30) instanceof Small)
print(PositiveInt(3) instanceof Even)
print(PositiveInt(4) instanceof Even)
Range = Type.define({lo: Int, hi: Int}).where(r => r.lo <= r.hi)
print(Range(1, 2))
print(Range(1, 2).hi)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["7", "8", "true", "true", "true", "true", "false", "false", "true", "Range(1, 2)", "2"]], told(r));
  assert.equal(standard("PositiveInt = Int.where(n => n > 0)\nprint(PositiveInt(0))\n").refuted, "a claim that is not true");
  assert.equal(standard('PositiveInt = Int.where(n => n > 0)\nprint(PositiveInt("a"))\n').refuted, "a claim that is not true");
  assert.equal(standard("Small = Int.where(n => n > 0).where(n => n < 10)\nprint(Small(50))\n").refuted, "a claim that is not true");
  assert.equal(standard("Range = Type.define({lo: Int, hi: Int}).where(r => r.lo <= r.hi)\nprint(Range(2, 1))\n").refuted, "a claim that is not true");
  assert.equal(refusedBy("PositiveInt = Int.where(n => n > 0)\nprint(PositiveInt(1, 2))\n"), "PositiveInt takes 1 argument(s), and 2 are written");
});

test("a type that draws a constrained type of bits, with no field, adds methods and may override the base's; its values are bits still", () => {
  const r = standard(`PositiveInt = Int.where(n => n > 0)
Loud = Type.define({shout: (n) => n * 100, add: (a, b) => 0 - 1}, PositiveInt)
l = Loud(2)
print(l)
print(l.shout())
print(l + 1)
print(2 + 1)
print(l instanceof PositiveInt)
print(l instanceof Int)
print(2 instanceof Loud)
takes(n: Int): Int => n + 1
print(takes(l))
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["2", "200", "-1", "3", "true", "true", "false", "-1"]], told(r));
  assert.equal(standard("PositiveInt = Int.where(n => n > 0)\nLoud = Type.define({shout: (n) => n}, PositiveInt)\nprint(Loud(0))\n").refuted, "a claim that is not true");
});

// ---- `Any`, and `Array` applied to a type ----

test("every value conforms to Any, and every type; Any conforms to no other type", () => {
  const r = standard(`Point = Type.define({x: Int, y: Int})
anything(x: Any): Int => 1
typed(a: Int): Int => a
print(anything(3) + anything("a") + anything([1, "a"]) + anything(x => x) + anything(typed) + anything(Point(1, 2)) + anything(Int) + anything(none))
print(3 instanceof Any)
print(Point(1, 2) instanceof Any)
print(Int subtypeof Any)
print(Point subtypeof Any)
print(Any subtypeof Any)
print(Any subtypeof Int)
print(Any subtypeof Point)
print(Any)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["8", "true", "true", "true", "true", "true", "false", "false", "Any"]], told(r));
});

test("Array is one value: what an array's members give, what Array[Any] gives and the type of a list written out are the same type", () => {
  // The members of an array type their answers with the value a list written out carries. So the type of
  // `[]` and the type of `[].concat(xs)` are the same, the specializer can say what a list that is one or the
  // other carries, and `Array[Any]`, which is `Array`, can be applied.
  const r = standard(`import value
print(Array[Any][Int])
print(value.type_of([1].concat([2]))[Int])
print(value.type_of([])[Int])
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["Array[Int]", "Array[Int]", "Array[Int]"]], told(r));
});

test("Array applied to a type is a type named by it: an array conforms where each element conforms, and a parameter of that type claims it", () => {
  const r = standard(`total(xs: Array[Int]): Int => xs.reduce((a, x) => a + x, 0)
print(Array[Int])
print(Array[Int] instanceof Type)
print([1, 2] instanceof Array[Int])
print([1, "a"] instanceof Array[Int])
print([1, 2].map(x => x) instanceof Array[Int])
print(["a"].map(x => x) instanceof Array[Int])
print([] instanceof Array[Int])
print(3 instanceof Array[Int])
print(total([1, 2, 3]))
print(total([1, 2, 3].map(x => x + 1)))
print([[1], [2]] instanceof Array[Array[Int]])
print([[1], ["a"]] instanceof Array[Array[Int]])
print(Array[Any])
print([1, "a"] instanceof Array[Any])
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["Array[Int]", "true", "true", "false", "true", "false", "true", "false", "6", "9", "true", "false", "Array", "true"]], told(r));
  assert.equal(standard('total(xs: Array[Int]): Int => 0\nprint(total([1, "a"]))\n').refuted, "a claim that is not true");
  assert.equal(standard('total(xs: Array[Int]): Int => 0\nprint(total(["a"].map(x => x)))\n').refuted, "a claim that is not true");
  assert.equal(refusedBy("print(Int[Int])\n"), "Int is no generic type");
  assert.equal(refusedBy("print(Array[3])\n"), "what Array is applied to is no type");
  assert.equal(refusedBy("print(Array[Int][Int])\n"), "Array[Int] is no generic type");
});

test("an array of a type conforms to an array of a type that one conforms to, by its type and with no element asked; subtypeof asks whether a type conforms", () => {
  const r = standard(`Pos = Int.where(n => n > 0)
print([Pos(1), Pos(2)] instanceof Array[Int])
print([Pos(1), Pos(2)] instanceof Array[Pos])
print([1, 2] instanceof Array[Pos])
print([0, 2] instanceof Array[Pos])
print(Array[Pos] subtypeof Array[Int])
print(Array[Int] subtypeof Array[Pos])
print(Array[Int] subtypeof Array)
print(Array subtypeof Array[Int])
print(Array[Int] subtypeof Array[Any])
print(Array[Array[Pos]] subtypeof Array[Array[Int]])
print(Pos subtypeof Int)
print(Int subtypeof Pos)
print(Int subtypeof Int)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "true", "true", "false", "true", "false", "true", "false", "true", "true", "true", "false", "true"]], told(r));
});

test("an array written out is typed by its items where they are of one type, and is an array still: its place, its methods and its members are read", () => {
  const r = standard(`xs = [1, 2, 3]
print(xs[1])
print(xs.length)
print(xs.concat([4]).length)
print([1, "a"].concat(xs).length)
print(xs.slice(1, 3)[0])
print(xs.filter(x => x > 1).length)
print(xs instanceof Array)
F = Function.of([Int, Int], Bool)
print(F)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["2", "3", "4", "5", "2", "2", "true", "Function.of([Int, Int], Bool)"]], told(r));
  assert.equal(refusedBy("print([1, 2].nope)\n"), "no member nope on Array[Int]");
  assert.equal(refusedBy('print([1, "a"].nope)\n'), "no member nope on Array");
  assert.equal(refusedBy("print([].nope)\n"), "no member nope on Array");
  assert.equal(refusedBy("print([1, 2].concat(5))\n"), "no concat of Array and Int");
});

// ---- `Type.generic`: a generic type of a program's own ----

test("Type.generic gives a generic type, which the binding names: applied to a type it gives a type named by both, and the same type each time", () => {
  const r = standard(`Box = Type.generic(T => {item: T, get: (b) => b.item})
print(Box)
print(Box[Int])
b = Box[Int](3)
print(b)
print(b.item)
print(b.get())
print(b instanceof Box[Int])
print(b instanceof Box[String])
print(Box[Box[Int]](b).item.item)
open(x: Box[Int]): Int => x.item
print(open(b))
print(Box[Int] instanceof Type)
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["Box", "Box[Int]", "Box[Int](3)", "3", "3", "true", "false", "3", "3", "true"]], told(r));
  assert.equal(standard('Box = Type.generic(T => {item: T})\nprint(Box[Int]("a"))\n').refuted, "a claim that is not true");
  assert.equal(standard('Box = Type.generic(T => {item: T})\nopen(x: Box[Int]): Int => x.item\nprint(open(Box[String]("a")))\n').refuted, "a claim that is not true");
  assert.equal(refusedBy("Box = Type.generic(T => {item: T})\nprint(Box[3])\n"), "what Box is applied to is no type");
  assert.equal(refusedBy("Box = Type.generic(T => 3)\nprint(Box[Int])\n"), "the function of Box gives no spec and no type");
  assert.equal(refusedBy("Box = Type.generic(T => {item: 3})\nprint(Box[Int])\n"), "an entry of the spec of Box is no type and no function");
  assert.equal(refusedBy("Box = Type.generic(T => {item: T})\nprint(Box(3))\n"), "no new on Box");
  assert.equal(refusedBy("print(Type.generic(3))\n"), "what Type.generic is handed is no function");
});

test("the types a generic type gives hold one set of member symbols: one conforms to another where its members do, and a generic type may give a type of bits", () => {
  const r = standard(`Box = Type.generic(T => {item: T})
Pos = Int.where(n => n > 0)
b = Box[Int](3)
print(b instanceof Box[Any])
print(Box[Int] subtypeof Box[Any])
print(Box[Any] subtypeof Box[Int])
print(Box[Pos] subtypeof Box[Int])
print(Box[Int] subtypeof Box[Pos])
print(Box[Pos](Pos(2)) instanceof Box[Int])
print(Box[Int] subtypeof Box[String])
wide(x: Box[Any]): Int => 1
print(wide(b) + wide(Box[String]("a")))
Small = Type.generic(T => T.where(v => true))
print(Small[Int])
print(Small[Int](4) + 1)
print(Small[Int](4) instanceof Int)
print(Small[Int](4) instanceof Small[Int])
print(4 instanceof Small[Int])
`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "true", "false", "true", "false", "true", "false", "2", "Small[Int]", "5", "true", "true", "true"]], told(r));
});
