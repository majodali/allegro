// Tests of the kernel through its interface: values and their
// descriptions, places in the text, and descriptions keyed by name.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Untouched, Kernel, Place, PrimitiveDeclaration, Rest, Value } from "./interface.js";
import { createKernel } from "./create.js";
import { InterfaceError, LimitFailure } from "./interface.js";
import { Refusal } from "./interface.js";
import { load, type SavedProgram } from "./saved-program.js";
import { launch } from "../launch/launcher.js";
import { output } from "../launch/output.js";
import { building, byte, form, hash, moduleWithFunction, num, place, setup, steps, text, truth, whole, within } from "./kernel-testing.js";

test("a function is opaque: describing one takes a key of its module, or the inspection right", () => {
  const { k, call, kp, ownKey, inc } = moduleWithFunction();
  const d = form(k, k.evaluate(call(kp("describe"), ownKey, inc)).value);
  assert.equal(d.form, "function");
  const body = form(k, d.parts[1]);
  assert.equal(body.form, "apply");
  assert.equal(form(k, body.parts[0]).form, "primitive");
  assert.equal(text(k, form(k, body.parts[0]).parts[0]), hash(1), "a pure primitive is named by its hash");
  assert.deepEqual(k.entriesOf(body.parts[1]).map(([, a]) => form(k, a).form), ["param", "bits"]);

  const k0 = k.param("k0");
  const otherKey = k.entriesOf(k.evaluate(call(k.module(k.composedFunction([k0], k.structure([[null, k0]])), 1))).value)[0][1];
  const refused = k.evaluate(call(kp("describe"), otherKey, inc));
  assert.match(k.reasonOf(refused.value) ?? "", /a key of the module that made it/);
  assert.match(k.reasonOf(k.evaluate(call(kp("describe"), byte(k, 1), inc)).value) ?? "", /a key or the inspection right/);
  const lookalike = k.structure(k.entriesOf(ownKey).map(([key, v]) => [key, v] as const));
  assert.match(k.reasonOf(k.evaluate(call(kp("describe"), lookalike, inc)).value) ?? "", /a key or the inspection right/, "a structure with a key's entries is not a key");
  assert.equal(form(k, k.evaluate(call(kp("describe"), k.inspectionRight(), inc)).value).form, "function");
  assert.equal(k.isKey(k.inspectionRight()), true);
});

test("a description never yields authority: a capability inside is described by name, and cannot be built", () => {
  const { k, isZero, call, kp } = setup();
  let wrote = 0;
  const write = k.primitiveFunction({ purity: "effectful", capability: "files", part: "write", arity: 1, run: (_a, c) => (wrote++, c.structure([])) });
  const p = k.param("p");
  // A narrowed capability: it writes only where its guard allows.
  const guarded = k.composedFunction([p], call(kp("if"), call(isZero, p), call(write, p), k.structure([])));
  const d = k.evaluate(call(kp("describe"), k.inspectionRight(), guarded)).value;
  const condition = form(k, form(k, d).parts[1]);
  const use = form(k, k.entriesOf(condition.parts[1])[1][1]);
  const named = form(k, use.parts[0]);
  assert.equal(named.form, "capability");
  assert.deepEqual(named.parts.map((v) => text(k, v)), ["files", "write"], "the description says which capability, and holds none");
  const rebuilt = k.evaluate(call(kp("build"), d, k.structure([])));
  assert.match(k.reasonOf(rebuilt.value) ?? "", /nothing makes authority from data/);
  // The part that applies the capability, cut out of its guard, cannot be built either.
  const cut = k.evaluate(call(kp("build"), k.entriesOf(condition.parts[1])[1][1], k.structure([])));
  assert.equal(cut.refuted, true);
  assert.equal(wrote, 0);
});

test("a description of a function that holds no unforgeable value builds a function that does the same", () => {
  const { k, call, kp, ownKey, inc } = moduleWithFunction();
  const d = k.evaluate(call(kp("describe"), ownKey, inc)).value;
  const built = k.evaluate(call(kp("build"), d, k.structure([]))).value;
  assert.equal(k.kind(built), "composed-function");
  assert.notEqual(built, inc);
  assert.equal(num(k, k.evaluate(call(built, byte(k, 41))).value), 42);
  assert.match(k.reasonOf(k.evaluate(call(kp("build"), byte(k, 1), k.structure([]))).value) ?? "", /not a description/);
  assert.match(k.reasonOf(k.evaluate(call(kp("build"), form(k, d).parts[0], k.structure([]))).value) ?? "", /not a description/);
});

test("a function of another module is opaque inside a description, unless the inspection right describes it", () => {
  const { k, call, kp, ownKey, inc } = moduleWithFunction();
  const [key, f] = [k.param("key"), k.param("f")];
  // A second module, handed the first one's function: (key, f) => [key, () => f]
  const holder = k.module(k.composedFunction([key, f], k.structure([[null, key], [null, k.composedFunction([], f)]])), 1);
  const [holderKey, wrapper] = k.entriesOf(k.evaluate(call(holder, inc)).value).map(([, v]) => v);
  const mine = form(k, k.evaluate(call(kp("describe"), holderKey, wrapper)).value);
  assert.equal(form(k, mine.parts[1]).form, "opaque", "its own key does not open another module's function");
  const all = form(k, k.evaluate(call(kp("describe"), k.inspectionRight(), wrapper)).value);
  assert.equal(form(k, all.parts[1]).form, "function");
  void ownKey;
});

test("an argument is its writer's: a callee that wraps it and describes the wrapper does not see it", () => {
  const { k, add, call, kp } = setup();
  const entry = (v: Value, i: number) => k.evaluate(k.entriesOf(v)[i][1]).value;
  // The library: (key) => [ a => (() => a),  f => describe(key, f) ]
  const [libKey, a, f] = [k.param("key"), k.param("a"), k.param("f")];
  const library = k.module(k.composedFunction([libKey], k.structure([
    [null, k.composedFunction([a], k.composedFunction([], a))],
    [null, k.composedFunction([f], call(kp("describe"), libKey, f))],
  ])), 1, []);
  const lib = k.evaluate(call(library)).value;
  const [wrap, look] = [entry(lib, 0), entry(lib, 1)];
  // The caller: (wrap, x) => wrap(add(add(x, 7), 1)). The 7 is in the caller's text.
  const [w, x] = [k.param("wrap"), k.param("x")];
  const caller = k.module(k.composedFunction([w, x], call(w, call(add, call(add, x, byte(k, 7)), byte(k, 1)))), 0, [{ role: "input", name: "wrap" }, { role: "input", name: "x" }]);
  const c = k.cell(); // x is not known, so the argument stays an expression
  const wrapped = k.evaluate(call(caller, wrap, c)).value;
  const seenByLibrary = form(k, k.evaluate(call(look, wrapped)).value);
  assert.equal(seenByLibrary.form, "function", "the wrapper is the library's own, and it may describe it");
  const body = form(k, seenByLibrary.parts[1]);
  assert.equal(body.form, "opaque", "what the caller wrote inside it is not shown");
  assert.deepEqual(k.entriesOf(body.parts[0]), [], "and it mentions none of the wrapper's parameters");
  // The inspection right sees the caller's expression, constants and all.
  const all = form(k, form(k, k.evaluate(call(kp("describe"), k.inspectionRight(), wrapped)).value).parts[1]);
  assert.equal(all.form, "apply");
  // Once the argument has a value, the value is shown: a value is not an expression.
  const known = k.evaluate(call(caller, wrap, byte(k, 2))).value;
  k.evaluate(call(known)); // something needs it
  assert.equal(form(k, form(k, k.evaluate(call(look, known)).value).parts[1]).form, "bits");
});

test("what an evaluation leaves in place of a part keeps the part's mark", () => {
  const { k, add, call, kp } = setup();
  const entry = (v: Value, i: number) => k.evaluate(k.entriesOf(v)[i][1]).value;
  // One module: (key, c) => [ (a => (() => a))(add(c, 1)),  f => describe(key, f) ]
  const [key, c, a, f] = [k.param("key"), k.param("c"), k.param("a"), k.param("f")];
  const m = k.module(k.composedFunction([key, c], k.structure([
    [null, call(k.composedFunction([a], k.composedFunction([], a)), call(add, c, byte(k, 1)))],
    [null, k.composedFunction([f], call(kp("describe"), key, f))],
  ])), 1, [{ role: "input", name: "c" }]);
  const cell = k.cell();
  const made = k.evaluate(call(m, cell)).value;
  const [closure, look] = [entry(made, 0), entry(made, 1)];
  // Something needs the argument while c is unknown: what is left is a new expression.
  k.evaluate(call(closure));
  const body = form(k, form(k, k.evaluate(call(look, closure)).value).parts[1]);
  assert.equal(body.form, "apply", "the module still sees its own part");
});

for (const slice of [undefined, 1])
test(`what a call leaves is the caller's, where the function called is nobody's${slice === undefined ? "" : ", and a pause at every step changes nothing"}`, () => {
  const { k: kernel, add, call, kp } = setup();
  // With a slice, every call is paused again and again, and gone on with until it is over.
  const k: typeof kernel = slice === undefined ? kernel : { ...kernel, evaluate: ((e: Value) => {
    const r = kernel.evaluate(e, { slice });
    while (r.ended === "paused" && kernel.advance({ slice }).ended === "paused");
    return { ...r, value: kernel.current(r.value) };
  }) as typeof kernel.evaluate };
  const entry = (v: Value, i: number) => k.evaluate(k.entriesOf(v)[i][1]).value;
  // Two functions no module made, one calling the other: y => add(y, 1) and x => add(inner(x), 1).
  const [x, y] = [k.param("x"), k.param("y")];
  const inner = k.composedFunction([y], call(add, y, byte(k, 1)));
  const plain = k.composedFunction([x], call(add, call(inner, x), byte(k, 1)));
  // One module: (key, c, g) => [ (a => (() => a))(g(c)),  f => describe(key, f) ]
  const [key, c, g, a, f] = [k.param("key"), k.param("c"), k.param("g"), k.param("a"), k.param("f")];
  const m = k.module(k.composedFunction([key, c, g], k.structure([
    [null, call(k.composedFunction([a], k.composedFunction([], a)), call(g, c))],
    [null, k.composedFunction([f], call(kp("describe"), key, f))],
  ])), 1, [{ role: "input", name: "c" }, { role: "input", name: "g" }]);
  // c is a parameter left unknown, not a cell: no answer will come for it, so what the
  // call leaves is an expression.
  const made = k.evaluate(call(m, k.param("unknown"), plain)).value;
  const [closure, look] = [entry(made, 0), entry(made, 1)];
  // The call g(c) is the module's. While c is unknown what it leaves is add(add(c, 1), 1),
  // written by nobody: it stands where the module's call stood, so it is the module's to see.
  // The calls inside it are nobody's, and the value passes back through each of them.
  k.evaluate(call(closure));
  const body = form(k, form(k, k.evaluate(call(look, closure)).value).parts[1]);
  assert.equal(body.form, "apply", "the module sees what its own call left");
});

test("a built function is its builder's: the module whose code built it may describe it", () => {
  const { k, add, call, kp } = setup();
  const entry = (v: Value, i: number) => k.evaluate(k.entriesOf(v)[i][1]).value;
  // A description of () => add(1, 2), taken with the inspection right from a function no module made.
  const d = k.evaluate(call(kp("describe"), k.inspectionRight(), k.composedFunction([], call(add, byte(k, 1), byte(k, 2))))).value;
  // Two modules, each: (key, d) => [ build(d, {}),  f => describe(key, f),  tag ]
  const make = (tag: number) => {
    const [key, dd, f] = [k.param("key"), k.param("d"), k.param("f")];
    return k.module(k.composedFunction([key, dd], k.structure([
      [null, call(kp("build"), dd, k.structure([]))],
      [null, k.composedFunction([f], call(kp("describe"), key, f))],
      [null, byte(k, tag)],
    ])), 1, [{ role: "input", name: "d" }]);
  };
  const [one, two] = [1, 2].map((tag) => k.evaluate(call(make(tag), d)).value);
  const built = entry(one, 0);
  assert.equal(num(k, k.evaluate(call(built)).value), 3);
  const own = form(k, k.evaluate(call(entry(one, 1), built)).value);
  assert.equal(own.form, "function", "the module that built it describes it");
  assert.equal(form(k, own.parts[1]).form, "apply", "every part of it, not only the function");
  assert.equal(k.evaluate(call(entry(two, 1), built)).refuted, true, "another module's key does not");
});

test("an attempt returns how an evaluation ended, as data, and a refutation inside marks nothing outside", () => {
  const { k, add, isZero, dec, call, kp } = setup();
  // An attempt answers the value itself, or a failure in the shape every failure a
  // program handles has: a structure whose first entry is keyed `failure`.
  const how = (v: Value): string => {
    if (k.kind(v) !== "structure") return "value";
    const [first] = k.entriesOf(v);
    return first !== undefined && first[0] !== null && k.symbolName(first[0]) === "failure" ? k.symbolName(first[1]) : "value";
  };
  const tried = (body: Value, n = 1000) => ({ form: how(k.evaluate(call(kp("attempt"), body, steps(k, n))).value) });
  const ok = k.evaluate(call(kp("attempt"), call(add, byte(k, 1), byte(k, 2)), steps(k, 1000)));
  assert.equal(num(k, ok.value), 3, "the value itself");
  const bad = k.evaluate(call(kp("attempt"), call(kp("claim"), call(isZero, byte(k, 5))), steps(k, 1000)));
  assert.equal(bad.refuted, false, "the attempt itself is not wrong");
  assert.equal(how(bad.value), "refuted");
  const [, reason] = k.entriesOf(bad.value);
  assert.equal(k.symbolName(reason[0] as Value), "reason");
  assert.match(text(k, reason[1]), /claim that is not true/);

  const n = k.param("n");
  const down = k.symbol("m.down");
  const downTo = (m: number) => within(k, [[down, k.composedFunction([n], call(kp("if"), call(isZero, n), byte(k, 0), call(down, call(dec, n))))]], call(down, byte(k, m)));
  assert.equal(tried(downTo(200), 30).form, "limit");
  assert.equal(tried(downTo(200), 30).form, "limit", "the same every time");
  assert.equal(tried(downTo(3), 30).form, "value");
  // A search: try candidates until one satisfies a claim.
  const candidate = k.param("candidate");
  const fits = k.composedFunction([candidate], call(kp("attempt"), call(kp("claim"), call(isZero, call(dec, candidate))), steps(k, 100)));
  assert.deepEqual([0, 1, 2].map((c) => how(k.evaluate(call(fits, byte(k, c))).value)), ["refuted", "value", "refuted"]);
});

test("an attempt that waits is taken up again from where it stopped, so an effect inside is performed once", () => {
  const { k, add, call, kp } = setup();
  let wrote = 0;
  const write = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 0, run: (_a, c) => (wrote++, c.bits(Uint8Array.of(1))) });
  const c = k.cell();
  const r = k.evaluate(call(kp("attempt"), call(add, call(write), c), steps(k, 100)));
  assert.equal(k.kind(r.value), "expression", "it waits on the cell");
  assert.equal(wrote, 1);
  k.fill(c, byte(k, 4), { hold: true });
  k.advance();
  // An attempt's answer is the value itself, where there is one.
  assert.equal(num(k, k.current(r.value)), 5);
  assert.equal(wrote, 1, "the effect was not performed again");
});

test("what goes on from an attempt's limit rests on a limit, and such an outcome is never stored", () => {
  const { k, dec, isZero, call, kp } = setup();
  const isData = k.primitiveFunction({ purity: "pure", hash: hash(70), name: "isData", arity: 1, run: (a, c) => c.bits(Uint8Array.of(c.kind(a[0]) === "structure" ? 1 : 0), 1) });
  const [down, n] = [k.symbol("t.down"), k.param("n")];
  const downFn = k.composedFunction([n], call(kp("if"), call(isZero, n), byte(k, 0), call(down, call(dec, n))));
  const tried = (m: number, budget: number) => call(kp("claim"), call(isData, call(kp("attempt"), within(k, [[down, downFn]], call(down, byte(k, m))), steps(k, budget))));
  // The attempt runs out: the claim is still decided here, and says what it rests on.
  const limited = k.evaluate(tried(200, 30));
  assert.equal(k.outcomeOf(limited.value), "decided");
  assert.ok(k.restsOn(limited.value).some((r) => r.kind === "limit"));
  // The attempt ends within its budget: nothing rests on a limit.
  const within30 = k.evaluate(tried(3, 30));
  assert.ok(!k.restsOn(within30.value).some((r) => r.kind === "limit"));
  // An outcome that rests on a limit is not restored.
  const p = k.param("p");
  const claim = call(kp("claim"), call(isZero, byte(k, 0)));
  const fn = k.composedFunction([p], claim);
  const grounds: Rest[] = [{ kind: "limit" }];
  assert.throws(() => k.restore(claim, fn, "team-build", grounds, k.claimKey(claim, fn, grounds)), /rests on a limit is never stored/);
});

test("a step is a bounded amount of work: bits are charged by size, and a structure handed over by its entries", () => {
  const { k, call, kp } = setup();
  const kib = k.bits(new Uint8Array(1024).fill(0x61)); // 8192 bits
  // Joining two values of 8192 bits handles 16384 bits: 256 steps beyond the call's own.
  const joined = k.evaluate(call(kp("join"), kib, kib));
  assert.equal(k.bitsOf(joined.value).bitLength, 16384);
  const twice = k.param("x");
  const double = k.composedFunction([twice], call(kp("join"), twice, twice));
  let grown: Value = kib;
  for (let i = 0; i < 20; i++) grown = call(double, grown);
  // "The kernel shares what an operation does not change", and the steps it charges
  // follow the work it does. Joining copies nothing, so it costs the call's own step:
  // the two are kept as the two. The bytes are laid out when something reads them, and
  // that is charged by their size. So a budget still bounds memory: a value of a
  // thousand million bytes is twenty small things until it is read, and reading it
  // under a budget ends at the budget.
  assert.ok(joined.steps < 8, `${joined.steps} steps`);
  const huge = k.evaluate(call(kp("attempt"), call(kp("length"), grown), steps(k, 5000)));
  assert.equal(k.bitsOf(huge.value).bytes.reduce((n, b) => n * 256 + b, 0), 8192 * 2 ** 20, "its length is known, and nothing was laid out");
  const reads = k.primitiveFunction({ purity: "pure", hash: hash(72), name: "reads", arity: 1, run: (a, c) => c.bits(Uint8Array.of(c.bitsOf(a[0]).bytes.length & 255)) });
  const read = k.evaluate(call(kp("attempt"), call(reads, grown), steps(k, 5000)));
  assert.equal(read.ended, "complete");
  assert.equal(form(k, read.value).form, "limit", "handing it to host code lays it out, which the budget does not buy");
  assert.equal(k.evaluate(call(reads, call(kp("join"), kib, kib)), { steps: 100 }).ended, "limit", "a small budget does not buy a large value laid out");
  assert.ok(k.evaluate(call(reads, call(kp("join"), kib, kib))).steps >= 256);
  // Comparing and slicing are charged too, and give what they gave.
  const same = k.evaluate(call(kp("same"), kib, k.bits(new Uint8Array(1024).fill(0x61))));
  assert.deepEqual(k.bitsOf(same.value), { bytes: Uint8Array.of(1), bitLength: 1 });
  assert.ok(same.steps >= 128);
  const part = k.evaluate(call(kp("slice"), kib, steps(k, 8), steps(k, 4096)));
  assert.equal(k.bitsOf(part.value).bitLength, 4096);
  // A part of whole bytes is a view of the value: nothing is copied, whatever its size.
  assert.ok(part.steps < 8, `${part.steps} steps`);
  // A structure handed to a primitive function costs a step for each entry.
  const size = k.primitiveFunction({ purity: "pure", hash: hash(71), name: "size", arity: 1, run: (a, c) => c.bits(Uint8Array.of(c.entriesOf(a[0]).length)) });
  const few = k.evaluate(call(size, k.structure([[null, byte(k, 1)]]))).steps;
  const many = k.evaluate(call(size, k.structure(Array.from({ length: 41 }, () => [null, byte(k, 1)] as const)))).steps;
  assert.equal(many - few, 40);
});

test("the kernel's own limit inside an attempt is the attempt's limit, not the end of the evaluation", () => {
  const { k, add, call, kp } = setup();
  const [deep, n] = [k.symbol("t.deep"), k.param("n")];
  // deep(n) = add(1, deep(n)): it never ends, and each call sits inside the one before.
  const deepFn = k.composedFunction([n], call(add, byte(k, 1), call(deep, n)));
  // "Limits are step budgets": nothing but the budget and memory bounds the depth, so the
  // attempt is given a budget it can reach.
  const r = k.evaluate(call(kp("attempt"), within(k, [[deep, deepFn]], call(deep, byte(k, 1))), steps(k, 60_000)));
  assert.equal(r.ended, "complete", "the attempt answers; the evaluation goes on");
  assert.equal(form(k, r.value).form, "limit");
  assert.ok(r.steps >= 60_000, "it went as deep as its budget, far past where the host's stack ends");
});

test("a structure is built an entry at a time: put adds or replaces, and never changes what it was given", () => {
  const { k, add, dec, isZero, call, kp } = setup();
  const said: number[] = [];
  const say = k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), a[0]) });
  const run = (name: string, ...args: Value[]) => k.evaluate(call(kp(name), ...args));
  const big = (v: Value) => k.bitsOf(v).bytes.reduce((n, b) => n * 256 + b, 0);
  const none = k.structure([]);
  const [a, b] = [k.symbolData("a"), k.symbolData("b")];
  const base = k.evaluate(k.structure([[k.symbol("a"), byte(k, 1)]])).value;
  // An entry with no key goes at the end; one with a new key too; one with a key already there takes its place.
  const two = run("put", base, none, byte(k, 2)).value;
  const three = run("put", two, b, byte(k, 3)).value;
  const replaced = run("put", three, a, byte(k, 9)).value;
  assert.equal(big(run("count", base).value), 1, "what was given is as it was");
  assert.equal(big(run("count", three).value), 3);
  assert.equal(big(run("count", replaced).value), 3);
  assert.deepEqual([0, 1, 2].map((i) => num(k, run("get", replaced, byte(k, i)).value)), [9, 2, 3]);
  assert.equal(num(k, run("get", three, a).value), 1);
  assert.equal(num(k, run("get", replaced, b).value), 3);
  // The value is not evaluated by put: it is evaluated when the entry is read, once.
  const lazy = run("put", none, none, call(say, byte(k, 7))).value;
  assert.deepEqual(said, []);
  run("get", lazy, byte(k, 0));
  run("get", lazy, byte(k, 0));
  assert.deepEqual(said, [7]);
  // A structure of a size the text does not fix: range(n) = if n == 0 then [] else put(range(n - 1), [], n).
  const [range, n] = [k.symbol("t.range"), k.param("n")];
  const rangeFn = k.composedFunction([n], call(kp("if"), call(isZero, n), none, call(kp("put"), call(range, call(dec, n)), none, n)));
  const five = k.evaluate(within(k, [[range, rangeFn]], call(range, byte(k, 5)))).value;
  assert.deepEqual(k.entriesOf(whole(k, five).value).map(([, v]) => num(k, v)), [1, 2, 3, 4, 5]);
  // Refusals.
  assert.equal(run("put", byte(k, 1), none, byte(k, 2)).refuted, true, "only a structure");
  assert.equal(run("put", none, byte(k, 1), byte(k, 2)).refuted, true, "a key is a symbol, a key or none");
  void add;
});

test("put with a key makes a private entry, and carries the private entries of what it was given", () => {
  const { k, call, kp } = setup();
  // module(key) => [ put(put({}, key, 42), `shown, 1),  o => get(o, key) ]
  const [key, o] = [k.param("key"), k.param("o")];
  const made = call(kp("put"), call(kp("put"), k.structure([]), key, byte(k, 42)), k.symbolData("shown"), byte(k, 1));
  const m = k.module(k.composedFunction([key], k.structure([[null, made], [null, k.composedFunction([o], call(kp("get"), o, key))]])), 1, []);
  const [obj, read] = k.entriesOf(k.evaluate(call(m)).value).map(([, v]) => k.evaluate(v).value);
  const big = (v: Value) => k.bitsOf(v).bytes.reduce((n, b) => n * 256 + b, 0);
  assert.equal(big(k.evaluate(call(kp("count"), obj)).value), 1, "the private entry is not counted");
  assert.equal(k.symbolName(k.evaluate(call(kp("key"), obj, byte(k, 0))).value), "shown", "and has no place");
  // Code without the key adds an entry: the private one is carried across.
  const more = k.evaluate(call(kp("put"), obj, k.structure([]), byte(k, 5))).value;
  assert.equal(big(k.evaluate(call(kp("count"), more)).value), 2);
  assert.equal(num(k, k.evaluate(call(read, more)).value), 42);
});

test("a structure's keys, a value's kind, and a symbol's spelling can be read", () => {
  const { k, add, call, kp } = setup();
  const run = (name: string, ...args: Value[]) => k.evaluate(call(kp(name), ...args));
  const text = (t: string) => k.bits(new TextEncoder().encode(t));
  const s = k.evaluate(k.structure([[k.symbol("first"), byte(k, 1)], [null, byte(k, 2)]])).value;
  // key: a symbol, or the empty structure for an entry with none.
  assert.equal(k.symbolName(run("key", s, byte(k, 0)).value), "first");
  const unkeyed = run("key", s, byte(k, 1)).value;
  assert.equal(k.kind(unkeyed), "structure");
  assert.equal(k.entriesOf(unkeyed).length, 0);
  assert.equal(run("key", s, byte(k, 2)).refuted, true, "no such place");
  // kind: what a value is.
  const kindOf = (v: Value) => k.symbolName(run("kind", v).value);
  assert.equal(kindOf(byte(k, 1)), "bits");
  assert.equal(kindOf(k.symbolData("x")), "symbol");
  assert.equal(kindOf(s), "structure");
  assert.equal(kindOf(add), "function");
  assert.equal(kindOf(k.composedFunction([], byte(k, 1))), "function", "a composed function and a primitive one are not told apart");
  assert.equal(kindOf(kp("if")), "function");
  assert.equal(kindOf(k.inspectionRight()), "key");
  // The key of an unkeyed entry is told from a symbol by its kind.
  assert.equal(kindOf(unkeyed), "structure");
  assert.equal(kindOf(run("key", s, byte(k, 0)).value), "symbol");
  // A value that has not arrived has no kind yet.
  const c = k.cell();
  assert.equal(k.kind(k.evaluate(call(kp("kind"), c)).value), "expression");
  // symbol and spelling.
  const made = run("symbol", text("total")).value;
  assert.equal(k.symbolName(made), "total");
  assert.deepEqual(k.bitsOf(run("same", made, k.symbolData("total")).value), k.bitsOf(truth(k, true)), "the symbol of that name, the same as one written");
  assert.equal(new TextDecoder().decode(k.bitsOf(run("spelling", made).value).bytes), "total");
  assert.equal(num(k, run("get", k.structure([[k.symbol("total"), byte(k, 8)]]), call(kp("symbol"), text("total"))).value), 8, "a computed symbol reads an entry");
  assert.equal(run("symbol", text("")).refuted, true);
  assert.equal(run("symbol", k.structure([])).refuted, true);
  assert.equal(run("spelling", byte(k, 1)).refuted, true);
});

test("a description is keyed by name, and build passes over an entry it does not know", () => {
  const { k, add, call, kp } = setup();
  const x = k.param("x");
  const d = k.evaluate(call(kp("describe"), k.inspectionRight(), k.composedFunction([x], call(add, x, byte(k, 1))))).value;
  const keys = (v: Value) => k.entriesOf(v).map(([key]) => (key === null ? null : k.symbolName(key)));
  const entry = (v: Value, name: string) => k.current(k.evaluate(k.entriesOf(v).find(([key]) => key !== null && k.symbolName(key) === name)![1]).value);
  assert.deepEqual(keys(d), ["form", "parameters", "body"]);
  assert.equal(k.symbolName(entry(d, "form")), "function");
  const body = entry(d, "body");
  assert.deepEqual(keys(body), ["form", "function", "arguments"]);
  assert.deepEqual(keys(entry(body, "function")), ["form", "hash"]);
  // An entry build does not know is passed over, wherever it stands.
  const extra = k.structure([[k.symbol("note"), byte(k, 9)], ...k.entriesOf(d), [k.symbol("mine"), k.structure([])]]);
  const built = k.evaluate(call(kp("build"), extra, k.structure([])));
  assert.equal(built.refuted, false);
  assert.equal(num(k, k.evaluate(call(built.value, byte(k, 6))).value), 7);
  // The entries are found by key, not by where they stand.
  const turned = k.structure([...k.entriesOf(d)].reverse());
  assert.equal(num(k, k.evaluate(call(k.evaluate(call(kp("build"), turned, k.structure([]))).value, byte(k, 1))).value), 2);
  // Without its form it is no description.
  assert.equal(k.evaluate(call(kp("build"), k.structure(k.entriesOf(d).slice(1)), k.structure([]))).refuted, true);
});

test("a description may name its function's parameters: the names are what is reported of a call, and nothing else", () => {
  const { k, add, call, kp } = setup();
  const [x, y] = [k.param("x"), k.param("y")];
  // The body calls a function of its own, so that a call of the whole is still open while the one inside goes on.
  const z = k.param("z");
  const d = k.evaluate(call(kp("describe"), k.inspectionRight(), k.composedFunction([x, y], call(add, call(k.composedFunction([z], call(add, z, byte(k, 0))), x), y)))).value;
  const text = (t: string) => k.bits(new TextEncoder().encode(t));
  const entry = (v: Value, name: string) => k.current(k.evaluate(k.entriesOf(v).find(([key]) => key !== null && k.symbolName(key) === name)![1]).value);
  /** The description with `parameters` put in the place of its count. */
  const with_ = (parameters: Value) => k.structure(k.entriesOf(d).map(([key, v]) => [key, key !== null && k.symbolName(key) === "parameters" ? parameters : v] as [Value | null, Value]));
  const building = (parameters: Value) => k.evaluate(call(kp("build"), with_(parameters), k.structure([])));
  // The count, as `describe` writes it, builds as it did.
  const count = (v: Value) => k.bitsOf(v).bytes.reduce((n, byte) => n * 256 + byte, 0);
  assert.equal(count(entry(d, "parameters")), 2);
  assert.equal(num(k, k.evaluate(call(building(entry(d, "parameters")).value, byte(k, 2), byte(k, 3))).value), 5);
  // A structure of texts names each parameter. The function is the same function: it gives the same answer,
  // and its description gives the count, since no evaluation reads a name.
  const named = building(k.structure([[null, text("n")], [null, text("acc")]]));
  assert.equal(named.refuted, false);
  assert.equal(num(k, k.evaluate(call(named.value, byte(k, 2), byte(k, 3))).value), 5);
  const again = k.evaluate(call(kp("describe"), k.inspectionRight(), named.value)).value;
  assert.equal(k.kind(entry(again, "parameters")), "bits");
  assert.equal(count(entry(again, "parameters")), 2);
  // What is not a count or texts with no keys is no description.
  assert.equal(building(k.structure([[k.symbol("first"), text("n")], [null, text("acc")]])).refuted, true, "a name with a key");
  assert.equal(building(k.structure([[null, text("n")], [null, k.structure([])]])).refuted, true, "a name that is no text");
  assert.equal(building(k.structure([[null, text("n")], [null, k.bits(new Uint8Array([1]), 1)]])).refuted, true, "a name of bits that are no bytes");
  assert.equal(building(k.symbolData("two")).refuted, true, "neither a count nor names");
  assert.equal(building(k.structure(Array.from({ length: 256 }, (_x, i) => [null, text(`a${i}`)] as [null, Value]))).refuted, true, "more than 255 names");
  // At a pause inside a call of each, the machine reports the names: as written, or `p0`, `p1` for a count.
  const namesAt = (f: Value): string[] => {
    let calls = 0;
    k.observe((seen) => (seen.kind === "call" && ++calls === 2 ? "pause" : undefined));
    const r = k.evaluate(call(f, byte(k, 2), byte(k, 3)));
    assert.equal(r.ended, "paused");
    const open = k.open().calls;
    const names = open[open.length - 1].names.map((n) => n.name);
    k.observe(undefined);
    assert.equal(k.advance().ended, "complete");
    return names;
  };
  assert.deepEqual(namesAt(named.value), ["n", "acc"]);
  assert.deepEqual(namesAt(building(entry(d, "parameters")).value), ["p0", "p1"]);
});

test("a part keeps the place it was written at: through a copy, in what an evaluation leaves, and in its description", () => {
  const { k, add, call, kp } = setup();
  const [x, p] = [k.param("x"), k.param("p")];
  const [atAdd, atFn, atCall] = [place("m.alg", 3, 8, 9), place("m.alg", 3, 1, 16), place("m.alg", 7, 1, 4)];
  const f = k.composedFunction([x], k.expression(add, [x, p], atAdd), atFn);
  assert.deepEqual(k.placeOf(f), atFn);
  assert.equal(k.placeOf(byte(k, 1)), undefined, "bits have no place");
  // Called with p unknown, what is left of the addition is the addition, where it was written.
  const left = k.evaluate(k.expression(f, [byte(k, 1)], atCall));
  assert.equal(k.kind(left.value), "expression");
  assert.deepEqual(k.placeOf(left.value), atAdd);
  // A description carries the place, and what is built from it has the place. (f itself cannot
  // be built again: it mentions a parameter no function around it owns.)
  const y = k.param("y");
  const g = k.composedFunction([x, y], k.expression(add, [x, y], atAdd), atFn);
  const d = k.evaluate(call(kp("describe"), k.inspectionRight(), g)).value;
  const entryNames = k.entriesOf(d).map(([key]) => k.symbolName(key as Value));
  assert.deepEqual(entryNames, ["form", "parameters", "body", "at"]);
  const built = k.evaluate(call(kp("build"), d, k.structure([]))).value;
  assert.deepEqual(k.placeOf(built), atFn);
  assert.deepEqual(k.placeOf(k.evaluate(k.expression(built, [byte(k, 1), p])).value), atAdd, "and so has its body");
  // A place that is not one is refused, by the host's builder and by build.
  assert.throws(() => k.expression(add, [x, x], { source: "m", start: { index: -1, line: 1, column: 1 }, end: { index: 0, line: 1, column: 1 } }), /place/);
  const bad = k.structure([...k.entriesOf(d).slice(0, 3), [k.symbol("at"), byte(k, 1)]]);
  assert.equal(k.evaluate(call(kp("build"), bad, k.structure([]))).refuted, true);
});

test("a claim's record says where the claim was written, and a place is no part of a module's identity", () => {
  const { k, isZero, call, kp } = setup();
  const at = place("checks.alg", 12, 3, 20);
  const claim = k.expression(kp("claim"), [call(isZero, byte(k, 0))], at);
  const r = k.evaluate(claim);
  assert.deepEqual(r.claims[0].at, at);
  assert.equal(k.evaluate(call(kp("claim"), call(isZero, byte(k, 0)))).claims[0].at, undefined, "a claim nobody placed has none");
  // A claim that waits, and is decided later: the record of the later call says the same place.
  const c = k.cell();
  k.evaluate(k.expression(kp("claim"), [call(isZero, c)], at));
  assert.deepEqual(k.fill(c, byte(k, 0)).claims[0].at, at);
  // Two modules that differ only in where they were written are one module.
  const module = (line: number) => {
    const key = k.param("key");
    return k.moduleOf(k.module(k.composedFunction([key], k.expression(kp("claim"), [call(isZero, byte(k, 0))], place("m.alg", line, 1, 5)), place("m.alg", line, 1, 30)), 1));
  };
  assert.equal(module(1), module(40));
});
