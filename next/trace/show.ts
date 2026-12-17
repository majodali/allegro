// Runs a program on the new kernel and writes the trace page of the run.
//
//   npx tsx next/trace/show.ts f.alg                      a file of the standard language
//   npx tsx next/trace/show.ts --text 'f(n) => n + 1; print(f(2))'
//   npx tsx next/trace/show.ts --case counted             a test of next/ext/standard/specialization-cases.ts
//   npx tsx next/trace/show.ts --allegretto f.alg         a file of Allegretto
//
// It prints the path of one .html file. Open it in a browser: the text, the trace entries in order,
// and the values each names. `-o <file>` says where the page is written; without it the page goes
// under the system's temporary directory. `--json <file>` writes the recording alone as well.
// `--depth <n>` is how deep a value is read (3), `--limit <n>` how many trace entries are kept (200,000).
// The lines of `--text` are separated by `;`. One space after a `;` is dropped; any more indent the line.
//
// Whose: the trace observer stream (lane T). Chunk T1 of docs/plans/trace-observer.md.

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

import { CASES } from "../ext/standard/specialization-cases.js";
import { page } from "./build.js";
import { summary } from "./page/model.js";
import { live } from "./live.js";
import { recorded, type RunOptions } from "./run.js";
import { serve } from "./serve.js";

const USAGE = "usage: npx tsx next/trace/show.ts (<file.alg> | --text '<lines; separated>' | --case <name>) [--allegretto] [-o <page.html>] [--json <recording.json>] [--depth <n>] [--limit <n>] [--live [--port <n>]]";

function main(): void {
  const args = process.argv.slice(2);
  const option = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i < 0 ? undefined : args.splice(i, 2)[1];
  };
  const flag = (name: string): boolean => {
    const i = args.indexOf(name);
    if (i >= 0) args.splice(i, 1);
    return i >= 0;
  };
  const [out, json, depth, limit, lines, named] = [option("-o"), option("--json"), option("--depth"), option("--limit"), option("--text"), option("--case")];
  const allegretto = flag("--allegretto");
  const [isLive, port] = [flag("--live"), option("--port")];
  const file = args[0];
  if ([file, lines, named].filter((x) => x !== undefined).length !== 1 || args.length > 1) {
    console.error(USAGE);
    process.exit(2);
  }
  const options: RunOptions = { ...(allegretto ? { notation: "allegretto" as const } : {}), ...(depth === undefined ? {} : { depth: Number(depth) }), ...(limit === undefined ? {} : { limit: Number(limit) }) };
  if (isLive) {
    // A live session: the run is held here, and a page on a port of this machine steps it (chunk T4).
    if (file === undefined || !fs.existsSync(file)) {
      console.error(file === undefined ? "a live session takes a file" : `there is no file ${file}`);
      process.exit(2);
    }
    // The page may edit the text and run it again (chunk T5): each such run is a whole one, recorded apart.
    void serve(live(file, undefined, options), port === undefined ? 0 : Number(port), (text) => recorded(file, text, options)).then((served) => {
      console.log(`a live session of ${file}: open ${served.url}`);
      console.log("stop it with Ctrl+C");
    });
    return;
  }
  let recording;
  let name: string;
  if (named !== undefined) {
    const c = CASES.find((x) => x.name === named);
    if (c === undefined) {
      console.error(`no case is named ${named}: ${CASES.map((x) => x.name).join(", ")}`);
      process.exit(2);
    }
    // The text a case stands for, as next/ext/standard/specialization-case.ts runs it specialized.
    const text = [...c.program, `kernel_case_made = spec(${c.specialized})`, ...c.calls.map((a) => `print(kernel_case_made(${a}))`), ""].join("\n");
    name = `case-${c.name}`;
    recording = recorded(`case/${c.name}.alg`, text, { ...options, handed: `spec(f) => specialize(f, ${c.budget ?? 100_000})\nimport value\n` });
  } else if (lines !== undefined) {
    name = "text";
    recording = recorded("text/main.alg", `${lines.replace(/; ?/g, "\n")}\n`, options);
  } else {
    if (!fs.existsSync(file)) {
      console.error(`there is no file ${file}`);
      process.exit(2);
    }
    name = path.basename(file).replace(/\.[^.]*$/, "");
    recording = recorded(file, undefined, options);
  }
  const to = out ?? path.join(fs.mkdtempSync(path.join(os.tmpdir(), "allegro-trace-")), `${name}.html`);
  fs.mkdirSync(path.dirname(path.resolve(to)), { recursive: true });
  fs.writeFileSync(to, page(recording));
  if (json !== undefined) fs.writeFileSync(json, JSON.stringify(recording));
  const s = summary(recording);
  const e = recording.ended;
  console.log(`${s.things} trace ${s.things === 1 ? "entry" : "entries"}${s.told > s.things ? ` kept, of ${s.told} the kernel told` : ""}, ${s.own} about the program's own text (${Object.entries(s.byKind).map(([k, n]) => `${k} ${n}`).join(", ")})`);
  console.log(`printed: ${JSON.stringify(e.printed)}${e.findings.length === 0 ? "" : `; not loaded: ${JSON.stringify(e.findings)}`}${e.refuted === undefined ? "" : `; refuted: ${e.refuted}`}`);
  console.log(path.resolve(to));
}

main();
