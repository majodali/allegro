// A live session: a run under way, advanced a step at a time.
//
// The text is loaded and run as next/ext/run.ts runs one (`runFile`), with one difference: the run is not
// taken to its end. The observer the kernel tells is the recorder (record.ts), and it answers "pause" at the
// entry a step stops at; the kernel then stops as soon as it can, and `advance` goes on from there
// (docs/records/book-pass/told-to-an-observer.md, sections 12 and 13). So the recording grows as the run
// does, and everything the page does with a recording works on the part of the run already done.
//
// A step is said as a test of an entry: `go(stops)` advances the run until an entry is told that `stops`
// holds of. The tests are the page's own (`stopsOf` of page/model.ts), so a live run stops where a step
// would land in a recording of the whole run.
//
// What a pause is not: exact. The kernel stops at the first point it can after the entry, and may tell more
// entries on the way (`toldSince`); it does not stop inside a specialization, nor in an evaluation ahead of
// what is done. Those entries are in the recording. `paused()` reads the calls open where the kernel
// actually stopped.
//
// At a pause an expression may be asked for (`evaluated`, chunk T5): it is written in the program's notation,
// read as a text of its own, and evaluated ahead in the scope of one of the calls open, so that nothing is
// performed and nothing of it stays (docs/records/book-pass/told-to-an-observer.md, section 14).
//
// Whose: the trace observer stream (lane T). Chunks T4 and T5 of docs/plans/trace-observer.md.

import * as fs from "node:fs";

import type { Kernel, Result, Value } from "../kernel/interface.js";
import { outputWrite } from "../launch/output.js";
import { start, type Started } from "../ext/run.js";
import { shipped } from "../ext/shipped.js";
import { HANDED, LANGUAGE } from "../ext/standard/configuration.js";
import { recorder } from "./record.js";
import type { Named, Recording, Span, Thing } from "./recording.js";
import type { RunOptions } from "./run.js";

/** One call open where the kernel stopped: the function, the call as written, what it was handed and the names it can read. */
export interface OpenCallSaid {
  readonly function: string;
  readonly call: string;
  readonly at?: Span;
  /** True where the function called was written in the program's own text. */
  readonly own: boolean;
  /** What the function's parameters were given, each a place in the recording's `values`. */
  readonly given: readonly Named[];
  /** The names the call can read, nearest first, each with its value as it stands. */
  readonly names: readonly Named[];
}

/** Where a live session is paused. */
export interface Pause {
  /** The entry the step stopped at: a place in the recording's `things`. Undefined where the run was stopped for time. */
  readonly entry?: number;
  /** How many entries the kernel told after that one before it stopped. */
  readonly toldSince: number;
  /** The part whose evaluation was begun last, in a few words, and where it was written. */
  readonly part?: string;
  readonly at?: Span;
  /** The calls open, innermost first. */
  readonly calls: readonly OpenCallSaid[];
}

/** What an expression asked for at a pause gave: its value, or why it has none. */
export interface Evaluated {
  /** The value, as it stands: a place in the recording's `values`. */
  readonly value?: number;
  /** Why the evaluation was refuted, or that it did not end. */
  readonly refuted?: string;
  /** Why the expression was not evaluated: the reader's findings, or that nothing is paused. */
  readonly findings?: readonly string[];
}

/** The name a pause's expression is read under: no file is at it. */
export const ASKED_FILE = "asked at a pause";
/** The steps an expression asked for at a pause may take. */
const ASKED_STEPS = 1_000_000;

/** How a session stands: nothing run yet, paused on the way, or ended. */
export type Standing = "ready" | "paused" | "ended";

export interface Live {
  /** The recording as it now stands. Its `ended` says what was printed and the steps spent so far. */
  recording(): Recording;
  standing(): Standing;
  /**
   * Advances the run until an entry is told that `stops` holds of, or the run ends. `entries`, where given,
   * stops the run after about that many entries all the same, so that a host may look up. Gives the entry
   * stopped at, where one was.
   */
  go(stops: (t: Thing, r: Recording) => boolean, entries?: number): number | undefined;
  /** Where the session is paused; undefined before the first step and once the run has ended. */
  paused(): Pause | undefined;
  /** The entries changed after they were told, since this was last asked. */
  changes(): number[];
  /**
   * Evaluates an expression where the session is paused, in the scope of the open call numbered `within` as
   * `paused().calls` lists them, 0 the innermost. The expression is one line of the program's notation. It
   * may read every name the call can read, and the names of the scopes around the call. Nothing is
   * performed: an effect stays in the value, as the call left to do. The run then goes on as it would have.
   */
  evaluated(text: string, within: number): Evaluated;
}

let shared: Started | undefined;
const texts = new Map<string, string | undefined>();
const onDisk = (source: string): string | undefined => {
  if (!texts.has(source)) texts.set(source, fs.existsSync(source) && fs.statSync(source).isFile() ? fs.readFileSync(source, "utf8") : undefined);
  return texts.get(source);
};

/**
 * Begins a live session of the text named `file`. `text` is the file's text; where it is not given the file
 * is read from disk. Nothing is run until the first `go`. One session at a time holds the kernel: a second
 * begun while the first is paused leaves the first where it stands, and it cannot go on.
 */
export function live(file: string, text?: string, options: RunOptions = {}): Live {
  const read = (f: string): string | undefined => (f === file && text !== undefined ? text : onDisk(f));
  const rec = recorder(read, file, options);
  const standard = options.notation !== "allegretto";
  const handed = `${standard ? HANDED : ""}${options.handed ?? ""}`;
  const l = (shared ??= start(shipped()));
  const k: Kernel = l.k;
  const before = l.steps();
  const lines: string[] = [];
  const findings: string[] = [];
  let state: Standing = "ready";
  let spent = 0;
  let refuted: string | undefined;
  let pause: Pause | undefined;
  /** The value the first evaluation gave: the program's, which a later refutation is read from. */
  let root: Value | undefined;
  /** The first evaluation, made at the first `go`; undefined where the text was not loaded. */
  let begin: (() => Result) | undefined;

  const loaded = l.load(file, read, undefined, standard ? LANGUAGE : [], handed === "" ? undefined : handed);
  if ("findings" in loaded) {
    findings.push(...loaded.findings);
    state = "ended";
  } else {
    const output = k.structure([[k.symbol("write"), k.primitiveFunction(outputWrite((line) => lines.push(line)))]]);
    const args: Value[] = [];
    for (const d of loaded.declares) {
      if (d.role === "capability" && d.name === "output") args.push(output);
      else {
        findings.push(`${file}: a live session hands no ${d.role} ${d.name}`);
        state = "ended";
      }
    }
    if (state !== "ended") begin = () => k.evaluate(k.expression(loaded.module, args), { steps: 100_000_000 });
  }
  const loading = l.steps() - before;

  const recording = (): Recording => rec.finish({ printed: lines, findings, ...(refuted === undefined ? {} : { refuted }), steps: loading + spent });

  const open = (entry: number | undefined, toldSince: number): Pause => {
    const o = k.open();
    const said = (v: Value): string => recording().values[rec.snapshot(k, v)].short;
    const part = o.part === undefined ? undefined : said(o.part);
    const at = rec.spanOf(o.at);
    return {
      ...(entry === undefined ? {} : { entry }),
      toldSince,
      ...(part === undefined ? {} : { part }),
      ...(at === undefined ? {} : { at }),
      calls: o.calls.map((c): OpenCallSaid => {
        const callAt = rec.spanOf(c.at);
        return {
          own: recording().values[rec.snapshot(k, c.function)].at?.[0] === 0,
          function: said(c.function),
          call: said(c.call),
          ...(callAt === undefined ? {} : { at: callAt }),
          given: c.given.map((v, i): Named => [`argument ${i}`, rec.snapshot(k, v)]),
          names: c.names.map((n): Named => [n.name, rec.snapshot(k, n.value)]),
        };
      }),
    };
  };

  const evaluated = (text: string, within: number): Evaluated => {
    if (state !== "paused") return { findings: ["an expression is evaluated where the run is paused, and it is not paused"] };
    const asked = text.trim();
    if (asked === "") return { findings: ["no expression was written"] };
    if (/[\r\n]/.test(asked)) return { findings: ["an expression asked for at a pause is written on one line"] };
    const calls = k.open({ all: true }).calls;
    if (!Number.isInteger(within) || within < 0 || within >= calls.length) return { findings: [`no open call is numbered ${within}`] };
    // The text is read as a module of its own, which is handed nothing. Each name the call can read that the
    // expression spells is an input of that module, and is given the name itself: a name is read in the scope
    // of the pause. A name spelled only inside a text literal is given too, and is never read.
    const words = new Set(asked.match(/[A-Za-z_][A-Za-z0-9_]*/g) ?? []);
    const names = [...new Set(calls[within].names.map((n) => n.name))].filter((n) => words.has(n));
    let it = "asked";
    while (words.has(it) || names.includes(it)) it += "_";
    const before = `export ${it} = `;
    const whole = [...names.map((n) => `input ${n}`), `${before}${asked}`, ""].join("\n");
    const loaded = l.load(ASKED_FILE, (f) => (f === ASKED_FILE ? whole : read(f)), undefined, standard ? LANGUAGE : []);
    // A finding is placed in the text that was read. It is said by the column of the expression as it was written.
    const placed = (finding: string): string => {
      const at = /^(.*?): (\d+):(\d+): (.*)$/s.exec(finding);
      if (at === null || at[1] !== ASKED_FILE) return finding;
      return Number(at[2]) === names.length + 1 && Number(at[3]) > before.length ? `column ${Number(at[3]) - before.length}: ${at[4]}` : at[4];
    };
    if ("findings" in loaded) return { findings: loaded.findings.map(placed) };
    const others = loaded.declares.filter((d) => d.role !== "input");
    if (others.length > 0) return { findings: others.map((d) => `an expression asked for at a pause is handed no ${d.role} ${d.name}`) };
    const module = k.expression(loaded.module, loaded.declares.map((d) => k.symbol(d.name)));
    const r = k.evaluate(k.expression(k.kernelPrimitive("get"), [module, k.symbolData(it)]), { speculative: true, within, steps: ASKED_STEPS });
    if (r.ended === "limit") return { refuted: `it did not end in ${ASKED_STEPS.toLocaleString("en-US")} steps` };
    if (r.refuted) return { refuted: k.reasonOf(r.value) ?? "refuted" };
    return { value: rec.snapshot(k, r.value) };
  };

  return {
    recording,
    evaluated,
    standing: () => state,
    paused: () => pause,
    changes: () => rec.changes(),
    go: (stops, entries) => {
      if (state === "ended") return undefined;
      const r = recording();
      const from = r.things.length;
      /** The entry the step stopped at, and whether a pause is already asked for. */
      let at: number | undefined;
      let asked = false;
      k.observe((seen) => {
        const had = r.things.length;
        rec.observer(seen, k);
        if (r.things.length === had) return undefined;
        const i = r.things.length - 1;
        // The kernel counts an entry's steps from the call that is going on: the first evaluation, or the
        // last `advance`. The recording counts them from the start of the run, as a plain run's does.
        (r.things[i] as { steps: number }).steps += spent;
        if (asked) return undefined;
        if (stops(r.things[i], r)) at = i;
        else if (entries === undefined || i - from < entries) return undefined;
        asked = true;
        return "pause";
      });
      let ran: { readonly ended: "complete" | "limit" | "paused"; readonly steps: number; readonly toldSince?: number };
      try {
        if (state === "ready") {
          const first = (begin as () => Result)();
          root = first.value;
          if (first.refuted) refuted = k.reasonOf(first.value) ?? "refuted";
          ran = first;
        } else {
          const more = k.advance();
          if (more.refuted.length > 0 && root !== undefined) refuted = k.reasonOf(root) ?? "refuted";
          ran = more;
        }
      } finally {
        k.observe(undefined);
      }
      spent += ran.steps;
      if (ran.ended === "paused") {
        state = "paused";
        pause = open(at, ran.toldSince ?? 0);
      } else {
        state = "ended";
        pause = undefined;
      }
      return at;
    },
  };
}
