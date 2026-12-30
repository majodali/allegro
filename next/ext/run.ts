// Running a text of Allegretto loaded by the loader written in Allegretto.
//
// The runner of next/corpus/allegretto.ts reads a text with the bootstrap, which
// refuses `use`, and loads through the bootstrap's driver. This one
// hands a text's name to the loader (next/ext/lib/loader.alg), which
// reads through the capability `files`, has the engine read each text in
// turns with its grammar, and makes each module through the capability
// `modules`. The module it gives is then applied.
//
// What this file does is what a launcher does for the loader, and no
// more: it makes a kernel, loads the platform's modules from their built
// records (next/ext/built.ts), the loader among them, makes the two
// capabilities for it (next/ext/capabilities.ts), and applies what the
// loader gives. No text is read to start it.
//
// Only what a test of these chunks needs is here: the capability
// `output`, inputs handed at the start, and a run that ends when its
// evaluation does. Phases, waiting and reports are the launcher's.

import type { ReadText } from "../bootstrap/driver.js";
import { FAILURE_FUNCTIONS, KERNEL_NAMES, SHIPPED_NAMES, STREAM_FUNCTIONS } from "../bootstrap/emit.js";
import { plainValue, type Plain } from "../launch/launcher.js";
import { outputWrite } from "../launch/output.js";
import { createKernel } from "../kernel/create.js";
import type { Declaration, Kernel, Observed, Result, Value } from "../kernel/interface.js";
import { load } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";
import { declarationsOf, platform as builtPlatform, type Platform } from "./built.js";
import { shipped } from "./shipped.js";
import { filesRead, modulesParts, type Made } from "./capabilities.js";

/** The kernel's primitives the bootstrap's emitter does not write: those for metadata fields, and `apply`. */
const FIELD_NAMES: readonly string[] = ["register", "carried", "apply"];

/** What a run gave: the lines written, or why there was no run; and how the evaluation ended. */
export interface Ran {
  /** The lines written through `output`. */
  readonly lines: string[];
  /** Why the text was not loaded, each with the file it is of; none where the text ran. */
  readonly findings: string[];
  /** The reason, where the evaluation ended refuted. */
  readonly refuted?: string;
  /** The identity of the module the text is, where it was loaded. */
  readonly identity?: string;
  /** The steps of loading and of the run together. */
  readonly steps: number;
  /** What every `specialize` of the run took together, where the run specialized: the kernel's `Result.specializing`. */
  readonly specializing?: { readonly calls: number; readonly steps: number; readonly instances: number; readonly parts: number; readonly written: number };
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const text = (t: string): Plain => ({ bits: encoder.encode(t) });
const record = (o: Record<string, Plain>): Plain => ({ entries: Object.entries(o).map(([key, v]) => [{ symbol: key }, v] as const) });
const list = (xs: readonly Plain[]): Plain => ({ entries: xs.map((x) => [null, x] as const) });

/** What the loader gave for a file: the module, or why there is none. */
/**
 * What a loading gives. `warnings` are those of every text loaded (loader.alg), each one line: the file, the
 * place where there is one, and what it says, as a finding is written.
 */
export type Loaded = { readonly module: Value; readonly identity: string; readonly declares: readonly Declaration[]; readonly warnings: readonly string[] } | { readonly findings: string[] };

/** A kernel with the loader in it, started from the platform's built records. */
export interface Started {
  readonly k: Kernel;
  /** Has the loader load the text of a file, read through `readText`. `made` is told of each module it makes. */
  /**
   * `language` is the path of a notation, as a `use` line writes one: the texts are read in Allegretto's
   * grammar changed by it, where with none they are read as Allegretto.
   */
  /**
   * `handed` is a text of header lines and bindings, in Allegretto: what every text of the loading is handed
   * that it does not write (loader.alg, "What a text is handed"). With none a text is handed nothing.
   */
  load(file: string, readText: ReadText, made?: (m: Made) => void, language?: readonly string[], handed?: string): Loaded;
  /** The steps every loading so far took. */
  steps(): number;
  /** Who made the records the loader was started from. */
  readonly madeBy: Platform["madeBy"];
}

/**
 * Starts a kernel from built records: each of the platform's modules is
 * loaded from its record, the loader among them, and the loader is
 * handed its two capabilities. No text is read to do it.
 */
export function start(built: Platform = builtPlatform()): Started {
  const k = createKernel();
  const prims = new Map([...shippedByName.values()].map((p) => [p.hash, k.primitiveFunction(p)] as const));
  const table: Value[] = [];
  let loaderModule: Value | undefined;
  let loaderDeclares: readonly Declaration[] = [];
  for (const m of built.modules) {
    const value = load(k, m.record, prims);
    if (k.moduleOf(value) !== m.identity) throw new Error(`the record of ${m.name} is not the module it says it is: ${k.moduleOf(value)} where ${m.identity} is written`);
    const declares = declarationsOf(m.record).filter((d) => d.role !== "module");
    if (m.name === "loader") [loaderModule, loaderDeclares] = [value, declares];
    table.push(
      k.structure([
        [k.symbol("name"), k.bits(encoder.encode(m.name))],
        [k.symbol("module"), value],
        [k.symbol("identity"), k.bits(encoder.encode(m.identity))],
        [k.symbol("declares"), plainValue(k, list(declares.map((d) => record({ role: text(d.role), name: text(d.name) }))))],
      ]),
    );
  }
  if (loaderModule === undefined) throw new Error("the built records hold no loader");
  const now: { reads: ReadText; made?: (m: Made) => void } = { reads: () => undefined };
  const capability = (declarations: readonly Parameters<Kernel["primitiveFunction"]>[0][]): Value =>
    k.structure(declarations.map((d) => [k.symbol((d as { part: string }).part), k.primitiveFunction(d)] as const));
  const capabilities: Record<string, Value> = { files: capability([filesRead((file) => now.reads(file))]), modules: capability(modulesParts(k, (m) => now.made?.(m))) };
  // The loader is a module: it is instantiated with what it declares, the two capabilities.
  const instance = k.evaluate(k.expression(loaderModule, loaderDeclares.map((d) => capabilities[d.name])), { steps: 10_000_000 });
  const entryOf = (v: Value, name: string): Value | undefined => {
    const found = k.entriesOf(k.current(v)).find(([key]) => key !== null && k.kind(key) === "symbol" && k.symbolName(key) === name);
    return found === undefined ? undefined : k.current(k.evaluate(found[1]).value);
  };
  const loadFn = entryOf(instance.value, "load");
  if (loadFn === undefined) throw new Error("the loader yields no `load`");
  const said = (v: Value): string => decoder.decode(k.bitsOf(v).bytes);
  // The tree of Allegretto's own functions is read once for a kernel, and handed at every loading.
  const ownRead = entryOf(instance.value, "own_read");
  if (ownRead === undefined) throw new Error("the loader yields no `own_read`");
  const ownTree = k.evaluate(k.expression(ownRead, [k.bits(encoder.encode(`${FAILURE_FUNCTIONS}\n${STREAM_FUNCTIONS}`))]), { steps: 100_000_000 });
  if (ownTree.refuted) throw new Error(`Allegretto's own functions are not read: ${k.reasonOf(ownTree.value) ?? "refused"}`);
  const own = ownTree.value;
  const givenIn = (language: readonly string[], kept?: Value, handed?: Value, before?: Value): Value => k.structure([
    ...(before === undefined ? [] : [[k.symbol("before"), before] as const]),
    ...(handed === undefined ? [] : [[k.symbol("handed"), handed] as const]),
    ...(language.length === 0 ? [] : [[k.symbol("language"), plainValue(k, list(language.map((n) => record({ name: text(n) }))))] as const]),
    ...(kept === undefined ? [] : [[k.symbol("kept"), kept] as const]),
    [k.symbol("platform"), k.structure(table.map((p) => [null, p] as const))],
    [k.symbol("shipped"), plainValue(k, list(SHIPPED_NAMES.filter((n) => shippedByName.has(n)).map((n) => record({ name: text(n), hash: text(shippedByName.get(n)!.hash) }))))],
    [k.symbol("own"), own],
    // The names the bootstrap's emitter writes, and the two for metadata fields, which a text read by the engine
    // may name before that emitter writes them.
    [k.symbol("names"), plainValue(k, list([...KERNEL_NAMES, ...FIELD_NAMES.filter((n) => !KERNEL_NAMES.includes(n))].map(text)))],
    // The kernel's primitive `made`, handed over as a value until a text may name it.
    [k.symbol("made"), k.kernelPrimitive("made")],
  ]);
  const given = givenIn([]);
  let steps = ownTree.steps;
  // A language is kept between loadings: what the loader's `language` gave, and every text read for it. It
  // is used again only while each of those texts reads the same, one that was absent included.
  const languageFn = entryOf(instance.value, "language");
  if (languageFn === undefined) throw new Error("the loader yields no `language`");
  const heldFn = entryOf(instance.value, "held");
  if (heldFn === undefined) throw new Error("the loader yields no `held`");
  // `before` holds, by the name of a file, the reading of the first text loaded under that name in the language
  // since it was kept: every later text of that name is read after it, and takes what the two share from their
  // first byte. It is by name because a place in a tree names its
  // source, so a text of another name takes nothing. None is read after another, and a reading reads nothing
  // of its text until a later text asks; the readings held for a language are HELD_READINGS at most, the
  // oldest let go first.
  const HELD_READINGS = 8;
  const languages = new Map<string, { readonly kept: Value; readonly reads: readonly (readonly [string, string | undefined])[]; readonly before: Map<string, Value> }>();
  const keptFor = (file: string, readText: ReadText, language: readonly string[]): Value | undefined => {
    const name = `${file.slice(0, file.lastIndexOf("/") + 1)}\n${language.join(".")}`;
    const had = languages.get(name);
    if (had !== undefined && had.reads.every(([f, t]) => readText(f) === t)) return had.kept;
    languages.delete(name);
    const reads: [string, string | undefined][] = [];
    // A read that was refused is not a text to compare: nothing is kept then.
    let plain = true;
    now.reads = (f) => {
      const t = readText(f);
      if (typeof t === "string" || t === undefined) reads.push([f, t]);
      else plain = false;
      return t;
    };
    try {
      const forced = (v: Value): Value | undefined => {
        const r = k.evaluate(v, { steps: 2_000_000_000 });
        steps += r.steps;
        return r.refuted || r.ended !== "complete" ? undefined : k.current(r.value);
      };
      const made = forced(k.expression(languageFn, [k.bits(encoder.encode(file)), givenIn(language)]));
      if (made === undefined) return undefined;
      // Every part is worked out now, while the reads are noted: the module loaded, and the grammar prepared.
      // A language that is refused is not kept: the loading that follows finds the refusal itself.
      const part = (of: Value, n: string): Value | undefined => {
        const found = k.entriesOf(of).find(([key]) => key !== null && k.kind(key) === "symbol" && k.symbolName(key) === n);
        return found === undefined ? undefined : forced(found[1]);
      };
      const [loaded, begun] = [part(made, "loaded"), part(made, "begun")];
      if (loaded === undefined || begun === undefined || part(begun, "prepared") === undefined) return undefined;
      for (const [, e] of k.entriesOf(loaded)) {
        const entry = forced(e);
        if (entry === undefined || part(entry, "identity") === undefined) return undefined;
      }
      if (!plain) return undefined;
      languages.set(name, { kept: made, reads, before: new Map() });
      return made;
    } finally {
      now.reads = readText;
    }
  };
  const beforeFor = (file: string, readText: ReadText, language: readonly string[], kept: Value): Value | undefined => {
    const entry = languages.get(`${file.slice(0, file.lastIndexOf("/") + 1)}\n${language.join(".")}`);
    if (entry === undefined || entry.kept !== kept) return undefined;
    const had = entry.before.get(file);
    if (had !== undefined) return had;
    const first = readText(file);
    if (typeof first !== "string") return undefined;
    // Nothing of the text is read here: the reading is made, and read as far as a later text asks.
    const made = k.evaluate(k.expression(heldFn, [k.bits(encoder.encode(file)), k.bits(encoder.encode(first)), kept]), { steps: 1_000_000 });
    steps += made.steps;
    if (made.refuted || made.ended !== "complete") return undefined;
    if (entry.before.size >= HELD_READINGS) entry.before.delete(entry.before.keys().next().value as string);
    entry.before.set(file, k.current(made.value));
    return entry.before.get(file);
  };
  // The lines a text is handed are read once for a kernel, as Allegretto's own functions are.
  const handedTrees = new Map<string, Value>();
  const handedTree = (lines: string): Value => {
    const had = handedTrees.get(lines);
    if (had !== undefined) return had;
    const read = k.evaluate(k.expression(ownRead, [k.bits(encoder.encode(lines))]), { steps: 100_000_000 });
    steps += read.steps;
    if (read.refuted) throw new Error(`the lines a text is handed are not read: ${k.reasonOf(read.value) ?? "refused"}`);
    handedTrees.set(lines, read.value);
    return read.value;
  };
  return {
    k,
    madeBy: built.madeBy,
    steps: () => steps,
    load(file, readText, made, language = [], handed) {
      [now.reads, now.made] = [readText, made];
      // Whoever asks to be told of each module made is told of the language's too: nothing is kept for them.
      const kept = language.length === 0 || made !== undefined ? undefined : keptFor(file, readText, language);
      // The first loading under a name reads its text to make the reading held; the loading takes that same
      // text, so a text is asked for once.
      const texts = new Map<string, string | undefined>();
      const once: ReadText = (f) => (texts.has(f) ? texts.get(f) : readText(f));
      const first: ReadText = (f) => {
        const t = readText(f);
        if (typeof t === "string") texts.set(f, t);
        return t;
      };
      const before = kept === undefined ? undefined : beforeFor(file, first, language, kept);
      now.reads = once;
      const r = k.evaluate(k.expression(loadFn, [k.bits(encoder.encode(file)), language.length === 0 && handed === undefined ? given : givenIn(language, kept, handed === undefined ? undefined : handedTree(handed), before)]), { steps: 2_000_000_000 });
      steps += r.steps;
      if (r.refuted) return { findings: [`${file}: ${k.reasonOf(r.value) ?? "refused"}`] };
      const findings = entryOf(r.value, "findings");
      if (findings !== undefined)
        return {
          findings: k.entriesOf(findings).map(([, f]) => {
            const one = k.current(k.evaluate(f).value);
            return `${said(entryOf(one, "file") as Value)}: ${said(entryOf(one, "message") as Value)}`;
          }),
        };
      const declares = k.entriesOf(entryOf(r.value, "declares") as Value).map(([, d]): Declaration => {
        const one = k.current(k.evaluate(d).value);
        return { role: said(entryOf(one, "role") as Value), name: said(entryOf(one, "name") as Value) } as Declaration;
      });
      const warnings = k.entriesOf(entryOf(r.value, "warnings") as Value).map(([, w]) => {
        const one = k.current(k.evaluate(w).value);
        return `${said(entryOf(one, "file") as Value)}: ${said(entryOf(one, "message") as Value)}`;
      });
      return { module: entryOf(r.value, "module") as Value, identity: said(entryOf(r.value, "identity") as Value), declares, warnings };
    },
  };
}

let shared: Started | undefined;

/** Loads the text of a file through `readText` and runs it. `inputs` are handed at the start. */
/**
 * `observer`, where given, is told what the kernel does while the program runs (`Kernel.observe`), with the
 * kernel to read the values told. It is not told of the loading.
 */
export function runFile(file: string, readText: ReadText, inputs: Readonly<Record<string, Plain>> = {}, made?: (m: Made) => void, language: readonly string[] = [], handed?: string, observer?: (seen: Observed, k: Kernel) => void): Ran {
  // One kernel loads for every run: starting it is most of the time of a short one. It starts from what is
  // shipped built: the platform's modules, and the standard language's (next/ext/shipped.ts).
  const l = (shared ??= start(shipped()));
  const { k } = l;
  const before = l.steps();
  const steps = (): number => l.steps() - before;
  const lines: string[] = [];
  const loaded = l.load(file, readText, made, language, handed);
  if ("findings" in loaded) return { lines, findings: loaded.findings, steps: steps() };
  const output = k.structure([[k.symbol("write"), k.primitiveFunction(outputWrite((line) => lines.push(line)))]]);
  const args: Value[] = [];
  for (const d of loaded.declares) {
    if (d.role === "capability" && d.name === "output") args.push(output);
    else if (d.role === "input" && Object.hasOwn(inputs, d.name)) args.push(plainValue(k, inputs[d.name]));
    else return { lines, findings: [`${file}: this runner hands no ${d.role} ${d.name}`], identity: loaded.identity, steps: steps() };
  }
  if (observer !== undefined) k.observe((seen) => observer(seen, k));
  let ran: Result;
  try {
    ran = k.evaluate(k.expression(loaded.module, args), { steps: 100_000_000 });
  } finally {
    if (observer !== undefined) k.observe(undefined);
  }
  return { lines, findings: [], identity: loaded.identity, steps: steps() + ran.steps, ...(ran.specializing === undefined ? {} : { specializing: ran.specializing }), ...(ran.refuted ? { refuted: k.reasonOf(ran.value) ?? "refuted" } : {}) };
}

/**
 * Runs the text called `main` among `texts`, each the text of the file
 * `name.alg` in one directory. `inputs` are handed at the start.
 */
export function runTexts(main: string, texts: Readonly<Record<string, string>>, inputs: Readonly<Record<string, Plain>> = {}): Ran {
  return runFile(`${main}.alg`, (file) => (file.endsWith(".alg") && Object.hasOwn(texts, file.slice(0, -4)) ? texts[file.slice(0, -4)] : undefined), inputs);
}
