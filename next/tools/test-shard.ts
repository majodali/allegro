// `npm run test:next:shard -- <i>/<n>` (B-196 (the rebuild's acceptance
// side)): one share of the new tree's tests, so that CI runs `npm run
// test:next` as n jobs side by side (.github/workflows/ci.yml). The kernel
// stream asked for the split in its PR #484, by the maintainer's word of
// 2026-12-08: the one step took 20 of a run's 23 minutes.
//
//   npx tsx next/tools/test-shard.ts 2/4      runs the second share of four
//   npx tsx next/tools/test-shard.ts --list 4 prints each share: its files
//                                             and the seconds they are
//                                             expected to take
//
// The shares. Every file under `next/` whose name ends `.test.ts` is in
// exactly one share, whatever n is: the files `npm run test:next` runs, no
// more and no fewer (next/tools/test-shard.test.ts holds that). So the n
// jobs together are the one command.
//
// The balance. `next/tools/test-times.json` says how many seconds each
// file took when it was last measured. The files are dealt heaviest first,
// each to the share that is lightest so far. A file the measure does not
// name counts as the median of those it names. The measure only balances:
// a stale or missing one makes the shares uneven and nothing else. Measure
// again with the reporter of next/tools/test-times-reporter.mjs.
//
// A share is run as `npm run test:next` runs the whole: `node --import ./next/tools/ts-run.mjs
// --test <files>`, from the repository's root, and this command exits with
// its code. After the run it prints the seconds each of its files took, as
// JSON, so a CI job's log holds the measure of that job's machine: the
// four logs of one run, put together, are a new
// `next/tools/test-times.json`.

import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

/** The repository's root. */
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
/** Where the measured seconds of each test file are kept. */
export const TIMES_PATH = "next/tools/test-times.json";
/** The reporter that writes each file's seconds. */
export const REPORTER_PATH = "next/tools/test-times-reporter.mjs";
/** The line a run of a share prints before the seconds of its files. */
export const SECONDS_LINE = "seconds by test file, share";

/** Every test file of the new tree, by its path from the root, sorted: what the pattern of `npm run test:next` names. */
export function testFiles(root: string = ROOT): string[] {
  const found: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (entry.name !== "node_modules") walk(rel);
      } else if (entry.name.endsWith(".test.ts")) found.push(rel);
    }
  };
  walk("next");
  return found.sort();
}

/** The measured seconds of each file, or none where there is no measure or the file is empty. */
export function readTimes(root: string = ROOT): Readonly<Record<string, number>> {
  const file = path.join(root, TIMES_PATH);
  // An empty file is no measure: the reporter empties the file while a measuring run is under way.
  const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  return text.trim() === "" ? {} : (JSON.parse(text) as Record<string, number>);
}

/** The seconds a file counts for: its measure, or the median of the measures of the files given where it has none. */
export function weights(files: readonly string[], times: Readonly<Record<string, number>>): Map<string, number> {
  const known = files.filter((f) => Object.hasOwn(times, f)).map((f) => times[f]).sort((a, b) => a - b);
  const median = known.length === 0 ? 1 : known[Math.floor(known.length / 2)];
  return new Map(files.map((f) => [f, Object.hasOwn(times, f) ? times[f] : median] as const));
}

/**
 * The files dealt into n shares: heaviest first, each to the share that is
 * lightest so far, the first of them where two are equal. Every file is in
 * exactly one share. Each share is sorted by name.
 */
export function shares(files: readonly string[], times: Readonly<Record<string, number>>, n: number): string[][] {
  if (!Number.isInteger(n) || n < 1) throw new Error(`the number of shares is ${n}, which is no count`);
  const weight = weights(files, times);
  const dealt: { files: string[]; seconds: number }[] = Array.from({ length: n }, () => ({ files: [], seconds: 0 }));
  const order = [...files].sort((a, b) => weight.get(b)! - weight.get(a)! || (a < b ? -1 : a > b ? 1 : 0));
  for (const f of order) {
    const lightest = dealt.reduce((best, s) => (s.seconds < best.seconds ? s : best), dealt[0]);
    lightest.files.push(f);
    lightest.seconds += weight.get(f)!;
  }
  return dealt.map((s) => s.files.sort());
}

/** Reads `<i>/<n>`: the share's number from 1 and the count of shares. */
export function shareArgument(arg: string): { share: number; of: number } | undefined {
  const m = /^(\d+)\/(\d+)$/.exec(arg);
  if (m === null) return undefined;
  const [share, of] = [Number(m[1]), Number(m[2])];
  return share >= 1 && share <= of ? { share, of } : undefined;
}

const USAGE = "usage: npm run test:next:shard -- <i>/<n>   (the share i of n), or -- --list <n>";

if (process.argv[1] !== undefined && import.meta.url === new URL(`file://${fs.realpathSync(process.argv[1])}`).href) {
  const args = process.argv.slice(2);
  const files = testFiles();
  const times = readTimes();
  if (args[0] === "--list" && /^\d+$/.test(args[1] ?? "") && Number(args[1]) >= 1 && args.length === 2) {
    const weight = weights(files, times);
    shares(files, times, Number(args[1])).forEach((share, i) => {
      console.log(`share ${i + 1} of ${args[1]}: ${share.length} file(s), ${Math.round(share.reduce((s, f) => s + weight.get(f)!, 0))} s measured`);
      for (const f of share) console.log(`  ${f}  ${Object.hasOwn(times, f) ? `${times[f]} s` : "not measured"}`);
    });
  } else {
    const asked = args.length === 1 ? shareArgument(args[0]) : undefined;
    if (asked === undefined) {
      console.error(USAGE);
      process.exit(2);
    }
    const share = shares(files, times, asked.of)[asked.share - 1];
    console.error(`share ${asked.share} of ${asked.of}: ${share.length} of ${files.length} test file(s)`);
    if (share.length === 0) process.exit(0);
    // The tests are reported as `node --test` reports them by default, and each file's seconds are written
    // beside, by the reporter the measure is taken with, and shown after the run.
    const seconds = path.join(os.tmpdir(), `allegro-test-seconds-${process.pid}.json`);
    const ran = spawnSync(
      process.execPath,
      [
        "--import", "./next/tools/ts-run.mjs", "--test",
        "--test-reporter", process.stdout.isTTY ? "spec" : "tap", "--test-reporter-destination", "stdout",
        "--test-reporter", `./${REPORTER_PATH}`, "--test-reporter-destination", seconds,
        ...share,
      ],
      { cwd: ROOT, stdio: "inherit" },
    );
    if (fs.existsSync(seconds)) {
      console.error(`${SECONDS_LINE} ${asked.share} of ${asked.of}:`);
      console.error(fs.readFileSync(seconds, "utf8").trimEnd());
      fs.rmSync(seconds);
    }
    process.exit(ran.status ?? 1);
  }
}
