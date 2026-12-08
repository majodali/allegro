// Prints one experiment, or all: the program, what `specialize` makes of it, the one written
// by hand, and the steps and depth of each on every argument.
//
//   npx tsx next/ext/show-experiment.ts            every case, as Markdown
//   npx tsx next/ext/show-experiment.ts joined     one case
//
// Whose: the kernel stream (lane R). The cases are in `experiments.cases.ts`; the tests that
// hold them are in `experiments.test.ts`. The function made is written from its description
// (`describe`), in a notation of this file's own, not in Allegro: `{ a = x; b = y in body }` is
// a block, `p1_0` is the first parameter of the first function, `-1` is the 64 bits all set
// (what `0 - 1` comes to), and a primitive is written by its name.

import { emitted } from "../corpus/allegretto.js";
import { createKernel } from "../kernel/create.js";
import type { Value } from "../kernel/interface.js";
import { load } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";
import { CASES } from "./experiments.cases.js";

const BUDGET = 3_000_000;
/** A function made longer than this many characters is printed in part. */
const LONG = Number(process.env.LONG ?? 6000);

type Shown = string | number | { [key: string]: Shown };

const shownCase = (name: string): string => {
  const c = CASES[name];
  const text = ["capability output", ...c.lines, ...c.given.map((g, i) => `export given_${i} = ${g}`), ""].join("\n");
  const e = emitted(text, `next/ext/lib/experiment_${name}.alg`);
  if ("findings" in e) throw new Error(`${name}: ${e.findings.join("; ")}`);
  const k = createKernel();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  for (const d of e.imports) load(k, d, prims);
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), [k.structure([])]), { steps: 1e7 }).value);
  const member = (n: string): Value => k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === n)![1];
  const [spec, hand] = [member("spec"), member("hand")];
  const given = c.given.map((_, i) => member(`given_${i}`));
  const answer = (f: Value, a: Value): { text: string; steps: number; depth: number } => {
    const r = k.evaluate(k.expression(f, [a]), { steps: 1e8 });
    const v = k.current(r.value);
    const bits = k.kind(v) === "bits" ? k.bitsOf(v) : undefined;
    const hex = bits === undefined ? "" : Buffer.from(bits.bytes).toString("hex");
    return { text: bits === undefined ? `no value (${r.ended})` : bits.bitLength === 64 ? (hex === "f".repeat(16) ? "-1" : String(BigInt("0x" + hex))) : `${bits.bitLength}:${hex}`, steps: r.steps, depth: r.depth ?? 0 };
  };
  for (const a of given) answer(spec, a);
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, BUDGET);
  const done = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [spec, k.bits(b)]), { steps: BUDGET * 10 });
  const ends = k.kind(k.current(done.value)) === "composed-function";

  const primName = new Map([...shippedByName.values()].flatMap((p) => [[p.hash, p.name.replace(/^primitive /, "")] as const, [p.hash.replace(/^sha256:/, ""), p.name.replace(/^primitive /, "")] as const]));
  const show = (v0: Value, depth: number): Shown => {
    const v = k.current(k.evaluate(v0).value);
    if (depth > 400) return "…";
    const kind = k.kind(v);
    if (kind === "structure") {
      const o: { [key: string]: Shown } = {};
      k.entriesOf(v).forEach(([key, x], i) => {
        const kn = key !== null && k.kind(key) === "symbol" ? k.symbolName(key) : String(i);
        if (kn !== "at") o[kn] = show(x, depth + 1);
      });
      return o;
    }
    if (kind === "bits") {
      const bb = k.bitsOf(v);
      const hex = Buffer.from(bb.bytes).toString("hex");
      if (bb.bitLength === 64) return hex === "f".repeat(16) ? "-1" : String(BigInt("0x" + hex));
      const named = primName.get(hex) ?? primName.get(Buffer.from(bb.bytes).toString());
      if (named !== undefined) return named;
      return bb.bitLength % 8 === 0 && bb.bitLength > 0 && bb.bitLength <= 512 && bb.bytes.every((x) => x >= 32 && x < 127) ? JSON.stringify(Buffer.from(bb.bytes).toString()) : `${bb.bitLength}:${hex}`;
    }
    if (kind === "symbol") return "`" + k.symbolName(v);
    return kind;
  };
  const un = (t: Shown | undefined): string => {
    try {
      return String(JSON.parse(String(t)));
    } catch {
      return String(t);
    }
  };
  const count = (t: Shown | undefined): number => {
    const u = un(t);
    const hex = /^\d+:([0-9a-f]+)$/.exec(u);
    return /^\d+$/.test(u) ? Number(u) : hex !== null ? parseInt(hex[1], 16) : u.length === 4 ? u.charCodeAt(3) + 256 * u.charCodeAt(2) : Number.NaN;
  };
  const written = (x: Shown | undefined, pad: string): string => {
    if (typeof x !== "object" || x === null) return String(x);
    const f = x.form;
    const parts = (o: Shown | undefined): Shown[] => (typeof o === "object" && o !== null ? Object.values(o) : []);
    if (f === "`apply") {
      const fn = written(x.function, pad);
      const args = parts(x.arguments);
      if (fn === "block") {
        const entries = typeof args[0] === "object" ? ((args[0] as { [key: string]: Shown }).entries ?? {}) : {};
        const inner = pad + "  ";
        return `{\n${Object.entries(entries as { [key: string]: Shown }).map(([a, v]) => `${inner}${a.replace(/^kernel\./, "")} = ${written(v, inner)}`).join("\n")}\n${inner}in ${written(args[1], inner)}\n${pad}}`;
      }
      if (fn === "if") {
        const inner = pad + "  ";
        return `if ${written(args[0], inner)}\n${inner}then ${written(args[1], inner)}\n${inner}else ${written(args[2], inner)}`;
      }
      return `${fn}(${args.map((a) => written(a, pad)).join(", ")})`;
    }
    if (f === "`kernel") return un(x.name);
    if (f === "`primitive") return primName.get(un(x.hash)) ?? primName.get(un(x.hash).replace(/^sha256:/, "")) ?? un(x.hash);
    if (f === "`bits") return String(x.value);
    if (f === "`param") return `p${count(x.function)}_${count(x.index)}`;
    if (f === "`name") return un(x.name ?? x.symbol).replace(/^`?kernel\./, "");
    if (f === "`symbol") return String(x.value).replace(/^`kernel\./, "");
    if (f === "`structure") return "[" + Object.entries((x.entries ?? {}) as { [key: string]: Shown }).map(([a, v]) => `${a}: ${written(v, pad)}`).join(", ") + "]";
    if (f === "`function") return `(function ${count(x.parameters)}) => ${written(x.body, pad)}`;
    return "{" + Object.entries(x).map(([a, v]) => `${a}: ${written(v, pad)}`).join(", ") + "}";
  };
  let made = "`specialize` did not end in its budget";
  if (ends) {
    const d = k.evaluate(k.expression(k.kernelPrimitive("describe"), [k.inspectionRight(), done.value]), { steps: 1e9 });
    made = written(show(d.value, 0), "");
  }
  const instances = (made.match(/^\s*specialized\.\d+ = /gm) ?? []).length;
  const shared = (made.match(/^\s*shared\.\d+ = /gm) ?? []).length;
  const size = `${made.length} characters, ${made.split("\n").length} lines, ${instances} specialized instance(s) bound by name, ${shared} value(s) held`;
  const body = made.length <= LONG ? made : `${made.slice(0, LONG)}\n… (${made.length - LONG} more characters; print the whole with LONG=100000000 before the command)`;

  const rows = given.map((a, i) => {
    const [p, s, h] = [answer(spec, a), ends ? answer(done.value, a) : { text: "-", steps: 0, depth: 0 }, answer(hand, a)];
    return { arg: c.given[i], p, s, h };
  });
  const sum = (f: (r: (typeof rows)[number]) => number): number => rows.reduce((n, r) => n + f(r), 0);
  const deepest = (f: (r: (typeof rows)[number]) => number): number => rows.reduce((n, r) => Math.max(n, f(r)), 0);
  const table = [
    "| Argument | Answer | Program: steps (depth) | Made: steps (depth) | By hand: steps (depth) |",
    "|---|---|---|---|---|",
    ...rows.map((r) => `| \`${r.arg.replace(/\|/g, "\\|")}\` | ${r.p.text}${r.s.text !== r.p.text || r.h.text !== r.p.text ? ` (made ${r.s.text}, hand ${r.h.text})` : ""} | ${r.p.steps} (${r.p.depth}) | ${r.s.steps} (${r.s.depth}) | ${r.h.steps} (${r.h.depth}) |`),
    `| **all** | | **${sum((r) => r.p.steps)} (${deepest((r) => r.p.depth)})** | **${sum((r) => r.s.steps)} (${deepest((r) => r.s.depth)})** | **${sum((r) => r.h.steps)} (${deepest((r) => r.h.depth)})** |`,
  ].join("\n");
  const isHand = (l: string): boolean => /^export hand = /.test(l);
  const isSpec = (l: string): boolean => /^export spec = /.test(l);
  return [
    `## ${name}`,
    "",
    `${c.what[0].toUpperCase()}${c.what.slice(1)}.`,
    "",
    "The module as written. `spec` is the program, which is specialized; `hand` is the one written by hand.",
    "",
    "```",
    ...c.lines.map((l) => (isSpec(l) || isHand(l) ? `${l}` : l)),
    "```",
    "",
    `What \`specialize\` makes of \`spec\`, in ${done.steps} steps (${size}):`,
    "",
    "```",
    body,
    "```",
    "",
    table,
    "",
    c.onPar === undefined ? `Not on par. It asks: ${c.asks}.` : `On par: ${c.onPar}.`,
    "",
  ].join("\n");
};

const wanted = process.argv.slice(2);
for (const name of wanted.length > 0 ? wanted : Object.keys(CASES)) {
  if (!(name in CASES)) throw new Error(`no case ${name}; the cases are ${Object.keys(CASES).join(", ")}`);
  console.log(shownCase(name));
}
