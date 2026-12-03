// The score of the reference definitions: how many of the shipped pure
// primitives have a definition that agrees with the host code on every
// argument list, on both kernels.
//
// Whose: the kernel stream (lane R). Chunk T0 of
// docs/plans/reference-definitions-trial.md; outside the trial's boundary.
//
//   npx tsx next/prims/reference-score.ts            every list
//   npx tsx next/prims/reference-score.ts --sample   the suite's sample
//
// It ends with status 1 where a definition written does not agree.

import { score } from "./reference.js";

const s = score(!process.argv.includes("--sample"));
for (const [name, findings] of Object.entries(s.findings)) {
  console.log(`${name}: does not agree`);
  for (const f of findings) console.log(`  ${f}`);
}
const unseen = Object.entries(s.unseen);
if (unseen.length > 0) console.log(`checked on the machine kernel only, and not seen by the reference kernel: ${unseen.map(([n, c]) => `${n} ${c}`).join(", ")} list(s)`);
console.log(`reference definitions: ${s.agree.length} of ${s.total} agree · ${s.defined.length} written · ${s.total - s.defined.length} not written`);
if (s.agree.length !== s.defined.length) process.exit(1);
