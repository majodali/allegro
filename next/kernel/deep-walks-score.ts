// The score of trial B: how many of the tests of
// next/kernel/deep-walks.test.ts and next/ext/deep-walks.test.ts hold. A test there is marked to do until
// its walk is mended, so the suite does not count it; this command does.
//
// Whose: the kernel stream (lane R). Chunk B0 of
// docs/plans/harness-decided-trials.md section 10; outside the trial's
// boundary.
//
//   npx tsx next/kernel/deep-walks-score.ts

import { spawnSync } from "node:child_process";

const r = spawnSync(process.execPath, ["--import", "tsx", "--test", "--test-reporter=tap", "next/kernel/deep-walks.test.ts", "next/ext/deep-walks.test.ts"], { encoding: "utf8" });
const lines = r.stdout.split("\n").filter((l) => /^(not ok|ok) \d+ - /.test(l));
let held = 0;
for (const l of lines) {
  const ok = l.startsWith("ok ");
  if (ok) held++;
  console.log(`${ok ? "holds  " : "to do  "} ${l.replace(/^(not ok|ok) \d+ - /, "").replace(/ # TODO.*$/, "")}`);
}
console.log(`deep walks: ${held} of ${lines.length} hold`);
if (lines.length === 0) {
  console.log(r.stdout.slice(0, 2000) + r.stderr.slice(0, 2000));
  process.exit(1);
}
