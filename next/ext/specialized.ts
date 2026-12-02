// The engine and the engine specialized over Allegretto's whole grammar, compared.
//
// Whose: the kernel stream (lane R). Step 3 of the engine proposal of chunk K16
// of docs/plans/book-pass.md section 7: the measure of "done". One reader is
// the engine with Allegretto's grammar prepared (`engine.parses(p, text)`). The
// other is what `specialize` makes of that reader. Each text is read by both in
// one kernel; what each gives is written as one line (the tree by `shown` of
// allegretto.alg, or where no reading went on, or why it was refused) and the
// two lines are compared. The steps of each reading are counted apart from the
// steps of writing its line.
//
//   npx tsx next/ext/specialized.ts            every .alg under next/
//   npx tsx next/ext/specialized.ts <part>     those whose path holds <part>

import * as fs from "node:fs";
import * as path from "node:path";
import { emitted } from "../corpus/allegretto.js";
import { createKernel } from "../kernel/create.js";
import type { Value } from "../kernel/interface.js";
import { load } from "../kernel/saved-program.js";
import { shippedByName } from "../prims/index.js";
import { texts } from "./readers.js";

const PROGRAM = [
  "capability output",
  "import allegretto",
  "import engine",
  "p = engine.prepared(allegretto.language)",
  "export reader = text => engine.parses(p, text)",
  'export line(a) => if is_failure(a) then "no reading at " ++ int.text(a.at) else if count(a.readings.t) > 0 then "two readings" else allegretto.shown(a.readings.h)',
  "",
].join("\n");

/** The budget `specialize` is given, and the steps one reading may take. */
export const BUDGET = 1_000_000;
const READING = 2_000_000_000;

/** One text read by both: the line each gives, and the steps each reading took. */
export interface Both {
  readonly engine: string;
  readonly made: string;
  readonly engineSteps: number;
  readonly madeSteps: number;
  /** The time each took, the writing of its line with it: a step of the function made is not a step of the engine. */
  readonly engineMs: number;
  readonly madeMs: number;
}

/**
 * Every text read by the engine and by the engine specialized, with the steps `specialize` took.
 *
 * The texts are read in groups, a new kernel for each group: one kernel reading every text
 * of the corpus by both readers outgrew a heap of eight thousand million bytes. A group is
 * closed when its texts pass `GROUP` bytes. `specialize` runs once for each group and takes
 * the same steps each time, which are given once.
 */
export function readByBoth(sources: readonly string[], budget = BUDGET): { each: Both[]; specializing: number } {
  const each: Both[] = [];
  let specializing = 0;
  let [from, bytes] = [0, 0];
  sources.forEach((s, i) => {
    bytes += s.length;
    if (bytes < GROUP && i < sources.length - 1) return;
    const group = readGroup(sources.slice(from, i + 1), budget);
    each.push(...group.each);
    specializing = group.specializing;
    [from, bytes] = [i + 1, 0];
  });
  return { each, specializing };
}
const GROUP = 30_000;

function readGroup(sources: readonly string[], budget: number): { each: Both[]; specializing: number } {
  const e = emitted(PROGRAM, "next/ext/lib/specialized_reader.alg");
  if ("findings" in e) throw new Error(`the program's own text is refused: ${e.findings.join("; ")}`);
  const k = createKernel();
  const byHash = new Map([...shippedByName.values()].map((p) => [p.hash, p] as const));
  const prims = new Map([...e.imports, e.program].flatMap((d) => d.needs).map((n) => [n.hash, k.primitiveFunction(byHash.get(n.hash)!)] as const));
  for (const d of e.imports) load(k, d, prims);
  const m = k.current(k.evaluate(k.expression(load(k, e.program, prims), [k.structure([])]), { steps: 1e7 }).value);
  const member = (name: string): Value => k.entriesOf(m).find(([key]) => key !== null && k.symbolName(key) === name)![1];
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, budget);
  const done = k.evaluate(k.expression(k.kernelPrimitive("specialize"), [member("reader"), k.bits(b)]), { steps: READING });
  if (k.kind(k.current(done.value)) !== "composed-function") throw new Error(`specializing the engine did not end within a budget of ${budget}`);
  if (k.current(done.value) === k.current(member("reader"))) throw new Error("specializing the engine gave back the engine as written");
  const decoder = new TextDecoder();
  const read = (reader: Value, source: string): { line: string; steps: number } => {
    const r = k.evaluate(k.expression(reader, [k.bits(new TextEncoder().encode(source.replace(/\r\n/g, "\n")))]), { steps: READING });
    // A text with a line `use` asks for a change of the grammar, which this reading takes none of: the engine refuses it.
    if (r.refuted) return { line: `refused: ${k.reasonOf(r.value)}`, steps: r.steps };
    if (r.ended !== "complete") return { line: `ended ${r.ended}`, steps: r.steps };
    const l = k.evaluate(k.expression(member("line"), [r.value]), { steps: READING });
    return { line: decoder.decode(k.bitsOf(k.current(l.value)).bytes), steps: r.steps };
  };
  const each = sources.map((s): Both => {
    const t0 = Date.now();
    const plain = read(member("reader"), s);
    const t1 = Date.now();
    const made = read(done.value, s);
    return { engine: plain.line, made: made.line, engineSteps: plain.steps, madeSteps: made.steps, engineMs: t1 - t0, madeMs: Date.now() - t1 };
  });
  return { each, specializing: done.steps };
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === path.resolve("next/ext/specialized.ts")) {
  const part = process.argv[2];
  const files = texts("next").filter((f) => part === undefined || f.includes(part));
  const began = Date.now();
  const all = readByBoth(files.map((f) => fs.readFileSync(f, "utf8")));
  let [same, refused, differ, engine, made, slower, engineMs, madeMs] = [0, 0, 0, 0, 0, 0, 0, 0];
  all.each.forEach((c, i) => {
    engine += c.engineSteps;
    made += c.madeSteps;
    engineMs += c.engineMs;
    madeMs += c.madeMs;
    if (c.madeSteps > c.engineSteps) slower++;
    if (c.engine !== c.made) {
      differ++;
      console.log(`${files[i]}: the engine: ${c.engine.slice(0, 120)} | specialized: ${c.made.slice(0, 120)}`);
    } else if (c.engine.startsWith("(module")) same++;
    else refused++;
    if (process.env.EACH !== undefined) console.log(`${files[i]}: ${c.engineSteps} -> ${c.madeSteps} steps · ${c.engineMs} -> ${c.madeMs} ms`);
  });
  console.log(`specialized: ${files.length} text(s) · the same tree ${same} · no tree from both, alike ${refused} · different ${differ} · slower ${slower}`);
  console.log(`specialized: ${engine} steps by the engine · ${made} specialized · ${all.specializing} to specialize`);
  console.log(`specialized: ${Math.round(engineMs / 1000)} s by the engine · ${Math.round(madeMs / 1000)} s specialized · ${Math.round((Date.now() - began) / 1000)} s in all`);
  if (differ > 0) process.exit(1);
}
