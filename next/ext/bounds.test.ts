// The bound of capabilities: what a function holds, and a bound as a claim.
//
// Whose: the kernel stream (lane R). Chunk K18 of docs/plans/book-pass.md;
// the design is docs/records/book-pass/k18-capability-bounds-proposal.md,
// as ruled on 2026-12-02. The library is next/ext/lib/bounds.alg. Each test
// runs on both kernels.

import { test } from "node:test";
import assert from "node:assert/strict";
import { emitted } from "../corpus/allegretto.js";
import { createKernelOf, KERNEL_VARIANTS } from "../kernel/create.js";
import type { Value } from "../kernel/interface.js";
import { load } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";

const TEXT = [
  "capability output",
  "capability net",
  "import bounds",
  "import rules",
  // The table of the proposal's section 2.
  "export sq(x) => x * x",
  "export log(x) => output.write(x)",
  "export quiet(x) => if false then output.write(x) else x",
  "export send(x) => if x == 9 then net.post(x) else x",
  "export apply(f, x) => f(x)",
  // A part of a capability is itself a function that holds that part.
  "export write = output.write",
  // Two parts of one capability, and one part met twice.
  "export both(x) => if x == 9 then output.write(x) else output.flush(x)",
  "export twice(x) => if x == 9 then output.write(x) else output.write(x + 1)",
  // Through another module's functions: one that gives back what it is handed, one that holds nothing.
  "export via(x) => rules.of_first({args: [output.write]})(x)",
  "export calm(x) => rules.nothing(x)",
  // A function that calls itself: the call stays a call in what is left.
  "export loop(x) => if x == 0 then output.write(\"done\") else loop(x - 1)",
  "export down(x) => if x == 0 then 0 else down(x - 1)",
  // Evaluating this ahead takes more than a small budget.
  "power(x, n) => if n == 0 then 1 else x * power(x, n - 1)",
  "export far(x) => power(x, 200)",
  "export held = bounds.held",
  "export within = bounds.within",
  // A bound is a claim.
  "export bound(right, f, allowed, budget) => claim(bounds.within(right, f, allowed, budget))",
  // A parameter's bound: the same question, asked of the argument where it is handed.
  "export guarded(right, f, x) => if bounds.within(right, f, [], 10000) then f(x) else refuse(\"the function handed holds a capability\")",
  "",
].join("\n");

function setup(variant: string) {
  const e = emitted(TEXT, "next/ext/lib/bounds_cases.alg");
  if ("findings" in e) throw new Error(e.findings.join("; "));
  const k = createKernelOf(variant);
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  for (const r of e.imports) load(k, r, prims);
  const performed: string[] = [];
  const part = (capability: string, name: string): readonly [Value, Value] =>
    [k.symbol(name), k.primitiveFunction({ purity: "effectful", capability, part: name, arity: 1, run: (args) => (performed.push(`${capability}.${name}`), args[0]) })];
  const capabilities = [k.structure([part("output", "write"), part("output", "flush")]), k.structure([part("net", "post")])];
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), capabilities), { steps: 1e7 }).value);
  const member = (name: string): Value => k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === name)![1];
  const call = (fn: Value, ...args: Value[]) => k.expression(fn, args);
  const num = (n: number) => {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, n);
    return k.bits(b);
  };
  /** An integer as the shipped primitives take one: 64 bits. */
  const int = (n: number) => {
    const b = new Uint8Array(8);
    new DataView(b.buffer).setBigInt64(0, BigInt(n));
    return k.bits(b);
  };
  const text = (s: string) => k.bits(new TextEncoder().encode(s));
  const textOf = (v: Value) => new TextDecoder().decode(k.bitsOf(k.current(k.evaluate(v).value)).bytes);
  const right = k.inspectionRight();
  const run = (x: Value) => k.evaluate(x, { steps: 1e7 });
  /** The parts a function holds, as "capability.part". */
  const held = (name: string, budget = 10_000): string[] | string => {
    const r = run(call(member("held"), right, member(name), num(budget)));
    if (r.refuted) return k.reasonOf(r.value) ?? "refuted";
    return k.entriesOf(k.current(r.value)).map(([, p]) => {
      const entries = k.entriesOf(k.current(k.evaluate(p).value));
      assert.deepEqual(entries.map(([key]) => key !== null && k.symbolName(key)), ["capability", "part"]);
      return entries.map(([, t]) => textOf(t)).join(".");
    });
  };
  const parts = (...names: string[]) => k.structure(names.map((n) => [null, k.structure([[k.symbol("capability"), text(n.split(".")[0])], [k.symbol("part"), text(n.split(".")[1])]])] as const));
  /** How the claim of a bound came out. */
  const bound = (name: string, allowed: string[], budget = 10_000) => {
    const r = run(call(member("bound"), right, member(name), parts(...allowed), num(budget)));
    assert.equal(r.claims.length, 1);
    const c = r.claims[0];
    return { decided: c.decided, refuted: c.refuted, undecided: c.undecided, reasons: c.reasons };
  };
  return { k, member, call, num, int, text, right, run, held, bound, performed };
}

for (const variant of KERNEL_VARIANTS) {
  test(`${variant}: what a function holds is what evaluating it ahead leaves`, () => {
    const { held, performed } = setup(variant);
    assert.deepEqual(held("sq"), []);
    assert.deepEqual(held("log"), ["output.write"]);
    // As written it names `output.write`; the branch is decided, and nothing of it is left.
    assert.deepEqual(held("quiet"), []);
    // A branch that cannot be decided is held.
    assert.deepEqual(held("send"), ["net.post"]);
    // What a function is handed it does not hold.
    assert.deepEqual(held("apply"), []);
    assert.deepEqual(held("write"), ["output.write"]);
    // Asking performs nothing.
    assert.deepEqual(performed, []);
  });

  test(`${variant}: held is by part, each part once`, () => {
    const { held } = setup(variant);
    assert.deepEqual(held("both"), ["output.write", "output.flush"]);
    assert.deepEqual(held("twice"), ["output.write"]);
  });

  test(`${variant}: a call into another module is evaluated through, and a call that stays is read`, () => {
    const { held } = setup(variant);
    assert.deepEqual(held("via"), ["output.write"]);
    assert.deepEqual(held("calm"), []);
    // Where the two kernels differ. The machine evaluates ahead the function a call that stays is a call of, so
    // it reads only the part that function performs. The reference kernel leaves that function as written, and
    // as written it reads `output`, the whole capability: both its parts are held. The difference is one way
    // only: the reference holds all the machine does, so no bound the reference decides does the machine refute.
    assert.deepEqual(held("loop"), variant === "machine" ? ["output.write"] : ["output.write", "output.flush"]);
    assert.deepEqual(held("down"), []);
  });

  test(`${variant}: a bound is a claim: decided where it holds, refuted where a part held is not allowed`, () => {
    const { bound } = setup(variant);
    assert.deepEqual(bound("sq", []), { decided: 1, refuted: 0, undecided: 0, reasons: [] });
    assert.equal(bound("log", ["output.write"]).decided, 1);
    assert.equal(bound("log", ["output.write", "net.post"]).decided, 1);
    assert.equal(bound("log", []).refuted, 1);
    // Allowed to write, and it also flushes: by part. The other capability's part of the same name is another part.
    assert.equal(bound("both", ["output.write"]).refuted, 1);
    assert.equal(bound("both", ["output.write", "output.flush"]).decided, 1);
    assert.equal(bound("send", ["output.post"]).refuted, 1);
    assert.equal(bound("send", ["net.write"]).refuted, 1);
    assert.equal(bound("send", ["net.post"]).decided, 1);
  });

  test(`${variant}: a limit reached leaves the claim undecided, and held refuses`, () => {
    const { held, bound } = setup(variant);
    const reason = "evaluating the function ahead did not end within the budget";
    assert.equal(held("far", 3), reason);
    assert.deepEqual(bound("far", [], 3), { decided: 0, refuted: 0, undecided: 1, reasons: [reason] });
    // With the budget it needs, it is decided.
    assert.deepEqual(held("far", 100_000), []);
    assert.equal(bound("far", [], 100_000).decided, 1);
  });

  test(`${variant}: a parameter's bound is asked of the argument where it is handed`, () => {
    const { k, member, call, int, text, right, run, performed } = setup(variant);
    const given = run(call(member("guarded"), right, member("sq"), int(3)));
    assert.equal(given.refuted, false);
    assert.equal(new DataView(k.bitsOf(k.current(given.value)).bytes.buffer).getBigInt64(0), 9n);
    const refused = run(call(member("guarded"), right, member("write"), text("a")));
    assert.equal(refused.refuted, true);
    assert.equal(k.reasonOf(refused.value), "the function handed holds a capability");
    assert.deepEqual(performed, []);
  });

  test(`${variant}: a text that is not handed the inspection right can ask nothing`, () => {
    const { k, member, call, num, text, run } = setup(variant);
    const r = run(call(member("held"), text("no right"), member("log"), num(10_000)));
    assert.equal(r.refuted, true);
    assert.match(k.reasonOf(r.value) ?? "", /right/);
  });
}
