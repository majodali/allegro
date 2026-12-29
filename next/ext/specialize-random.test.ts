// Random programs: the function `specialize` makes answers as the function written.
//
// Each program is one function of two arguments, written from a seed. It is specialized with nothing known, and
// the function made is called beside the one written on numbers and on texts. On a text a sum is refuted, so
// the programs reach refutations as well as answers. The two must agree on each call: both refuted, or the
// same answer.
//
// A fault is found by its seed: the failure names the seed and the function's text.

import { test } from "node:test";
import assert from "node:assert/strict";
import { emitted } from "../corpus/allegretto.js";
import { createKernel } from "../kernel/create.js";
import type { Kernel, Value } from "../kernel/interface.js";
import { load } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";

/** The functions every program may call. */
const HELPERS = [
  "import rules",
  "mark = register(`mark, rules.nothing)",
  "bump(v) => mark(v + 1, 7)",
  "turns(v, n) => if n == 0 then v + 1 else turns(v, n - 1)",
  "marked(v, n) => if n == 0 then mark(v + 1, 7) else marked(v, n - 1)",
  "twice(g, v) => g(g(v))",
  "pick(c, a, b) => if c then a else b",
];

/** A generator of numbers from a seed (mulberry32). */
const numbers = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** The body of one function of `x` and `y`: an expression that gives a number where no part of it is refuted. */
function body(seed: number): string {
  const next = numbers(seed);
  const below = (n: number): number => Math.floor(next() * n);
  let named = 0;
  const number = (depth: number, names: readonly string[]): string => {
    const leaf = (): string => [String(below(10)), ...names][below(names.length + 1)];
    if (depth <= 0) return leaf();
    const sub = (): string => number(depth - 1, names);
    switch (below(15)) {
      case 0:
      case 1:
        return leaf();
      case 2:
        return `(${sub()} + ${sub()})`;
      case 3:
        return `(${sub()} - ${sub()})`;
      case 4:
        return `(if ${condition(depth - 1, names)} then ${sub()} else ${sub()})`;
      case 5: {
        const v = `v${named++}`;
        return `(${v} => ${number(depth - 1, [...names, v])})(${sub()})`;
      }
      case 6:
        return `[${sub()}, ${sub()}][${below(2)}]`;
      case 7:
        return `carried(${carrier(depth - 1, names)}, \`mark, 0)`;
      case 8:
        return `turns(${sub()}, ${below(4)})`;
      case 9: {
        const v = `v${named++}`;
        return `twice(${v} => ${number(depth - 1, [...names, v])}, ${sub()})`;
      }
      case 10:
        return `pick(${condition(depth - 1, names)}, ${sub()}, ${sub()})`;
      case 11: {
        const v = `v${named++}`;
        return `(${v} => if carried(${v}, \`mark, 0) == ${below(2) === 0 ? 7 : below(10)} then ${number(depth - 1, names)} else ${number(depth - 1, names)})(${carrier(depth - 1, names)})`;
      }
      case 12:
        return `carried(${sub()}, \`mark, ${below(10)})`;
      case 13:
        return `(if carried(${carrier(depth - 1, names, true)}, \`mark, \`none) == \`${"ab"[below(2)]} then ${sub()} else ${sub()})`;
      default:
        return `(if ${condition(depth - 1, names)} then ${below(10)} else ${below(10)})`;
    }
  };
  const condition = (depth: number, names: readonly string[]): string => `${number(depth, names)} == ${number(depth, names)}`;
  /** An expression that gives a value carrying the field `mark`: a number in it, or a symbol where `symbols` is set. */
  const carrier = (depth: number, names: readonly string[], symbols = false): string => {
    const sub = (): string => number(depth - 1, names);
    if (symbols) {
      const held = (): string => `\`${"ab"[below(2)]}`;
      const one = (): string => `mark(${number(Math.max(depth - 1, 0), names)}, ${held()})`;
      return depth > 0 && below(3) === 0 ? `(if ${condition(depth - 1, names)} then ${one()} else ${one()})` : below(3) === 0 ? `[${one()}, ${number(0, names)}][0]` : one();
    }
    switch (below(depth <= 0 ? 2 : 6)) {
      case 0:
        return `mark(${number(0, names)}, ${below(10)})`;
      case 1:
        return `bump(${number(0, names)})`;
      case 2:
        return `mark(${sub()}, ${sub()})`;
      case 3:
        return `marked(${sub()}, ${below(3)})`;
      case 4:
        return `(if ${condition(depth - 1, names)} then ${carrier(depth - 1, names)} else ${carrier(depth - 1, names)})`;
      default:
        return `[${carrier(depth - 1, names)}, ${sub()}][0]`;
    }
  };
  return number(2 + below(3), ["x", "y"]);
}

const int = (k: Kernel, n: number): Value => {
  const b = new Uint8Array(8);
  new DataView(b.buffer).setBigInt64(0, BigInt(n));
  return k.bits(b);
};

/** What a call came to: refuted, not ended, or the bytes of its answer. */
function outcome(k: Kernel, f: Value, args: readonly Value[]): string {
  const r = k.evaluate(k.expression(f, [...args]), { steps: 200_000 });
  if (r.ended !== "complete") return "not ended";
  if (r.refuted) return "refuted";
  const v = k.current(r.value);
  return k.kind(v) === "bits" ? `bits ${[...k.bitsOf(v).bytes].join(",")}` : k.kind(v);
}

const PROGRAMS = 2000;
const IN_ONE = 100;

for (let from = 0; from < PROGRAMS; from += IN_ONE) {
  test(`random programs ${from} to ${from + IN_ONE - 1}: the function made answers as the one written`, (t) => {
    const bodies = Array.from({ length: IN_ONE }, (_, i) => body(from + i + 1));
    const text = [...HELPERS, ...bodies.map((b, i) => `export f${i}(x, y) => ${b}`), ""].join("\n");
    const e = emitted(text, `next/ext/lib/random_${from}.alg`);
    if ("findings" in e) throw new Error(e.findings.join("; "));
    const k = createKernel();
    const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
    const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
    for (const r of e.imports) load(k, r, prims);
    const module = k.current(k.evaluate(k.expression(load(k, e.program, prims), []), { steps: 1e7 }).value);
    const budget = new Uint8Array(4);
    new DataView(budget.buffer).setUint32(0, 20_000);
    const no = k.bits(new TextEncoder().encode("no"));
    const calls: readonly (readonly [string, readonly Value[]])[] = [
      ["1, 2", [int(k, 1), int(k, 2)]],
      ["4, 0", [int(k, 4), int(k, 0)]],
      ["7, 7", [int(k, 7), int(k, 7)]],
      ['"no", 3', [no, int(k, 3)]],
      ['5, "no"', [int(k, 5), no]],
    ];
    let [compared, refuted, unended] = [0, 0, 0];
    const answers = new Set<string>();
    bodies.forEach((b, i) => {
      const where = `seed ${from + i + 1}: f(x, y) => ${b}`;
      const f = k.current(k.evaluate(k.entriesOf(module).find(([key]) => key !== null && k.symbolName(key) === `f${i}`)![1]).value);
      const specialized = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [f, k.bits(budget)]), { steps: 1e7 });
      assert.equal(specialized.refuted, false, `${where}: specialize is refuted: ${specialized.refuted ? k.reasonOf(specialized.value) : ""}`);
      const made = k.current(specialized.value);
      for (const [name, args] of calls) {
        const written = outcome(k, f, args);
        if (written === "not ended") {
          unended++;
          continue;
        }
        answers.add(written);
        assert.equal(outcome(k, made, args), written, `${where}, called with ${name}`);
        compared++;
        if (written === "refuted") refuted++;
      }
    });
    t.diagnostic(`${compared} calls compared, ${refuted} of them refuted, ${answers.size} different outcomes; ${unended} calls did not end`);
    assert.ok(compared >= IN_ONE * 3, `${compared} calls compared`);
    assert.ok(refuted >= IN_ONE / 4, `${refuted} calls refuted`);
  });
}
