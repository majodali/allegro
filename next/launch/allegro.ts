// The entry `allegro` (B-196 (the rebuild's acceptance side), chunk Q14
// (the commands), part 1): the terminal's one command for an Allegretto
// text, with three commands that name a phase, and what each shows of a
// result. `npm run allegretto` is another name for it
// (next/launch/allegretto.ts). `npm run launch` (next/launch/terminal.ts)
// stays for saved programs.
//
// What it realises, from docs/plans/book-pass-inventory.md:
//   "A command is a configuration": each command names a phase and a way
//    of presenting its result
//   "A module's summary is the weakest strength among its claims": what
//    `allegro check` shows first is one word for each module, and the
//    detail is one flag away
//   "A tool reads a phase's result and adds no analysis of its own": what
//    a command shows is made from the launch's result alone, by
//    next/launch/present.ts
//
//   npm run allegro -- <file.alg> [flags]
//   npm run allegro -- run|check|test <file.alg> [flags]
//   npm run allegro
//
// The commands:
//   allegro <file>        applies the project's phases: the command
//                         line's `--phases`, else the project's file's,
//                         else `run`;
//   allegro run <file>    the phases `run`;
//   allegro check <file>  the phases `check`;
//   allegro test <file>   the phases `test`;
//   allegro               with no argument at all, the prompt. The prompt
//                         is the next chunk: until then it writes the usage
//                         and one line that says the prompt is not built
//                         yet to stderr, and exits 2. Flags with no file are
//                         a usage error, as they were before, and exit 1.
// A first argument that is exactly `run`, `check` or `test` is the
// command. A text of that name is written with a path, such as `./check`.
// A command given with `--phases` is refused before anything is evaluated,
// with one message, and exits 1: the command names the phases. A command
// sets the setting `phases` on the command line (next/tools/configuration.ts),
// so the result names the command line as its source.
//
// The flags of `npm run allegretto` work as they did there: `--steps`,
// `--ceiling`, `--phases`, `--check`, `--input`, `--later` and `--kernel`.
// The project's file, `allegro.json` beside the text, is read as before
// (`readProjectFile` of next/tools/configuration.ts).
//
// The language (chunk Q11 (a text in the standard language, read by the
// engine)). The setting `language` (next/launch/language.ts) says what
// reads the text: the command line's `--language <name>`, else the
// project's file's `"language"`, else the launcher's default, `standard`
// (under `npm run allegretto`, `allegretto`).
// The result's sources name it as they name the others. A name that is no
// language is refused before anything is read, as `--kernel` refuses one.
//   allegretto  the text is read as Allegretto, by the bootstrap's driver
//               (next/bootstrap/driver.ts), with the texts it imports, as
//               before the setting existed;
//   standard    the text is read in the standard language by the kernel
//               stream's engine and loader (`readByEngine` of
//               next/launch/engine-reader.ts), through the same reader of
//               texts, and handed `capability output`, `import standard`,
//               `print` and the types by name. The records it gives are
//               launched as the driver's are. The reading is on a kernel of
//               its own, the default variant; `--kernel` names the kernel of
//               the launch, and `--steps` bounds the launch, not the
//               reading. A refusal of the loader is written as
//               `file: message`, one line for each finding, and exits 1.
//
// Four flags are this entry's:
//   --claims          one line for each claim of the launch's result
//                     (`claimLines` of next/launch/present.ts);
//   --untouched       one line for each thing the check told and did not
//                     go into, from the check phase's result
//                     (`untouchedLines`). With no check in the phases it
//                     is a finding: one line, exit 1, nothing launched;
//   --summary         the modules' lines on stderr after the launch
//                     (`moduleLines`), for a command that does not show
//                     them by itself;
//   --result <file>   the whole outcome of the launch written to the file
//                     as JSON (`LaunchOutcome` of next/launch/launcher.ts):
//                     the end, the lines, the result, each phase's result,
//                     and the tests where there are any. Read back, it is
//                     equal to what the launcher returned. It is written
//                     whatever the end. Where the launch is refused before
//                     it starts, by a finding of the configuration, of the
//                     text or of this entry, the file holds the findings in
//                     the form of the launcher's own refusal: no line, and
//                     the end `refused` with the first finding as its
//                     reason. A usage error writes no file. A file that
//                     cannot be written is one message on stderr, after
//                     everything else, and the exit code is then at least 1.
//
// What each command prints:
//   - `allegro check`: the modules' lines on stdout when the launch is
//     over, then the claims' lines with `--claims`, then the lines of
//     what was not gone into with `--untouched`. The check's findings and
//     the end are written to stderr as before;
//   - `allegro <file>` and `allegro run`: the program's output, as before;
//   - `allegro test`: the tests' lines, as before;
//   - with `--phases` on the bare form: what the launch printed before.
//     The modules' lines come only with `--summary`.
// Under any command but `check`, `--summary`, `--claims` and
// `--untouched` write their lines to stderr after the end, in that order.
// The exit code is as before (`exitCode` of next/launch/terminal.ts).
//
// The usage it prints names the command it was run as: `npm run allegro`,
// or `npm run allegretto` where next/launch/allegretto.ts runs it.
//
// The target, the configuration's sources and the end are those of
// `npm run launch`, as next/launch/terminal.ts says
// (`resolveOnTerminal`, `launchOnTerminal`). With next/launch/terminal.ts
// and next/launch/node-files.ts, the files of next/launch/ that touch
// process and fs.
//
// Tested by next/launch/allegro.test.ts, on both kernel variants.

import * as fs from "fs";
import * as path from "path";
import { describeDriveFinding, drive } from "../bootstrap/driver.js";
import { readLiteral } from "../bootstrap/literal.js";
import { encode } from "../kernel/saved-program.js";
import { PROJECT_FILE, readProjectFile, type Settings } from "../tools/configuration.js";
import type { Inputs, LaunchOutcome, Plain } from "./launcher.js";
import { kernelOf } from "./kernel-variant.js";
import { DEFAULT_LANGUAGE, type Language } from "./language.js";
import { projectReader } from "./node-files.js";
import { claimLines, moduleLines, untouchedLines } from "./present.js";
import { launchOnTerminal, resolveOnTerminal, terminalArguments } from "./terminal.js";

/** The three commands that name a phase: the command's word is the phase's. */
export const COMMANDS = ["run", "check", "test"] as const;
export type Command = (typeof COMMANDS)[number];

/** The flags every form takes, as the usage lists them. */
const FLAGS = "[--steps <n>] [--ceiling <a,b>] [--check <name>=<value>]... [--input name=<literal>]... [--later name=<literal>]... [--kernel <reference|machine>] [--language <allegretto|standard>] [--claims] [--untouched] [--summary] [--result <file>]";

/** The usage of the entry, run as `name`, such as `npm run allegro`. */
export function usage(name: string): string {
  return [
    `usage: ${name} -- <file.alg> [--phases <run|check|check,run|test|check,test>] ${FLAGS}`,
    `       ${name} -- run|check|test <file.alg> ${FLAGS}`,
    `       ${name}`,
  ].join("\n");
}

/** The line the bare form writes until the prompt is built. */
export const NO_PROMPT = "the prompt, which allegro starts with no argument, is not built yet";

function usageError(message: string, name: string): never {
  process.stderr.write(`${message}\n${usage(name)}\n`);
  process.exit(1);
}

/** Reads `name=<literal>` as an input's name and its plain data. */
function inputOf(flag: string, arg: string | undefined, name: string): readonly [string, Plain] {
  if (arg === undefined) usageError(`${flag} takes name=<literal>`, name);
  const eq = arg.indexOf("=");
  if (eq < 0) usageError(`${flag} ${arg}: no = between the input's name and its value`, name);
  const input = arg.slice(0, eq).trim();
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(input)) usageError(`${flag} ${arg}: ${JSON.stringify(input)} is not an input's name`, name);
  const r = readLiteral(arg.slice(eq + 1));
  if (!r.ok) usageError(`${flag} ${arg}: ${r.finding}`, name);
  return [input, r.value];
}

/** Takes the input flags out of the arguments, and leaves the rest to `terminalArguments`. */
export function inputArguments(argv: readonly string[], name: string): { rest: string[]; inputs: Record<string, Plain>; later: Inputs[] } {
  const rest: string[] = [];
  const inputs: Record<string, Plain> = {};
  const later: Inputs[] = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--input" || argv[i] === "--later") {
      const [input, value] = inputOf(argv[i], argv[i + 1], name);
      if (argv[i] === "--later") later.push({ [input]: value });
      else if (Object.hasOwn(inputs, input)) usageError(`--input ${input} is given twice`, name);
      else inputs[input] = value;
      i++;
    } else rest.push(argv[i]);
  }
  return { rest, inputs, later };
}

/** Takes `--language <name>` out of the arguments, where it is given. Whether the name is a language is the resolver's to say. */
function languageArgument(argv: readonly string[], name: string): { rest: string[]; language?: string } {
  const rest: string[] = [];
  let language: string | undefined;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] !== "--language") rest.push(argv[i]);
    else {
      language = argv[++i];
      if (language === undefined) usageError("--language takes the name of a language: allegretto or standard", name);
    }
  }
  return language === undefined ? { rest } : { rest, language };
}

/** What this entry's own flags ask to be shown. */
interface Shown {
  claims: boolean;
  untouched: boolean;
  summary: boolean;
  result?: string;
}

/** Takes this entry's own flags out of the arguments: `--claims`, `--untouched`, `--summary` and `--result <file>`. */
function shownArguments(argv: readonly string[], name: string): { rest: string[]; shown: Shown } {
  const rest: string[] = [];
  const shown: Shown = { claims: false, untouched: false, summary: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--claims") shown.claims = true;
    else if (argv[i] === "--untouched") shown.untouched = true;
    else if (argv[i] === "--summary") shown.summary = true;
    else if (argv[i] === "--result") {
      const file = argv[++i];
      if (file === undefined) usageError("--result takes the file the outcome is written to", name);
      shown.result = file;
    } else rest.push(argv[i]);
  }
  return { rest, shown };
}

/**
 * Writes the outcome to the file `--result` names, where it names one.
 * Gives the message for a file that cannot be written, or undefined.
 */
function writeResult(file: string | undefined, outcome: LaunchOutcome): string | undefined {
  if (file === undefined) return undefined;
  try {
    fs.writeFileSync(file, JSON.stringify(outcome) + "\n");
    return undefined;
  } catch (e) {
    return `cannot write the result to ${file}: ${e instanceof Error ? e.message : String(e)}`;
  }
}

/** A refusal before the launch starts, in the form of the launcher's own: no line, and the end `refused`. */
const refusedOutcome = (findings: readonly string[]): LaunchOutcome => ({ lines: [], linesBeforePhase: [], end: { kind: "refused", reason: findings[0] ?? "refused", findings: [...findings] } });

/**
 * Runs the entry on the arguments, as the command `name`, such as
 * `npm run allegro`. Exits with the entry's exit code.
 */
export async function main(argv: readonly string[], name: string, byDefault: Language = DEFAULT_LANGUAGE): Promise<void> {
  if (argv.length === 0) {
    process.stderr.write(`${usage(name)}\n${NO_PROMPT}\n`);
    process.exit(2);
  }
  const command = (COMMANDS as readonly string[]).includes(argv[0]) ? (argv[0] as Command) : undefined;
  const { rest: unshown, shown } = shownArguments(command === undefined ? argv : argv.slice(1), name);

  // From here on every refusal before the launch also writes the file `--result` names.
  const refuse: (findings: readonly string[]) => never = (findings) => {
    for (const f of findings) process.stderr.write(f + "\n");
    const unwritten = writeResult(shown.result, refusedOutcome(findings));
    if (unwritten !== undefined) process.stderr.write(unwritten + "\n");
    process.exit(1);
  };
  if (command !== undefined && unshown.includes("--phases"))
    refuse([`the command ${command} names the phases, so it takes no --phases: give --phases to the form with no command`]);

  const { rest: unread, language } = languageArgument(unshown, name);
  const { rest, inputs, later } = inputArguments(unread, name);
  const { file, commandLine } = terminalArguments(rest, usage(name));
  // A command sets the phases on the command line. A source that sets no input, or no later phase, leaves it to the sources below.
  const resolved = resolveOnTerminal(
    {
      ...commandLine,
      ...(command === undefined ? {} : { phases: [command] }),
      ...(Object.keys(inputs).length === 0 ? {} : { inputs }),
      ...(later.length === 0 ? {} : { later }),
      ...(language === undefined ? {} : { language }),
    },
    projectSettings(file, refuse),
    refuse,
    true,
    byDefault,
  );
  const checking = resolved.configuration.phases?.some((p) => p.check === true) === true;
  if (shown.untouched && !checking) refuse(["--untouched lists what a check did not go into, and the phases include no check"]);
  let text: string;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (e) {
    refuse([`cannot read ${file}: ${e instanceof Error ? e.message : String(e)}`]);
  }
  // The imported texts are read in the project's directory and nowhere else.
  const records = resolved.language === "standard" ? await readStandard(file, refuse) : readAllegretto(text, file, resolved.kernel, refuse);
  const { outcome, code, endLine } = await launchOnTerminal(records[records.length - 1], resolved, records.slice(0, -1));

  // What the command shows of the result, made from the result alone.
  const result = outcome.result;
  const checked = outcome.phases?.find((p) => p.result.untouched !== undefined)?.result;
  const out = (line: string): void => void process.stdout.write(line + "\n");
  const err = (line: string): void => void process.stderr.write(line + "\n");
  if (command === "check" && result !== undefined) {
    moduleLines(result).forEach(out);
    if (shown.claims) claimLines(result).forEach(out);
    if (shown.untouched) untouchedLines(result).forEach(out);
  }
  if (endLine !== undefined) err(endLine);
  if (command !== "check") {
    if (shown.summary && result !== undefined) moduleLines(result).forEach(err);
    if (shown.claims && result !== undefined) claimLines(result).forEach(err);
    if (shown.untouched && checked !== undefined) untouchedLines(checked).forEach(err);
  }
  const unwritten = writeResult(shown.result, outcome);
  if (unwritten !== undefined) {
    err(unwritten);
    process.exit(Math.max(code, 1));
  }
  // As `npm run launch` ends: at once where the end is written, else when the host has nothing left to do.
  if (endLine !== undefined) process.exit(code);
  process.exitCode = code;
}

/** The records of an Allegretto text and the texts it imports, by the bootstrap's driver, as the saved programs' JSON, as `npm run launch` reads them. */
function readAllegretto(text: string, file: string, kernel: string, refuse: (findings: readonly string[]) => never): unknown[] {
  const r = drive(text, file, projectReader(file), kernelOf(kernel));
  if (!r.ok) refuse(r.findings.map(describeDriveFinding));
  return r.records.map((x) => JSON.parse(encode(x.program)) as unknown);
}

/**
 * The records of a text of the standard language, read by the engine, and
 * of the modules it imports, as the saved programs' JSON. The engine's
 * reader is imported here alone, so a text read as Allegretto does not
 * load it.
 */
async function readStandard(file: string, refuse: (findings: readonly string[]) => never): Promise<unknown[]> {
  const { describeEngineFinding, readByEngine } = await import("./engine-reader.js");
  const r = readByEngine(file, projectReader(file));
  if (!r.ok) refuse(r.findings.map(describeEngineFinding));
  return r.records.map((x) => JSON.parse(encode(x.program)) as unknown);
}

/** The settings of the project's file beside the text, where there is one; a finding of it is refused. */
function projectSettings(file: string, refuse: (findings: readonly string[]) => never): Settings | undefined {
  const project = path.join(path.dirname(file), PROJECT_FILE);
  if (!fs.existsSync(project)) return undefined;
  const r = readProjectFile(project, fs.readFileSync(project, "utf8"));
  if (!r.ok) refuse(r.findings);
  return r.settings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname))
  await main(process.argv.slice(2), "npm run allegro");
