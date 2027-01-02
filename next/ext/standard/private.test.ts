// Private members of a type a program defines: each form that is read, and each that is refused.

import { test } from "node:test";
import assert from "node:assert/strict";
import { type Ran } from "./../run.js";
import { runStandard } from "./configuration.js";

const told = (r: Ran): string => JSON.stringify({ lines: r.lines, findings: r.findings, refuted: r.refuted });
const standard = (text: string): Ran => runStandard("private/main.alg", (file) => (file === "private/main.alg" ? text : undefined));
const VAULT = 'Vault = Type.define({owner: String, secret: private(Int), reveal: (self) => self.secret})\nv = Vault("alice", 42)\n';

test("a private field is read by a method of the type's own spec, and a read of it written anywhere else refuses and names the type", () => {
  const own = standard(`${VAULT}print(v.reveal())\nprint(v.owner)\npeek(x) => x.reveal()\nprint(peek(v))\n`);
  assert.deepEqual([own.findings, own.refuted, own.lines], [[], undefined, ["42", "alice", "42"]], told(own));
  const outside = standard(`${VAULT}print(v.secret)\n`);
  assert.deepEqual([outside.findings, outside.refuted, outside.lines], [[], "secret is private to Vault", []], told(outside));
  // A read in a function written outside the spec is refused when it is made.
  const late = standard(`${VAULT}snoop(x) => x.secret\nprint(1)\nprint(snoop(v))\n`);
  assert.deepEqual([late.findings, late.refuted, late.lines], [[], "secret is private to Vault", ["1"]], told(late));
  // A function a program writes is no key.
  const fake = standard(`${VAULT}fake = name => true\nprint(v.secret)\n`);
  assert.equal(fake.refuted, "secret is private to Vault", told(fake));
});

test("a private method is called by the type's own text and refused anywhere else", () => {
  const own = standard("Counter = Type.define({n: Int, bump: private((self) => self.n + 1), next: (self) => self.bump()})\nprint(Counter(41).next())\n");
  assert.deepEqual([own.findings, own.refuted, own.lines], [[], undefined, ["42"]], told(own));
  const outside = standard("Counter = Type.define({n: Int, bump: private((self) => self.n + 1)})\nprint(Counter(41).bump())\n");
  assert.deepEqual([outside.findings, outside.refuted, outside.lines], [[], "bump is private to Counter", []], told(outside));
  // One private method reads another, and a private field.
  const both = standard("C = Type.define({n: private(Int), twice: private((self) => self.n * 2), more: private((self) => self.twice() + 1), get: (self) => self.more()})\nprint(C(4).get())\n");
  assert.deepEqual([both.findings, both.refuted, both.lines], [[], undefined, ["9"]], told(both));
});

test("a sign whose method is private is applied by the type's own text and refused anywhere else", () => {
  const own = standard("Money = Type.define({amt: Int, add: private((self, other) => Money(self.amt + other.amt)), plus: (self, other) => self + other})\nprint(Money(2).plus(Money(3)).amt)\n");
  assert.deepEqual([own.findings, own.refuted, own.lines], [[], undefined, ["5"]], told(own));
  const outside = standard("Money = Type.define({amt: Int, add: private((self, other) => Money(self.amt + other.amt))})\nprint(Money(2) + Money(3))\n");
  assert.deepEqual([outside.findings, outside.refuted, outside.lines], [[], "add is private to Money", []], told(outside));
  // In the type's own text the same sign on a value of another type is that type's method.
  const other = standard("Money = Type.define({amt: Int, add: private((self, other) => Money(self.amt + other.amt)), sum: (self) => self.amt + 1})\nprint(Money(2).sum())\n");
  assert.deepEqual([other.findings, other.refuted, other.lines], [[], undefined, ["3"]], told(other));
});

test("a value is made with its private fields among the others in the order written, and each is claimed of its type", () => {
  const r = standard('V = Type.define({a: private(Int), b: String, c: private(String), all: (self) => "{self.a} {self.b} {self.c}"})\nprint(V(1, "x", "y").all())\n');
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["1 x y"]], told(r));
  const few = standard("V = Type.define({a: private(Int), b: String})\nprint(V(1))\n");
  assert.equal(few.refuted, "V takes 2 argument(s), and 1 are written", told(few));
  // The claim is made where the field is read, as a field's that is not private.
  const wrong = standard('V = Type.define({a: private(Int), b: String, get: (self) => self.a})\nprint(V("no", "x").get())\n');
  assert.equal(wrong.refuted !== undefined, true, told(wrong));
  assert.deepEqual(wrong.lines, [], told(wrong));
});

test("what a value shows passes its private fields over and marks that it does; two values are equal where the private fields are equal too", () => {
  const r = standard(`${VAULT}print(v)\nOnly = Type.define({a: private(Int)})\nprint(Only(1))\nprint(v == Vault("alice", 42))\nprint(v == Vault("alice", 7))\nprint(v == Vault("bob", 42))\n`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["Vault(alice, …)", "Only(…)", "true", "false", "false"]], told(r));
});

test("a pattern takes a value apart by its fields that are not private; a pattern that asks a private member by name refuses, in the type's own text too", () => {
  const r = standard(`${VAULT}print(when v is Vault(owner) then owner else "no")\nprint(when v is Vault{owner} then owner else "no")\n`);
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["alice", "alice"]], told(r));
  const named = standard(`${VAULT}print(when v is Vault{owner, secret} then owner else "no")\n`);
  assert.equal(named.refuted, "secret is private to Vault", told(named));
  const placed = standard(`${VAULT}print(when v is Vault(owner, secret) then owner else "no")\n`);
  assert.equal(placed.refuted, "the invert of Vault gives 1 argument(s), and the pattern writes 2", told(placed));
  const own = standard('Vault = Type.define({owner: String, secret: private(Int), peek: (self) => when self is Vault{secret} then secret else 0})\nprint(Vault("alice", 42).peek())\n');
  assert.equal(own.refuted, "secret is private to Vault", told(own));
});

test("a private member is no member to conformance: a loose type that asks its name is not met, and one in the spec of an interface asks nothing", () => {
  const r = standard("HasX = Interface.define({x: Int})\nPrivX = Type.define({x2: Int, x: private(Int)})\nPubX = Type.define({x: Int})\nprint(PubX(5) instanceof ~HasX)\nprint(PrivX(1, 2) instanceof ~HasX)\nWants = Interface.define({x: Int, hidden: private(Int)})\nImpl = Type.define({x: Int}, Wants)\nprint(Impl(7) instanceof Wants)\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["true", "false", "true"]], told(r));
});

test("a type that draws a type does not receive its private members, and may not write a member under the name of one", () => {
  const HELPERS = "Helpers = Type.define({calc: private((self) => 1), pub: (self) => 2})\n";
  const drawn = standard(`${HELPERS}User = Type.define({x: Int}, Helpers)\nprint(User(9).pub())\nprint(User(9).calc())\n`);
  assert.deepEqual([drawn.findings, drawn.refuted, drawn.lines], [[], "no member calc on User", ["2"]], told(drawn));
  const written = standard(`${HELPERS}User = Type.define({x: Int, calc: (self) => 3}, Helpers)\nprint(User(1))\n`);
  assert.equal(written.refuted, "calc is private to Helpers", told(written));
  const shadow = standard("Base = Type.define({tag: (self) => 1})\nShadow = Type.define({x: Int, tag: private(Int)}, Base)\nprint(Shadow(1, 2))\n");
  assert.equal(shadow.refuted, "cannot declare tag private: Base holds it", told(shadow));
});

test("a constrained type of a type with private members makes its values as that type does", () => {
  const r = standard("V = Type.define({a: private(Int), get: (self) => self.a})\nW = V.where(v => v.get() > 0)\nprint(W(3).get())\nprint(W(3) instanceof V)\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3", "true"]], told(r));
  const not = standard("V = Type.define({a: private(Int), get: (self) => self.a})\nW = V.where(v => v.get() > 0)\nprint(W(0))\n");
  assert.equal(not.refuted !== undefined, true, told(not));
});

test("each type with private members has a key of its own: the text of one type does not read the private members of another, of another name or of the same", () => {
  // Two types of one module that write the same private name. Each reads its own.
  const TWO = "A = Type.define({secret: private(Int), same: (self, o) => self.secret == o.secret})\nB = Type.define({secret: private(Int), peek: (self, o) => o.secret})\n";
  const own = standard(`${TWO}print(A(1).same(A(1)))\nprint(B(1).peek(B(5)))\n`);
  assert.deepEqual([own.findings, own.refuted, own.lines], [[], undefined, ["true", "5"]], told(own));
  const other = standard(`${TWO}print(B(1).peek(A(2)))\n`);
  assert.deepEqual([other.findings, other.refuted, other.lines], [[], "secret is private to A", []], told(other));
  // Two types of one name and one private name, defined by two lines. Their member symbols are spelled
  // alike, so the name does not tell them apart: the key does, and the read finds no entry under it.
  const alike = standard("make() =>\n  V = Type.define({secret: private(Int)})\n  V(7)\nV = Type.define({secret: private(Int), peek: (self, o) => o.secret})\nprint(V(1).peek(V(2)))\nprint(V(1).peek(make()))\n");
  assert.deepEqual([alike.findings, alike.refuted, alike.lines], [[], "the structure has no entry under that key", ["2"]], told(alike));
});

test("a type with private members may be defined by a line of a block inside a function", () => {
  const r = standard("f() =>\n  V = Type.define({a: private(Int), get: (self) => self.a})\n  V(3).get()\nprint(f())\n");
  assert.deepEqual([r.findings, r.refuted, r.lines], [[], undefined, ["3"]], told(r));
});

test("private is refused where it is not an entry of the spec a line defines a type with, and where it takes no type and no function", () => {
  const alone = standard("x = private(Int)\nprint(x)\n");
  assert.equal(alone.findings.length, 1, told(alone));
  assert.match(alone.findings[0], /the name private is bound nowhere in the text/, told(alone));
  const unnamed = standard("print(Type.define({a: private(Int)}))\n");
  assert.equal(unnamed.findings.length, 1, told(unnamed));
  assert.match(unnamed.findings[0], /the name private is bound nowhere in the text/, told(unnamed));
  const number = standard("V = Type.define({a: private(3)})\nprint(V)\n");
  assert.equal(number.refuted, "what private takes is no type and no function", told(number));
  const bits = standard("V = Type.define({a: private(Int)}, Int)\nprint(V)\n");
  assert.equal(bits.refuted, "Type.define draws Int, whose values are no structures, into a type with private members", told(bits));
});

test("a text that defines no type with private members declares no key: its module is the one it was", () => {
  const plain = standard("P = Type.define({x: Int})\nprint(P(1))\n");
  assert.deepEqual([plain.findings, plain.refuted, plain.lines], [[], undefined, ["P(1)"]], told(plain));
});
