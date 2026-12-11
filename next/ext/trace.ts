// A trace of the specializer: what it did, one line for each thing, as a person reads it.
//
// The kernel tells a host that listens what it does (`Kernel.observe`). Of that, this file keeps what the
// specializer did (the kind "specializing") and writes each as one line, indented by how many
// specializations and instance bodies are open, with the place in the program's text and the steps spent.
//
// Whose: the kernel stream (lane R). `show-trace.ts` prints a trace; `trace.test.ts` holds its form.
// Proposed and ruled in docs/records/book-pass/conforming-type.md, sections 14 and 15.

import { existsSync, readFileSync } from "node:fs";

import type { FactTold, Kernel, Observed, Place, Specializing, Value } from "../kernel/interface.js";

/** One thing the specializer did, as it is printed. */
export interface TraceLine {
  /** How many specializations and instance bodies were open when it was done. */
  readonly depth: number;
  /** The steps the evaluation had spent. */
  readonly steps: number;
  /** Where the part it is about was written: `line:column` in the program's own text, with the file's name before it in any other. */
  readonly at: string;
  /** What was done, in words. */
  readonly text: string;
  readonly did: Specializing;
}

const texts = new Map<string, string | undefined>();
/** The text of a module's file, where it is on disk, read once: a part written in a module is shown as written, and a function there by its name. */
export const fileText = (source: string): string | undefined => {
  if (!texts.has(source)) texts.set(source, existsSync(source) ? readFileSync(source, "utf8") : undefined);
  return texts.get(source);
};

/** A value longer than this many characters is shown in part. */
const LONG = 48;

/**
 * What listens, and the lines it has written so far. `textOf` gives the text of a source file where it
 * is at hand: a part written there is shown as it was written. `own` is the program's own file, whose
 * name is left out of a place.
 */
export function tracer(textOf: (source: string) => string | undefined, own?: string): { readonly observer: (seen: Observed, k: Kernel) => void; readonly lines: TraceLine[] } {
  const lines: TraceLine[] = [];
  let depth = 0;
  const written = (at: Place | undefined): string | undefined => {
    const text = at === undefined ? undefined : textOf(at.source);
    return text === undefined || at === undefined ? undefined : text.slice(at.start.index, at.end.index).replace(/\s+/g, " ");
  };
  const short = (s: string): string => (s.length > LONG ? `${s.slice(0, LONG - 1)}…` : s);
  const where = (at: Place | undefined): string => (at === undefined ? "" : `${at.source === own ? "" : `${at.source}:`}${at.start.line}:${at.start.column}`);
  /** A function by its name, where the text it was written in says it: `name(…) => …`. */
  const named = (k: Kernel, f: Value): string => {
    const at = k.placeOf(f);
    const text = at === undefined ? undefined : textOf(at.source);
    const name = text === undefined || at === undefined ? undefined : /^\s*(?:export\s+)?([A-Za-z_][\w.]*)\s*(?:\(|=)/.exec(text.slice(text.lastIndexOf("\n", at.start.index) + 1, at.start.index + 1) + text.slice(at.start.index + 1, at.end.index))?.[1];
    return name ?? (at === undefined ? "a function" : `the function at ${where(at)}`);
  };
  const shown = (k: Kernel, v0: Value, deep = 0): string => {
    let kind: string;
    let v = v0;
    try {
      v = k.current(v0);
      kind = k.kind(v);
    } catch {
      return "a value not evaluated";
    }
    if (kind === "bits") {
      const { bytes, bitLength } = k.bitsOf(v);
      if (bitLength === 1) return bytes[bytes.length - 1] % 2 === 1 ? "true" : "false";
      if (bitLength === 64) return String(new DataView(bytes.buffer, bytes.byteOffset, 8).getBigInt64(0));
      const text = bitLength % 8 === 0 ? new TextDecoder().decode(bytes) : undefined;
      return text !== undefined && /^[\x20-\x7e]*$/.test(text) ? short(JSON.stringify(text)) : `${bitLength} bits`;
    }
    if (kind === "symbol") return k.symbolName(v);
    if (kind === "param") return `the unknown ${k.paramName(v)}`;
    if (kind === "composed-function") return named(k, v);
    if (kind === "primitive-function") {
      const d = k.primitiveFunctionOf(v) as { readonly name?: string; readonly capability?: string };
      return d.name ?? `a part of ${d.capability ?? "a capability"}`;
    }
    if (kind === "expression") {
      const text = written(k.placeOf(v));
      if (text !== undefined) return short(text);
      // An expression no text holds, made by a module or left by an evaluation: its function and its arguments, two levels down.
      if (deep >= 2) return "…";
      const { fn, args } = k.expressionOf(v);
      return short(`${shown(k, fn, deep + 1)}(${args.map((a) => shown(k, a, deep + 1)).join(", ")})`);
    }
    const text = written(k.placeOf(v));
    return text !== undefined ? short(text) : `a structure of ${k.entriesOf(v).length}`;
  };
  const fact = (k: Kernel, f: FactTold): string => `${f.field === undefined ? "" : `${f.field} of `}${shown(k, f.about)} is ${among(k, f)}`;
  /** The values of a fact: the one, or the set written "one of a, b". */
  const among = (k: Kernel, f: FactTold): string => (f.values.length === 1 ? shown(k, f.values[0]) : `one of ${f.values.map((v) => shown(k, v)).join(", ")}`);
  const facts = (k: Kernel, fs: readonly FactTold[]): string => (fs.length === 0 ? "nothing" : fs.map((f) => fact(k, f)).join("; "));
  const said = (k: Kernel, d: Specializing): string => {
    switch (d.what) {
      case "begun":
        return `specializing ${named(k, d.function)}, with ${d.allowed} steps`;
      case "ended":
        return `ended, ${d.outcome}: ${d.spent} steps, ${d.instances} instance${d.instances === 1 ? "" : "s"}`;
      case "met": {
        const args = d.arguments.map((a, i) => `${i}: ${a.known === "all" ? "known" : a.known === "none" ? "not known" : `known in part, ${a.unknowns} not known`}${a.fields.length === 0 ? "" : `, carrying ${a.fields.join(", ")}`}`);
        return `call of ${named(k, d.function)} met under ${d.conditions} condition${d.conditions === 1 ? "" : "s"} not decided; arguments ${args.length === 0 ? "none" : args.join("; ")}`;
      }
      case "left":
        return `-> stays a call of ${named(k, d.function)}: ${d.why === "written in the body" ? "the function was written in the body being specialized" : d.why === "nothing known" ? "nothing is known of its arguments or around it" : "it is an instance, and nothing more is known here"}`;
      case "sent":
        return `-> instance ${d.instance} (${d.how === "made" ? "made for this call" : d.how === "made before" ? "made before" : "its body is open"}), knowing ${facts(k, d.applies)}${d.answered ? "; its answer is known, and the call is that value" : ""}`;
      case "instance":
        return `instance ${d.instance} of ${named(k, d.function)}, knowing ${facts(k, d.knows)}${d.beside === undefined ? "" : `, beside instance ${d.beside}`}`;
      case "done":
        return `instance ${d.instance} done${d.gives.length === 0 ? "" : `; its answer carries ${d.gives.map((g) => `${g.field} ${among(k, g)}`).join(", ")}`}`;
      case "again":
        return `instance ${d.instance} evaluated once more: a call of itself is found to carry ${d.gives.map((g) => `${g.field} ${among(k, g)}`).join(", ")}`;
      case "learnt":
        return `learnt ${d.facts} fact${d.facts === 1 ? "" : "s"}: ${shown(k, d.condition)} is ${d.held}`;
      case "lapsed":
        return `no longer in force, ${d.facts} fact${d.facts === 1 ? "" : "s"}: ${shown(k, d.condition)} is ${d.held}`;
      case "used":
        return `answered by ${d.rule}: ${fact(k, d.fact)}`;
      case "field":
        return `field ${d.field} read of a value not known: ${d.answered ? `answered by ${d.rule ?? "a rule"}` : d.among === undefined ? "nothing says" : `it is one of ${d.among} values, and which is not known`}`;
    }
  };
  const observer = (seen: Observed, k: Kernel): void => {
    if (seen.kind !== "specializing") return;
    const d = seen.did;
    if (d.what === "ended" || d.what === "done") depth--;
    lines.push({ depth, steps: seen.steps, at: where(seen.at), text: said(k, d), did: d });
    if (d.what === "begun" || d.what === "instance") depth++;
  };
  return { observer, lines };
}

/** The lines as text. With `steps`, each begins with the steps spent since the first. */
export function printed(lines: readonly TraceLine[], options: { readonly steps?: boolean } = {}): string {
  const first = lines[0]?.steps ?? 0;
  return lines.map((l) => `${options.steps === true ? `${String(l.steps - first).padStart(7)}  ` : ""}${"  ".repeat(l.depth)}${l.at === "" ? "" : `${l.at}  `}${l.text}`).join("\n");
}
