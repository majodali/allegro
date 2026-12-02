// Saving a function as a record: the inverse of loading one.
//
// Whose: the kernel stream (lane R). Chunk E10 of docs/plans/book-pass.md
// section 10: the engine and the loader shipped built. Until now only
// the bootstrap could write a saved program, from its own tree of a
// text. This writes one from a function the kernel holds, whoever built
// it: the loader written in Allegretto builds a module's function from a
// description, and the function is saved as it is handed to the kernel
// to be made a module.
//
// The data form is next/kernel/saved-program.ts, and is not changed
// here: this file writes records of its second version. The kernel
// describes the function under the inspection right, and each form of
// the description is one node:
//
//   bits        a `bits` node              symbol     a `datum` node
//   name        a `symbol` node            param      the function's param node
//   apply       an `expression` node       function   a `function` node, its params first
//   structure   a `structure` node         kernel     a `kernel` node
//   primitive   a `primitive` node, listed among the record's needs
//
// An entry of a structure written `keyed` is an entry under a parameter.
// A place is kept. A function that holds what has no description that
// can be built again, a capability, a key, a part of another module, is
// not saved: a record cannot hold those.
//
// What holds the saver: a record saved and loaded again is the same
// module by identity (next/ext/save.test.ts).

import type { Declaration, Kernel, Place, Value } from "../kernel/interface.js";
import { walked, type Walk } from "../kernel/walk.js";
import { SAVED_PROGRAM_FORMAT, SAVED_PROGRAM_VERSION_2, type Declared, type Need, type Node, type Ref, type SavedProgram } from "../kernel/saved-program.js";

/** A pure primitive function by its hash: the name a record's `needs` gives it, for reports. */
export type NameOfPrimitive = (hash: string) => string | undefined;

/**
 * The record of a function: one that `Kernel.module` makes a module of,
 * with `keys` key slots and what the parameters after them are declared
 * to be. The function is the one built, before it is made a module.
 */
export function save(kernel: Kernel, fn: Value, keys: number, declares: readonly Declaration[], nameOf: NameOfPrimitive): SavedProgram {
  const k = kernel;
  const described = k.evaluate(k.expression(k.kernelPrimitive("describe"), [k.inspectionRight(), fn]));
  if (described.refuted) throw new Error(`the function is not described: ${k.reasonOf(described.value) ?? "refuted"}`);
  const nodes: Node[] = [];
  const needs = new Map<string, Need>();
  const push = (node: Node): Ref => nodes.push(node) - 1;
  const read = (v: Value): Value => k.current(k.evaluate(v).value);
  const whole = (v: Value): number => k.bitsOf(read(v)).bytes.reduce((n, b) => n * 256 + b, 0);
  const text = (v: Value): string => new TextDecoder().decode(k.bitsOf(read(v)).bytes);
  /** The entries of a description's structure, by name. */
  const parts = (d: Value): Map<string, Value> => new Map(k.entriesOf(d).flatMap(([key, e]) => (key === null ? [] : [[k.symbolName(key), e] as const])));
  const placeOf = (at: Value | undefined): Place | undefined => {
    if (at === undefined) return undefined;
    const p = parts(read(at));
    const end = (which: string): Place["start"] => {
      const l = parts(read(p.get(which) as Value));
      return { index: whole(l.get("index") as Value), line: whole(l.get("line") as Value), column: whole(l.get("column") as Value) };
    };
    return { source: text(p.get("source") as Value), start: end("start"), end: end("end") };
  };
  const placed = (at: Value | undefined): { at?: Place } => {
    const p = placeOf(at);
    return p === undefined ? {} : { at: p };
  };
  /** The node of a description. `binders` is the param nodes of each function around it, the innermost last. */
  // The walk keeps a stack of its own: a description nested deep is recorded without the host's stack.
  const node = function* (given: Value, binders: readonly (readonly Ref[])[]): Walk<Ref> {
    const d = read(given);
    const p = parts(d);
    const form = p.get("form");
    if (form === undefined) throw new Error("the kernel gave what is no description");
    const part = (name: string): Value => {
      const v = p.get(name);
      if (v === undefined) throw new Error(`a description of the form ${k.symbolName(read(form))} has no ${name}`);
      return v;
    };
    switch (k.symbolName(read(form))) {
      case "bits": {
        const b = k.bitsOf(read(part("value")));
        return push({ k: "bits", hex: [...b.bytes].map((x) => x.toString(16).padStart(2, "0")).join(""), bits: b.bitLength });
      }
      case "symbol":
        return push({ k: "datum", fqn: k.symbolName(read(part("value"))) });
      case "name":
        return push({ k: "symbol", fqn: k.symbolName(read(part("name"))) });
      case "param": {
        const params = binders[binders.length - 1 - whole(part("function"))];
        const ref = params?.[whole(part("index"))];
        if (ref === undefined) throw new Error("a description names a parameter of no function around it");
        return ref;
      }
      case "kernel":
        return push({ k: "kernel", name: text(part("name")) });
      case "primitive": {
        const hash = text(part("hash"));
        if (!needs.has(hash)) needs.set(hash, { hash, name: nameOf(hash) ?? hash });
        return push({ k: "primitive", hash });
      }
      case "apply": {
        const fnRef = (yield node(part("function"), binders)) as Ref;
        const args: Ref[] = [];
        for (const [, a] of k.entriesOf(read(part("arguments")))) args.push((yield node(a, binders)) as Ref);
        return push({ k: "expression", fn: fnRef, args, ...placed(p.get("at")) });
      }
      case "function": {
        const params = Array.from({ length: whole(part("parameters")) }, (_, i) => push({ k: "param", name: `p${i}` }));
        const body = (yield node(part("body"), [...binders, params])) as Ref;
        return push({ k: "function", params, body, ...placed(p.get("at")) });
      }
      case "structure": {
        const entries: (readonly [Ref | null, Ref])[] = [];
        for (const [key, e] of k.entriesOf(read(part("entries")))) {
          if (key !== null) {
            const keyRef = push({ k: "symbol", fqn: k.symbolName(key) });
            entries.push([keyRef, (yield node(e, binders)) as Ref]);
            continue;
          }
          // An entry under a parameter that stands for a key is written with no key, as `keyed`.
          const inner = parts(read(e));
          const innerForm = inner.get("form");
          if (innerForm !== undefined && k.kind(read(innerForm)) === "symbol" && k.symbolName(read(innerForm)) === "keyed") {
            const keyRef = (yield node(inner.get("key") as Value, binders)) as Ref;
            entries.push([keyRef, (yield node(inner.get("value") as Value, binders)) as Ref]);
          } else entries.push([null, (yield node(e, binders)) as Ref]);
        }
        return push({ k: "structure", entries, ...placed(p.get("at")) });
      }
      default:
        throw new Error(`a function that holds ${k.symbolName(read(form)) === "opaque" ? "a part of another module" : `a ${k.symbolName(read(form))}`} has no record: a saved program holds only what can be built again`);
    }
  };
  const module = walked(node(described.value, []));
  const top = nodes[module];
  if (top.k !== "function") throw new Error("what is saved is a function, with nothing around it");
  if (top.params.length !== keys + declares.length) throw new Error(`the function has ${top.params.length} parameter(s), and ${keys} key slot(s) and ${declares.length} declaration(s) were given`);
  const declared = declares.map((d, i): Declared => ({ param: top.params[keys + i], role: d.role, name: d.name, ...(d.identity === undefined ? {} : { identity: d.identity }) }));
  return { format: SAVED_PROGRAM_FORMAT, version: SAVED_PROGRAM_VERSION_2, needs: [...needs.values()], nodes, module, declares: declared, ...(keys > 0 ? { keys } : {}) };
}
