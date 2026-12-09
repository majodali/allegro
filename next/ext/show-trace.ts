// Prints what the specializer did while a program of the standard language ran, step by step.
//
//   npx tsx next/ext/show-trace.ts 'f(n) => if n == 0 then 0 else f(n - 1); g = spec(f); print(g(3))'
//   npx tsx next/ext/show-trace.ts --steps --only met,left,sent,instance '<lines; separated>'
//   npx tsx next/ext/show-trace.ts --budget 20000 '<lines>'
//   npx tsx next/ext/show-trace.ts --own --case counted
//
// The lines of the program are separated by `;`. `spec(f)` is `specialize(f, budget)`, 100,000 steps
// where `--budget` does not say, and the module `value` is imported. `--steps` begins each line with
// the steps spent. `--only` keeps the kinds of line named (`Specializing` of next/kernel/interface.ts).
// `--own` keeps the lines about a part written in the program itself, and leaves out the modules'.
// `--case` prints a test said in the one form (`standard/specialization-cases.ts`), by its name:
// its program, its trace, and what it expects of the trace with whether each line was found.
//
// Whose: the kernel stream (lane R). The form of a line is `trace.ts`'s.

import { runFile } from "./run.js";
import { HANDED, LANGUAGE } from "./standard/configuration.js";
import { ranCase } from "./standard/specialization-case.js";
import { CASES } from "./standard/specialization-cases.js";
import { fileText, printed, tracer, type TraceLine } from "./trace.js";

const args = process.argv.slice(2);
const option = (name: string): string | undefined => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args.splice(i, 2)[1];
};
const [budget, only, named] = [option("--budget") ?? "100000", option("--only")?.split(","), option("--case")];
const flag = (name: string): boolean => {
  const i = args.indexOf(name);
  if (i >= 0) args.splice(i, 1);
  return i >= 0;
};
const [steps, own] = [flag("--steps"), flag("--own")];

const numbered = (text: string): string => text.split("\n").slice(0, -1).map((l, i) => `${String(i + 1).padStart(3)}  ${l}`).join("\n");
const kept = (lines: readonly TraceLine[]): TraceLine[] => lines.filter((l) => (only === undefined || only.includes(l.did.what)) && (!own || /^\d/.test(l.at)));

if (named !== undefined) {
  const c = CASES.find((x) => x.name === named);
  if (c === undefined) throw new Error(`no case is named ${named}: ${CASES.map((x) => x.name).join(", ")}`);
  const r = ranCase(c);
  console.log(`${numbered(r.text)}\n\nspecialized: ${c.specialized}\n\n${printed(kept(r.lines), { steps })}\n`);
  console.log(`printed as written: ${JSON.stringify(r.written.lines)}\nprinted specialized: ${JSON.stringify(r.made.lines)}\nspecializing: ${JSON.stringify(r.made.specializing)}\n`);
  for (const p of c.trace?.has ?? []) console.log(`${r.trace.some((l) => p.test(l)) ? "found   " : "MISSING "} ${p}`);
  for (const p of c.trace?.hasNot ?? []) console.log(`${r.trace.some((l) => p.test(l)) ? "PRESENT " : "absent  "} ${p}`);
}

const FILE = "trace/main.alg";
for (const lines of args) {
  const text = `${lines.replace(/;\s*/g, "\n")}\n`;
  const t = tracer((source) => (source === FILE ? text : fileText(source)), FILE);
  const r = runFile(FILE, (f) => (f === FILE ? text : undefined), {}, undefined, LANGUAGE, `${HANDED}spec(f) => specialize(f, ${budget})\nimport value\n`, t.observer);
  console.log(numbered(text));
  console.log();
  console.log(printed(kept(t.lines), { steps }));
  console.log();
  console.log(`printed: ${JSON.stringify(r.lines)}${r.findings.length === 0 ? "" : `; findings: ${JSON.stringify(r.findings)}`}${r.refuted === undefined ? "" : `; refuted: ${r.refuted}`}`);
  console.log(`specializing: ${JSON.stringify(r.specializing)}`);
}
