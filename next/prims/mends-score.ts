// The score of the five mends: how many of the tests of
// next/prims/mends.test.ts hold. A test there is marked to do until its mend
// is made, so the suite does not count it; this command does.
//
// Whose: the kernel stream (lane R). Chunk A0 of
// docs/plans/harness-decided-trials.md; outside the trial's boundary.
//
//   npx tsx next/prims/mends-score.ts
//
// The fifth mend has a second half no test of the suite can hold, for its
// time: that every definition agrees on the long texts. That is the command
// `npx tsx next/prims/reference-score.ts`, which checks every list.

import { spawnSync } from "node:child_process";

const r = spawnSync(process.execPath, ["--import", "tsx", "--test", "--test-reporter=tap", "next/prims/mends.test.ts"], { encoding: "utf8" });
const lines = r.stdout.split("\n").filter((l) => /^(not ok|ok) \d+ - /.test(l));
let held = 0;
for (const l of lines) {
  const ok = l.startsWith("ok ");
  if (ok) held++;
  console.log(`${ok ? "holds  " : "to do  "} ${l.replace(/^(not ok|ok) \d+ - /, "").replace(/ # TODO.*$/, "")}`);
}
console.log(`mends: ${held} of ${lines.length} hold`);
if (lines.length === 0) {
  console.log(r.stdout.slice(0, 2000) + r.stderr.slice(0, 2000));
  process.exit(1);
}
