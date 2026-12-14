// Doc-reference lint (PROCESS §10): every root-anchored `docs/…`,
// `docs/plans/…`, `.claude/memory/…` (or bare `memory/…`) *.md path
// mentioned in a tracked markdown file must resolve. Dangling references
// are how this project lost its thesis document for months.
//
// Scope: tracked AND untracked-but-not-ignored *.md files, excluding
// `docs/plans/archive/` (history — its references are frozen) and
// node_modules. Glob-ish mentions (`docs/book/*.md`), ellipses
// (`docs/…`), and placeholders (`<layer>`) never match the path pattern,
// so prose stays lintable.
//
// Untracked files are IN SCOPE deliberately, matching the boundary lint's
// `productionSources()` (`src/boundary-tests.ts`), which made the same call
// for the same reason: a brand-new file has to be visible to the check
// BEFORE its first commit. Scanning tracked files only made a local run a
// false negative for exactly the case the lint exists to catch — a new doc
// citing a path that does not resolve — and pushed the failure to CI, one
// commit too late to be useful. (Found that way, 2026-08.)
//
// A document the clean-up removed (docs/plans/clean-up.md) is listed in
// `scripts/doc-ref-gone.json`. A reference to it is a reference to
// history and passes. A listed path that exists is a finding: the list
// names only what is gone.
//
// Run standalone: npx tsx scripts/doc-ref-lint.ts
// Also invoked as a test from src/test/tooling.ts.

import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

export interface DocRefFinding {
  file: string;
  line: number;
  ref: string;
}

const REF_PATTERNS = [
  // lookbehind excludes `docs/…` embedded in a longer path or URL
  // (e.g. `…methodology/blob/main/docs/vocabulary.md`) — only
  // root-anchored local references are tracked
  /(?<!\/)\bdocs\/[A-Za-z0-9_\-./]+\.md\b/g,
  /\.claude\/(?:plans|memory)\/[A-Za-z0-9_\-./]+\.md\b/g,
  // bare `memory/…` (a recurring stale form; canonical form is
  // `.claude/memory/…`) — lookbehind excludes the `.claude/memory` hits
  /(?<![\w./])memory\/[A-Za-z0-9_\-./]+\.md\b/g,
];

export function lintDocRefs(repoRoot: string): DocRefFinding[] {
  const tracked = execSync("git ls-files --cached --others --exclude-standard '*.md'", {
    cwd: repoRoot,
    encoding: "utf-8",
  })
    .split("\n")
    .filter(Boolean)
    .filter(
      (f) =>
        !f.startsWith("docs/plans/archive/") && !f.includes("node_modules")
    );

  const goneFile = path.join(repoRoot, "scripts/doc-ref-gone.json");
  const gone = new Set<string>(fs.existsSync(goneFile) ? (JSON.parse(fs.readFileSync(goneFile, "utf-8")) as { paths: string[] }).paths : []);

  const findings: DocRefFinding[] = [];
  for (const ref of gone) if (fs.existsSync(path.join(repoRoot, ref))) findings.push({ file: "scripts/doc-ref-gone.json", line: 0, ref });
  for (const file of tracked) {
    const lines = fs
      .readFileSync(path.join(repoRoot, file), "utf-8")
      .split("\n");
    lines.forEach((text, i) => {
      for (const pattern of REF_PATTERNS) {
        for (const m of text.matchAll(pattern)) {
          const ref = m[0];
          if (!gone.has(ref) && !fs.existsSync(path.join(repoRoot, ref))) {
            findings.push({ file, line: i + 1, ref });
          }
        }
      }
    });
  }
  return findings;
}

// Standalone CLI entry.
const isMain = process.argv[1] && process.argv[1].endsWith("doc-ref-lint.ts");
if (isMain) {
  const findings = lintDocRefs(process.cwd());
  if (findings.length === 0) {
    console.log("doc-ref-lint: all markdown doc references resolve");
  } else {
    console.error(`doc-ref-lint: ${findings.length} dangling reference(s):`);
    for (const f of findings) {
      console.error(`  ${f.file}:${f.line} → ${f.ref}`);
    }
    process.exit(1);
  }
}
