// The harness of the reference definitions.
//
// Whose: the kernel stream (lane R). Chunk T0 of
// docs/plans/reference-definitions-trial.md, delivered under the book pass
// with the maintainer's gate. The trial's working agents do not change this
// file, next/prims/reference.test.ts or next/prims/reference-score.ts: all
// three are outside the trial's boundary, next/prims/reference/**, and the
// lane lint refuses a pull request of the trial that touches them.
//
// Decision: "Every pure primitive the platform ships has a reference
// definition". A reference definition of a pure primitive is a composed
// function written in Allegretto that uses kernel primitives and other
// reference definitions and nothing else, and gives what the primitive's
// host code gives.
//
// Where a definition is written. The definition of the primitive `int.add`
// is the text next/prims/reference/int.add.alg, a module that exports a
// function named `definition` taking what the primitive takes. It may
// import other texts of that directory, by name, and nothing outside it.
//
// What is checked of a definition.
//   1. Its text is read by Allegretto's reader with no finding.
//   2. Its record, and the record of every text it imports, needs no pure
//      primitive. So it cannot call the primitive it defines, nor any
//      other host code: an operator such as `+` stands for a shipped
//      primitive and is found here.
//   3. On every argument list of the primitive it agrees with the host
//      code, on the machine kernel and on the reference kernel: both give
//      the same bits, or both refuse. The reasons of two refusals are not
//      compared (ruling R1 of the plan). A definition that does not end
//      within BUDGET steps on a list does not agree on it (ruling R3).
//
// The argument lists are fixed here: edges written out, and values drawn
// from a seed, so two runs see the same lists. Each list is one the host
// code answers with bits or with a refusal; a test holds that.
//
//   npx tsx next/prims/reference-score.ts    the score, every list
//
// The suite checks every definition on a sample of its lists
// (`sampleOf`), which always holds the lists the host refuses; the
// command checks them all.

import * as fs from "node:fs";
import * as path from "node:path";
import { emitted } from "../corpus/allegretto.js";
import { createKernelOf, KERNEL_VARIANTS } from "../kernel/create.js";
import type { Kernel, PrimitiveDeclaration, Value } from "../kernel/interface.js";
import { load } from "../kernel/saved-program.js";
import { shipped } from "./index.js";

/** Where the definitions are. */
export const DIR = "next/prims/reference";
/** The fewest steps a definition is given for one argument list. */
export const BUDGET = 2_000_000;
/**
 * The steps a definition is given for each byte of the list's arguments, where that comes to more
 * than BUDGET: a budget grows with what there is to walk (ruled 2026-12-03, docs/plans/harness-decided-trials.md section 8).
 * By measure: the slowest walk, `text.span` over 30,000 bytes of "a" with the class "az", takes
 * 28,275,391 steps on the machine kernel, which is about 940 for each byte. This is about three
 * and a half times that, so a definition somewhat slower still ends, and one that never ends is
 * found in a time that grows with its list and no faster.
 */
export const STEPS_A_BYTE = 3_300;
/**
 * The bytes of a text from which a list is checked on the machine kernel only (ruling S5 of that
 * plan): the reference kernel evaluates on the host's stack, which a definition that calls itself
 * once for each byte overruns. The texts written for that are of this length.
 */
export const MACHINE_ONLY_FROM = 30_000;
/** How many of a primitive's lists the suite checks, the refused ones besides. */
export const SAMPLE = 8;

type Pure = Extract<PrimitiveDeclaration, { purity: "pure" }>;

/**
 * One argument: bits of a stated length, or a structure with nothing in it, which no primitive
 * takes. Bits whose length is no whole number of bytes are held as the kernel holds them: as a
 * whole number in the bytes, so the bits not used are the high bits of the first byte, and zero.
 */
export type Arg = { readonly bytes: Uint8Array; readonly bits: number } | { readonly structure: true };

// ---- Values drawn from a seed -------------------------------------------------

/** A source of numbers that gives the same numbers for the same seed. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
}
/** A seed for a name: the lists of one primitive do not move when another's change. */
const seedOf = (name: string): number => [...name].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

const MIN = -(2n ** 63n);
const MAX = 2n ** 63n - 1n;

const int = (n: bigint): Arg => {
  const bytes = new Uint8Array(8);
  new DataView(bytes.buffer).setBigInt64(0, BigInt.asIntN(64, n));
  return { bytes, bits: 64 };
};
const float = (x: number): Arg => {
  const bytes = new Uint8Array(8);
  new DataView(bytes.buffer).setFloat64(0, x);
  return { bytes, bits: 64 };
};
const text = (t: string): Arg => {
  const bytes = new TextEncoder().encode(t);
  return { bytes, bits: bytes.length * 8 };
};
const raw = (bytes: number[], bits = bytes.length * 8): Arg => ({ bytes: Uint8Array.from(bytes), bits });
/** What no primitive takes in the place of a number: bits of the wrong length, and a structure. */
const SHORT: Arg = raw([1]);
const STRUCTURE: Arg = { structure: true };

/** Integers at the edges: zero, the signs, the ends of the range, and where a byte, a half and a float's whole numbers end. */
const INTS: bigint[] = [0n, 1n, -1n, 2n, -2n, 3n, 7n, -7n, 10n, -10n, 255n, 256n, 65535n, 2n ** 31n - 1n, 2n ** 31n, 2n ** 32n, -(2n ** 32n), 2n ** 53n, 2n ** 53n + 1n, 2n ** 62n, MAX, MAX - 1n, MIN, MIN + 1n];
/** Fewer, for pairs. */
const INTS_PAIRED: bigint[] = [0n, 1n, -1n, 2n, 7n, -7n, 10n, 2n ** 32n, -(2n ** 32n), MAX, MIN, MIN + 1n];
/** Floats at the edges: the zeros, the least and the greatest, the infinities, what is not a number, and fractions that do not end in binary. */
const FLOATS: number[] = [0, -0, 1, -1, 0.5, 1.5, -1.5, 2, 0.1, 0.2, 1 / 3, 1e-5, 100, 123456.789, 2 ** 53, 2 ** 53 + 2, 1e21, 1e-7, 5e-324, 2.2250738585072014e-308, 1.7976931348623157e308, -1.7976931348623157e308, Infinity, -Infinity, NaN];
const FLOATS_PAIRED: number[] = [0, -0, 1, -1, 0.1, 0.2, 1.5, 2 ** 53, 5e-324, 1.7976931348623157e308, Infinity, -Infinity, NaN];

const drawnInt = (next: () => number): bigint => {
  // Half are of any size; half are small, where carries and signs meet.
  const whole = BigInt.asIntN(64, (BigInt(next()) << 32n) | BigInt(next()));
  return next() % 2 === 0 ? whole : whole >> BigInt(next() % 60);
};
const drawnFloat = (next: () => number): number => {
  const bytes = new Uint8Array(8);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, next());
  view.setUint32(4, next());
  const x = view.getFloat64(0);
  // What is not a number is drawn as the one such value a host writes: other bit patterns of it are not kept by every host.
  return Number.isNaN(x) ? NaN : x;
};

const TEXTS = ["", "a", "ab", "abc abc", "hello, world", "  x", "aXbXc", "ααβ", "a\nb"];
const NUMBER_TEXTS = ["0", "-0", "7", "007", "-12", "9223372036854775807", "9223372036854775808", "-9223372036854775808", "-9223372036854775809", "+5", " 5", "5 ", "1e3", "--1", "-", "", "12a", "٣"];
const CLASSES = ["", "az", "azAZ09", "  ", "a", "za", "aaXX"];
const SECOND_TEXTS = ["", "a", "ab", "abc", "X", "bX", "world", "zz", "α"];
/** Places in a text: before it, at its start, inside, at its end and past it. */
const places = (t: string): bigint[] => {
  const n = BigInt(new TextEncoder().encode(t).length);
  return [...new Set([-1n, 0n, 1n, n - 1n, n, n + 1n])];
};

/** True for a list checked on the machine kernel only: one in which any text, whichever argument, has MACHINE_ONLY_FROM bytes or more. */
export const machineOnly = (args: readonly Arg[]): boolean => args.some((a) => "bytes" in a && a.bytes.length >= MACHINE_ONLY_FROM);
/** The steps a definition is given for a list: STEPS_A_BYTE for each byte of its arguments, and never fewer than BUDGET. */
export const budgetOf = (args: readonly Arg[]): number => Math.max(BUDGET, STEPS_A_BYTE * args.reduce((n, a) => n + ("bytes" in a ? a.bytes.length : 0), 0));

/** Texts of MACHINE_ONLY_FROM bytes: the same byte throughout, so the walk meets nothing else. */
const uniform = text("a".repeat(MACHINE_ONLY_FROM));
/** Long text whose one different byte is the last. */
const endsInX = text("a".repeat(MACHINE_ONLY_FROM - 1) + "X");
/** Long text whose one different byte is near the end: a class of letters stops the walk there. */
const digitNearEnd = text("a".repeat(MACHINE_ONLY_FROM - 3) + "5aa");
/** Long text of two-byte letters (bytes of 0x80 and above). */
const accented = text("\u00e9".repeat(MACHINE_ONLY_FROM / 2));
/** Long bytes that are no text at all, 0xff and 0x80 in turn. */
const notText = raw(Array.from({ length: MACHINE_ONLY_FROM }, (_, i) => (i % 2 === 0 ? 0xff : 0x80)));
/** A long prefix that differs from the uniform text at its last byte. */
const nearlyUniform = text("a".repeat(MACHINE_ONLY_FROM - 1) + "b");

/**
 * Lists with a text of MACHINE_ONLY_FROM bytes, for the primitives that read a text: (primitive,
 * the text, the place, the second text). A place of 0 is the start of the text. These are checked
 * on the machine kernel only, and the score says how many the reference kernel did not see.
 * Not every list walks: no `text.byte` list does (669 to 2,807 steps, even at the last place), and
 * the `text.starts` lists with a long second text take about 11,500 steps. Those lists check that a
 * long text is accepted, not that a walk completes. The `text.span` and `text.until` lists walk.
 */
const TEXT_ROWS: readonly (readonly [string, Arg, bigint, Arg?])[] = [
  ["text.byte", uniform, 0n],
  ["text.byte", uniform, BigInt(MACHINE_ONLY_FROM - 1)],
  ["text.byte", uniform, BigInt(MACHINE_ONLY_FROM)],
  ["text.byte", accented, 1n],
  ["text.byte", notText, BigInt(MACHINE_ONLY_FROM - 1)],
  ["text.span", uniform, 0n, text("az")],
  ["text.span", uniform, 0n, text("09")],
  ["text.span", uniform, BigInt(MACHINE_ONLY_FROM - 1), text("az")],
  ["text.span", digitNearEnd, 0n, text("az")],
  ["text.span", accented, 0n, raw([0xa9, 0xc3])],
  ["text.span", notText, 0n, raw([0x80, 0xff])],
  ["text.starts", uniform, 0n, text("a")],
  ["text.starts", uniform, 0n, text("b")],
  ["text.starts", uniform, BigInt(MACHINE_ONLY_FROM - 1), text("ab")],
  ["text.starts", accented, 0n, accented],
  ["text.starts", uniform, 0n, uniform],
  ["text.starts", uniform, 0n, nearlyUniform],
  ["text.starts", text("a"), 0n, uniform],
  ["text.until", uniform, 0n, text("X")],
  ["text.until", uniform, 0n, text("aab")],
  ["text.until", uniform, BigInt(MACHINE_ONLY_FROM - 1), text("a")],
  ["text.until", endsInX, 0n, text("X")],
  ["text.until", accented, 0n, text("\u00e9\u00e8")],
  ["text.until", uniform, 0n, uniform],
  ["text.until", text("aaa"), 0n, uniform],
];
/** The lists of TEXT_ROWS for one primitive, and for `text.int` the long numbers. */
const longLists = (name: string): Arg[][] =>
  name === "text.int"
    ? [[text("0".repeat(MACHINE_ONLY_FROM))], [text("-" + "0".repeat(MACHINE_ONLY_FROM - 1))], [text("0".repeat(MACHINE_ONLY_FROM - 1) + "7")]]
    : TEXT_ROWS.filter(([n]) => n === name).map(([, t, at, second]) => (second === undefined ? [t, int(at)] : [t, int(at), second]));

const pairs = <T>(xs: readonly T[]): [T, T][] => xs.flatMap((a) => xs.map((b): [T, T] => [a, b]));
const times = <T>(n: number, f: () => T): T[] => Array.from({ length: n }, f);

/**
 * The argument lists of a primitive, the same at every call. First the edges, then the values
 * drawn from the primitive's seed, then the lists outside its domain, which the host refuses.
 */
export function argumentLists(name: string): Arg[][] {
  const next = seeded(seedOf(name));
  const intUnary = (): Arg[][] => [...INTS.map((n) => [int(n)]), ...times(40, () => [int(drawnInt(next))]), [SHORT], [STRUCTURE]];
  const intBinary = (): Arg[][] => [
    ...pairs(INTS_PAIRED).map(([a, b]) => [int(a), int(b)]),
    ...times(60, () => [int(drawnInt(next)), int(drawnInt(next))]),
    [SHORT, int(1n)], [int(1n), SHORT], [STRUCTURE, int(1n)], [int(1n), STRUCTURE],
  ];
  const floatUnary = (): Arg[][] => [...FLOATS.map((x) => [float(x)]), ...times(60, () => [float(drawnFloat(next))]), [SHORT], [STRUCTURE]];
  const floatBinary = (): Arg[][] => [
    ...pairs(FLOATS_PAIRED).map(([a, b]) => [float(a), float(b)]),
    ...times(80, () => [float(drawnFloat(next)), float(drawnFloat(next))]),
    [SHORT, float(1)], [float(1), SHORT], [STRUCTURE, float(1)], [float(1), STRUCTURE],
  ];
  const withText = (seconds: readonly string[]): Arg[][] => [
    ...TEXTS.flatMap((t) => places(t).flatMap((at) => seconds.map((s) => [text(t), int(at), text(s)]))),
    [STRUCTURE, int(0n), text("a")], [text("a"), SHORT, text("a")], [text("a"), STRUCTURE, text("a")], [text("a"), int(0n), STRUCTURE],
  ];
  switch (name) {
    case "int.neg":
    case "int.text":
      return intUnary();
    case "int.float":
      return [...intUnary(), ...[2n ** 53n + 2n, 2n ** 53n + 3n, 2n ** 54n + 2n, 2n ** 54n + 6n, -(2n ** 53n) - 1n, MAX - 511n, MAX - 512n, MAX - 513n].map((n) => [int(n)])];
    case "int.add":
    case "int.sub":
    case "int.mul":
    case "int.lt":
    case "int.le":
    case "int.gt":
    case "int.ge":
      return intBinary();
    case "int.div":
    case "int.mod":
      // A divisor of zero is refused: the pairs hold it, with every dividend.
      return intBinary();
    case "float.neg":
    case "float.text":
      return floatUnary();
    case "float.int":
      return [...floatUnary(), ...[0.9, -0.9, 2 ** 63, -(2 ** 63), 2 ** 63 - 1024, -(2 ** 63) - 2048, 1e19, -1e19, 4503599627370497.5].map((x) => [float(x)])];
    case "float.add":
    case "float.sub":
    case "float.mul":
    case "float.div":
    case "float.eq":
    case "float.lt":
    case "float.le":
    case "float.gt":
    case "float.ge":
      return floatBinary();
    case "bits.int":
      return [
        [raw([])], [raw([0x01], 1)], [raw([0x00], 1)], [raw([0x7f], 7)], [raw([0x40], 7)], [raw([0xff])], [raw([0x7f])], [raw([0x01, 0xff], 9)], [raw([0x12, 0x34])],
        [raw([0x7f, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff], 63)], [int(MIN)], [int(MAX)], [int(-1n)], [int(0n)],
        ...times(30, () => {
          const bits = next() % 65;
          const bytes = times(Math.ceil(bits / 8), () => next() & 255);
          // The bits not used are zero.
          if (bits % 8 !== 0) bytes[0] &= (1 << (bits % 8)) - 1;
          return [raw(bytes, bits)];
        }),
        // No structure is in these lists: given one, the host code of `bits.int` does not refuse but
        // faults, which is a fault of the host code and not a meaning to define.
        [raw([0x01, 2, 3, 4, 5, 6, 7, 8, 9], 65)], [raw([1, 2, 3, 4, 5, 6, 7, 8, 9])],
      ];
    case "text.int":
      return [...NUMBER_TEXTS.map((t) => [text(t)]), ...times(30, () => [text(drawnInt(next).toString())]), [STRUCTURE], ...longLists(name)];
    case "text.byte":
      return [...TEXTS.flatMap((t) => places(t).map((at) => [text(t), int(at)])), [STRUCTURE, int(0n)], [text("a"), SHORT], [text("a"), STRUCTURE], ...longLists(name)];
    case "text.span":
      return [...withText(CLASSES), ...longLists(name)];
    case "text.starts":
    case "text.until":
      return [...withText(SECOND_TEXTS), ...longLists(name)];
    default:
      throw new Error(`there are no argument lists for ${name}: the harness names every shipped primitive`);
  }
}

// ---- Running ------------------------------------------------------------------

/** What a function gave for an argument list. */
export type Given = { kind: "bits"; bytes: Uint8Array; bits: number } | { kind: "refused" } | { kind: "limit" } | { kind: "host" } | { kind: "other"; what: string };

const valueOf = (k: Kernel, a: Arg): Value => ("structure" in a ? k.structure([]) : k.bits(a.bytes, a.bits));

function given(k: Kernel, fn: Value, args: readonly Arg[], steps: number): Given {
  let r: ReturnType<Kernel["evaluate"]>;
  try {
    r = k.evaluate(k.expression(fn, args.map((a) => valueOf(k, a))), { steps });
  } catch (e) {
    // Neither an answer nor a refusal: host code that faults, or a kernel that does.
    return { kind: "other", what: `a fault (${e instanceof Error ? e.message : String(e)})` };
  }
  // Both kinds of limit end as `limit`. A step limit spends the whole budget: a bulk charge() sets
  // spent = budget before it throws, so it never leaves steps over. A run that stopped with steps
  // left was cut by the host: its stack, or another host range limit (the kernels turn every
  // RangeError into a limit, e.g. "Invalid array length" or "Invalid string length").
  if (r.ended !== "complete") return r.steps < steps ? { kind: "host" } : { kind: "limit" };
  if (r.refuted) return { kind: "refused" };
  const v = k.current(r.value);
  if (k.kind(v) !== "bits") return { kind: "other", what: `a value of kind ${k.kind(v)}` };
  const b = k.bitsOf(v);
  return { kind: "bits", bytes: Uint8Array.from(b.bytes), bits: b.bitLength };
}

/** True where two answers are the same bits, or both a refusal. */
export function same(a: Given, b: Given): boolean {
  if (a.kind === "refused" && b.kind === "refused") return true;
  return a.kind === "bits" && b.kind === "bits" && a.bits === b.bits && a.bytes.length === b.bytes.length && a.bytes.every((x, i) => x === b.bytes[i]);
}

const shownArg = (a: Arg): string => ("structure" in a ? "[]" : `${a.bits}:${[...a.bytes].map((x) => x.toString(16).padStart(2, "0")).join("")}`);
function shownGiven(g: Given, budget: number): string {
  switch (g.kind) {
    case "bits": return shownArg(g);
    case "other": return g.what;
    case "limit": return `no answer in ${budget} steps`;
    case "host": return "ran out of the host's stack or another host range limit";
    case "refused": return "a refusal";
  }
}

/** What the host code of a primitive gives for an argument list, on one kernel. */
export function hostGives(variant: string, primitive: Pure, args: readonly Arg[]): Given {
  const k = createKernelOf(variant);
  return given(k, k.primitiveFunction(primitive), args, BUDGET);
}

/** How a definition's text was found to stand against its primitive. */
export interface Checked {
  /** True where nothing was found. */
  readonly agrees: boolean;
  /** What was found, each as a person reads it. At most `shown` are kept of the lists that differ. */
  readonly findings: string[];
  /** The lists checked. */
  readonly lists: number;
  /** Of those, the lists the reference kernel did not see: they were checked on the machine kernel only. */
  readonly unseen: number;
}

/**
 * Checks a definition's text against a primitive on the lists given. `read` gives the texts it
 * may import: by default those of the definitions' directory.
 */
export function checked(primitive: Pure, definition: string, lists: readonly (readonly Arg[])[], read: (file: string) => string | undefined = readDefinitions, shown = 5): Checked {
  const file = `${DIR}/${primitive.name}.alg`;
  const e = emitted(definition, file, read);
  if ("findings" in e) return { agrees: false, findings: e.findings.map((f) => `the text is refused: ${f}`), lists: 0, unseen: 0 };
  const records = [...e.imports, e.program];
  const needed = [...new Set(records.flatMap((r) => r.needs.map((n) => n.name)))];
  if (needed.length > 0) return { agrees: false, findings: [`a definition uses kernel primitives and other definitions only, and this one uses ${needed.join(", ")}`], lists: 0, unseen: 0 };
  const findings: string[] = [];
  for (const variant of KERNEL_VARIANTS) {
    const k = createKernelOf(variant);
    for (const r of e.imports) load(k, r, new Map());
    const made = k.evaluate(k.expression(load(k, e.program, new Map()), []), { steps: BUDGET });
    const entry = made.ended === "complete" && !made.refuted && k.kind(k.current(made.value)) === "structure" ? k.entriesOf(k.current(made.value)).find(([key]) => key !== null && k.kind(key) === "symbol" && k.symbolName(key) === "definition")?.[1] : undefined;
    // An entry is evaluated when it is needed: it is needed here.
    const fn = entry === undefined ? undefined : k.current(k.evaluate(entry, { steps: BUDGET }).value);
    if (fn === undefined || k.kind(fn) !== "composed-function") {
      findings.push(`on the ${variant} kernel the module exports no function named definition`);
      continue;
    }
    const host = k.primitiveFunction(primitive);
    let differ = 0;
    for (const args of lists) {
      // Such a list is checked on the machine kernel only (ruling S5), and counted below.
      if (variant !== "machine" && machineOnly(args)) continue;
      const budget = budgetOf(args);
      const [wanted, got] = [given(k, host, args, budget), given(k, fn, args, budget)];
      if (same(wanted, got)) continue;
      if (++differ <= shown) findings.push(`on the ${variant} kernel, for (${args.map(shownArg).join(", ")}): the host gives ${shownGiven(wanted, budget)}, the definition ${shownGiven(got, budget)}`);
    }
    if (differ > shown) findings.push(`on the ${variant} kernel, ${differ - shown} more list(s) differ`);
  }
  return { agrees: findings.length === 0, findings, lists: lists.length, unseen: lists.filter(machineOnly).length };
}

/** The lists the suite checks: the ones the host refuses, and `SAMPLE` of the rest, spread over them. */
export function sampleOf(primitive: Pure, lists: readonly (readonly Arg[])[]): (readonly Arg[])[] {
  // The lists checked on the machine kernel only are for the command that checks every list.
  const short = lists.filter((l) => !machineOnly(l));
  const refused = short.filter((l) => hostGives("machine", primitive, l).kind === "refused");
  const rest = short.filter((l) => !refused.includes(l));
  const stride = Math.max(1, Math.floor(rest.length / SAMPLE));
  return [...rest.filter((_, i) => i % stride === 0).slice(0, SAMPLE), ...refused];
}

// ---- The definitions written, and the score -------------------------------------

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");

/** A text of the definitions' directory, by its path from the repository's root; undefined for any other path, and where there is none. */
export function readDefinitions(file: string): string | undefined {
  const full = path.resolve(ROOT, file);
  if (path.dirname(full) !== path.resolve(ROOT, DIR) || !full.endsWith(".alg")) return undefined;
  return fs.existsSync(full) ? fs.readFileSync(full, "utf8") : undefined;
}

/** The text that defines a primitive, where one is written. */
export const definitionOf = (name: string): string | undefined => readDefinitions(`${DIR}/${name}.alg`);

export interface Score {
  /** The primitives with a definition written. */
  readonly defined: string[];
  /** Those whose definition agrees on every list checked. */
  readonly agree: string[];
  /** What was found of the others, by primitive. */
  readonly findings: Record<string, string[]>;
  readonly total: number;
  /** The lists the reference kernel did not see, by primitive, where there are any. */
  readonly unseen: Record<string, number>;
}

/** The score: of the shipped primitives, how many have a definition that agrees. `whole` checks every list; otherwise the suite's sample. */
export function score(whole: boolean): Score {
  const defined: string[] = [];
  const agree: string[] = [];
  const findings: Record<string, string[]> = {};
  const unseen: Record<string, number> = {};
  for (const p of shipped) {
    const definition = definitionOf(p.name);
    if (definition === undefined) continue;
    defined.push(p.name);
    const lists = argumentLists(p.name);
    const c = checked(p, definition, whole ? lists : sampleOf(p, lists));
    if (c.unseen > 0) unseen[p.name] = c.unseen;
    if (c.agrees) agree.push(p.name);
    else findings[p.name] = c.findings;
  }
  return { defined, agree, findings, total: shipped.length, unseen };
}
