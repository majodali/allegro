# Allegro — session bootstrap

## Methodology — binding

This project follows majodali/methodology v1.6.0 as declared in
`docs/classification.md`. That file strictly defines this project's
document lifecycles and workflows. Read it before any work; nothing
in this file or under `.claude/` overrides it.

Classification: C2 / S0 / language-tool-platform / static-site
Deviations: D-2 (merge-on-green streams), D-3 (one session, no
lanes), D-4 (the pull request is the record) —
`docs/classification.md` §Deviation register

Everything authoritative lives under `docs/` (K-001). This file only
bootstraps a session: commands, invariants, pointers. A reader who
ignores it entirely misses nothing authoritative.

## Reporting and writing — cached from W-008; do not edit here

Reports to the human owner carry four parts, in this order:

1. **Asks** — the decisions and actions requested of the reader.
2. **What is already covered** — the parts of the deliverable that
   encode decisions the conversation already settled.
3. **What changed** — the parts that are new, each with a named
   pointer into the deliverable and what to review there.
4. **Terms introduced** — each term the report or its deliverable
   uses with a meaning that neither the methodology vocabulary nor
   the project's vocabulary defines, with one sentence giving its
   meaning. The asks request its ratification or striking.

State an empty part; never drop it. In the parts' order: "No asks",
"We already covered everything in the document", "The content is all
new", "No terms introduced".

Lead with the outcome or the decision needed, never with the process
that produced it. Write short, direct sentences, one idea each. Cut
clauses that add tone but not content: dramatic accumulation,
aphorism, suspense. Name every identifier you cite.

Authority: majodali/methodology W-008 (reports map their
deliverables), the P- rules, and its style guide. This block is a
cache — amend it upstream, never here.

## Documentation map (read first)

- **Vision, thesis, design principles:** `docs/book/vision.md` (Tier 0 — never edit without maintainer sign-off)
- **Process, lifecycle, quality guidelines, agent rules:** `docs/book/process.md` (Tier 0)
- **Classification & binding:** `docs/classification.md`
- **The ruled decisions:** `docs/ruled-decisions.md` — 256 decisions in six parts; each names its state and the unit under `next/` that realises it. The one home for what is decided
- **Earlier decisions (D1–D51 and the rulings of that era):** `docs/decisions.md`
- **Reading order (the book):** `docs/reading-order.json` is the order; `docs/book/README.md` is the table of contents. A document may define a term using only terms defined earlier; a term's definition site carries a `def-` anchor and every other first use links to it
- **Plans:** `docs/plans/` — read `README.md` (manifest) first. `rebuild.md` is the program and its nine milestones; `rebuild-acceptance.md` is the acceptance side; `clean-up.md` is the clean-up in progress
- **What's next:** `docs/backlog.md`
- **The book's chapters on the new tree:** `docs/book/kernel/specializer.md`, `docs/book/standard/types.md`. Other chapters hold the design; where one still gives an account of the tree at the tag `present-tree`, `docs/plans/clean-up.md` §14 cuts it

## Build, run, test

```bash
npm run build:next                  # make the records the commands and tests start
                                    #   from (dist/next-built/, ~3 min); run it after
                                    #   a change to a text under next/ext/ or to what
                                    #   makes a record
npm run test:next                   # every test under next/ (minutes; CI runs it
                                    #   in ten shares)
node --import ./next/tools/ts-run.mjs --test <files>   # chosen test files
npm run test:next:reference         # the tests on the reference kernel
npm run typecheck:next              # the typecheck, one project per next/<dir>
npm run lint:decisions              # docs/ruled-decisions.md is well formed and
                                    #   every unit it names exists
npm run lint:corpus                 # the acceptance corpus is consistent
npm run harness:next                # the Allegretto programs of the corpus on the
                                    #   kernel, cases realised per milestone (~10 s)
npm run allegro -- run|check|test <file.alg>           # run a text
npm run launch                      # run a saved program
npm run emit                        # the bootstrap's emitter
npm run bench:next                  # time the kernel on the speed programs
npm run measure                     # what the code under next/ measures: lines, long
                                    #   functions, repeats, spare exports, casts (not a gate)
npx tsx next/ext/reading-score.ts --keep               # regenerate the kept
                                    #   readings after a change to a library text
npm run lint:docs:check             # anchored links resolve, no forward reference
                                    #   in the reading order, bare identifiers at or
                                    #   below scripts/doc-lint-baseline.json
npx tsx scripts/doc-ref-lint.ts     # every mention of a docs/ path resolves
npm run lint:ir                     # every *.ir.md passes the methodology's IR
                                    #   checks ($MTOOL_HOME or
                                    #   ../majodali/methodology-tools)
```

CI is the gate (`.github/workflows/ci.yml`): the document lints, the
records, the tests in ten shares, the typecheck, the reference kernel,
the decision map and the corpus. Locally, run the test files a change
touches, the typecheck and the lints.

## What Allegro is

A programmable language platform: **Allegretto** (the base notation
on a small kernel) → **Allegro Standard** (the typed language, built
as extensions) → **Vivace** (domain models). The defining bet:
provability and safety by evaluation, with every claim resolving to a
visible strength — `docs/book/vision.md` §1–§2.

## The tree

- `next/kernel/` — the kernel: values, the walk, hashing, saved programs; a reference variant and a machine variant behind one interface
- `next/prims/` — the primitives
- `next/bootstrap/` — the first notation's reader and emitter. `grammar2/` holds the three files of the earlier parser engine it reads with; they go at milestone 8, when the engine written in Allegro replaces them
- `next/ext/` — the extensions, written in Allegro (`.alg`): the rules, the readers, the standard language; and the host code that loads and builds them
- `next/launch/` — the commands and the capabilities a launch hands a program
- `next/corpus/` — the acceptance corpus: `cases.json`, the pinned programs under `programs/`, the Allegretto programs that realise cases under `allegretto/`, the harness, the speed programs
- `next/models/`, `next/trace/`, `next/tools/` — model specifications, the trace observer, the tools named above
- `scripts/` — the document lints

The implementation this tree replaces is at the tag `present-tree`.
A test case of the corpus names its module there.

## Conventions & invariants

- ESM throughout: `"type": "module"`, `"module": "nodenext"`, all
  imports use `.js` extensions.
- Typecheck with `npm run typecheck:next`, never `npx tsc`: npx
  resolves through `node_modules/.bin`, where any package shipping a
  `tsc` bin shadows the gate's compiler.
- A decision is built from `docs/ruled-decisions.md`. Its `State`
  and `Unit` lines change in the pull request that builds it.
- Strict forms: handle the forms that are ruled, refuse every other
  with an exception, and hold a test for each form handled.
- A change to a library text under `next/ext/` changes the records
  and the kept readings: rebuild, regenerate, and commit the readings.
- The corpus is its own source. A case's id, kind, file, line,
  expect, module and name are fixed. Tests are append-only in spirit:
  never remove or weaken a test condition or a pin without stating it
  on the pull request.
- A ratchet baseline lowers only in its own commit, made after the
  branch is up to date with `origin/main`
  (`scripts/doc-lint-baseline.json`).
- No temporary probe, debug switch or debug print is committed.
- Commit messages with backticks: write to a file, `git commit -F` —
  inline `-m` backticks get shell-expanded.

## Session contract

- Start here, follow pointers; read the plans manifest
  (`docs/plans/README.md`) before feature work and the ruled
  decisions an area rests on before changing it.
- One session holds the repository; lanes are suspended (deviation
  D-3, `docs/classification.md`). The pull request is the record
  (deviation D-4).
- One branch and one pull request at a time: a new branch waits for
  the merge. Before opening a pull request, fetch `origin/main` and
  bring the branch up to date.
- A pull request with no open ask merges on green. One the maintainer
  must read waits for their word.
- Tier-0 docs (`docs/book/vision.md`, `docs/book/process.md`) are
  never edited without explicit maintainer sign-off; surface
  conflicts, don't pick a side.
- This file changes only for commands, invariants and the tree's
  layout — never history, design rationale or status.

## Status pointers

- What's next → `docs/backlog.md`
- Active plans → `docs/plans/README.md`
- What is decided → `docs/ruled-decisions.md`
- Identifiers renamed, merged, removed or renumbered; chapters moved →
  `docs/book-changes.md` (removed identifiers are free for reuse)
