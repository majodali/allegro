// The recorder: listens to a kernel while a program runs, and writes a recording.
//
// It is an observer (`Kernel.observe`). For each thing the kernel tells it keeps one `Thing`, with a
// snapshot of every value the thing names. It only reads: it calls nothing of the kernel that evaluates,
// advances or fills, and it does not read the bytes of a long bits value, which the kernel would count
// against the program's steps. A test holds that a program prints the same, in the same steps, with the
// recorder and without.
//
// The words of a line about the specializer are next/ext/trace.ts's: this file calls it, so one file words
// them. The words of the other kinds are this file's.
//
// Whose: the trace observer stream (lane T). Chunk T1 of docs/plans/trace-observer.md.

import type { Kernel, Observed, Place, Specializing, Value } from "../kernel/interface.js";
import { tracer } from "../ext/trace.js";
import { RECORDING_VERSION, type Ended, type Named, type Recording, type Snapshot, type Span, type Thing } from "./recording.js";

export interface RecorderOptions {
  /** How deep a value is read below a thing told: 3 where not said. */
  readonly depth?: number;
  /** How many entries of one structure are read: 32 where not said. */
  readonly entries?: number;
  /** How many things are kept: 200,000 where not said. Those after are counted and not kept. */
  readonly limit?: number;
}

/** What listens, and the recording once the run has ended. */
export interface Recorder {
  readonly observer: (seen: Observed, k: Kernel) => void;
  /**
   * The recording as it now stands. It may be asked for while the run is under way (a live session, chunk
   * T4): the recording then holds what was told so far, and shares its lists with the recorder, which goes
   * on adding to them.
   */
  finish(ended: Ended): Recording;
  /** Reads a value as the recorder reads one told, and gives its place in the recording's `values`. */
  snapshot(k: Kernel, value: Value): number;
  /** A place as the recording holds one, its source added to the recording's where it is new. */
  spanOf(at: Place | undefined): Span | undefined;
  /** The entries changed after they were told, since this was last asked: a call that has since ended. */
  changes(): number[];
}

/** A short value longer than this many characters is shown in part. */
const LONG = 60;
/** The bytes of a bits value are read only where it is no longer than this many bits. */
const READ_BITS = 2048;

const short = (s: string): string => (s.length > LONG ? `${s.slice(0, LONG - 1)}…` : s);

/**
 * `textOf` gives the text of a source where it is at hand: a part written there is shown as written, and
 * the text goes into the recording. `program` is the name of the program's own text.
 */
export function recorder(textOf: (source: string) => string | undefined, program: string, options: RecorderOptions = {}): Recorder {
  const [maxDepth, maxEntries, limit] = [options.depth ?? 3, options.entries ?? 32, options.limit ?? 200_000];
  const things: { -readonly [K in keyof Thing]: Thing[K] }[] = [];
  const values: Snapshot[] = [];
  const sources: { name: string; text: string | null }[] = [{ name: program, text: textOf(program) ?? null }];
  const sourceAt = new Map<string, number>([[program, 0]]);
  /** Each snapshot once: two values that read the same are one snapshot, as a part written once is told many times. */
  const interned = new Map<string, number>();
  const intern = (s: Snapshot): number => {
    const key = JSON.stringify(s);
    let at = interned.get(key);
    if (at === undefined) {
      at = values.push(s) - 1;
      interned.set(key, at);
    }
    return at;
  };
  const words = tracer(textOf, program);
  let told = 0;

  /** The place of a source in the recording; it is put there the first time it is named. */
  const sourceOf = (name: string): number => {
    let at = sourceAt.get(name);
    if (at === undefined) {
      at = sources.push({ name, text: textOf(name) ?? null }) - 1;
      sourceAt.set(name, at);
    }
    return at;
  };
  const text = (source: string): string | undefined => sources[sourceOf(source)].text ?? undefined;
  /** Where each line of a source starts, counted in the characters of its text as this host holds it. */
  const lineStarts = new Map<number, number[]>();
  /**
   * A place as the recording holds it. Where the text is at hand, the two indexes are worked out again from
   * the line and the column: a reader may count an index in other units than this host's characters (in a
   * module's text with a character outside ASCII the two differ), and the page cuts the text by the index.
   */
  const span = (at: Place | undefined): Span | undefined => {
    if (at === undefined) return undefined;
    const source = sourceOf(at.source);
    const t = sources[source].text;
    if (t === null) return [source, at.start.index, at.start.line, at.start.column, at.end.index, at.end.line, at.end.column];
    let starts = lineStarts.get(source);
    if (starts === undefined) {
      starts = [0];
      for (let i = t.indexOf("\n"); i >= 0; i = t.indexOf("\n", i + 1)) starts.push(i + 1);
      lineStarts.set(source, starts);
    }
    const index = (line: number, column: number, given: number): number => (line >= 1 && line <= starts.length ? Math.min(t.length, starts[line - 1] + column - 1) : given);
    return [source, index(at.start.line, at.start.column, at.start.index), at.start.line, at.start.column, index(at.end.line, at.end.column, at.end.index), at.end.line, at.end.column];
  };
  const written = (at: Place | undefined): string | undefined => {
    const s = span(at);
    const t = s === undefined ? undefined : sources[s[0]].text;
    return t === undefined || t === null || s === undefined ? undefined : t.slice(s[1], s[4]).replace(/\s+/g, " ");
  };
  /** A function by its name, where the text it was written in says it: `name(…) => …` or `name = …`. */
  const named = (k: Kernel, f: Value): string => {
    const at = k.placeOf(f);
    const t = at === undefined ? undefined : text(at.source);
    if (t === undefined || at === undefined) return at === undefined ? "a function" : `the function at ${at.start.line}:${at.start.column}`;
    const s = span(at) as Span;
    const name = /^\s*(?:export\s+)?([A-Za-z_][\w.]*)\s*(?:\(|=)/.exec(t.slice(t.lastIndexOf("\n", s[1] - 1) + 1, s[4]))?.[1];
    return name ?? `the function at ${at.source === program ? "" : `${at.source}:`}${at.start.line}:${at.start.column}`;
  };
  const keyName = (k: Kernel, key: Value): string => {
    if (k.kind(key) === "symbol") return k.symbolName(key);
    if (k.isKey(key)) {
      const d = k.keyOf(key);
      return `key ${d.slot} of ${d.module.slice(0, 8)}`;
    }
    return k.kind(key);
  };

  const samePlace = (a: Place | undefined, b: Place | undefined): boolean => a !== undefined && b !== undefined && a.source === b.source && a.start.line === b.start.line && a.start.column === b.start.column && a.end.line === b.end.line && a.end.column === b.end.column;
  const placeOf = (k: Kernel, v: Value): Place | undefined => {
    try {
      return k.placeOf(v);
    } catch {
      return undefined;
    }
  };
  /**
   * An expression in a few words. One written in a text is shown as written. One a reader made around a
   * part is not: a reader gives what it makes the place of the part it made it for, so a claim that an
   * annotation stands for carries the place of the whole function, and so does the `conforms` inside it.
   * Such an expression has the place of its own function or of an argument, or of the expression it is a
   * part of (`under`), and is shown by its function and its arguments, `levels` deep. So is one with no
   * place. A member read, `get(a, b)` with `b` a symbol, is shown `a.b`, without the `use ` the first
   * notation names an import with.
   */
  const expressionSaid = (k: Kernel, v: Value, levels: number, under?: Place): string => {
    const { fn, args } = k.expressionOf(v);
    const at = placeOf(k, v);
    const made = at === undefined || samePlace(at, under) || [fn, ...args].some((p) => samePlace(at, placeOf(k, p)));
    // Written in a text that is at hand: shown as written. Where the text is not at hand it is built, as one made is.
    const text = made ? undefined : written(at);
    if (text !== undefined) return text;
    if (levels <= 0) return "…";
    const brief = (p0: Value): string => {
      let p = p0;
      try {
        p = k.current(p0);
        if (k.kind(p) === "expression") return expressionSaid(k, p, levels - 1, at);
      } catch {
        return "a value not evaluated";
      }
      return values[snap(k, p, 0)].short;
    };
    try {
      const f = k.current(fn);
      if (k.kind(f) === "primitive-function" && (k.primitiveFunctionOf(f) as { readonly name?: string }).name === "get" && args.length === 2 && k.kind(k.current(args[1])) === "symbol") return `${brief(args[0]).replace(/^use /, "")}.${k.symbolName(k.current(args[1]))}`;
    } catch {
      // Shown as any other call.
    }
    return `${brief(fn)}(${args.map(brief).join(", ")})`;
  };
  /** True of an expression a reader made around a part: it has the place of its own function or of an argument. */
  const madeAround = (k: Kernel, part: Value): boolean => {
    try {
      const p = k.current(part);
      if (k.kind(p) !== "expression") return false;
      const at = placeOf(k, p);
      const { fn, args } = k.expressionOf(p);
      return at !== undefined && [fn, ...args].some((x) => samePlace(at, placeOf(k, x)));
    } catch {
      return false;
    }
  };
  /** What a claim claims: the argument of the call the claim is, where it is one. */
  const claimed = (k: Kernel, part: Value): string | undefined => {
    try {
      const p = k.current(part);
      if (k.kind(p) !== "expression") return undefined;
      const { args } = k.expressionOf(p);
      if (args.length !== 1) return undefined;
      const a = k.current(args[0]);
      return short(k.kind(a) === "expression" ? expressionSaid(k, a, 4, placeOf(k, p)) : values[snap(k, a, 0)].short);
    } catch {
      return undefined;
    }
  };

  /** Puts a snapshot of the value in the recording, read `deep` levels down, and gives its place there. */
  const snap = (k: Kernel, v0: Value, deep: number, under?: Place): number => {
    let v = v0;
    let kind: string;
    try {
      v = k.current(v0);
      kind = k.kind(v);
    } catch {
      return intern({ kind: "unreadable", short: "a value not evaluated" });
    }
    const below = (role: string, value: Value): Named => [role, snap(k, value, deep - 1, kind === "expression" ? at : undefined)];
    let at: Place | undefined;
    try {
      at = k.placeOf(v);
    } catch {
      at = undefined;
    }
    let said = "";
    let entries: Named[] | undefined;
    let parts: Named[] | undefined;
    let cut = false;
    try {
      if (kind === "bits") {
        const length = k.bitsOf(v).bitLength;
        if (length > READ_BITS) said = `${length} bits`;
        else {
          const { bytes } = k.bitsOf(v);
          if (length === 1) said = bytes[bytes.length - 1] % 2 === 1 ? "true" : "false";
          else {
            // Bits carry no kind of their own. Sixty-four of them are shown as an integer, unless all eight
            // bytes are letters and the like: an integer that large is rare, and a name of eight letters is not.
            const t = length % 8 === 0 && length > 0 ? new TextDecoder().decode(bytes) : undefined;
            if (length === 64 && !(t !== undefined && /^[A-Za-z_][\w .-]{7}$/.test(t))) said = String(new DataView(bytes.buffer, bytes.byteOffset, 8).getBigInt64(0));
            else said = t !== undefined && /^[\x20-\x7e\n\t]*$/.test(t) ? short(JSON.stringify(t)) : `${length} bits`;
          }
        }
      } else if (kind === "symbol") said = k.symbolName(v);
      else if (kind === "param") said = `the unknown ${k.paramName(v)}`;
      else if (kind === "composed-function") {
        said = named(k, v);
        if (deep > 0) {
          const { params, body } = k.composedFunctionOf(v);
          parts = [...params.map((p, i) => below(`parameter ${i}`, p)), below("body", body)];
        } else cut = true;
      } else if (kind === "primitive-function") {
        const d = k.primitiveFunctionOf(v) as { readonly name?: string; readonly capability?: string; readonly part?: string };
        said = d.name ?? (d.capability === undefined ? "a primitive function" : `${d.capability}.${d.part ?? "?"}`);
      } else if (kind === "expression") {
        const { fn, args } = k.expressionOf(v);
        said = expressionSaid(k, v, 4, under);
        if (deep > 0) parts = [below("function", fn), ...args.map((a, i) => below(`argument ${i}`, a))];
        else cut = true;
      } else if (kind === "structure") {
        const all = k.entriesOf(v);
        // A structure written on one line is shown as written. One whose place is many lines is not: a module is
        // a structure with the place of its whole text.
        said = at !== undefined && at.start.line === at.end.line ? (written(at) ?? "") : "";
        if (deep > 0) {
          entries = all.slice(0, maxEntries).map(([key, value], i) => below(key === null ? String(i) : keyName(k, key), value));
          if (all.length > maxEntries) cut = true;
        } else if (all.length > 0) cut = true;
        if (said === "") said = entries === undefined || cut || entries.length > 6 ? `a structure of ${all.length}` : `{${entries.map((e) => (/^\d+$/.test(e[0]) ? "" : `${e[0]}: `) + values[e[1]].short).join(", ")}}`;
      } else {
        said = kind; // a cell, a key, or a kind added since
      }
    } catch (e) {
      said = said === "" ? `${kind}, not read: ${(e as Error).message}` : said;
    }
    let fields: Named[] | undefined;
    let outcome: string | undefined;
    let origin: number | undefined;
    try {
      const names = k.fieldsOf(v);
      if (names.length > 0) {
        if (deep > 0) fields = names.flatMap((f) => { const held = k.field(v, f); return held === undefined ? [] : [below(k.symbolName(f), held)]; });
        else cut = true;
      }
      outcome = k.outcomeOf(v);
      const from = k.originOf(v);
      if (from !== undefined && deep > 0) origin = snap(k, from, 0);
    } catch {
      // What the kernel refused to read is left out.
    }
    return intern({
      kind,
      short: short(said),
      ...(at === undefined ? {} : { at: span(at) }),
      ...(entries === undefined ? {} : { entries }),
      ...(parts === undefined ? {} : { parts }),
      ...(fields === undefined || fields.length === 0 ? {} : { fields }),
      ...(outcome === undefined ? {} : { outcome }),
      ...(origin === undefined ? {} : { origin }),
      ...(cut ? { cut: true } : {}),
    });
  };

  /**
   * An expression written out in full, as lines of text: the body an instance left, or the one of a function
   * a specialization made. It is built from the value alone and never cut from the text, because a part the
   * specializer changed still carries the place it was written at. A call that fits a line is on one line;
   * a longer one has an argument to a line. No more than `BODY_PARTS` parts are written.
   */
  const BODY_PARTS = 3000;
  const writtenOut = (k: Kernel, body: Value): string => {
    type Node = string | { readonly head: string; readonly args: readonly Node[] };
    let parts = 0;
    const read = (v0: Value): Node => {
      if (++parts > BODY_PARTS) return "…";
      let v = v0;
      try {
        v = k.current(v0);
        if (k.kind(v) !== "expression") return values[snap(k, v, 0)].short;
        const { fn, args } = k.expressionOf(v);
        const f = k.current(fn);
        if (k.kind(f) === "primitive-function" && (k.primitiveFunctionOf(f) as { readonly name?: string }).name === "get" && args.length === 2 && k.kind(k.current(args[1])) === "symbol") {
          const of = read(args[0]);
          const member = values[snap(k, k.current(args[1]), 0)].short.replace(/^`/, "");
          if (typeof of === "string") return `${of.replace(/^use /, "")}.${member}`;
        }
        const head = read(fn);
        return { head: typeof head === "string" ? head : flat(head), args: args.map(read) };
      } catch {
        return "a value not evaluated";
      }
    };
    const flat = (n: Node): string => (typeof n === "string" ? n : `${n.head}(${n.args.map(flat).join(", ")})`);
    const lines = (n: Node, indent: number): string => {
      const one = flat(n);
      if (typeof n === "string" || one.length + indent <= 96) return one;
      const pad = " ".repeat(indent + 2);
      return `${n.head}(\n${n.args.map((a) => pad + lines(a, indent + 2)).join(",\n")}\n${" ".repeat(indent)})`;
    };
    // A value not known is named as the kernel names it, without the words before the name.
    return lines(read(body), 0).replace(/the unknown /g, "");
  };
  /** A function a specialization made, written out: its parameters and its body. */
  const functionWrittenOut = (k: Kernel, fn: Value): string => {
    try {
      const f = k.current(fn);
      if (k.kind(f) !== "composed-function") return values[snap(k, f, 0)].short;
      const { params, body } = k.composedFunctionOf(f);
      return `(${params.map((p) => values[snap(k, p, 0)].short.replace(/^the unknown /, "")).join(", ")}) =>\n  ${writtenOut(k, body).replace(/\n/g, "\n  ")}`;
    } catch {
      return "a function not read";
    }
  };

  /** The values a thing the specializer did names, what it says that is no value, and the body it carries, written out. */
  const specializing = (k: Kernel, d: Specializing): { values: Named[]; detail: Record<string, string | number | boolean>; body?: string } => {
    const named: Named[] = [];
    const detail: Record<string, string | number | boolean> = { what: d.what };
    const value = (role: string, v: Value): void => void named.push([role, snap(k, v, maxDepth)]);
    const facts = (role: string, fs: readonly { readonly about: Value; readonly value: Value; readonly field?: string }[]): void =>
      fs.forEach((f, i) => {
        value(`${role} ${i + 1}: ${f.field === undefined ? "" : `${f.field} of `}about`, f.about);
        value(`${role} ${i + 1}: is`, f.value);
      });
    for (const [key, held] of Object.entries(d)) if (typeof held === "string" || typeof held === "number" || typeof held === "boolean") detail[key] = held;
    if ("function" in d) value("function", d.function);
    if (d.what === "met") d.arguments.forEach((a, i) => (detail[`argument ${i}`] = `${a.known === "all" ? "known" : a.known === "none" ? "not known" : `known in part, ${a.unknowns} not known`}${a.fields.length === 0 ? "" : `, carrying ${a.fields.join(", ")}`}`));
    if (d.what === "sent") facts("applies", d.applies);
    if (d.what === "instance") facts("knows", d.knows);
    if (d.what === "again" || d.what === "done") facts("gives", d.gives);
    // "lapsed" closes a "learnt" and names the same condition (the kernel stream's pull request #518).
    if ("condition" in d) value("condition", d.condition);
    if (d.what === "used") facts("fact", [d.fact]);
    // The body an instance left, and the function a specialization made (the kernel stream's pull request #523).
    const left = (d as { readonly left?: Value }).left;
    const made = (d as { readonly made?: Value }).made;
    if (left !== undefined) value("left", left);
    if (made !== undefined) value("made", made);
    const body = left !== undefined ? writtenOut(k, left) : made !== undefined ? functionWrittenOut(k, made) : undefined;
    return { values: named, detail, ...(body === undefined ? {} : { body }) };
  };

  /**
   * A call in words. The list shows an entry's kind beside its line, so the line does not say it again. It
   * is the call as written, and the function's name before it only where the text does not begin with it: a
   * call the standard language makes around a part, `applied: print(x)`, is told apart from the call of
   * `print` itself. A function with no name adds nothing.
   */
  const callSaid = (fn: string, part: string): string => (fn === "a function" || part.startsWith(`${fn}(`) ? part : `${fn}: ${part}`);

  const observer = (seen: Observed, k: Kernel): void => {
    told++;
    // The words of the specializer's lines keep their own count of what is open, so they hear every thing.
    const before = words.lines.length;
    words.observer(seen, k);
    if (things.length >= limit) {
      words.lines.length = 0;
      return;
    }
    const part: Named = ["part", snap(k, seen.part, maxDepth)];
    // A line says the part as it was written, where it was: the values pane shows what a reader made of it.
    const partShort = written(seen.at) === undefined ? values[part[1]].short : short(written(seen.at) as string);
    let line: string;
    let depth = open.length + depthNow;
    let within = open[open.length - 1]?.thing;
    let detail: Record<string, string | number | boolean> = {};
    let named: Named[] = [part];
    let body: string | undefined;
    let ends: number | undefined;
    switch (seen.kind) {
      case "branch":
        line = `${seen.taken === "neither" ? "not taken" : seen.taken}: ${partShort}`;
        detail = { taken: seen.taken };
        break;
      case "call": {
        const fn = snap(k, seen.function, maxDepth);
        line = callSaid(values[fn].short, partShort);
        const given = seen.arguments.map((a) => snap(k, a, maxDepth));
        named = [part, ["function", fn], ...given.map((at, i): Named => [`argument ${i}`, at])];
        open.push({ thing: things.length, part: seen.part, given: seen.arguments, snapped: given, said: line });
        break;
      }
      case "result": {
        // The call it ends is the innermost one open with the same part. A call above it that was refuted or
        // cut off on the way had no end told, and is closed with it.
        let at = open.length - 1;
        while (at >= 0 && open[at].part !== seen.part) at--;
        const value = snap(k, seen.value, maxDepth);
        line = `${at >= 0 ? open[at].said : callSaid(values[snap(k, seen.function, 0)].short, partShort)} = ${values[value].short}`;
        named = [part, ["function", snap(k, seen.function, maxDepth)], ["value", value]];
        if (at >= 0) {
          const call = open[at];
          ends = call.thing;
          // An argument not evaluated when the call was told may be evaluated by now: it is read again.
          const ended = call.given.map((a, i) => {
            const now = snap(k, a, maxDepth);
            if (now !== call.snapped[i]) named.push([`argument ${i}, at the end`, now]);
            return now;
          });
          // A call with no place of its own was worded from what it was handed, and an argument not evaluated
          // then read as the expression it was. Now that the call has ended it is worded by the values: the
          // standard language's call of `area` reads `area(3, 4)`, and not `area(literal(int, 3), …)`.
          if (seen.at === undefined && call.thing < things.length) {
            const fn = values[snap(k, seen.function, 0)].short;
            const said = callSaid(fn, `${fn}(${ended.map((at) => values[at].short).join(", ")})`);
            things[call.thing].text = said;
            line = `${said} = ${values[value].short}`;
          }
          open.length = at;
          depth = open.length + depthNow;
          within = open[open.length - 1]?.thing;
          if (call.thing < things.length) {
            things[call.thing].gave = things.length;
            changed.add(call.thing);
          }
        }
        break;
      }
      case "bound": {
        const value = snap(k, seen.value, maxDepth);
        line = `${seen.name} = ${values[value].short}`;
        detail = { name: seen.name };
        named = [part, ["value", value]];
        break;
      }
      case "claim":
        line = `${seen.outcome}: ${claimed(k, seen.part) ?? partShort}`;
        detail = { outcome: seen.outcome };
        break;
      case "effect":
        line = `${seen.capability}.${seen.operation}: ${partShort}`;
        detail = { capability: seen.capability, operation: seen.operation };
        break;
      case "refutation":
        line = seen.reason;
        detail = { reason: seen.reason };
        break;
      case "specializing": {
        const l = words.lines[before];
        line = l.text;
        const what = seen.did.what;
        // A specialization or an instance body that ends closes the calls opened inside it and left open: one
        // the steps did not cover has no end told.
        if (what === "ended" || what === "done") {
          const mark = marks.pop();
          if (mark !== undefined && open.length > mark) open.length = mark;
          within = open[open.length - 1]?.thing;
        }
        depth = open.length + l.depth;
        depthNow = l.depth + (what === "begun" || what === "instance" ? 1 : 0);
        if (what === "begun" || what === "instance") marks.push(open.length);
        const s = specializing(k, seen.did);
        detail = s.detail;
        named = [part, ...s.values];
        body = s.body;
        break;
      }
      default:
        // A kind this recorder does not know yet is passed over.
        return;
    }
    things.push({ kind: seen.kind, ...(seen.at === undefined ? {} : { at: span(seen.at) }), ...(madeAround(k, seen.part) ? { made: true } : {}), ahead: seen.ahead, steps: seen.steps, depth, ...(within === undefined ? {} : { within }), ...(ends === undefined ? {} : { ends }), ...(body === undefined ? {} : { body }), text: line, ...(Object.keys(detail).length === 0 ? {} : { detail }), values: named });
  };
  /** The specializations and instance bodies open now. */
  let depthNow = 0;
  /** The calls open now, outermost first: where each was told, its part, and what it was handed, as values and as snapped. */
  const open: { readonly thing: number; readonly part: Value; readonly given: readonly Value[]; readonly snapped: readonly number[]; readonly said: string }[] = [];
  /** For each specialization and instance body open, how many calls were open when it began. */
  const marks: number[] = [];
  /** The entries changed after they were told, until `changes` is asked. */
  const changed = new Set<number>();

  return {
    observer,
    finish: (ended) => ({ version: RECORDING_VERSION, program: 0, sources, things, values, ended, ...(told > things.length ? { told } : {}) }),
    snapshot: (k, value) => snap(k, value, maxDepth),
    spanOf: span,
    changes: () => {
      const out = [...changed].sort((a, b) => a - b);
      changed.clear();
      return out;
    },
  };
}
