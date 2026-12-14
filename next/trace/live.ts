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
// Whose: the trace observer stream (lane T). Chunk T4 of docs/plans/trace-observer.md.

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

  return {
    recording,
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
