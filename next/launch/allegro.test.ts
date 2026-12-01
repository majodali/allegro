// Tests of the entry `allegro` end to end (B-196 (the rebuild's
// acceptance side), chunk Q14 (the commands), part 1):
// next/launch/allegro.ts, and `npm run allegretto`, another name for it
// (next/launch/allegretto.ts). Each spawns the entry on small texts in a
// temporary directory and reads its stdout, its stderr and its exit code.
// Each passes `--kernel` with the variant in use
// (next/launch/kernel-variant.ts), so the file runs on the machine under
// `npm run test:next` and on the reference where
// next/launch/reference-run.ts loads it. Each asserts what must be
// present, never a step count. The lines made from a result are tested in
// next/launch/present.test.ts.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { drive } from "../bootstrap/driver.js";
import { encode } from "../kernel/saved-program.js";
import { kernelOf, usedVariant } from "./kernel-variant.js";
import { launch, type LaunchOutcome } from "./launcher.js";
import { projectReader } from "./node-files.js";
import { resolveOnTerminal, runTarget, terminalReport, testTarget } from "./terminal.js";
import { findingMessage, shippedChecks } from "./checks.js";
import { NO_PROMPT } from "./allegro.js";

const here = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(here, "../..");

/** tsx, found from this file, so a command spawned in another directory finds it too. */
const TSX = import.meta.resolve("tsx");

/** Runs the entry with these arguments and then `--kernel` with the variant in use, from `cwd`. */
function allegro(args: readonly string[], options: { entry?: "allegro.ts" | "allegretto.ts"; cwd?: string; kernelFirst?: boolean } = {}) {
  const kernel = ["--kernel", usedVariant()];
  const all = options.kernelFirst === true ? [...kernel, ...args] : [...args, ...kernel];
  return spawnSync(process.execPath, ["--import", TSX, path.join(here, options.entry ?? "allegro.ts"), ...all], { cwd: options.cwd ?? ROOT, encoding: "utf8", timeout: 30000 });
}
/** stdout, stderr and the exit code, as one value to compare. */
const seen = (r: ReturnType<typeof allegro>): [string, string, number | null] => [r.stdout, r.stderr, r.status];

/** A temporary directory with these texts in it, each `<name>.alg`; removed after `body`. */
function withTexts(texts: { readonly [name: string]: string }, body: (file: (name: string) => string, dir: string) => void | Promise<void>): Promise<void> | void {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "allegro-entry-"));
  for (const [name, text] of Object.entries(texts)) fs.writeFileSync(path.join(dir, `${name}.alg`), text);
  const done = () => fs.rmSync(dir, { recursive: true, force: true });
  try {
    const r = body((name) => path.join(dir, `${name}.alg`), dir);
    if (r instanceof Promise) return r.finally(done);
    done();
  } catch (e) {
    done();
    throw e;
  }
}

const PRINTS = 'capability output\noutput.write("hello")\nclaim(1 + 1 == 2)\n';
const UNCALLED = 'capability output\nunused(n) => claim(1 == 2)\noutput.write("hello")\n';
const WAITS = "capability output\ninput n\nclaim(n == 1)\n";
const TESTS = 'capability output\nexport passes() => claim(1 == 1)\nexport fails() =>\n  output.write("trace")\n  claim(1 == 2)\n';

test("allegro <file> and allegro run print the program's output and nothing more", () =>
  withTexts({ prints: PRINTS }, (file) => {
    assert.deepEqual(seen(allegro([file("prints")])), ["hello\n", "", 0]);
    assert.deepEqual(seen(allegro(["run", file("prints")])), ["hello\n", "", 0]);
  }));

test("allegro check: the modules' lines on stdout; a claim refuted in a function nothing calls ends it refuted, the finding and the end on stderr", () =>
  withTexts({ uncalled: UNCALLED }, (file) => {
    const f = file("uncalled");
    assert.deepEqual(seen(allegro(["check", f])), [
      `refuted   ${f}   2 claims: 1 refuted, 1 waiting\n`,
      `${f}:2:14: error: a claim of the broader analysis is refuted: a claim that is not true\nrefuted: a claim that is not true\n`,
      1,
    ]);
  }));

test("allegro check completes with a claim that waits: the module is undecided, and the claim counted waiting", () =>
  withTexts({ waits: WAITS }, (file) => {
    assert.deepEqual(seen(allegro(["check", file("waits")])), [`undecided   ${file("waits")}   1 claim: 1 waiting\n`, "", 0]);
  }));

test("allegro test: the tests' lines, a failing test's message with its place, and exit 1", () =>
  withTexts({ tests: TESTS }, (file) => {
    assert.deepEqual(seen(allegro(["test", file("tests")])), [
      "test passes: passed\ntest fails: refuted: a claim that is not true\n  trace\ntests: 1 passed, 1 failed\n",
      `${file("tests")}:5:3: error: test fails: a claim that is not true\n`,
      1,
    ]);
  }));

test("the bare form applies the project's phases: allegro.json's, then the command line's --phases over them; it prints what it printed before", () =>
  withTexts({ uncalled: UNCALLED, tests: TESTS }, (file, dir) => {
    const refutedEnd = `${file("uncalled")}:2:14: error: a claim of the broader analysis is refuted: a claim that is not true\nrefuted: a claim that is not true\n`;
    assert.deepEqual(seen(allegro([file("uncalled")])), ["hello\n", "", 0], "with no phases set, run");
    assert.deepEqual(seen(allegro([file("uncalled"), "--phases", "check"])), ["", refutedEnd, 1], "no modules' lines with --phases");
    fs.writeFileSync(path.join(dir, "allegro.json"), JSON.stringify({ phases: ["check"] }));
    assert.deepEqual(seen(allegro([file("uncalled")])), ["", refutedEnd, 1], "the project's phases");
    assert.deepEqual(seen(allegro([file("uncalled"), "--phases", "run"])), ["hello\n", "", 0], "the command line's over the file's");
    assert.deepEqual(seen(allegro(["run", file("uncalled")])), ["hello\n", "", 0], "a command over the file's");
    assert.equal(allegro(["test", file("tests")]).stdout, "test passes: passed\ntest fails: refuted: a claim that is not true\n  trace\ntests: 1 passed, 1 failed\n");
  }));

test("a command with --phases is refused before anything is evaluated, with one message, and exits 1", () =>
  withTexts({ prints: PRINTS }, (file) => {
    for (const command of ["run", "check", "test"])
      assert.deepEqual(seen(allegro([command, file("prints"), "--phases", "run"])), ["", `the command ${command} names the phases, so it takes no --phases: give --phases to the form with no command\n`, 1], command);
  }));

test("a text named as a command is read with a path; the name alone is the command", () =>
  withTexts({}, (_file, dir) => {
    fs.writeFileSync(path.join(dir, "check"), PRINTS);
    assert.deepEqual(seen(allegro(["./check"], { cwd: dir })), ["hello\n", "", 0], "./check is the text, run");
    const alone = allegro(["check"], { cwd: dir });
    assert.equal(alone.status, 1, "check alone is the command, with no file");
    assert.match(alone.stderr, /^usage: npm run allegro -- /);
    assert.deepEqual(seen(allegro(["run", "./check"], { cwd: dir })), ["hello\n", "", 0]);
  }));

test("with no argument it writes the usage and that the prompt is not built yet, and exits 2; flags with no file are a usage error", () => {
  const none = spawnSync(process.execPath, ["--import", "tsx", path.join(here, "allegro.ts")], { cwd: ROOT, encoding: "utf8", timeout: 30000 });
  assert.equal(none.stdout, "");
  assert.match(none.stderr, /^usage: npm run allegro -- <file\.alg> /);
  assert.match(none.stderr, /\n {7}npm run allegro -- run\|check\|test <file\.alg> /);
  assert.ok(none.stderr.endsWith(`\n${NO_PROMPT}\n`), none.stderr);
  assert.equal(none.status, 2);
  const flags = allegro([]);
  assert.equal(flags.status, 1);
  assert.match(flags.stderr, /^usage: npm run allegro -- /);
});

test("--claims, --untouched and --summary under check: the claims and what was not gone into on stdout after the modules' lines", () =>
  withTexts({ four: 'capability output\nf(n) => n + 1\nunused(n) => claim(n == 2)\nx = 3 + 4\nclaim(f(1) == 2)\n' }, (file) => {
    const f = file("four");
    const r = allegro(["check", f, "--claims", "--untouched", "--summary"]);
    assert.equal(r.stderr, "", "a claim that waits is no finding by default, and --summary adds nothing to check");
    assert.equal(r.status, 0);
    const lines = r.stdout.split("\n").slice(0, -1);
    assert.match(lines[0], new RegExp(`^undecided   ${f.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}   \\d+ claims: .*1 waiting.*\\d+ decided$`));
    assert.ok(lines.includes(`${f}:5:1: decided (as written)`), JSON.stringify(lines));
    assert.ok(lines.includes(`${f}:3:14: waiting (broader)`), JSON.stringify(lines));
    assert.ok(lines.includes(`${f}:4:5: binding`), JSON.stringify(lines));
    // The claims' lines come before what was not gone into.
    assert.ok(lines.indexOf(`${f}:5:1: decided (as written)`) < lines.indexOf(`${f}:4:5: binding`));
    // Without the flags, the modules' lines alone.
    assert.deepEqual(allegro(["check", f]).stdout.split("\n").slice(0, -1), [lines[0]]);
  }));

test("--claims, --untouched and --summary under run: the output alone on stdout, and the lines on stderr after the launch", () =>
  withTexts({ prints: PRINTS }, (file) => {
    const f = file("prints");
    const summary = allegro(["run", f, "--summary"]);
    assert.deepEqual(seen(summary), ["hello\n", `decided   ${f}   2 claims\n`, 0]);
    const claims = allegro([f, "--claims"]);
    assert.deepEqual(seen(claims), ["hello\n", `${f}:2:1: decided\n${f}:3:1: decided\n`, 0]);
    const both = allegro([f, "--summary", "--claims"]);
    assert.deepEqual(seen(both), ["hello\n", `decided   ${f}   2 claims\n${f}:2:1: decided\n${f}:3:1: decided\n`, 0]);
    // The end comes first on stderr, the lines after it.
    const refuted = allegro([f, "--steps", "0", "--summary"]);
    assert.equal(refuted.status, 1);
    assert.match(refuted.stderr, /^limit: the step budget of 0 ran out\n/);
  }));

test("--untouched with no check in the phases is a finding: one line, exit 1, nothing launched; with check,run it lists the check's", () =>
  withTexts({ prints: PRINTS, unread: 'capability output\nx = 3 + 4\noutput.write("hello")\n' }, (file) => {
    const finding = "--untouched lists what a check did not go into, and the phases include no check\n";
    assert.deepEqual(seen(allegro(["run", file("prints"), "--untouched"])), ["", finding, 1]);
    assert.deepEqual(seen(allegro([file("prints"), "--untouched"])), ["", finding, 1]);
    assert.deepEqual(seen(allegro(["test", file("prints"), "--untouched"])), ["", finding, 1]);
    const checkRun = allegro([file("unread"), "--phases", "check,run", "--untouched"]);
    assert.equal(checkRun.stdout, "hello\n");
    assert.match(checkRun.stderr, new RegExp(`(^|\\n)${file("unread").replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}:2:5: binding\\n`));
    assert.equal(checkRun.status, 0);
  }));

/**
 * The outcome the launcher returns, in this process, for the same text and
 * phases as the entry launches: the same records, configuration, sources,
 * target and checks.
 */
async function launchedHere(file: string, phases?: readonly string[]): Promise<LaunchOutcome> {
  const resolved = resolveOnTerminal({ kernel: usedVariant(), ...(phases === undefined ? {} : { phases }) });
  const r = drive(fs.readFileSync(file, "utf8"), file, projectReader(file), kernelOf(resolved.kernel));
  assert.ok(r.ok);
  const records = r.records.map((x) => JSON.parse(encode(x.program)) as unknown);
  const reported = terminalReport(() => {});
  const testing = resolved.configuration.phases?.some((p) => p.test === true) === true;
  return launch({
    createKernel: kernelOf(resolved.kernel),
    program: records[records.length - 1],
    imports: records.slice(0, -1),
    configuration: resolved.configuration,
    sources: resolved.sources,
    target: testing ? testTarget(reported.sink) : runTarget(reported.sink),
    checks: shippedChecks(resolved.check),
    onFindings: (findings) => findings.forEach((f) => reported.sink.message(findingMessage(f))),
  });
}

test("--result writes the whole outcome as JSON, equal to what the launcher returns: for a run, a check and a test phase", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "allegro-result-"));
  try {
    for (const [name, text, command] of [["prints", PRINTS, "run"], ["uncalled", UNCALLED, "check"], ["tests", TESTS, "test"]] as const) {
      const file = path.join(dir, `${name}.alg`);
      fs.writeFileSync(file, text);
      const out = path.join(dir, `${name}.json`);
      const r = allegro([command, file, "--result", out]);
      const written = JSON.parse(fs.readFileSync(out, "utf8")) as LaunchOutcome;
      assert.deepEqual(written, await launchedHere(file, [command]), name);
      assert.deepEqual(written.lines, command === "run" ? r.stdout.split("\n").slice(0, -1) : written.lines, name);
      assert.ok(written.result !== undefined && written.phases !== undefined && written.phases.length > 0, name);
      if (command === "test") assert.deepEqual(written.tests?.tests.map((t) => t.name), ["passes", "fails"]);
      if (command === "check") assert.ok(written.result?.broader !== undefined && written.result.untouched !== undefined);
    }
    // The bare form too, under the project's default phases.
    const bare = path.join(dir, "bare.json");
    allegro([path.join(dir, "prints.alg"), "--result", bare]);
    assert.deepEqual(JSON.parse(fs.readFileSync(bare, "utf8")), await launchedHere(path.join(dir, "prints.alg")));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("--result where the launch is refused before it starts: the launcher's refusal as it returns it, and a refusal of the text, the configuration or the entry as its findings", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "allegro-result-"));
  try {
    const declares = path.join(dir, "declares.alg");
    fs.writeFileSync(declares, 'capability output\ncapability report\noutput.write("never")\n');
    const out = path.join(dir, "refused.json");
    const r = allegro(["run", declares, "--ceiling", "output", "--result", out]);
    assert.equal(r.status, 1);
    const written = JSON.parse(fs.readFileSync(out, "utf8")) as LaunchOutcome;
    assert.equal(written.end.kind, "refused");
    const resolved = resolveOnTerminal({ kernel: usedVariant(), phases: ["run"], ceiling: ["output"] });
    const d = drive(fs.readFileSync(declares, "utf8"), declares, projectReader(declares), kernelOf(resolved.kernel));
    assert.ok(d.ok);
    const returned = await launch({ createKernel: kernelOf(resolved.kernel), program: JSON.parse(encode(d.records[0].program)), configuration: resolved.configuration, sources: resolved.sources, target: runTarget(terminalReport(() => {}).sink) });
    assert.deepEqual(written, returned);
    // A text the reader refuses: the driver's findings, as the entry writes them to stderr.
    const unread = path.join(dir, "unread.alg");
    fs.writeFileSync(unread, "capability output\noutput.write(\n");
    const u = allegro([unread, "--result", out]);
    assert.equal(u.status, 1);
    const unreadWritten = JSON.parse(fs.readFileSync(out, "utf8")) as LaunchOutcome;
    assert.ok(unreadWritten.end.kind === "refused");
    assert.equal(unreadWritten.end.findings.map((f) => f + "\n").join(""), u.stderr, "the findings as written to stderr");
    assert.deepEqual(unreadWritten, { lines: [], linesBeforePhase: [], end: { kind: "refused", reason: unreadWritten.end.findings[0], findings: unreadWritten.end.findings } });
    // A finding of the configuration, and one of the entry.
    for (const args of [[declares, "--phases", "run,check"], ["check", declares, "--phases", "check"], ["run", declares, "--untouched"]]) {
      const c = allegro([...args, "--result", out]);
      assert.equal(c.status, 1, args.join(" "));
      const lines = c.stderr.split("\n").slice(0, -1);
      assert.deepEqual(JSON.parse(fs.readFileSync(out, "utf8")), { lines: [], linesBeforePhase: [], end: { kind: "refused", reason: lines[0], findings: lines } }, args.join(" "));
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("--result to a path that cannot be written: one message after the launch, and exit 1", () =>
  withTexts({ prints: PRINTS }, (file, dir) => {
    const out = path.join(dir, "no-such-directory", "result.json");
    const r = allegro([file("prints"), "--result", out]);
    assert.equal(r.stdout, "hello\n", "the launch ran");
    assert.match(r.stderr, new RegExp(`^cannot write the result to ${out.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}: `));
    assert.equal(r.stderr.split("\n").length, 2, "one message");
    assert.equal(r.status, 1);
    const noFile = allegro([file("prints"), "--result"], { kernelFirst: true });
    assert.equal(noFile.status, 1);
    assert.match(noFile.stderr, /^--result takes the file the outcome is written to\nusage: npm run allegro -- /);
  }));

test("npm run allegretto is another name for it: the same text runs alike under both names, and the usage names the command run", () =>
  withTexts({ prints: PRINTS, uncalled: UNCALLED, tests: TESTS }, (file) => {
    for (const args of [[file("prints")], ["check", file("uncalled")], [file("uncalled"), "--phases", "check"], ["test", file("tests")], [file("prints"), "--summary"]]) {
      const a = allegro(args);
      const b = allegro(args, { entry: "allegretto.ts" });
      assert.deepEqual(seen(b), seen(a), args.join(" "));
    }
    const usage = allegro([file("prints"), "--later", "a"], { entry: "allegretto.ts" });
    assert.match(usage.stderr, /^--later a: no = between the input's name and its value\nusage: npm run allegretto -- <file\.alg> /);
    const none = spawnSync(process.execPath, ["--import", "tsx", path.join(here, "allegretto.ts")], { cwd: ROOT, encoding: "utf8", timeout: 30000 });
    assert.equal(none.status, 2);
    assert.match(none.stderr, /^usage: npm run allegretto -- /);
  }));
