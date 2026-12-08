// The engine's reading, scored: the oracle of trial C.
//
// Whose: the kernel stream (lane R). Chunk C0 of
// docs/plans/harness-decided-trials.md section 11, built under B-174 of
// docs/backlog.md. Trial C makes the engine's reading quicker. This file
// says what "the same reading" is and counts what a reading costs.
//
//   npx tsx next/ext/reading-score.ts          every text: is its tree the one kept, and the steps
//   npx tsx next/ext/reading-score.ts --keep   write the trees kept (the review session's, never a worker's)
//
// The texts are a fixed list, next/ext/reading/texts.json. Each is read
// by the engine as Allegretto or as the standard language. What the
// engine gives is written as one text: the whole tree, every part in its
// order, with every place; or the refusal, with its words and its place.
// That text is compared with the one kept under next/ext/reading/kept/.
//
// The steps of a text are the kernel's steps for the reading and for
// every part of the tree, since a part is worked out when it is first
// read. One kernel reads all the texts in the list's order, so the
// first pays for preparing Allegretto's grammar. The first text read as
// the standard language pays for nothing more: the grammar changed by
// the standard notation is prepared at every such reading.
//
// None of the texts is a file a worker of trial C may change: a reading
// is compared with itself only while its text stays the same.

import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { start } from "./run.js";
import type { Kernel, Value } from "../kernel/interface.js";

const DIR = "next/ext/reading";

/** One text of the list: the file, and what it is read as. */
export interface Listed {
  readonly file: string;
  readonly as: "allegretto" | "standard";
}

export const listed = (): Listed[] => JSON.parse(fs.readFileSync(`${DIR}/texts.json`, "utf8")) as Listed[];

/** The file a text's tree is kept in. */
export const keptAt = (t: Listed): string => `${DIR}/kept/${t.file.replace(/[/]/g, "__")}.${t.as}.txt`;

/**
 * The module that reads: handed a text and what to read it as, its `result` is what the reader gives.
 * A line `use` is handed the notation of a module of next/ext/examples/, which the text is read beside.
 */
const DRIVER = [
  "capability output",
  "input source",
  "input as",
  "import reader",
  "import standard",
  "import ratio",
  "import plus",
  "import six",
  "import units",
  'notation = path => picked(if path[0].name == "ratio" then ratio else if path[0].name == "plus" then plus else if path[0].name == "six" then six else if path[0].name == "units" then units else refuse("the score hands no notation of " ++ path[0].name), path, 1)',
  "picked(v, path, i) => if i == count(path) then v else picked(get(v, symbol(path[i].name)), path, i + 1)",
  'begun = if as == "standard" then reader.begun(standard.language) else reader.allegretto_begun',
  'export result = reader.read_in(begun, source, "text", {notation: notation})',
  "",
].join("\n");

const BESIDE: Readonly<Record<string, string>> = {
  "conformance.alg": "next/ext/standard/lib/conformance.alg",
  "defined.alg": "next/ext/standard/lib/defined.alg",
  "members.alg": "next/ext/standard/lib/members.alg",
  "methods.alg": "next/ext/standard/lib/methods.alg",
  "standard.alg": "next/ext/standard/lib/standard.alg",
  "types.alg": "next/ext/standard/lib/types.alg",
  "value.alg": "next/ext/standard/lib/value.alg",
  "ratio.alg": "next/ext/examples/ratio.alg",
  "plus.alg": "next/ext/examples/plus.alg",
  "six.alg": "next/ext/examples/six.alg",
  "units.alg": "next/ext/examples/units.alg",
};

/** A reading of one text: what the engine gave, as one text, and the steps it took. */
export interface Reading extends Listed {
  readonly given: string;
  readonly steps: number;
}

const decoder = new TextDecoder();

/**
 * What the reader gave, written whole. A structure is its entries in order, each with its key; bits are
 * written in hexadecimal, or in decimal where they are a small number, so both are exact; a symbol is its name. The entries of the
 * outermost structure, and the entries of each of those, begin a line each: a difference is then found by line.
 */
const written = (k: Kernel, v: Value, count: (steps: number) => void): string => {
  const now = (x: Value): Value => {
    const r = k.evaluate(x, { steps: 2_000_000_000 });
    count(r.steps);
    if (r.refuted) throw new Error(`a part of what the reader gave is refuted: ${k.reasonOf(r.value) ?? "no reason"}`);
    return k.current(r.value);
  };
  const one = (x: Value, depth: number): string => {
    const s = now(x);
    const kind = k.kind(s);
    if (kind === "bits") {
      const b = k.bitsOf(s).bytes;
      // Eight bytes that begin with four of zero are a small number, written in decimal after `=`; nothing else is written so.
      if (b.length === 8 && b[0] === 0 && b[1] === 0 && b[2] === 0 && b[3] === 0) return `=${new DataView(b.buffer, b.byteOffset, 8).getBigUint64(0)}`;
      return `#${[...b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
    }
    if (kind === "symbol") return `\`${k.symbolName(s)}`;
    if (kind !== "structure") return `<${kind}>`;
    const entries = k.entriesOf(s).map(([key, e]) => {
      const name = key === null ? "" : `${k.kind(key) === "symbol" ? k.symbolName(key) : one(key, 9)}: `;
      return name + one(e, depth + 1);
    });
    return depth < 2 && entries.length > 0 ? `[\n${entries.map((e) => `${" ".repeat(depth + 1)}${e}`).join("\n")}\n${" ".repeat(depth)}]` : `[${entries.join(" ")}]`;
  };
  return one(v, 0);
};

/** Reads every text of the list, in its order, on one kernel. */
export function readings(texts: readonly Listed[] = listed()): Reading[] {
  const l = start();
  const { k } = l;
  const loaded = l.load(`${DIR}/score.alg`, (file) => (file === `${DIR}/score.alg` ? DRIVER : Object.hasOwn(BESIDE, path.basename(file)) && path.dirname(file) === DIR ? fs.readFileSync(BESIDE[path.basename(file)], "utf8") : undefined));
  if ("findings" in loaded) throw new Error(`the score's own module is not loaded: ${loaded.findings.join("; ")}`);
  const encoder = new TextEncoder();
  const nothing = k.structure([]);
  return texts.map((t): Reading => {
    let steps = 0;
    const args = loaded.declares.map((d) => (d.name === "source" ? k.bits(encoder.encode(fs.readFileSync(t.file, "utf8").replace(/\r\n/g, "\n"))) : d.name === "as" ? k.bits(encoder.encode(t.as)) : nothing));
    const ran = k.evaluate(k.expression(loaded.module, args), { steps: 2_000_000_000 });
    steps += ran.steps;
    if (ran.refuted || ran.ended !== "complete") return { ...t, given: `the reading did not end: ${ran.refuted ? (k.reasonOf(ran.value) ?? "refuted") : ran.ended}`, steps };
    const result = k.entriesOf(k.current(ran.value)).find(([key]) => key !== null && k.kind(key) === "symbol" && k.symbolName(key) === "result");
    if (result === undefined) throw new Error("the score's module gives no `result`");
    return { ...t, given: `${written(k, result[1], (n) => (steps += n))}\n`, steps };
  });
}

/** What a failure of the reader says, for the table: its first finding. */
const refusal = (given: string): string | undefined => (given.startsWith("[\n failure: `") ? "refused" : undefined);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const keep = process.argv.includes("--keep");
  const all = readings();
  let [sum, differing] = [0, 0];
  for (const r of all) {
    const at = keptAt(r);
    if (keep) fs.writeFileSync(at, r.given);
    const kept = fs.existsSync(at) ? fs.readFileSync(at, "utf8") : undefined;
    const same = kept === r.given;
    if (!same) differing++;
    sum += r.steps;
    console.log(`${same ? "same  " : kept === undefined ? "NOT KEPT" : "DIFFERS"} ${String(r.steps).padStart(9)}  ${r.as.padEnd(10)} ${r.file}${refusal(r.given) ? "  (a refusal)" : ""}`);
  }
  console.log(`reading score: ${all.length - differing} of ${all.length} trees are the ones kept; ${sum} steps`);
  process.exitCode = differing === 0 ? 0 : 1;
}
