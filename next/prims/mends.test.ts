// What five mends are to make true. Each test is to do until its mend is made.
// The last two are made (chunks A2 and A3 of docs/plans/harness-decided-trials.md) and hold as tests.
//
// Whose: the kernel stream (lane R). The oracle of the first of the
// harness-decided trials, docs/plans/harness-decided-trials.md, chunk A0,
// delivered under the book pass with the maintainer's gate. The trial's
// working agents do not change this file or next/prims/mends-score.ts: both
// are outside the trial's boundary.
//
// Three mends are of a primitive's host code, ruled on 2026-12-02 from the
// questions the reference-definitions trial parked: `bits.int` refuses a
// structure; `text.int` refuses a byte order mark; a float operation whose
// answer is not a number gives one bit pattern. Two are of the harness of
// next/prims/reference.ts: a definition that runs out of the host's stack is
// told apart from one that runs out of steps; and the text primitives are
// checked on a text of thirty thousand bytes.
//
// A test marked to-do fails today and the suite does not count it. The
// score is how many of the five hold:
//
//   npx tsx next/prims/mends-score.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { createKernelOf, KERNEL_VARIANTS } from "../kernel/create.js";
import { Refusal, type PrimitiveDeclaration, type Value } from "../kernel/interface.js";
import { shippedByName } from "./index.js";
import { argumentLists, checked, hostGives, sampleOf, type Arg } from "./reference.js";

type Pure = Extract<PrimitiveDeclaration, { purity: "pure" }>;
const TODO = "to do: the mend is not made";
const primitive = (name: string): Pure => shippedByName.get(name) as Pure;
const bytes = (hex: string): Uint8Array => Uint8Array.from(hex.match(/../g) ?? [], (h) => parseInt(h, 16));
const hexOf = (b: Uint8Array): string => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

/** What a primitive's host code gives, on each kernel: the bits as hex, or "refused", or what else. */
function gives(name: string, args: (kernel: ReturnType<typeof createKernelOf>) => Value[]): string[] {
  return KERNEL_VARIANTS.map((variant) => {
    const k = createKernelOf(variant);
    let r: ReturnType<typeof k.evaluate>;
    try {
      r = k.evaluate(k.expression(k.primitiveFunction(primitive(name)), args(k)));
    } catch (e) {
      return `a fault: ${e instanceof Error ? e.message : String(e)}`;
    }
    if (r.refuted) return "refused";
    return hexOf(k.bitsOf(k.current(r.value)).bytes);
  });
}
const both = (x: string): string[] => KERNEL_VARIANTS.map(() => x);

test("bits.int refuses a structure, as every other primitive does", { todo: TODO }, () => {
  assert.deepEqual(gives("bits.int", (k) => [k.structure([])]), both("refused"));
  // What it answered before, it answers still.
  assert.deepEqual(gives("bits.int", (k) => [k.bits(bytes("ff"))]), both("00000000000000ff"));
  assert.deepEqual(gives("bits.int", (k) => [k.bits(bytes("010203040506070809"))]), both("refused"));
});

test("text.int refuses a text that begins with a byte order mark", { todo: TODO }, () => {
  assert.deepEqual(gives("text.int", (k) => [k.bits(bytes("efbbbf3132"))]), both("refused"));
  assert.deepEqual(gives("text.int", (k) => [k.bits(bytes("efbbbf"))]), both("refused"));
  // The mark in the middle was refused before, and is still.
  assert.deepEqual(gives("text.int", (k) => [k.bits(bytes("31efbbbf32"))]), both("refused"));
  assert.deepEqual(gives("text.int", (k) => [k.bits(bytes("3132"))]), both("000000000000000c"));
  assert.deepEqual(gives("text.int", (k) => [k.bits(bytes("2d3132"))]), both("fffffffffffffff4"));
});

test("a float operation whose answer is not a number gives one bit pattern, whatever its operands and however long the code has run", { todo: TODO }, () => {
  const NAN = "7ff8000000000000";
  const [INF, NEG_INF, ZERO, ONE] = ["7ff0000000000000", "fff0000000000000", "0000000000000000", "3ff0000000000000"];
  // What is not a number, in four other bit patterns: the sign set, a payload, a signalling one, and both.
  const others = ["fff8000000000000", "7ff8000000000001", "7ff4000000000000", "fff4000000000123"];
  const op = (name: string, a: string, b: string): string[] => gives(name, (k) => [k.bits(bytes(a)), k.bits(bytes(b))]);
  // The operation makes it.
  assert.deepEqual(op("float.sub", INF, INF), both(NAN));
  assert.deepEqual(op("float.add", INF, NEG_INF), both(NAN));
  assert.deepEqual(op("float.mul", ZERO, INF), both(NAN));
  assert.deepEqual(op("float.div", ZERO, ZERO), both(NAN));
  assert.deepEqual(op("float.div", INF, INF), both(NAN));
  for (const name of ["float.add", "float.sub", "float.mul", "float.div"]) {
    // One operand is not a number, on either side.
    for (const x of [NAN, ...others]) {
      assert.deepEqual(op(name, x, ONE), both(NAN), `${name}(${x}, 1)`);
      assert.deepEqual(op(name, ONE, x), both(NAN), `${name}(1, ${x})`);
    }
    // Both are, with different bits, in both orders; and many times over, since the answer changed as the code ran.
    for (let i = 0; i < 300; i++) {
      assert.deepEqual(op(name, others[0], others[1]), both(NAN), `${name}, turn ${i}`);
      assert.deepEqual(op(name, others[1], others[0]), both(NAN), `${name}, turn ${i}, turned`);
    }
  }
  // A number is still the number it was.
  assert.deepEqual(op("float.add", ONE, ONE), both("4000000000000000"));
  // Changing a sign is no such operation: it changes the first bit and keeps the rest, of any float.
  for (const [x, turned] of [[NAN, "fff8000000000000"], ["fff8000000000000", NAN], ["7ff8000000000001", "fff8000000000001"], [ONE, "bff0000000000000"]])
    assert.deepEqual(gives("float.neg", (k) => [k.bits(bytes(x))]), both(turned), `float.neg(${x})`);
});

/** A primitive made for the test, which answers one bit for any bits. */
const FIXTURE: Pure = {
  purity: "pure",
  hash: `sha256:${"0".repeat(63)}1`,
  name: "fixture.one",
  arity: 1,
  run: (a, c) => {
    if (c.kind(a[0]) !== "bits") throw new Refusal("fixture.one takes bits");
    return c.bits(Uint8Array.of(1), 1);
  },
};

test("a definition that runs out of the host's stack is told apart from one that runs out of steps", () => {
  // It calls itself and joins after: each turn waits for the next. The reference kernel
  // evaluates on the host's stack and runs out of it; the machine keeps its own, and runs out of steps.
  const text = "deep(x) => deep(x) ++ x\nexport definition(x) => deep(x)\n";
  const list: Arg[][] = [[{ bytes: Uint8Array.of(1), bits: 8 }]];
  const c = checked(FIXTURE, text, list, () => undefined);
  assert.ok(!c.agrees);
  const of = (variant: string): string => c.findings.find((f) => f.startsWith(`on the ${variant} kernel`)) ?? "";
  assert.match(of("reference"), /the definition ran out of the host's stack/, c.findings.join("\n"));
  assert.doesNotMatch(of("reference"), /no answer in \d+ steps/, c.findings.join("\n"));
  assert.match(of("machine"), /the definition no answer in \d+ steps/, c.findings.join("\n"));
  assert.doesNotMatch(of("machine"), /the host's stack/, c.findings.join("\n"));
});

test("each primitive that walks a text has a list with a text of thirty thousand bytes, which the host answers and the suite's sample leaves out", () => {
  for (const name of ["text.byte", "text.span", "text.starts", "text.until"]) {
    const lists = argumentLists(name);
    const long = lists.filter((l) => "bytes" in l[0] && l[0].bytes.length >= 30_000);
    assert.ok(long.length >= 1, `${name} has no list with a text of 30,000 bytes`);
    for (const l of long) assert.equal(hostGives("machine", primitive(name), l).kind, "bits", `${name}: the host does not answer its long list`);
    // The suite checks a sample; the long lists are for the command that checks every list.
    const sample = sampleOf(primitive(name), lists);
    for (const l of long) assert.ok(!sample.includes(l), `${name}: a long list is in the suite's sample`);
    // At least one long list makes the primitive walk: a place at the start, and an answer that is not there.
    assert.ok(long.some((l) => "bytes" in l[1] && l[1].bytes.every((b) => b === 0)), `${name}: no long list begins at the start of its text`);
  }
});
