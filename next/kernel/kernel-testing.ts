// What the tests of the kernel share: small values, primitive functions on bytes, and the setups the tests begin from.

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

export const hash = (n: number) => "sha256:" + n.toString(16).padStart(64, "0");

/** A byte as bits, and back. Arithmetic here is on one byte: enough to test calls. */
export const byte = (k: Kernel, n: number) => k.bits(Uint8Array.of(n));

export const num = (k: Kernel, v: Value) => k.bitsOf(v).bytes[0];

export const truth = (k: Kernel, b: boolean) => k.bits(Uint8Array.of(b ? 1 : 0), 1);

/** A pure primitive on bytes. */
export function pure(name: string, n: number, arity: number, f: (...xs: number[]) => number | boolean): PrimitiveDeclaration {
  return {
    purity: "pure",
    hash: hash(n),
    name,
    arity,
    run: (args, c) => {
      const r = f(...args.map((a) => c.bitsOf(a).bytes[0]));
      return typeof r === "boolean" ? c.bits(Uint8Array.of(r ? 1 : 0), 1) : c.bits(Uint8Array.of(r & 255));
    },
  };
}

/**
 * What a host does that wants a whole value: it evaluates the value and
 * then each entry it reads, in order. The kernel has no call for this.
 */
export function whole(k: Kernel, expression: Value): ReturnType<Kernel["evaluate"]> {
  const r = k.evaluate(expression);
  if (r.refuted || k.kind(r.value) !== "structure") return r;
  for (const [, entry] of k.entriesOf(r.value)) {
    const e = whole(k, entry);
    if (e.refuted) return e;
  }
  return r;
}

/** A block that binds these names around a body: how a name gets a value. */
export function within(k: Kernel, bindings: ReadonlyArray<readonly [Value, Value]>, body: Value): Value {
  return k.expression(k.kernelPrimitive("block"), [k.structure(bindings), body]);
}

export function setup() {
  const k = createKernel();
  const add = k.primitiveFunction(pure("add", 1, 2, (a, b) => a + b));
  const mul = k.primitiveFunction(pure("mul", 2, 2, (a, b) => a * b));
  const dec = k.primitiveFunction(pure("dec", 3, 1, (a) => a - 1));
  const isZero = k.primitiveFunction(pure("isZero", 4, 1, (a) => a === 0));
  const call = (fn: Value, ...args: Value[]) => k.expression(fn, args);
  const kp = (name: string) => k.kernelPrimitive(name);
  return { k, add, mul, dec, isZero, call, kp };
}

// ---- Values and descriptions ------------------------------------------------

/** Reads a description: its form, and its parts. */
export function form(k: Kernel, d: Value): { form: string; parts: Value[] } {
  const entries = k.entriesOf(d);
  return { form: k.symbolName(entries[0][1]).replace("description.", ""), parts: entries.slice(1).map(([, v]) => v) };
}

export const text = (k: Kernel, v: Value) => new TextDecoder().decode(k.bitsOf(v).bytes);

export const steps = (k: Kernel, n: number) => k.bits(Uint8Array.of(n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255));

/** A module with one key and one function: (key) => [key, n => n + 1]. */
export function moduleWithFunction() {
  const s = setup();
  const { k, add, call } = s;
  const [key, n] = [k.param("key"), k.param("n")];
  const m = k.module(k.composedFunction([key], k.structure([[null, key], [null, k.composedFunction([n], call(add, n, byte(k, 1)))]])), 1);
  const [ownKey, inc] = k.entriesOf(k.evaluate(call(m)).value).map(([, v]) => v);
  return { ...s, ownKey, inc };
}

// ---- Statements that do not wait ----

export function sayer() {
  const base = setup();
  const said: number[] = [];
  const say = base.k.primitiveFunction({ purity: "effectful", capability: "output", part: "write", arity: 1, run: (a, c) => (said.push(c.bitsOf(a[0]).bytes[0]), a[0]) });
  return { ...base, said, say };
}

// ---- Depth and loops -----------------------------------------------------------

/** Whole numbers of 32 bits, for counts past what one byte holds. */
export function counting() {
  const base = setup();
  const { k } = base;
  const read = (c: { bitsOf(v: Value): { bytes: Uint8Array } }, v: Value) => c.bitsOf(v).bytes.reduce((n, b) => n * 256 + b, 0);
  const n32 = (n: number) => k.bits(Uint8Array.of(n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255));
  const make = (name: string, n: number, f: (x: number) => number | boolean) =>
    k.primitiveFunction({
      purity: "pure",
      hash: hash(n),
      name,
      arity: 1,
      run: (a, c) => {
        const r = f(read(c, a[0]));
        return typeof r === "boolean" ? c.bits(Uint8Array.of(r ? 1 : 0), 1) : c.bits(Uint8Array.of(r >>> 24, (r >>> 16) & 255, (r >>> 8) & 255, r & 255));
      },
    });
  return { ...base, n32, value: (v: Value) => read(k, v), less: make("less32", 81, (x) => x - 1), more: make("more32", 82, (x) => x + 1), none: make("none32", 83, (x) => x === 0) };
}

// ---- Sharing --------------------------------------------------------------------------
//
// "The kernel shares what an operation does not change".

/** build(n, out) = if n == 0 then out else build(n - 1, put(out, [], n)): a list of n entries, made by n puts. */
export function building() {
  const base = counting();
  const { k, call, kp, less, none } = base;
  const [build, n, out] = [k.symbol("t.build"), k.param("n"), k.param("out")];
  const buildFn = k.composedFunction([n, out], call(kp("if"), call(none, n), out, call(build, call(less, n), call(kp("put"), out, k.structure([]), n))));
  const list = (size: number) => within(k, [[build, buildFn]], call(build, base.n32(size), k.structure([])));
  return { ...base, list };
}

// ---- Places in the text, and descriptions keyed by name ---------------------

export const place = (source: string, line: number, column: number, length: number) => ({ source, start: { index: column - 1, line, column }, end: { index: column - 1 + length, line, column: column + length } });

// ---- The hook for diagnostics ------------------------------------------------
//
// "Diagnostics are a hook the kernel offers its host".

/** A kernel whose host listens, and what it was told, each as one line. */
export function listening() {
  const base = sayer();
  const { k } = base;
  const told: string[] = [];
  const did: string[] = [];
  k.observe((seen) => {
    // What the specializer did is told too, and has a test of its own below.
    if (seen.kind === "specializing") {
      did.push(`${seen.did.what}${seen.did.what === "ended" ? ` ${seen.did.outcome}` : seen.did.what === "learnt" ? ` ${seen.did.held} ${seen.did.facts}` : seen.did.what === "left" ? ` ${seen.did.why}` : seen.did.what === "sent" ? ` ${seen.did.instance} ${seen.did.how}` : seen.did.what === "instance" || seen.did.what === "done" ? ` ${seen.did.instance}` : seen.did.what === "met" ? ` ${seen.did.conditions} ${seen.did.arguments.map((a) => a.known).join(",")}` : ""}`);
      return;
    }
    // The end of a call and a binding evaluated are told too, and have a test of their own at the end.
    if (seen.kind === "result" || seen.kind === "bound") return;
    const where = seen.at === undefined ? "?" : `${seen.at.start.line}`;
    const what = seen.kind === "branch" ? seen.taken : seen.kind === "claim" ? seen.outcome : seen.kind === "effect" ? `${seen.capability}.${seen.operation}` : seen.kind === "refutation" ? seen.reason : "";
    told.push(`${seen.kind}@${where}${what === "" ? "" : " " + what}${seen.ahead ? " ahead" : ""}`);
  });
  return { ...base, told, did };
}

/**
 * A check, as whoever asks for one makes it:
 * a speculative evaluation, and then a speculative evaluation of everything a
 * result lists as untouched, a function with a cell for each parameter, until nothing is
 * left. The records of a claim reached more than once are added up by its place. A part
 * that comes out refuted with no claim of that run refuted is listed among the refutations.
 */
export const check = (k: Kernel, expression: Value, limits: { steps: number }) => {
  const first = k.evaluate(expression, { ...limits, speculative: true });
  const sums = new Map<string, { at?: Place; decided: number; refuted: number; waiting: number }>();
  const refutations = [...(first.refutations ?? [])];
  let [ended, steps] = [first.ended as string, first.steps];
  const note = (r: ReturnType<Kernel["evaluate"]>) => {
    for (const c of r.claims) {
      const key = c.at === undefined ? "?" : `${c.at.source}:${c.at.start.line}:${c.at.start.column}:${c.at.start.index}`;
      const sum = sums.get(key) ?? { ...(c.at === undefined ? {} : { at: c.at }), decided: 0, refuted: 0, waiting: 0 };
      [sum.decided, sum.refuted, sum.waiting] = [sum.decided + c.decided, sum.refuted + c.refuted, sum.waiting + c.waiting];
      sums.set(key, sum);
    }
  };
  note(first);
  const todo = [...(first.untouched ?? [])];
  const gone = new Set<Value>();
  while (todo.length > 0) {
    const u = todo.shift()!;
    if (gone.has(u.value)) continue;
    gone.add(u.value);
    const r = k.evaluate(u.kind === "function" ? k.expression(u.value, Array.from({ length: u.parameters }, () => k.cell())) : u.value, { ...limits, speculative: true });
    note(r);
    steps += r.steps;
    if (r.ended !== "complete") ended = r.ended;
    refutations.push(...(r.refutations ?? []));
    if (r.refuted && !r.claims.some((c) => c.refuted > 0)) refutations.push({ reason: k.reasonOf(r.value) ?? "refuted", ...(u.at === undefined ? {} : { at: u.at }) });
    todo.push(...(r.untouched ?? []));
  }
  return { value: first.value, ended, steps, refuted: first.refuted, claims: [...sums.values()], refutations };
};
