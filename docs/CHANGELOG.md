# Allegro — Changelog

> Tier 2. Append an entry per landed chunk (see `docs/PROCESS.md` §5).
> Each entry: what landed, key decisions, deviations from plan, test
> count.
>
> **Sections (B-162 (conflict-free status documents), 2026-10-30).**
> One section per stream, `## Stream <lane> — <name>`, created in the
> same PR as the stream's plan; the stream's entries go under its own
> heading, newest first, directly after the heading's intro line, so two
> streams never insert at the same place. Work outside any stream goes
> under `## Unstreamed`, newest first. Entries inside a section are
> `###`. Everything before the sections existed is under `## Record
> before streams` and keeps its original `##` entries, newest first; it
> is history and is not appended to. A new stream section goes directly
> above `## Unstreamed`: two streams created in the same hour conflict
> there once, at creation, and the second rebases.

## Stream S — the pre-stream arc

Plan `docs/plans/parallel-streams.md`; lane S; human-gated. Closed
2026-10-30 with all five chunks landed.

### 2026-10 — Ratchet baselines under concurrent merges; the arc closes (S5 (B-164))

B-164 (ratchet baselines under concurrent merges), chunk S5 of
`docs/plans/parallel-streams.md`, the last. The rule: a ratchet
baseline (`scripts/analyze/plane-baseline.json`,
`scripts/analyze/units-baseline.json`, `bench/load-baseline.json`,
`src/boundary-baseline.json`) lowers only in its own commit at the top
of the branch, made after the branch is up to date with `origin/main`
and the lint re-run on that tree — never in the commit that earns the
lowering — so the number was measured on main plus the branch and two
branches lowering the same file conflict at that commit and
re-measure. In `CLAUDE.md`'s invariant list and the backlog's "Status
documents under streams". `CLAUDE.md`'s binding block now names the
pinned methodology version, 1.6.0, and deviation D-2 (merge-on-green
streams); it had said 1.5.0 and no deviations. The lane table's row S
is marked complete and the plan closed: the five gaps of its §3 each
have a mechanism, and its outcome is checked by first use when two
streams run concurrently. The owner's branch-protection setting is
recorded in `docs/classification.md` once flipped. Docs only.

### 2026-10 — The lane manifest and its check (the pre-stream arc, S4 (B-163))

B-163 (the lane manifest and its check), chunk S4 of
`docs/plans/parallel-streams.md`. The lane table of `docs/backlog.md`
§"Parallel lanes" is now data: `scripts/analyze/lanes.json` carries each
lane's files as globs and the shared status documents of B-162
(conflict-free status documents) as exempt. `scripts/analyze/lane-lint.ts`
(`npm run lint:lanes`) refuses a pull request whose changed files fall
outside its lane: the lane comes from the first backlog id in the PR
title, looked up in the stream plans' headers, and the plan's `boundary`
narrows it; an id no stream plan reserves is unstreamed and reported,
not checked. The CI workflow runs it on pull requests only, with the
checkout at depth two so the merge commit's first parent gives exactly
the PR's files, and the title passed through `env`. The suite holds the
manifest consistent with the lane table and the stream plans, pins the
glob matcher's segment rules, and probes the check against a known-bad
file list before trusting it. Lanes A, C and D are declared from the
table's prose and refined when a stream plan opens in them; the
manifest notes that P and D share the evaluator and that overlap between
active streams is the coordinating service's check. Suite +3.

### 2026-10 — Conflict-free status documents (the pre-stream arc, S3)

B-162 (conflict-free status documents), chunk S3 of
`docs/plans/parallel-streams.md`. The three shared status documents now
have one insertion point per stream. This changelog has a section per
stream (the preamble states the rule); the two pre-stream entries moved
under `## Stream S`, the record before 2026-10-30 is frozen under its
own heading, and work outside a stream goes under `## Unstreamed`.
`docs/backlog.md` §"Parallel lanes" gains "Status documents under
streams": a stream edits only its own items and its lane row in the
backlog, only its own row in the plans manifest (a new row is appended
at the end of the table), and only its own section here; every branch
is brought up to date with `origin/main` before its merge, and the gate
re-runs when the update touched files outside `docs/`.
`CLAUDE.md`'s branch-practice bullet carries the same four sentences;
the stream-plan template tells a new stream to create its section and
its manifest row with its plan. Later the coordinating service appends
the changelog entry at merge from the PR's "What changed" part. Docs
only; doc lints at baseline.

### 2026-10 — The stream-plan document type (the pre-stream arc, S2)

B-166 (the stream-plan document type), chunk S2 of
`docs/plans/parallel-streams.md`. A stream plan now opens with a
machine-readable header — YAML front matter in a fixed subset — naming
`type`, `status`, `backlog`, `lane`, `merge`, `oracle`, `chunks`,
`reserves` and an optional `boundary`: the brief a coordinating service
reads, and the place a stream reserves its backlog ids before it starts.
`scripts/stream-plan.ts` is the reference reader and the check
(`npm run lint:streams`): a header whose lane is not a row of the lane
table, whose backlog ids have no entry, or whose oracle commands do not
exist is refused; the check runs in the suite (`src/test/tooling.ts`)
and was probed against a known-bad header field by field before being
trusted. The template `docs/plans/stream-plan-template.md` documents the
fields and the sections; the type is named in
`docs/documentation-census.md` §1 and the plans manifest. First
instances: the arc's own plan and `docs/plans/fast-library-load.md`,
which gains the header as a closed stream. `scripts/doc-lint.ts`'s
bare-identifier check skips front matter as it skips a table, so the
first prose use still names. The Tier-0 amendment of plan §5 was opened
as PR #117 the same day; deviation D-2 (merge-on-green streams) and the
plan point at it. Suite +2.

### 2026-10 — Merge-on-green is deviation D-2 (the pre-stream arc, S1)

The maintainer ratified on 2026-10-30 the five items that precede
development as concurrent streams, the split between the repository and
a coordinating service, and the terms *stream*, *stream plan* and
*lane manifest*. Chunk S1 of `docs/plans/parallel-streams.md` (the new
plan, with the split table and the chunk sequence) records merge-on-green
as **deviation D-2** in `docs/classification.md`: a ratified stream
merges its own PRs on a green gate after reading the diff, under four
conditions (a mechanical oracle, no open ruling, disjoint files,
reversible), retiring when the pinned methodology carries the rule. The
lane table gains row S and a merge-policy paragraph. The Tier-0
contradiction in `docs/book/process.md` §3 ("a merged PR is the
maintainer's approval; nothing else is") is surfaced, not resolved:
plan §5 holds the proposed amendment for a dedicated PR. Backlog items
filed under Track M: B-165 (merge-on-green recorded as a deviation,
closed by this chunk), B-166 (the stream-plan document type),
B-162 (conflict-free status documents), B-163 (the lane manifest and
its check), B-164 (ratchet baselines under concurrent merges). Docs
only.

## Stream P — the recursion cutoff restored

Plan `docs/plans/recursive-precompile.md`; lane P; merge-on-green
under deviation D-2 (merge-on-green streams). Opened 2026-10-30 with
the plan; entries newest first, directly below this line.

### 2026-11 — The recursive-precompile stream closes (B-159, chunk R4 (the stream closes)): outcome met; the pipeline chapter re-synced

B-159 (precompile of recursive definitions), chunk R4 of
`docs/plans/recursive-precompile.md`. The plan's §1 outcome is met on
all three conditions, recorded in the plan's §7 closing entry. No
recursive definition in the precompile corpus is expanded
speculatively: `inlineExpansions` is 0 for every source since R2, gated
in `bench/load-baseline.json` and pinned by the R2 regression tests in
`src/test/totality.ts`. Outputs are identical (133 of 136 CLI runs at
R2, the other three differing only as ruling RR2 (what "outputs
identical" means) allows; 136 of 136 at R3), no `// expect:` line
changed, and R1's verdict pin held. The gate's work fell from 737.8 s
to 41.5 s, about 95%; `tests/totality-termination-demo.alg` from 62.7 s
to 0.3 s.

- Closed: B-159; B-087 (totality-analyzer performance), superseded
  under ruling RR4 (B-087's fate); the reserves B-168 (first
  out-of-scope finding of the recursive-precompile stream) and
  B-169 (second out-of-scope finding of the recursive-precompile stream),
  both unused.
- B-100 (soundness review of the cutoff) records ruling RR7 (a
  follow-on outside the stream)'s finding: the checking algorithm can
  still reach a host stack overflow through recursion the cutoff does
  not see.
- `docs/book/standard/totality.md` §7 and §8 carry the closing numbers.
- `docs/book/platform/build-pipeline.ir.md` describes the precompile
  context, the inline cutoff and the skipped F3b inline-lambda
  precompile as R2 and R3 left them: claims C160 to C175 replace C99,
  C101 and C103, and its ask A3 asks the maintainer to ratify them.
  Merged as PR #139 on 2026-11-02; the re-synced claims and the term
  *definition entry* were ratified by the merge, and a follow-up flipped
  their statuses to decided.

### 2026-11 — The second precompile of a top-level literal is skipped (B-159, chunk R3)

B-159 (precompile of recursive definitions), chunk R3 of
`docs/plans/recursive-precompile.md`. The evaluation loop no longer
precompiles a top-level literal that the precompile pass already
precompiled. The pass marks each such literal (`markPrecompiledByPass`,
`src/primitives.ts`), and `typed_function_impl` skips its F3b
precompile of a marked one. Only a typed program's top-level definitions
are marked. A nested lambda, an untyped program and a module's load keep
the F3b precompile as before.

- One precompile less per pure top-level definition.
  `tests/totality-termination-demo.alg` makes 6 precompiles and 631
  `evaluate` calls, against 9 and 694 at R2. The corpus falls the same
  way: `factorial-nonneg.alg` from 102 to 74 `evaluate` calls.
- `cutoffResiduals` falls with it, from 3 to 2 per one-definition
  source: the residuals lost are the skipped precompile's calls. The
  baseline lowers that floor; the plan's §7 records why.
- Program output and every compilation report are identical: 136 CLI
  runs, 136 identical. Every totality verdict is unchanged.
- Wall clock does not change measurably at these sizes.
- A regression test in `src/test/totality.ts` pins the count.
- `bench/load-baseline.json`'s `precompile` section lowers to the new
  counts.

### 2026-11 — The cutoff recognises a typed recursive definition (B-159, chunk R2): one object per definition

B-159 (precompile of recursive definitions), chunk R2 of
`docs/plans/recursive-precompile.md`. T-R6 (the recursion inlining
cutoff) fires again for typed functions. It had been inert for them
since B-121 (metadata on every kind) chunk C2. The precompile context in
`src/runtime.ts` binds each function definition once
(`precompileDefinitionEntry`), so every reference sees one typed
function object. The cutoff's set holds those bound objects. A second
identity test, on the function's `body`, catches the copies the
evaluation loop makes when `typed_function_impl` precompiles a pure
literal again.

- `tests/totality-termination-demo.alg` takes 0.3 s and 694 `evaluate`
  calls, against 62.7 s and 84,065,836 at R1. The gate falls from
  361.6 s to 14.1 s of wall clock.
- Every precompile-corpus source makes zero inline expansions of a
  recursive definition. Each source makes at least one cutoff residual.
  None carries a `precompile-type-error`.
- Four spurious `precompile-type-error` notifications leave the
  compilation reports of the corpus. One `inferred` entry appears. Each
  affected `inspect` summary now reads `proven-safe`. Program output,
  every totality verdict and every inferred effect are unchanged.
- A guard test and eight regression tests in `src/test/totality.ts` pin
  the binding and the counts.
- `npm run lint:load` gates the precompile corpus's evaluation counts
  against a new `precompile` section of `bench/load-baseline.json`.
- `docs/book/standard/totality.md` §7 and §8 record the inert period.
- For R3: the evaluation-time F3b precompile of a pure top-level literal
  is a third precompile of the same body. The plan's §7 records the
  experiment.

### 2026-11 — The measurement lands (B-159, chunk R1): two counters, the precompile corpus, the verdict pin

B-159 (precompile of recursive definitions), chunk R1 of
`docs/plans/recursive-precompile.md`, with no behaviour change. The
evaluation stats of B-157 (the performance stream) gain two counters in
`src/evaluator.ts`: `cutoffResiduals`, the speculative calls the inline
cutoff returned as residuals, and `precompiles`, the entries to
`precompileFunction`. `bench/load.ts` gains a precompile corpus: the six
Phase E sources under `bench/corpus/precompile/` and the two totality
demos. `npm run bench:load` reports it; `npm run lint:load` skips it,
and its baseline is unchanged under RR3 (whether and how the counts are
gated). `src/test/totality.ts` gains the verdict pin, 12 rows: the
`totality-*` notifications and discharge tiers of every
`tests/totality-*.alg` demo and every Phase E source, as they are
today. Headline numbers, from this sandbox: every corpus source makes 0
cutoff residuals and between 45,955 and 207,234 inline expansions;
`tests/totality-termination-demo.alg` makes 84,065,836 `evaluate`
calls in 62.7 s. The plan's §7 holds the full table.

## Stream A — the book chapters

Plan `docs/plans/book-chapters-now.md`; lane A; human-gated. Opened
2026-10-30 with the plan; entries newest first, directly below this
line.

### 2026-11 — Stream A closes (B-170): the five chapters delivered, Part III complete in IR

Stream A closes with B-170 (the book, Part II and III chapters writable
now), its outcome met: the five chapters exist in reading order, each
beside an intermediate representation that `npm run lint:ir` passes
with no unratified term. The evaluator chapter
`docs/book/allegretto/evaluator.md` is rendered and reviewed; the
pipeline, tooling, host and demo ladder chapters are delivered IR-only.
Each `docs/reading-order.json` entry is present with a `doc` path, each
row of `docs/book/README.md` names its chapter, and `npm run
lint:docs:check` reports anchors 0 and order 0, with bare first-use
identifiers 785, down from 796 at the plan's measurement. The stream
landed as PRs #129, #130, #132, #134, #135, #137, #138, #140, #141,
#142, #144, #145 and the closing PR. Left: the evaluator chapter's count
2 at its next edit, the rendering of the four IR-only chapters at a
later stage, the findings items B-171 (the pipeline chapter's two
findings), B-172 (the partial-evaluation rules as implemented against
the spine), B-175 (the tooling chapter's findings), B-176 (the host
chapter's findings) and B-177 (the demo ladder chapter's findings),
three methodology proposals for the maintainer to file upstream, and
B-174 (the book's existing chapters retrofitted to IR) as lane A's next
stream. The plan's §7 closing entry checks the outcome clause by clause.

### 2026-11 — The demo ladder chapter (B-170, chunk A5): IR-only; Part III complete in IR

Chunk A5 of B-170 (the book, Part II and III chapters writable now)
writes the Part III chapter on the demo ladder as its intermediate
representation alone: `docs/book/demo-ladder.ir.md`, Status `delivered
IR-only`, with no prose rendered and no stranger rounds until a later
stage (`docs/plans/book-chapters-now.md` §3.1). It holds 144 claims in
23 clusters (108 proposed, 26 decided, 10 inferred), 35 terms (2
proposed), 16 relations and 38 evidence pointers. The chapter covers
the three delivered rungs under `demos/` as the thesis test of
`docs/book/vision.md` §1 and §2: what each rung shows, what it inherits
from the rung below, what it does not show, and the tests in
`src/test/proofs.ts` and `src/test/language.ts` that pin the nine
`.alg` scenes. Every demo line it quotes sits in a scene the suite
runs. It defines *rung* and *demo ladder*. Under ruling
R2 (what the demo-ladder chapter covers), rung 4 is named as direction
only, with no claims-register or release-track content. Not delivered,
with owners: the sampled tier that would settle rung 2's pending
algebraic laws, B-089 (lawful-interface follow-ons); the composition of
models, B-082 (model composition patterns); an AI agent's loop over a
model, B-083 (the AI iteration loop); rung 3's website loop,
B-093 (rung-3 packaging). Shape 2, in which Allegro runs a model, has
no owner item. The reading order's Part III entry for the chapter is
now present, so no Part III entry is planned, and row III.2 of the table
of contents names the chapter. Bare first-use identifiers 785 (`npm run lint:docs:check`, from 787:
this entry names B-089 and B-082 above their older unnamed first uses;
the baseline is not lowered here); unratified terms 2 in the chapter. Merged as PR #145 on 2026-11-02 with defaults approved: the claims and both terms were ratified and flipped in a follow-up, the definition sites of *rung* and *demo ladder* moved to II.19 (`vivace/planning-dsl.md`), which uses them first, and the chapter's eight findings are filed as B-177 (the demo ladder chapter's findings).

### 2026-11 — The evaluator chapter's count: round 7 ruled not readable; the meta-review's defaults applied (B-170)

The meta-review of the evaluator chapter's count 1, `docs/records/evaluator-chapter-meta-review.md`, was delivered in PR #138 and merged on 2026-11-02 with no comment; under `docs/book/process.md` §3 the merge approves its four defaults. B-170 (the book, Part II and III chapters writable now) is the item. Round 7's verdict is ruled not readable: M5 (the omitted meaning of *tail call*) counts under the override, so the count should have continued to round 8. The review record `docs/book/allegretto/evaluator.review.md` marks round 7 accordingly, and the IR's Status and the plan's §7 follow. The chapter's text does not change now; PR #129 (the chapter's delivery) stays merged, and count 2 runs at the chapter's next edit, which three unfixed defects already require. Recommendations 1, 4, 5, 6, 8 and 9 are adopted for count 2 in the session's stranger and reasoning-role briefs; recommendations 2, 3 and 7 go to the methodology repository as proposals; the report's two terms are struck after count 2.
### 2026-11 — The host environments chapter (B-170, chunk A4): IR-only

Chunk A4 of B-170 (the book, Part II and III chapters writable now)
writes the chapter for the T-host track as its intermediate
representation alone: `docs/book/platform/host.ir.md`, Status
`delivered IR-only`, with no prose rendered and no stranger rounds
until a later stage (`docs/plans/book-chapters-now.md` §3.1). It holds
140 claims in 24 clusters (114 proposed, 20 decided, 6 inferred), 16
terms, 13 relations and 33 evidence pointers; every claim about the code
as implemented is proposed with a file-and-line pointer or a dated run,
for ratification in bulk at the PR. The chapter covers the Node CLI
(`src/index.ts`) and the browser sandbox (`web/allegro-web.ts`, the
pages under `website/`, `deploy.sh`) as host environments, the
environment capabilities `print`, `delay` and `fetch` with the future
manager of `src/futures.ts`, and the browser-compatible core. It cites
the environment-capability contract of `docs/book/allegretto/structures.md`
§11 under D27 (the minimal base surface) and defines no term. The T-host
track has no unit row, as `docs/book/units.md` records in
M10 (the environment has no unit). Asynchronous I/O capabilities are
stated as not built, owned by B-071 (async I/O capabilities); browser
packaging as not built, owned by B-070 (browser runtime packaging); the
missing Environment interface stays with B-141 (there is no Environment
interface). The reading order gains the chapter after the tooling
chapter, the table of contents gains row II.23, and
`docs/book/platform/README.md` links it. Bare first-use identifiers 788
(`npm run lint:docs:check`, from 790: this entry names two identifiers
above their older unnamed first uses; the baseline is not lowered here);
unratified terms 0 in the chapter. Merged as PR #142 on 2026-11-02; the IR's proposed claims were ratified by the merge and a follow-up flipped their statuses to decided; the chapter's five findings are filed as B-176 (the host chapter's findings) and row A4 of the plan now cites M10.

### 2026-11 — The tooling chapter (B-170, chunk A3): IR-only

Chunk A3 of B-170 (the book, Part II and III chapters writable now)
writes the chapter for the `introspect` unit (34) and the `cli` unit
(35) as its intermediate representation alone:
`docs/book/platform/tooling.ir.md`, Status `delivered IR-only`, with no
prose rendered and no stranger rounds until a later stage
(`docs/plans/book-chapters-now.md` §3.1). It holds 170 claims in 26
clusters (157 proposed, 10 decided, 3 inferred), 30 terms, 11 relations
and 37 evidence pointers; every claim about the code as implemented is
proposed with a file-and-line pointer or a dated run, for ratification
in bulk at the PR. The chapter covers the entry point and its `--base`
flag, the file runner, the REPL, the subcommands `inspect`, `verify`,
`obligations`, `propose` and `prove`, the safety grades and the four
diagnostic variables (`ALLEGRO_STACK`, `ALLEGRO_TRACE_DEPTH`,
`ALLEGRO_PARSE_STATS`, `ALLEGRO_EVAL_STATS`). It defines *safety
grade*, with its anchor in the chapter. Tracing and step-through
debugging are stated as undesigned and not built, owned by B-064
(execution tracing and step-through debugging); the IDE integration as
not built, owned by B-067 (LSP and IDE integration). The reading order
gains the chapter after the pipeline chapter, the table of contents
gains row II.22, units 34 and 35's status cells name the chapter, and
`docs/book/platform/README.md` links it. Bare first-use identifiers 790
(`npm run lint:docs:check`, unchanged); unratified terms 1 in the
chapter (*safety grade*; *the evalSource pipeline* and *precompile* link
to their definition sites since ruling R9 (the definition site of the evalSource pipeline)).
Merged as PR #137 on 2026-11-02; the IR's proposed claims and the term were ratified by the merge, and a follow-up flipped their statuses to decided; the chapter's findings are filed as B-175 (the tooling chapter's findings) on the maintainer's instruction.

### 2026-11 — R9 (the definition site of the evalSource pipeline) taken as option (a): §29 stays the definition site; §25's delta corrected (B-170)

The maintainer took ruling R9 of PR #132 as option (a) on 2026-11-01. The spine's §29 in
`docs/book/concepts.md` is restored as the definition site of *the
evalSource pipeline*. Its As implemented paragraph now points at
`docs/book/platform/build-pipeline.ir.md`, the chapter for the `pipeline`
unit. Its Delta row adds that the chapter's claims give a stage order
that differs from the spine's list in four places. The chapter's T34
links to §29, and its Claims sub-heading no longer carries the anchor.
By the maintainer's instruction of the same day, *precompile* gets its
own definition site before its first use in reading order:
`docs/book/layers.md` §2 (`def-precompile`). The evaluator chapter's
links and its IR's T20, and the pipeline chapter's T35, point there. The
spine's §25 delta row now states that neither PE rule is implemented as
specified, citing `docs/book/allegretto/evaluator.md` §3; this is the
lane-A half of B-172 (the partial-evaluation rules as implemented
against the spine). B-172 records the two decisions: lane A corrects the
delta row, and the `evaluate` switch's missing default arm joins the
item. `docs/book-changes.md` logs both definition-site moves.

### 2026-11 — The evaluation pipeline chapter (B-170, chunk A2): IR-only

Chunk A2 of B-170 (the book, Part II and III chapters writable now)
writes the chapter for the `pipeline` unit (33) as its intermediate
representation alone: `docs/book/platform/build-pipeline.ir.md`, Status
`delivered IR-only`, with no prose rendered and no stranger rounds until a
later stage (`docs/plans/book-chapters-now.md` §3.1). It holds 159 claims
in 28 clusters (127 proposed, 31 decided, 1 inferred), 36 terms, 11
relations and 40 evidence pointers; every claim about the code as
implemented is proposed with a file-and-line pointer, for ratification in
bulk at the PR. The chapter covers the stage order of `evalSource`, what
each stage may assume, the post-passes that halt and the paths CE-R8
(construction failure is an error value, non-exhaustive match is info)
keeps weaker, precompile and the inline cutoff as installed today, the
phases and futures, and library loading under the owner-module invariant
of B-158 (in-place write through a library alias). It states the
multi-phase build surface as undesigned, left to the T-build track under
ruling R3 (the platform chapters are written from delivered state). The
three moves the unit owes are stated as owed: `typeLiterals` to
`core-types`, `DependencyRegistry` to `futures`, the clone helpers to
`composed-function`; no backlog item schedules any of them. The spine's
§29 (the evalSource pipeline) is an absorbed entry, a pointer to the
chapter's definition site, logged in `docs/book-changes.md`; the
implementation map's pipeline section is a pointer line; the reading
order gains the chapter after `platform/README.md`, the table of contents
gains row II.21, and unit 33's status cell names the chapter. Bare
first-use identifiers 791 (`npm run lint:docs:check`); unratified terms 2
(*the evalSource pipeline*, and *tail call*, the evaluator chapter's).
Merged as PR #132 on 2026-11-01; the IR's proposed claims and the term were
ratified by the merge, and a follow-up flipped their statuses to decided;
ruling R9 (the definition site of the evalSource pipeline) stays open.

### 2026-10 — The evaluator chapter (B-170, chunk A1): IR first, rendered and reviewed

Chunk A1 of B-170 (the book, Part II and III chapters writable now)
writes the chapter for the `evaluator` unit (13) IR first, under
W-009 (the methodology corpus writes its deliverables IR first) as
adopted in `docs/classification.md`. `docs/book/allegretto/evaluator.ir.md` came
first: 134 claims in 32 clusters, 30 terms, 9 relations and 41 evidence
pointers at round 1, grown by splits to 167 claims in 34 clusters, 10
relations and 48 evidence pointers at delivery; every claim about the
code as implemented is proposed with a file-and-line pointer, for
ratification in bulk at the PR. The reasoning role rendered
`docs/book/allegretto/evaluator.md` from it, one claim per sentence,
ending with the render map; `evaluator.review.md` beside it records
the stranger rounds: seven rounds to a readable verdict, the readable
round's fixes confirmed by its instance, and the meta-review line
reading pending (three of the four signals fired). The IR's Status
reads `reviewed` (count 1; footprint: surprises 1, misses 0). The chapter covers
evaluation, PE Rule 1 and PE Rule 2 as implemented, application and
substitution, tail calls, the scope carve-out from D22 (structures are
immutable by default), the install surface of B-112 (the four owed
plane interfaces), and the two edges B-146 (knowledge propagation)
owns. It records that `eval_when`, `&&` and `||` do not meet PE Rule 2,
filed as B-172 (the partial-evaluation rules as implemented against the spine).
The reading-order entry "Scope and the evaluator" splits: scope stays
planned, the evaluator is present; table-of-contents rows II.5 and II.6;
unit 13's status cell names the chapter. The spine's §27 (tail calls) is
an absorbed entry, a pointer to the chapter's definition site of *tail
call*, and §25's as-implemented row points at the chapter; both logged
in `docs/book-changes.md`. Bare first-use identifiers 795 → 791
(`npm run lint:docs:check`); unratified terms 1 (*tail call*). Merged as PR #129 on 2026-11-01;
the IR's proposed claims and the term were ratified by the merge, and a
follow-up flipped their statuses to decided and the IR's Status to
delivered. Round 7's verdict was overturned on meta-review (the entry above).

## Stream D — the partial-evaluation rules

Plan `docs/plans/pe-rules.md`; lane D; human-gated (lane D keeps the
per-chunk gate). Opened 2026-11-03 with the plan, active since its PR
#147 merged the same day; closed 2026-11-03 with all six chunks landed.
Entries newest first, directly below this line.

### 2026-11 — The stream closes: both rules implemented as stated, the prose and count 2 handed to lane A (B-172, chunk C6)

B-172 (the partial-evaluation rules as implemented against the spine),
chunk C6 of `docs/plans/pe-rules.md`. The plan's §1 outcome is met on
all six clauses, checked in the plan's §7 closing entry with evidence.
Both rules of `docs/book/concepts.md` §25 are implemented as stated
since chunks C2 to C4, and the delta row is closed: it names only the
revisit of ruling RR9 (unfolding inside a speculated `when` arm), which
stays open by ruling. `eval_if`, `eval_when`, `&&` and `||` speculate
under an unresolved input, and no speculation runs an effect. No
residual holds a `TailCall` sentinel. The switch in `evaluate` has its
inert default arm. No `// expect:` line or totality verdict changed;
the one count that moved, C2's, was raised by lane P under RR8 (what
may move).

- The evaluator IR flips ask A6 (C204, C205, G40) to decided, ratified
  at the merge of PR #158; no proposed status remains. Its Status line
  records the close.
- Closed: B-172; the reserves B-178 (first out-of-scope finding of the
  PE-rules stream) and B-179 (second out-of-scope finding of the
  PE-rules stream), unused. Lane D's row names B-180 (recursion
  handling under partial evaluation) and B-181 (the hard-coded
  precompile and compile-time phases) as its later reviews.
- Handed to lane A under RR4 (how the evaluator chapter is kept true)
  option (a): the stale sentences of `docs/book/allegretto/evaluator.md`
  §2 and §3 and §3's `[partial]` tag, count 2, and requirement R2's
  summary of Rule 1 in the spine (the book pass's chunk F11). The
  plan's §7 closing entry lists each by line.
- The plan's header widens `boundary` by
  `scripts/analyze/units-baseline.json`, as the C4 PR's ask announced,
  and the top commit lowers the units discriminator baseline from 458
  to 456 (B-164 (ratchet baselines under concurrent merges)).

### 2026-11 — Rule 1 restated in the spine: unfolding as the policy with its two exceptions (B-172, chunk C4)

B-172 (the partial-evaluation rules as implemented against the spine),
chunk C4 of `docs/plans/pe-rules.md`, under ruling RR1 (PE Rule 1:
restate the spine, or change the code) option (a). Docs only.
`docs/book/concepts.md` §25 (partial evaluation) now states that a
composed function applied to an unresolved argument is unfolded, Rule 1
governing each application inside its body, and names the two calls
residualised instead, carrying the callee's effects: a call into a
recursion cycle during a typed compilation, and a call inside a `when`
arm that Rule 2 evaluates (ruling RR9 (unfolding inside a speculated
`when` arm)). The Rationale gives the reason for unfolding; the Delta
reads "No delta" and names only RR9's revisit. The evaluator IR flips
C3's claims to decided (ask A5), replaces C35, C44 and C161 by C201 to
C205, and opens ask A6. The record is the plan's §7.

### 2026-11 — Rule 2 for eval_when: every arm speculated with its pattern names unresolved (B-172, chunk C3)

B-172 (the partial-evaluation rules as implemented against the spine),
chunk C3 of `docs/plans/pe-rules.md`, under ruling RR2 (what "evaluates
both branches" means for `eval_when`) option (a). With an unresolved
subject, `eval_when_impl` (`eval_when`, `src/primitives.ts`) evaluates
every arm's guard and body through `evaluateSpeculatively`: a binder
pattern binds the subject, a type or destructuring pattern leaves its
names as the arm function's own unbound Params, and the default
`when_no_match` is never evaluated. The residual keeps the arms as
written, so it still matches once its subject resolves, and carries the
arms' effects: an effect behind `when` is now inferred, and the
`pure`-declared `when` row halts. Two gap pins of
`src/test/evaluator.ts` flipped, three tests added. No output, verdict or
gated count changed; loading `lib/planning.alg` became about 30 seconds
slower (`evaluate` 219,433 to 63,915,555), put to the maintainer. The
evaluator IR flips C2's claims to decided, gains claims C189 to C196 and
ask A5. Under ruling RR9 (unfolding inside a speculated `when` arm),
taken as option C, a composed call inside a speculated arm is
residualised with the callee's effects instead of unfolded, which brings
the load of `lib/planning.alg` back to 234,306 `evaluate` calls. The
record is the plan's §7.

### 2026-11 — Rule 2 for && and ||; speculation runs no effect; the branch tail call applied; the inert default arm (B-172, chunks C2 and C5)

B-172 (the partial-evaluation rules as implemented against the spine),
chunk C2 of `docs/plans/pe-rules.md`, with the deferred chunk C5. Under
ruling RR3 (speculative evaluation and effects) option (a), `eval_if`
evaluates both branches, and `&&` and `||` their right operand, under an
unresolved input through `evaluateSpeculatively` (`src/evaluator.ts`):
in a fresh child scope carrying the compile-mode flag, at run time as in
the precompile pass, so an effect behind `&&` or `||` is now inferred
and `if zzz then print("then-ran") else print("else-ran")` prints
nothing. Under RR7 (a tail call inside a speculatively evaluated branch)
option (a), a `TailCall` sentinel from a branch is applied there, so no
residual holds one. Seven gap pins of `src/test/evaluator.ts` flipped.
C5's commit (the inert default arm of the switch in `evaluate`, ruling
RR5 option (a)) is cherry-picked and changes no output. The `inspect`
output of `tests/functions.alg` loses the `via_if` host fault. One gated
count rose (`tests/totality-decreases-demo.alg`, `evaluates` 31,182 to
31,222), put to the maintainer before the PR merges. The evaluator IR
gains claims C178 to C188 and ask A4. The record is the plan's §7.

### 2026-11 — Both rules pinned and the RR1 experiment measured (B-172, chunk C1); the default arm measured and set aside (C5)

B-172 (the partial-evaluation rules as implemented against the spine),
chunk C1 of `docs/plans/pe-rules.md`, with no behaviour change. A new
test module, `src/test/evaluator.ts`, pins both PE rules of
`docs/book/concepts.md` §25 through `evalSource` and the stats sink: 8
Rule 1 pins, 2 Rule 2 pins, 1 plain pin and 9 gap pins, which chunk C2
(seven) and chunk C3 (two) flip under rulings RR2 (what "evaluates both
branches" means for `eval_when`), RR3 (speculative evaluation and
effects) and RR7 (a tail call inside a speculatively evaluated branch).
The experiment for ruling RR1 (PE Rule 1: restate the spine, or change
the code), behind a flag and never committed, residualised every
composed call with an unresolved argument: one `inspect` output of 136
runs changed, no verdict or `// expect:` line, seven suite tests failed,
and two of the three results the plan's §2.3 credits to unfolding were
lost. The evaluator IR's evidence is re-pointed to the current lines.
Chunk C5 (the default arm, ruling RR5 (the default arm of `evaluate`)
option (a)) was built but is set aside: its default arm returned a
`TailCall` sentinel as a value, changing the `inspect` output of
`tests/functions.alg`. Its commit waits on branch
`majodali/b172-c5-default-arm` for the maintainer's choice. The record
is the plan's §7.

## Stream A — the book pass

Plan `docs/plans/book-pass.md`; lane A; human-gated. Opened 2026-11-03
with the plan, active since its PR #154 merged the same day; entries
newest first, directly below this line. A second stream in lane A, told
apart from the closed `## Stream A — the book chapters` above by its
name.

- **2026-12-11 — A field a value carries is written out where it
  holds an unknown (B-174 (the book pass)).**
  `docs/records/book-pass/conforming-type.md` §25, two asks
  ruled as recommended (§25.8). A
  function specialized whose answer carries a field worked out
  from an argument, as `f(n) => [n]` does for the array's type,
  never answered: the field was carried as the specialization
  left it. It is now written as the field's writer applied. One
  kernel test and the case `built`. A specialization that does
  not settle is recorded and not mended.
- **2026-12-11 — An expression is evaluated in the scope of a
  pause (B-174 (the book pass)).**
  `docs/records/book-pass/told-to-an-observer.md` §14, one ask.
  `Kernel.evaluate` takes `within`, the number of an open call:
  the expression's names are read in that call's scope, nothing
  is performed, and what it evaluates of the paused run is put
  back, so the run goes on in the same steps (need 7 of the tool
  stream).
- **2026-12-11 — The observer may ask for a pause, and `open`
  gives the calls open (B-174 (the book pass)).**
  `docs/records/book-pass/told-to-an-observer.md` §12.9 and §13,
  four asks. Built: the observer may answer `"pause"`, and the
  machine stops as a spent slice stops it, never inside a
  specialization; the result carries `toldSince`. `Kernel.open()`
  gives the calls open at a pause and inside the observer's call,
  each with what it was handed and the names it can read (needs 5
  and 6 of the tool stream). Need 7 is not built.
- **2026-12-11 — The body an instance left and the function made
  are told; a pause proposed (B-174 (the book pass)).**
  `docs/records/book-pass/told-to-an-observer.md` §11 and §12.
  Built: "done" and "again" carry `left`, and an "ended" that made
  a function carries `made` (needs 8 and 9 of the tool stream).
  Proposed, six asks, nothing built: a pause the observer asks
  for, a call that reads what is open, and an expression
  evaluated in the scope of a pause (needs 5 to 7).
- **2026-12-11 — A loop is split from the paths that end it (B-174
  (the book pass)).** `docs/records/book-pass/conforming-type.md`
  §24, two asks. A call handed a conditional is carried into its
  branches where its body read a field that is one of a set. A
  loop whose ending paths give a set gives back the number of the
  path and what the paths read; a call of it from outside is the
  choice between the paths. `picked(4, 5)` takes 287 steps a call,
  from 317; `either(1, 5)` 247, from 282. Applied to every loop
  the split cost `counted` 20 steps a call, so it is applied only
  where a set is given. One case added, `checked`.
- **2026-12-11 — The forms of recursion there are, counted and
  ruled (B-174 (the book pass)).**
  `docs/records/book-pass/conforming-type.md` §22.9 and §23. The
  split is ruled as a loop split from the paths that end it, with a
  tag. Of 60 functions that call themselves, 54 do so last. The
  other six are three forms: one is moved out of the loop, two are
  left as they are.
- **2026-12-11 — Part two, the split, proposed (B-174 (the book
  pass)).** `docs/records/book-pass/conforming-type.md` §22, four
  asks. Nothing built. Measured: reads meet a set only in the three
  cases written to show one, and the parser engine reads no field.
  Proposed in two steps: a call carried into the branches of a
  conditional it is handed, then the test of a field at run time.
- **2026-12-10 — A fact about an entry makes a structure known in
  part (B-174 (the book pass)).**
  `docs/records/book-pass/conforming-type.md` §21, two asks. The
  question of §20.4. Inside an instance, a list whose entry is the
  instance's own parameter counted as not known, though a fact in
  force says a field of the parameter. It now counts as known in
  part, so a function that hands a value on unchanged shows its
  set. Case `picked`. No step figure moves.
- **2026-12-10 — A host is told when facts go out of force (B-174
  (the book pass)).**
  `docs/records/book-pass/told-to-an-observer.md` §10, one ask.
  The tool stream's need 10. The specializer tells `"lapsed"`
  where what a branch or a claim learnt is in force no longer;
  each `"learnt"` has one, nested as brackets are.
- **2026-12-10 — The set of a field's values, in a join and in
  what an instance gives back (B-174 (the book pass)).**
  `docs/records/book-pass/conforming-type.md` §20, ruled.
  Where two branches give a field two values, both are kept, up to
  4. A read is answered only by a set of one, so no function made
  changes. A fact told to an observer gains `values`; `value`
  stays, one of them. A function that hands a value on unchanged
  shows no set yet (§20.4).
- **2026-12-10 — Lists, in two parts: proposed (B-174 (the book
  pass)).** `docs/records/book-pass/conforming-type.md` §19, four
  asks. A proposal; nothing is built. A field of a value not known
  is kept as a short list of values, carried and told first; the
  choice the specializer writes over a list is proposed after that
  has measured.
- **2026-12-10 — A structure written out is known in part inside
  a call of the same function (B-174 (the book pass)).**
  `docs/records/book-pass/conforming-type.md` §18, ruled. Every
  call of the standard language goes through one function, so a
  call written inside another with another count of arguments
  lost the types of what it was handed. A call of `summed` made
  takes 288 steps in place of 1,096; specializing it takes 10,910
  steps in place of 5,430.
- **2026-12-10 — A structure with an entry left unevaluated is
  not a known answer (B-174 (the book pass)).**
  `docs/records/book-pass/what-is-known.md` §24, no asks. A fault
  on `main` since a known answer became the value (§18): a
  function made answered wrongly where a branch gave a structure
  made of what the function was handed. The answer must now be
  known in full. A test holds it. The parser engine's figures are
  unchanged.
- **2026-12-10 — More is told to an observer (B-174 (the book
  pass)).** `docs/records/book-pass/told-to-an-observer.md`,
  ruled in its §9. Every kind carries the steps taken so far; a
  call carries what it was handed; a call's end is told with its
  value, kind "result"; a binding's evaluation is told, kind
  "bound". Both kernels. The interface's version stays 3. This
  entry was owed by the build's own PR #507.
- **2026-12-10 — In a value evaluated after, only a function in
  a ring of calls stays a call (B-174 (the book pass)).**
  `docs/records/book-pass/what-is-known.md` §23, three asks. The
  ring is read from the bodies as written; a function in no ring
  is unfolded there as anywhere. The parser engine's function
  made takes 392,592 steps over the twelve texts in place of
  397,610, with 176,649 steps of `specialize` in place of
  154,503. Two test figures changed, each an ask.
- **2026-12-10 — Two known structures whose entries are alike
  are the same argument (B-174 (the book pass)).**
  `docs/records/book-pass/what-is-known.md` §22.5, ruled. An
  instance made before now serves a call that hands over a
  structure like the one it was made for. Specializing the parser
  engine makes 797 instances in place of 899, in 154,503 steps in
  place of 156,154; the function made is the same. §22.6 records
  where the steps go with the rule for an argument evaluated
  after dropped, as far as traced.
- **2026-12-10 — Why the rule for an argument evaluated after
  cannot yet go: found (B-174 (the book pass)).**
  `docs/records/book-pass/what-is-known.md` §22, two asks. Two
  known structures are never taken for the same argument, so a
  call that hands over an empty list gets a new instance each
  time. With that mended the rule still cannot go, and why is not
  traced yet.
- **2026-12-10 — A call of the function itself, told by where it
  is written (B-174 (the book pass)).**
  `docs/records/book-pass/what-is-known.md` §21, three asks. A
  value put off is evaluated among the calls that were open where
  it was written, so a function handed an argument that calls it
  is no longer taken for one that calls itself. Specializing the
  parser engine makes 899 instances in place of 1,001, in 156,154
  steps in place of 183,651.
- **2026-12-10 — What served a function specialized where it is
  made, removed (B-174 (the book pass)).**
  `docs/records/book-pass/what-is-known.md` §20, the clean-up its
  §16.4 named. About 100 lines of the kernel go; nothing a
  program does or costs changes.
- **2026-12-10 — The parser engine over a grammar, measured
  (B-174 (the book pass)).** Ask 4 of
  `docs/records/book-pass/what-is-known.md` §15.4; its §19, with
  three asks. The function made reads twelve texts in 396,119
  steps where the engine takes 683,234. It is 1,001 instances,
  one for each function and each part of the grammar. What is
  left is work on results. No new rule of unfolding is proposed.
  Found: a function that does not call itself can stay a call,
  from two causes (§19.5). A mend was tried and gains no steps.
- **2026-12-10 — A known answer is the value (B-174 (the book
  pass)).** Ask 3 of `docs/records/book-pass/what-is-known.md`
  §15.4; built, its §18. Where an instance's body left a known
  value that was there before the specialization, a call of the
  instance is that value. `counted` takes 33 steps a call in
  place of 49, and 8,028 steps to specialize in place of 14,512.
- **2026-12-10 — The parts written, beside the parts left (B-174
  (the book pass)).** Ask 5 of
  `docs/records/book-pass/what-is-known.md` §15.4; built, its
  §17. What `specialize` took says the expressions of the
  function as written out, beside those left before it is
  written. For `counted`: 174 written, 8,024 left.
- **2026-12-10 — From the entry only (B-174 (the book pass)).**
  Ruled 2026-12-09, `docs/records/book-pass/what-is-known.md`
  §15.7; built, its §16. No function is specialized where it is
  made: a function is specialized from an entry, where its call
  is met. Specializing the four entry programs takes 613, 1,965,
  1,123 and 14,512 steps in place of 6,612, 7,365, 5,266 and
  18,511, and a call of each takes what it did. A call of a
  conditional is carried into its branches. Seven tests that
  specialized a maker by itself are said again from an entry.
- **2026-12-09 — The two other things: proposed (B-174 (the book
  pass)).** Step 4 of `docs/records/book-pass/what-is-known.md`
  §8: its §15, with six asks. A function written at the top of a
  program is not to be specialized where it is made: in the four
  entry programs that is 4,000 to 6,000 steps each, and all nine
  such functions are left as written. For unfolding, one small
  addition and no other change until the parser engine over a
  grammar is measured. Nothing is built.
- **2026-12-09 — A function that calls itself (B-174 (the book
  pass)).** Step 3 of `docs/records/book-pass/what-is-known.md`
  §8: its §14. A path that is a call of the instance itself
  takes nothing from what the body is found to give; a
  conditional carries what both its branches carry; and a body
  that asked what a call of itself carries is evaluated once
  more when that is found. `counted` from its entry falls from
  80 steps a call to 49, and specializing it from 25,864 steps
  to 18,511. Built simpler than proposed: nothing is supposed,
  so no field is ever dropped.
- **2026-12-09 — What an instance gives back (B-174 (the book
  pass)).** Step 2 of `docs/records/book-pass/what-is-known.md`
  §8: its §13. What the body of a specialized instance leaves is
  read once by its shape, and the fields its answer carries are
  kept on the instance. A call of the instance is answered from
  them, by a rule of the one place. `counted` from its entry
  falls from 267 steps a call to 80; specializing it rises from
  17,008 steps to 25,864. A fault the step reached is mended: an
  instance written out whose block is a body's stays called.
- **2026-12-09 — What is known is asked in one place (B-174 (the
  book pass)).** Step 1 of
  `docs/records/book-pass/what-is-known.md` §8, ruled the same
  day: its §12. One function, `asked`, answers what the
  specializer asks of what is known, from a table of rules with
  two rules in it. Three readers that each looked for themselves
  go through it. Nothing a program does or costs changes.
- **2026-12-09 — What is known, asked in one place: proposed
  (B-174 (the book pass)).**
  `docs/records/book-pass/what-is-known.md`. One function answers
  what the specializer asks of what is known, by a fact or by a
  rule from a listed table. The first rule added says what a call
  of a specialized instance gives back; a function that calls
  itself is read from the paths that do not call again and then
  checked. Nothing is built. Seven asks.
- **2026-12-09 — A trace of the specializer, and the one form of a
  test of it (B-174 (the book pass)).**
  `docs/records/book-pass/conforming-type.md` §16. `Kernel.observe`
  tells one more kind of thing, "specializing": a specialization
  begun and ended, a call met and where it went, an instance made,
  a fact learnt or used, a field read. `next/ext/show-trace.ts`
  prints it, one line for each. `SpecializationCase` says a test of
  the specializer in four parts, the fourth being lines the trace
  must hold. The trace of the recursive program of the measure
  shows that 4,000 of its 17,034 steps specialize two functions
  that are then left as written.
- **2026-12-08 — A field fact of one value across a call (B-174
  (the book pass)).** Step 2 of
  `docs/records/book-pass/conforming-type.md` §8, in part: §13. A
  specialized instance knows a field its argument carried in view:
  the argument itself, or an entry of the structure the arguments
  are handed over in. The recursive program of the measure takes
  267 steps a call from its entry where it took 345. The gain is
  small because every operation of the standard language is a call
  of `applied`, which goes to an instance inside any body, and
  nothing is known of what an instance gives back. A trace of the
  specializer and a standard test of it are proposed in §14.
- **2026-12-08 — The specializer's measuring tests made cheaper
  (B-174 (the book pass)).** `next/ext/standard/entries.test.ts`
  and `next/ext/standard/specialized.test.ts` take 6 minutes 9
  seconds together where they took 8 minutes 28, with every figure
  as it was. Steps a call are 200 turns less 100, where they were
  600 less 100; the run before the two measured makes one turn;
  a text measured in two tests is measured once. No condition is
  changed.
- **2026-12-08 — A function over one already specialized fits its
  budget (B-174 (the book pass)).** The fault of
  `docs/records/book-pass/conforming-type.md` §11.3, mended: §12. A
  specialized instance written out was opened again at every call
  of it when another specialization opened its function. Now such
  a call stays a call where it knows nothing more. The smallest
  case takes 3,511 steps where it took 545,000. All programs of
  the measure answer when specialized early, in 20 or 21 steps a
  call for three of them. A fourth program, whose function calls
  itself, takes 345 steps a call from its entry of 771 as written:
  a finding for the steps that follow.
- **2026-12-08 — What `specialize` took, and one program
  specialized three ways (B-174 (the book pass)).** The first step
  of `docs/records/book-pass/conforming-type.md` §8, built: §11.
  An evaluation says the calls, steps, instances and parts of its
  specializations. Three programs specialized from their entry
  take about 21 steps a call where they take 611 to 1,355 as
  written; specialized early they gain nothing, and two of three
  give no function. A fault found and not mended: a function that
  calls one already specialized does not fit its budget.
- **2026-12-08 — The conforming type, proposed (B-174 (the book
  pass)).** `docs/records/book-pass/conforming-type.md`: part 3 of
  `docs/records/book-pass/claim-knowledge.md` §4. One mechanism in
  the kernel, a field fact: of a value not known, that a field it
  carries is one of a list of values; and the same of each element
  of a collection. A list longer than one is specialized case by
  case. A conforming type becomes a list from the program's exact
  types. A proposal; nothing is built.
- **2026-12-08 — `Type.generic` (B-174 (the book pass)).** The
  third step of `docs/records/book-pass/generic-types.md` §8,
  built: §13. `Box = Type.generic(T => {item: T})` gives a generic
  type; `Box[Int]` is a type named by both, whose member symbols
  are spelled from `Box`. Conformance between two such types is
  conformance of their members. Measured: 480 steps each time the
  type is applied as written, none where it is bound once.
- **2026-12-08 — `Any`, and `Array` applied to a type (B-174 (the
  book pass)).** The second step of
  `docs/records/book-pass/generic-types.md` §8, built: §12. `Any`
  is the type every value conforms to. `Array[Int]` is a type named
  by what it is applied to; an array written out is typed by its
  items; two array types are compared by what they are applied to,
  and an array typed `Array` has each element asked. `subtypeof`
  asks conformance. Measured: the pass is 21 steps an element.
- **2026-12-08 — Constrained types (B-174 (the book pass)).** Step
  4 of §11 of `docs/records/book-pass/types-and-conformance.md`,
  built: §15.4. A constraint is a member; `T.where(f)` gives a
  constrained type; conformance hands the value to each constraint
  its type does not hold; a type that draws a constrained type of
  bits adds methods and may override the base's. The notation
  `Int & _ > 0` and the refusal of a type with fields that draws
  `Int` are not built.
- **2026-12-08 — Generic types, proposed and ruled (B-174 (the
  book pass)).** `docs/records/book-pass/generic-types.md`: a
  generic type is a function that gives a type; `Array[Int]` says
  each element conforms to `Int`, and the path knows the exact
  types; one set of member symbols for every type it gives. The
  order of building is in its §8. A proposal; nothing is built.
- **2026-12-08 — Narrowing goes (B-174 (the book pass)).** Part 2
  of `docs/records/book-pass/claim-knowledge.md` §4, built: §11.
  The form of a parameter keeps its claim and writes no type on
  the value. A call that knows an argument's exact type finds the
  method while specializing; with nothing known a function with
  types takes 80 steps specialized where it took 44.
- **2026-12-08 — Signatures and abstract types (B-174 (the book
  pass)).** Step 3 of §11 of
  `docs/records/book-pass/types-and-conformance.md`, built: §15.3.
  A signature is compared where a method is overridden and where
  conformance is asked; `Function.of([Int, Int], Bool)` writes one
  with no body; an interface's spec holds functions; a signature in
  the spec of `Type.define` makes the type abstract; the
  `interface` entry is gone. A member's name after a dot may be a
  reserved word.
- **2026-12-08 — Prior work on partial evaluation, reviewed (B-174
  (the book pass)).**
  `docs/records/book-pass/prior-work-review.md`: which of the
  project's problems are solved elsewhere. A bounded set of
  specialized instances, facts held on the value they describe and
  the search for a method are; discharge by evaluation alone is
  not. A record; nothing is built.
- **2026-12-08 — A specialized instance written out is not
  specialized again (B-174 (the book pass)).** A fault in
  `next/kernel/machine.ts`: a search of a structure that is not
  known, called from a function written in place, did not end
  (`docs/records/book-pass/claim-knowledge.md` §9 and §10). A
  second fault is mended with it: a value of the program first
  worked out while a function made was specialized was taken by
  the body around for one made there, and a later run read what
  that left.
- **2026-12-07 — What a claim teaches the specializer, proposed
  (B-174 (the book pass)).**
  `docs/records/book-pass/claim-knowledge.md`: narrowing goes; a
  path knows an exact type or a conforming type. With narrowing
  taken out, `specialize` gives no function for a function with
  types. A proposal; nothing is built.
- **2026-12-07 — Member symbols and one rule of conformance (B-174
  (the book pass)).** A member of a type is named by symbols that
  say which type introduced it; `q instanceof P` holds where `Q`
  drew `P`, for every sort of type; two members of one base name
  are held apart and read by `c[A.symbol("x")]`, or combined where
  the spec writes the name
  (`docs/records/book-pass/types-and-conformance.md` §15.2). The
  members of a type are one collection, of a module of its own,
  `next/ext/standard/lib/members.alg`: read by base name, read by
  symbol, and listed with no member twice. The standard language
  is seven modules.
- **2026-12-07 — The types code in modules of its own (B-174 (the
  book pass)).** `next/ext/standard/lib/` gains `methods.alg`,
  `conformance.alg` and `defined.alg`, moved out of `standard.alg`
  with nothing changed
  (`docs/records/book-pass/types-and-conformance.md` §15.1). The
  standard language is six modules where it was three.
- **2026-12-07 — Types and conformance, proposed (B-174 (the book
  pass)).** `docs/records/book-pass/types-and-conformance.md`: one
  rule of conformance for interfaces, mixins, abstract and concrete
  types, members named by symbols, overriding by signature,
  constrained types, and one base name drawn from two types. A
  proposal, ruled in part; nothing is built.
- **2026-12-07 — Interfaces (B-174 (the book pass)).** Slice T4 of
  `docs/records/book-pass/type-define.md` (§9.5).
  `Interface.define({x: Int})` gives an interface; a type conforms
  by drawing it and defining its members, so `42 instanceof
  Printable` is false; `~I` asks for names and types.
  `tests/typed-types.alg` and `tests/interfaces.alg` print their 17
  pins as written. A call of a function with types takes 165 steps
  for 250.
- **2026-12-07 — A type holds one collection of members (B-174 (the
  book pass)).** `docs/records/book-pass/type-define.md` §9.4. A
  type of the standard language is `{name, members}` where it was
  `{name, methods, computed}`, with `fields` and `given` beside
  them on a defined type. One lookup finds a member, and a name is
  one member. Each member is a record that says its kind. A call
  of a function with types takes 250 steps for 284.
- **2026-12-07 — Methods of a spec, and types drawn (B-174 (the book
  pass)).** Slice T3 of `docs/records/book-pass/type-define.md`
  (§9.3). `Type.define({x: Int, sum: (self) => …}, Int, MagMixin)`:
  a function in a spec is a method, and each type after the spec
  gives its fields and methods by copy. `tests/mixins.alg` prints
  its 8 pins as it is written.
- **2026-12-07 — A type a program defines, with fields (B-174 (the
  book pass)).** Slice T2 of
  `docs/records/book-pass/type-define.md` (§9.2). `Point =
  Type.define({x: Int, y: Int})` gives a type named `Point`;
  `Point(3, 4)` makes a value, `p.x` reads a field, and `is
  Point(a, b)` takes it apart. A last parameter written `...rest`
  takes the arguments left, as an array. Drawing a bundle is slice
  T3.
- **2026-12-06 — A type is a value of the type `Type` (B-174 (the
  book pass)).** Slice T1 of
  `docs/records/book-pass/type-define.md`, whose asks were ruled the
  same day (§8). The nine types of the standard language are of the
  type `Type`, and `Type` is its own type. A type carries no field:
  it is known by its shape, so a call costs what it did. `Int instanceof Type`
  holds, `Int == Int` is true, and `when v is Int` compares with
  the type where it refused before. A program reads the name `Type`.
- **2026-12-06 — Types a program defines, proposed (B-174 (the book
  pass)).** `docs/records/book-pass/type-define.md`: what is ruled
  already, what the build has to settle, a cut in four slices and
  six asks. Nothing is built.
- **2026-12-06 — A test of steps that rested on the tests before it
  (B-174 (the book pass)).** In
  `next/ext/standard/specialized.test.ts` the steps of one call are
  the difference between two runs. The first run of a process takes
  about 350,000 steps more than the same run made again, because
  what is loaded once for a process is counted in the run that loads
  it. Run by itself, the test had that between its two runs and
  measured 1,223 steps a call for 281. Each text is now run once
  before the two runs that are measured. The figures are the same by
  itself and with its file: 281 and 40; 203 and 31.
- **2026-12-06 — Optional arguments (B-174 (the book pass)).** By the
  maintainer's ruling of 2026-12-06. The last parameters of a function
  may have a default, written `(x, by = 1) => e`, and a default is an
  expression of the parameters before it. What a function carries as
  its type holds the defaults, and a call fills in the arguments not
  written. `slice` of an array and of a text take their end or run to
  the end; `replace` takes a count or replaces every place. The types
  score is 96 of 96, from 72: every pin of the five programs holds.
  Three claims of `next/ext/standard/types.claims.alg` that called
  `replace` directly now call it with its defaults filled in. Four
  tests in `next/ext/standard/types.test.ts`.
  `docs/records/book-pass/m4-types-seam.md` §9.
- **2026-12-06 — Five methods of an array (B-174 (the book pass)).**
  `slice(start, end)`, `concat`, `map`, `filter` and `reduce` on
  `Array`, in `next/ext/standard/lib/types.alg`. Each gives a new
  array. The types score is 72 of 96, from 61: `tests/arrays.alg`
  holds 15 of 32. It and `tests/dot-access.alg` now stop at one
  thing, a method called with fewer arguments than it names
  (`slice(1)`) or more (`replace` with a count), which is not ruled.
  The claim that `Array` has no method now says it has five. Four
  tests in `next/ext/standard/types.test.ts`.
- **2026-12-06 — A pattern that names a type or a function (B-174
  (the book pass)).** By the maintainer's rulings of 2026-12-06.
  `T{x, y: P}`, in braces, takes a value of the type apart by name.
  `f(P, Q)`, in brackets, is by place: the method `invert` of the
  type or function `f` gives the arguments that would make the value,
  or `none`. What has no `invert` is refused, and so is a pattern
  that writes a different number of places. `Object` has none, so the
  present tree's `is Object(width, height)` is written
  `is Object{width, height}` here. Nothing of the standard language
  has `invert` yet: a defined type gets it with `Type.define`. Eight
  tests in `next/ext/standard/types.test.ts`.
  `docs/records/book-pass/m4-types-seam.md` §9.
- **2026-12-06 — Conditions in the standard language (B-174 (the book
  pass)).** `and` and `or` stand between expressions and give what
  `&&` and `||` give. They are looser than every sign, and `or` is
  looser than `and`. A clause's pattern ends at `and`, and the
  condition after it may hold both words. An `if` with `then` and
  `else` on the lines after it was read already by Allegretto's own
  `if`; a test now holds it. The types score is 61 of 96, from 57:
  `tests/arrays.alg` holds 4 of 32 and stops at `slice`, which no
  array has yet. Three tests in `next/ext/standard/types.test.ts`.
  `docs/records/book-pass/m4-types-seam.md` §9.
- **2026-12-06 — Matching in the standard language (chunk N2c, B-174
  (the book pass)).** `when` is read and run: clauses on one line or a
  clause to a line, the patterns `_`, a shape in braces, a name and an
  expression, and a condition after `and`. A name in a pattern is
  compared where something binds it and bound otherwise. The standard
  module gains the functions the form calls; Allegretto's grammar
  module exports its layout terminals. Three things differ from the
  ruled seam and are asked: one call for all the clauses, the names
  bound handed by position, and `T(a, b)` not built. Eight tests in
  `next/ext/standard/types.test.ts`. Record:
  `docs/records/book-pass/m4-types-seam.md` §9 and
  `docs/plans/book-pass.md` §7.
- **2026-12-06 — Shipping the specialized engine: what it needs (the
  experiments, B-174 (the book pass)).** A first try, recorded with
  two asks. The record of the function made has 935,725 nodes where
  the whole platform has 14,741, because a description is a tree; and
  it does not load, because it holds functions of other modules that
  read names their modules bind. The engine as written now reads the
  speed test's text in 9.2 to 10.3 seconds, at the plan's bar. No code
  changes. Record:
  `docs/records/book-pass/one-evaluation-proposal.md` §26.
- **2026-12-06 — The leaving of branches is removed (the kernel,
  B-174 (the book pass)).** By the maintainer's ruling of the same
  day. Since a run puts a call's arguments in nowhere, nothing in a
  run reached the branch left for later: `Deferred` of
  `next/kernel/values.ts`, `putIn` of `next/kernel/machine.ts` and the
  `lazily` way of `substitute` are removed, and with them the one test
  of that way in `next/kernel/core.test.ts`. Nothing else changes.
  Record: `docs/records/book-pass/parameters-looked-up.md` §7.1.
- **2026-12-06 — In a run, a parameter is looked up where it is used
  (the kernel, B-174 (the book pass)).** Built as a trial at the
  maintainer's word of 2026-12-05, and measured. A call's scope holds
  what its parameters were given (`params` of `ScopeV` in
  `next/kernel/values.ts`), and the body is evaluated as written:
  nothing is copied. A function written in a body has the call's
  arguments put in when it is made (`capturedIn` in
  `next/kernel/core.ts`), and `substitute` never puts anything in for
  a function's own parameters. Ahead of a run and in `specialize` the
  arguments are put in at once, as before. No count of steps or depth
  changes. Reading the speed test's text takes about a fifth to a
  quarter less time; the engine specialized over the whole grammar
  reads it in about 8 seconds where it took 10.4. Four tests with their controls in
  `next/kernel/core.test.ts` and `next/kernel/kernel.test.ts`. Record:
  `docs/records/book-pass/parameters-looked-up.md`, with three asks.
- **2026-12-05 — In a run, arguments are put into a branch when it is
  chosen (the kernel, B-174 (the book pass)).** By the maintainer's
  ruling of the same day: lazy at a run, eager at a specialization.
  `substitute` of `next/kernel/core.ts` leaves the branches of a
  choice as written (`Deferred` in `next/kernel/values.ts`) and the
  machine puts the arguments in when a branch is evaluated (`putIn`).
  No count of steps or depth changes. Reading the speed test's text,
  the engine looks at half the parts it did; the time falls by about
  5%, less than hoped, and the record says why. One test with its
  controls in `next/kernel/core.test.ts`. Record:
  `docs/records/book-pass/one-evaluation-proposal.md` §25, with three
  asks.
- **2026-12-05 — Why a step of the function made takes longer (the
  experiments, B-174 (the book pass)).** Found, for the ruling of the
  same day: about 45% of the time of reading a module goes to putting
  a call's arguments into the function's body, tying its names, and
  the host collecting what that makes. A step counts the call and not
  the size of the body, and a function made has larger bodies. Three
  quarters of what the engine's calls make anew lies in branches of
  choices. The times of the day's earlier record are corrected: each
  reader alone, the engine specialized over the whole grammar reads
  the speed test's text in about 10 seconds and the engine in about
  11.5. Proposed, not ruled: arguments put into a branch when it is
  chosen; and what shipping the specialized engine needs, which the
  saver refuses today. No code is changed. Record:
  `docs/records/book-pass/one-evaluation-proposal.md` §24.
- **2026-12-05 — The cases read a byte in one step; how fast is fast
  enough, proposed (the experiments, B-174 (the book pass)).** The
  cases of `next/ext/experiments.cases.ts` read a byte by the shipped
  `text.byte`, as the engine does, and no longer by the arithmetic of
  bit positions: the code written by hand had paid four steps a byte
  where the engine paid one. By hand `float` takes 398 steps (677
  before) and `arithmetic` 513 (900); the functions made did not
  change. `known_in_part` is on par: six cases of thirteen. `joined`
  keeps the read written out. Measured on the text of the speed test:
  the engine specialized over Allegretto's whole grammar takes 43%
  fewer steps and 14% fewer seconds. Proposed and ruled: what speed
  is needed before the standard language and which approaches wait
  for it. Record: `docs/records/book-pass/one-evaluation-proposal.md`
  §23; `docs/records/book-pass/experiments-case-by-case.md`.
- **2026-12-05 — The cases still to do: one rule built, two trials
  recorded (the experiments, B-174 (the book pass)).** Built: a choice
  of true where a comparison by `same` holds and false where it does
  not is the comparison (`truthOfComparison` in
  `next/kernel/machine.ts`; one test with its control in
  `next/ext/specialize.test.ts`). Tried and not built, each because it
  breaks a condition a test holds: a counter that stays known for four
  open calls (`shape` on par, the function made for arithmetic a
  quarter of the size; five tests fail and one does not end), and a
  structure carried into the branches of a choice (a fifth off `float`
  for four times the work of specializing an engine). The trials are
  kept as `docs/records/book-pass/experiments-made/trial-rules.diff`.
  Found: the one level of depth of `known_in_part` is the evaluator's
  count of a choice written in place, and the engine cases build
  results that the case discards. Record:
  `docs/records/book-pass/one-evaluation-proposal.md` §22.
- **2026-12-05 — A structure known in part, and a symbol known (the
  book pass).** Two more rules of the specializer. A structure made
  during a specialization with an unknown in it is, as an argument,
  known in its shape and its known entries; each unknown entry is
  handed over in its place. A symbol that is data is a known
  argument. The experiment `known_in_part` takes 72 steps where it
  took 147, the hand's 102; it is one level deeper than the hand's
  and stays a to-do. Arithmetic takes 23,303 steps where it took
  27,926 (hand 900), float 1,279 where it took 1,294 (hand 677).
  Record: `docs/records/book-pass/one-evaluation-proposal.md` §21;
  the cases one by one, printed anew:
  `docs/records/book-pass/experiments-case-by-case.md`.

- **2026-12-05 — The experiments, case by case (the book pass).** A
  record for review: for each of the thirteen experiments, the
  program, what `specialize` makes of it and the one written by hand,
  with steps and depth on every argument and notes on each:
  `docs/records/book-pass/experiments-case-by-case.md`. It is printed
  by `npx tsx next/ext/show-experiment.ts`; the cases moved to
  `next/ext/experiments.cases.ts`. One account is corrected: the
  trial that carried structures did not spend its budget, it
  exhausted the host's stack (§20.1 of
  `docs/records/book-pass/one-evaluation-proposal.md`).

- **2026-12-05 — The experiments, a second look: three rules of the
  specializer (the book pass).** A specialized instance that does not
  come to call itself is written in where it is called. A use of a
  choice between two known values is carried into its branches. Equal
  expressions left in one body are one value, worked out once. Of the
  thirteen experiments that measure the function made against one
  written by hand, five are on par where two were: `interpreter` (66
  steps to 55, the hand's 55), `into_branches` (36 to 25, the hand's
  36) and `joined` (58 to 36, the hand's 42). The measure of depth
  was ruled 2026-12-05: where the hand's is no better than the
  program's, a case is on par that is no deeper than the hand's. The two
  large cases moved little: float 1,455 steps to 1,294, arithmetic
  28,909 to 27,926. One test condition changed
  (`next/ext/deep-walks.test.ts`: one step a level where it was two).
  Record: `docs/records/book-pass/one-evaluation-proposal.md` §20.

- **2026-12-05 — A function made knows what was known where it is
  written (the book pass).** The part of rule 3 of the one
  evaluation that was left undone. A function made during a
  specialization starts knowing the conditions of the branches
  around the place it is written and the claims before it. One bound
  in a block is written where the block is, whoever reads its name
  first. A call of a function made in a branch takes 12 steps where
  it took 21. Record:
  `docs/records/book-pass/one-evaluation-proposal.md` §19.

- **2026-12-05 — The one evaluation written into the book's
  decisions (the book pass).** Step 5 of the one evaluation, and its
  last. In `docs/plans/book-pass-inventory.md`, the decision "A
  function can be specialized with its parameters unknown" says that
  a claim is knowledge for what follows it and that a function made
  is specialized where it is made, with notes on the account, on
  where a function is specialized and why, and on the measure
  against code written by hand. "A phase hands its residual to the
  next" says that a build is a specialization. The book's own
  chapter on evaluation is written from the rebuilt tree afterwards,
  as every chapter is.

- **2026-12-05 — Where a function made comes from, measured and
  ruled (the book pass).** A module is shipped as written. The
  function made of a program comes from a build that keeps it, not
  from each launch: over the corpus, specializing before one run
  takes 21,747 to 256,228 steps and shortens the runs from 9,124 to
  between 7,271 and 5,002. Filed as B-220 (a program built to be
  kept), measured against code written by hand when built. The
  check's half of step 2 is dropped. Record:
  `docs/records/book-pass/one-evaluation-proposal.md` §15 to §17.

- **2026-12-05 — What a specialization leaves is fit to be a
  module's function (the book pass).** Step 3 of the one evaluation
  was tried where a module is built, on the standard language's
  three modules and the platform's seventeen. It works and gains
  nothing: a module built alone does not know its imports. Loading a
  text takes 710,905 steps from the platform specialized and 710,139
  from it as written, and the records are 1.3 times the size. The
  wiring is not kept. Five mends of the kernel are: a branch that
  always refuses is left as its expression, a value used inside a
  function written is bound outside it, a module is made of the
  function as written, a specialized instance may read a name of the
  body's block, and a value nothing needed is written out tied.
  Record: `docs/records/book-pass/one-evaluation-proposal.md` §14.

- **2026-12-05 — A function made during a specialization is
  specialized where it is made (the book pass).** Step 3 of the one
  evaluation, the kernel's part. The body of each function written
  in a body that is being specialized is evaluated with its
  parameters unknown, under 2,000 steps of its own; one that does not
  fit stays as written. A value of the body around it that it reads
  is worked out then, as that body's own. A call of it that stays a
  call goes by its name, which is bound to the function made. A call
  of a function handed back from a specialized body takes 14 steps
  where it took 101. Its part in the build of a module is next.
  Record: `docs/records/book-pass/one-evaluation-proposal.md` §13.

- **2026-12-04 — A function with types narrows its parameters (the
  book pass).** Ruled that day on PR #429. After a parameter's claim
  the form of `next/ext/standard/lib/standard.alg` binds it again with
  its declared type written on it, but not for a loose type and not for
  `Function`. A function with types that is specialized finds its
  methods: `add(a: Int, b: Int): Int => a + b` takes 40 steps a call
  where it took 68. As written it takes 271 where it took 197, until a
  function made is specialized where it is made. Record:
  `docs/records/book-pass/one-evaluation-proposal.md` §9.

- **2026-12-05 — Step 2 of the one evaluation measured, and dropped in
  part (the book pass).** A run's evaluation ahead of what is done was
  made to take both branches of a condition not decided, behind a
  switch that is not merged: the suite holds, nothing more is found,
  and one program measured takes 3.8% more steps. That half is dropped,
  as the ruling on the step allows. The check's half is proposed for
  step 4. Step 3 was tried the same way, at a function's second call in
  a run: it finds a fault of the specializer and changes what a run is
  seen to do, so a run is proposed to start no specialization. Record:
  `docs/records/book-pass/one-evaluation-proposal.md` §10 and §11.

- **2026-12-05 — A function specialized keeps what its answer rests on
  (the book pass).** Where a specialization decides a claim, what is
  left of it is the outcome, written in the body of the function made.
  Evaluating an outcome written in a body noted nothing of what it
  rests on, so a claim over a call of the function made did not name
  the builder of a restored outcome that a call of the original names.
  Both kernels (`next/kernel/machine.ts`, `next/kernel/kernel.ts`) now
  note it. Found by the trial of step 3 of
  `docs/records/book-pass/one-evaluation-proposal.md`.

- **2026-12-05 — A fault of 2026-12-04 mended: what a specialization
  left is written whole (the book pass).** The mend of the day before
  to `asBody` of `next/kernel/core.ts` gave back a structure or a
  function as it stood where it was reached again from inside itself.
  A function reached again through a value already written under a
  name was cut short, and the function made held a stand-in of the
  specializing: `specialize` of `facts` of `next/ext/lib/analysis.alg`
  answered with an expression where the original answers with a number.
  On `main` from PR #429 until this. Now a value with nothing in it to
  write is itself, and one that holds itself and has something to write
  is written under a name. Found by the trial of step 3, which put
  every function of a text through the specializer.

- **2026-12-04 — Trial D's rulings built (the book pass).** The fourth
  harness-decided trial is reviewed and ruled
  (`docs/plans/harness-decided-trials.md` §8). The two tests of absence
  (`next/ext/standard/missing.main.alg`, `member.main.alg`) state a sign
  and a member no type has, so `String.add` (parked by the trial) and
  `String.length` land. `at` of `next/ext/standard/lib/standard.alg`
  reads an object by a name that is a `String` or a symbol. The header
  of `next/ext/standard/lib/types.alg` marks what the trial chose about
  text as not ruled, and the comment on `names` gives its real cost.
  The types score goes from 31 to 57 of 96 pins.

- **2026-12-04 — A claim that holds is knowledge (the book pass).**
  The first step of
  `docs/records/book-pass/one-evaluation-proposal.md`, whose eight
  asks were confirmed that day. While a function is specialized, what
  follows a claim is evaluated knowing it; a value made after a claim
  rests on it; a field written on a value not known is known. A fault
  mended: writing out what a specialization left did not end on a
  value that holds itself, as a type does. The decision "Expressions
  memoize per evaluation context" is now "An answer is kept with the
  facts it used". A function with types specialized is unchanged at 68
  steps a call; narrowed by hand it takes 31. Three asks in the
  record's §9.

- **2026-12-04 — Specialization and partial evaluation made one,
  proposed (the book pass).**
  `docs/records/book-pass/one-evaluation-proposal.md`, for
  B-208 (specialization and partial evaluation made one). One operation; an
  unknown either arrives or does not; four rules for one that does
  not, the fourth being that a claim that holds is knowledge. Measured:
  a typed `a + b` takes 198 steps as written and 70 specialized.
  Nothing is built.

- **2026-12-04 — Each language reserves its own words; a function
  with types reads no name of the text's (the book pass).** By the
  rulings on `docs/records/book-pass/reserved-words-and-shadowing.md`.
  Allegretto reserves seven words where it reserved fourteen; the
  standard notation reserves the other seven. The form of a function
  with types names the kernel's `then` and `claim` through the
  standard module, so a text that binds those names changes nothing.

- **2026-12-04 — The standard module's types in a file of their own
  (the book pass).** By a ruling on the fourth harness-decided trial. The
  standard language is three modules: `value.alg`, `types.alg` and
  `standard.alg` under `next/ext/standard/lib/`. `member` looks for a
  field, a computed member, then a method, which it gives bound.

- **2026-12-04 — Reserved words, shadowing and what a form may read,
  proposed (the book pass).**
  `docs/records/book-pass/reserved-words-and-shadowing.md`, asked for
  by the maintainer on PR #415. Four points: a language reserves only
  the words its own forms need; a form reads no name the author did
  not write; a text may bind any name that is not reserved; a term is
  redefined by a language, not by accident. Nothing is built.

- **2026-12-04 — What a text is handed, second part, and the types
  score (the book pass).** Chunk N3 (what a text is handed). The
  usual configuration of the standard language hands a text `output`,
  the standard module, `print` and the types by name
  (`next/ext/standard/configuration.ts`). `tests/logical.alg` runs
  whole as it is written. `npx tsx next/ext/types-score.ts` is the
  oracle of the fourth harness-decided trial: 30 of 96 pins hold.

- **2026-12-04 — The standard language shipped built (the book
  pass).** Chunk N2f (the standard language shipped built), ruled on
  PR #415. The standard module moved to `next/ext/standard/lib/` and
  is built once by the engine into a record under `dist/`
  (`next/ext/shipped.ts`). A program read as the standard language is
  given the module with no text of it read: its first loading takes
  570,028 steps where it took 8.34 million.

- **2026-12-04 — The standard language's forms that add a rule (the
  book pass).** Chunk N2d (the standard language's forms that add a
  rule): a type beside a value, a function with types, `instanceof`,
  `subtypeof`, `~T`, `F of v`, `error`, a text with parts in braces,
  `none`. Each calls one function of `next/ext/standard/standard.alg`;
  the functions are stand-ins until the types extension. The text of
  the module doubled, and its first loading takes 8.34 million steps
  where it took 4.26.

- **2026-12-04 — What a text is handed, first part (the book pass).**
  Chunk N3 (what a text is handed), by the maintainer's rulings of
  2026-12-04. Whoever begins a loading may hand every text lines it
  does not write: a capability, a module, a name. A line the text
  writes itself is the only one, and a loading that hands nothing
  asks every text to declare all it uses. `next/ext/lib/loader.alg`
  and `next/ext/run.ts`; four tests in `next/ext/loader.test.ts`.
  `print` follows.
- **2026-12-04 — The types slice for the fourth trial, proposed (the
  book pass).** `docs/records/book-pass/m4-types-slice.md`, the third
  output of the decision review for milestone 4's types. The slice:
  the standard module's six types, their members and `print`, cut as
  five programs of `tests/` holding 96 pins. Five questions to rule
  before the trial, among them how a program that writes no import
  and declares no capability comes to print. Nothing is built.

- **2026-12-04 — Tests for the two mends of trial C (the book pass).**
  Trial C of B-210 (the harness-decided trials) mended `line_starts` of
  `next/ext/lib/engine.alg` and `made` of `next/ext/lib/class.alg`, and
  could bring no test: the plan's boundary, written by the review
  session, left the `.test.alg` files out. The review session adds
  them. `engine.test.alg`: lines of no bytes, a text of one line, and a
  line feed at the last byte, which begins a line. `class.test.alg`:
  a range given twice, a range inside another, a range that ends at
  byte 255. Four faults put into the two mended functions were each
  caught by these tests.

- **2026-12-04 — A language kept between loadings (the book pass).**
  Chunk N2e (the standard language's grammar prepared once), second
  half, by the maintainer's ruling of 2026-12-04. The loader's
  `language` gives what a loading needs of its language, and `start`
  of `next/ext/run.ts` keeps it for a kernel while every text read for
  it is unchanged. A two-line text read as the standard language loads
  in 24,625 steps where it took 3.9 million; `first.main.alg` in 0.38
  million where it took 4.3 million. Four tests in
  `next/ext/standard.test.ts`. Record: `docs/plans/book-pass.md`
  section 7.
- **2026-12-03 — The engine's reading scored (the book pass).** The
  oracle of trial C: `npx tsx next/ext/reading-score.ts` reads 31
  texts with the engine, compares each tree or refusal with the one
  kept under `next/ext/reading/kept/`, and prints the steps. At the
  start: 31 of 31, and 8,420,188 steps. `next/ext/reading-score.test.ts`
  holds it in the suite. Of 14 faults put into the engine's texts on a
  copy of the tree, the score caught 11 and the engine's own tests the
  other 3. Record: `docs/plans/book-pass.md` section 7.
- **2026-12-03 — A function written as an argument is asked what it
  holds (the book pass).** Chunk K22 (the cause of a function made that applies an unknown where it means nothing).
  `specializedFor` of `next/kernel/machine.ts` evaluates a function
  written directly as an argument before it reads the arguments, so
  one that holds an unknown of the body around it gets no specialized
  instance outside that body. B-218 (a function made that applies an unknown where it means nothing)
  is closed, and its test in `next/ext/walks.test.ts` is no longer
  marked to do. Record: `docs/plans/book-pass.md` section 7.
- **2026-12-03 — A loading reads each text once (the book pass).**
  Chunk N2e (the standard language's grammar prepared once), first
  half. The cost the chunk was planned for was text read again, not a
  grammar prepared again. The loader now loads the language's module
  once in a loading (`with_language` in `next/ext/lib/loader.alg`),
  and the tree of Allegretto's own functions is read once for a kernel
  (`own_read`, called by `next/ext/run.ts`). A two-line text read as
  Allegretto loads in 22,037 steps where it took 807,430. One read as
  the standard language loads in 3.9 million where it took 8.4
  million. Two tests in `next/ext/standard.test.ts` hold it. Record:
  `docs/plans/book-pass.md` section 7.
- **2026-12-03 — The mended walks' parts and order held by tests (the
  book pass).** Chunk K21 (the parts and the order of the walks trial B mended, held by tests):
  `next/kernel/walks.test.ts` and `next/ext/walks.test.ts`, 19 tests
  and one to do. Of 22 faults put into the walks one at a time, 17
  are caught where 11 were. The kernel faults where an unknown is
  given what it stands for twice. `entriesKnown` asks once whether an
  entry is skipped. A fault of the specializer found on the way is
  filed as B-218 (a function made that applies an unknown where it means nothing).

- **2026-12-03 — The road's estimate replaced (the book pass).**
  `docs/plans/book-pass.md` §11.1 now counts chunks, the maintainer's
  time and usage beside the weeks: 125 to 165 chunks, 15 to 23 weeks
  where the table before guessed 24 to 35. The review session's usage
  is measured for each chunk from here.

- **2026-12-03 — The marks of trial B's oracle taken off (the book
  pass).** Trial B mended every walk its oracle reaches. The ten
  tests of `next/kernel/deep-walks.test.ts` and
  `next/ext/deep-walks.test.ts` are no longer marked to do, and the
  suite counts them. Chunk K21 (the parts and the order of the walks trial B mended, held by tests)
  is added to `docs/plans/book-pass.md`, by the rulings on the trial.

- **2026-12-03 — A function applied to a list of arguments (the
  book pass).** Chunk K20 (a function applied to a list of arguments) of `docs/plans/book-pass.md`. The
  kernel primitive `apply(function, arguments)` in both kernels, by
  `docs/records/book-pass/kernel-apply.md`: the application a text
  writes with its arguments in a row, made from a list. The
  kernel's interface is version 3. The standard language's notation
  gives `applied(f, args)` for every application and every sign,

- **2026-12-03 — The standard language's forms give calls (the book
  pass).** The first part of chunk N2b (the standard language's forms that have no pattern)
  of `docs/plans/book-pass.md`. `next/ext/standard/standard.alg` is
  the standard language's notation in place of chunk N1's stand-in:
  a value written out, a list, a record, a sign, a member, an entry
  by place and an application each give a call of a function of
  that module, by `docs/records/book-pass/m4-types-seam.md` §2. The
  functions are the least that runs a program, for the types
  extension to replace. A minus before a number written out is part
  of the number. Eight programs under `next/ext/standard/` state
  what they write. Steps for each form are in the plan's §7.

- **2026-12-03 — The oracle of trial B (the book pass).** The first
  chunk of trial B in `docs/plans/harness-decided-trials.md` §10. `next/kernel/deep-walks.test.ts` and
  `next/ext/deep-walks.test.ts` hold ten tests, each to do, that
  reach a walk of the kernel with a value nested 100,000 levels;
  `npx tsx next/kernel/deep-walks-score.ts` reads 0 of 10. What the
  oracle found goes into the plan in a pull request of its own: a
  walk the first count missed (`keyOf` with `contentKeyOf`), one
  left out because nothing nests deep enough to reach it (`leftOf`),
  and that two walks stop at a count and are tested by the steps of
  the function made.
  Filed: B-216 (the kernel's other places that call themselves once a level).

- **2026-12-03 — A notation's form asks which names are bound (the
  book pass).** Chunk N2a (the nodes by which a notation's form asks
  about names) of `docs/plans/book-pass.md`, by the rulings of
  `docs/records/book-pass/m4-types-seam.md` §8. A form gives a node
  `use_bindings` with the names it asks about and a function;
  `next/ext/lib/meaning.alg` calls the function when the scope has
  been read, with the names bound and those not, and what it gives
  stands in the node's place. A line `bind` binds several names to
  one value, held once under a name made from the line's place.
  `next/ext/lib/names.alg` makes the nodes. The reader's comparison
  of two readings passes over an entry that holds a function. No
  form of the standard language is in it.
- **2026-12-03 — A budget that grows with a list's bytes (the book
  pass).** By the maintainer's ruling on trial A of B-210 (the
  harness-decided trials). In `next/prims/reference.ts` a definition
  is given 3,300 steps for each byte of its list's arguments, and
  never fewer than the 2,000,000 it had; the constant of 100,000,000
  for a list with a long text is gone. The score prints how many
  lists the reference kernel did not see, by primitive: 28, all with
  a text of 30,000 bytes, which that kernel cannot walk on the
  host's stack. Whole score: 30 of 30 agree.
- **2026-12-03 — The five mends hold as tests (the book pass).**
  Chunks A1, A2 and A3 of `docs/plans/harness-decided-trials.md`
  merged, so the five tests of `next/prims/mends.test.ts` lose their
  to-do mark and fail the suite if they stop passing.
  `mends-score.ts`: 5 of 5 hold. By the maintainer's rulings on
  trial A, `next/prims/index.ts` says beside `fromFloat` why the one
  pattern is `7ff8000000000000`, and beside `float.neg` that a
  change of sign computes nothing; no hash changes.
- **2026-12-03 — A text read as a language whoever begins the
  reading names (the book pass).** Chunk N1 (a reading that begins in
  a notation handed to it), the first of the standard language's
  notation. The loader takes the path of a notation, and the texts it
  loads are read in Allegretto's grammar changed by it. A stand-in,
  `next/ext/standard/standard.alg`, changes what a literal and two
  signs give; `next/ext/standard.test.ts` runs its programs. The
  meaning rules are unchanged.

- **2026-12-02 — The bound of capabilities, built (the book pass).**
  Chunk K18 (the bound of capabilities as a claim), to its proposal
  as ruled the same day. `next/ext/lib/bounds.alg` is two functions
  written in Allegretto over the kernel's `specialize` and
  `describe`: `held`, the parts of capabilities a function holds,
  and `within`, true where each is among those allowed. A bound is a
  claim. No kernel file changed. `next/ext/bounds.test.ts` holds it
  on both kernels. The two kernels differ on a function that calls
  itself: the reference kernel holds more, never less.

- **2026-12-02 — The vision says what the design is held to (the
  book pass).** `docs/book/vision.md` gains §1b: three tests, each with
  how it fails. Few concepts, each doing all it can. A design is
  finished when it can be explained, and the book is where that is
  checked. Built for use, with abstraction costing nothing at run
  time. From three principles the maintainer stated on 2026-12-02.
  The edits that follow from it are in §2, §4, principles 1 and 10,
  and two new pictures in §6. A Tier-0 change, in a pull request of
  its own.

- **2026-12-12 — Fields written in a text (the book pass).** Chunk
  K17 (metadata fields and their rules). A text read by the engine
  may name `register` and `carried`. The example
  `next/ext/examples/fields.main.alg` runs a module that owns a
  field and a program that reads it. The comparison with the
  bootstrap counts a text the bootstrap refuses only for those two
  names apart, as one where the engine is ahead. Plan
  `docs/plans/book-pass.md` section 7.

- **2026-12-12 — Metadata fields and their rules in the kernel (the
  book pass).** Chunk K17 (metadata fields and their rules), to
  `docs/records/book-pass/k17-metadata-fields-proposal.md` as ruled.
  Bits, a structure and a function may carry fields. An extension
  registers a field with its rule and is given the writer; any code
  reads a field with `carried`. Both kernels ask a rule only where a
  primitive function is applied to something that carries its field,
  so a rule cannot put its field on a value made from values that had
  none. A rule is checked when it is registered and has a budget at
  each run. A program that registers no field takes the steps it
  took. Plan `docs/plans/book-pass.md` section 7.

- **2026-12-12 — The harness of the reference definitions (the book
  pass).** Chunk T0 of `docs/plans/reference-definitions-trial.md`,
  under the maintainer's gate. `next/prims/reference.ts` checks a
  definition's text against its primitive on fixed argument lists, on
  both kernels, and refuses one that uses a shipped primitive;
  `next/prims/reference-score.ts` prints the score, which is 0 of 30.
  The trial's working agents cannot change either: both are outside
  its boundary. Plan `docs/plans/book-pass.md` section 7.

- **2026-12-12 — The walks over an expression keep stacks of their
  own (the book pass).** B-207 (the walks over an expression made
  iterative). The kernel's walks that are not evaluation called
  themselves once a level and failed on the host's stack where a
  value was nested some thousands deep. The three a run makes at
  every call keep a stack written by hand; the others, and the saver,
  run on a trampoline (`next/kernel/walk.ts`). Tests nest a value
  100,000 deep through each walk, and save, load and run a function
  nested as deep. Specializing opens a power with an exponent of
  twenty thousand whole, where past some fifteen hundred the answer
  was "limit". Plan `docs/plans/book-pass.md` section 7.

- **2026-12-12 — The road from here recorded (the book pass).**
  Chunk K16 (partial evaluation and specialization that end on real
  programs) is closed, and B-206 (a specializer that ends on the
  engine) with it. `docs/plans/book-pass.md` §11 records what remains
  on the kernel track and after it with a guess of the time for each,
  the rule that an optimization is worked on now only where it helps
  reach the standard language and the models, and how this project
  and `majodali/project-orchestrator` are to serve each other.
  `docs/book/layers.md` §3 maps its milestones to the rebuild's nine.
  Seventeen rows of `next/decisions.json` owned by the kernel stream
  move to "written": the engine, the loader and the specializer were
  built and their rows had not followed.

- **2026-12-11 — The engine specialized, measured over every text
  (the book pass).** Chunk K16 (partial evaluation and specialization
  that end on real programs), step 3 of the engine proposal. The
  command `next/ext/specialized.ts` reads every `.alg` under `next/`
  with the engine and with what `specialize` makes of it over
  Allegretto's whole grammar. All 216 texts give the same by both.
  The first run saved 8 steps in a hundred, and showed a fault: a
  value of the program first needed while specializing, under a
  condition not decided, was left not known where working it out
  called a function being opened. Such a value is now worked out as
  it would have been before the specialization began. With that, the
  function made takes 68,658,996 steps where the engine takes
  116,293,741, 41 in a hundred fewer, and 502 seconds where the
  engine takes 654. One test's budget for `specialize` was raised,
  with a bound added. Plan `docs/plans/book-pass.md` section 7.

- **2026-12-11 — A call skips what holds none of its parameters
  (the book pass).** Chunk K16 (partial evaluation and specialization
  that end on real programs). Applying a function copied its whole
  body at every call, and the body of a function made by `specialize`
  is mostly known values and specialized instances that name none of
  its parameters: on the fixed text of 266 lines the function made
  took four tenths fewer steps than the engine and the same time.
  Each expression, structure and function now keeps its span, the
  least and the greatest number of a parameter beneath it, and a call
  gives back any part whose span lies outside the parameters being
  replaced. Results and steps are unchanged; the function made walks
  4,120,209 nodes on that text where it walked 10,763,493, and reads
  it in some 13 seconds where the engine takes some 15. Both kernels
  have it: `next/kernel/core.ts`, tests in `next/kernel/core.test.ts`.
  Plan `docs/plans/book-pass.md` section 7.

- **2026-12-10 — The engine specialized over Allegretto's whole
  grammar pays (the book pass).** Chunk K16 (partial evaluation and
  specialization that end on real programs). The lines read in turns
  carried the context and the grammar of each next line in one
  structure with each result, so the grammar was unknown after the
  first line and every line was read by the engine as written. They
  now keep their own as parameters, and a result carries another only
  once a line has changed the grammar. Over the fixed text of 266
  lines the function made takes 2,016,698 steps where the engine
  takes 3,421,871. Nothing the engine reads changes. Tests: none new.

- **2026-12-10 — In the engine, what is known travels apart from the
  text (the book pass).** Chunk K16 (partial evaluation and
  specialization that end on real programs), step 2 of the engine. In
  `next/ext/lib/engine.alg` the prepared grammar is a parameter of
  its own beside the context, and a rule's items are walked as a
  chain made when the grammar is prepared. Nothing the engine reads
  changes. Specialized over a grammar, the engine now takes under
  half the steps on small grammars: a floating-point literal in 1,455
  where the engine takes 3,440 and a scanner written by hand 677.
  Allegretto's own grammars gain little yet. Tests: none new.

- **2026-12-10 — A specialized instance for the knowledge that
  applies (the book pass).** Chunk K16 (partial evaluation and
  specialization that end on real programs), on the machine kernel.
  The term "copy" is "specialized instance" from this date, and the
  names in a function made are `kernel.specialized.N`. A function is
  specialized first knowing nothing but its known arguments; where
  the facts in force at a call are about something its body looks up,
  an instance is made for exactly that knowledge, and is never called
  where another applies. The experiments are measured by how far the
  function made has come from the program toward the one written by
  hand, in proportion, to be above 0.9 in steps and in depth. Tests:
  3 new.

- **2026-12-09 — A branch knows how its condition came out (the book
  pass).** Chunk K16 (partial evaluation and specialization that end
  on real programs), on the machine kernel. While a function is
  specialized, each branch of a conditional not decided is evaluated
  with what the condition teaches: that it held or did not, and,
  where it is an equality with a known value that held, the value of
  the other side. Equality is the same either way round. An answer is
  kept with the facts it used and serves only where they hold; it is
  kept so only where it is known. A copy's body knows nothing of the
  branch that reached it: that is the next part. Tests: 6 new; one
  experiment is on par.

- **2026-12-09 — The depth of an evaluation is measured (the book
  pass).** Chunk K16 (partial evaluation and specialization that end
  on real programs). The machine reports, beside steps, the most
  calls an evaluation kept waiting at once: `Result.depth`, optional,
  in `next/kernel/interface.ts`. The reference kernel gives none. The
  experiments hold it beside steps. Tests: 1 new, on both kernels.

- **2026-12-09 — Experiments in specialization (the book pass).**
  Chunk K16 (partial evaluation and specialization that end on real
  programs), by ruling: before the engine's own text is changed, a
  suite of cases where a large gain is hoped for.
  `next/ext/experiments.test.ts` holds thirteen, each a program, the
  same written by hand, and the ratio of their steps. The function
  made takes from 1.0 to 60 times the hand's steps; eleven of the
  thirteen are to-do. No kernel file changes. B-208 (specialization
  and partial evaluation made one) is filed as the goal. Tests: 27
  new, 11 of them to-do.

- **2026-12-08 — What is left unevaluated is specialized too (the
  book pass).** Part of chunk K16 (partial evaluation and
  specialization that end on real programs), on the machine kernel.
  An entry of a structure that nothing needed while
  specializing was left as written, a call of the function as
  written; the engine's reading sits in such entries. Each is now
  evaluated ahead before the function is made, as under a condition
  not decided, until none is left. In such a value every call goes
  to the rule for copies, so a function that hands itself on in a
  structure is not opened without end. The engine over the flat
  grammar gets 60 copies where it got one; its gain waits on the
  engine's own text, the next step. Tests: 4 new.

- **2026-12-08 — The specializer writes a block out in what it
  makes (the book pass).** Part of chunk K16 (partial evaluation and
  specialization that end on real programs), on the machine kernel.
  Where what is left reads a name of a block that was evaluated while
  specializing, the name is bound, as `kernel.scope.N.name`, in a
  block around the body in which its block was evaluated. The fault
  held since 2026-12-07 by giving back the function as written is
  mended: a function written in a block, and the engine, are
  specialized into new functions again. A name of one body read from
  another is a kernel fault. The reference kernel still gives back
  the function as written, by ruling. Tests: 3 new, 4 with a
  condition added.

- **2026-12-07 — The specializer makes copies (the book pass).**
  Step B of chunk K16 (partial evaluation and specialization that end
  on real programs), on the machine kernel. While a function is
  specialized, a call to a function being opened is opened under
  decided conditions; under a condition not decided it goes to a copy
  made for the arguments that are known, bound by name in a block
  around the body made. `x => power(x, 5)` runs in 12 steps where the
  original takes 70; a known pattern matched against an unknown text
  in 225 where 420. The engine over Allegretto's whole grammar still
  saves under one per cent: its table of what is remembered, its one
  structure for what is known and what is not, and its walk by a
  number stand in the way, and are a later proposal. A fault on main
  since 2026-11-21 is held on both kernels: where what is left reads
  a name of a block evaluated while specializing, the function made
  gave no value, and the function as written is now given back. The
  engine is such a case and is given back as written; one assertion
  of `next/ext/ext.test.ts` is "the same or fewer" steps by ruling.
  Tests: 12 new, 2 no longer to-do, 1 new to-do.

- **2026-12-07 — The machine evaluates nested expressions off the
  host's stack (the book pass).** Part of chunk K16 (partial
  evaluation and specialization that end on real programs), between
  its steps A and B. An expression nested in its own arguments was
  evaluated on the host's stack, and answered "limit" about 650
  levels deep with its budget unspent. The machine now hands such an
  evaluation to its run loop past 64 levels, as it does a call. The
  reference kernel evaluates on the host's stack by design and stays
  so, by ruling. The other walks over an expression are B-207 (the
  walks over an expression made iterative). Tests: 1 new, on both
  kernels.

- **2026-12-07 — The specializer ends on the engine (the book
  pass).** Step A of chunk K16 (partial evaluation and specialization
  that end on real programs), on the machine kernel. What the
  specializer left of a value is final for that specialization and is
  not evaluated again; a value of the program around the function
  stays itself in the body made and is not worked out at every call.
  The engine specialized over Allegretto's whole grammar ends in 410
  steps, where it did not end in 60,000,000. It saves under one per
  cent of a reading yet: the gain is step B's. Four of the six to-do
  tests of `next/ext/specialize.test.ts` pass; one test of the engine
  is added. The reference kernel keeps its earlier `specialize`, by
  ruling. Tests: 1 new, 4 no longer to-do.

- **2026-12-07 — The specializer diagnosed (the book pass).** Chunk
  K16 (partial evaluation and specialization that end on real
  programs) opens with a diagnosis and no change to the kernel. Two faults are found on small programs. A call to a function
  being opened is never opened, so a known argument of a function that
  calls itself is not used. What is left of an argument is evaluated
  again at each use, a level further each time; where a function calls
  itself from several places the specializer does not end.
  `next/ext/specialize.test.ts` holds five tests of what works and six
  marked to-do that fail today; the suite does not count a to-do test.
  The record is `docs/records/book-pass/k16-specializer-diagnosis.md`.
  Tests: 11 new, 6 of them to-do.

- **2026-12-06 — The engine and the loader are built, and the engine
  reads its own text (chunk E10 of the book pass).** The platform's
  fourteen modules are saved programs, one record each
  (`next/ext/built.ts`), and a loader is started from the records with
  no text read. `next/ext/save.ts` writes a record of a function the
  kernel holds, where only the bootstrap could write one.
  `npx tsx next/ext/build.ts` has the engine build every module of the
  platform from its own text: each is the module it was started from,
  by identity, in 74,133,419 steps. The records are kept under `dist/`,
  named by a hash of the texts, and are in no repository. The
  terminals read with the shipped text primitives: the fixed text
  takes 2,088,216 steps where it took 2,558,315, and 3,563,450 where
  it took 4,209,044. Not done, by ruling: the engine specialized over
  a grammar, which the kernel's specializer does not end on; it is
  B-206 (a specializer that ends on the engine).
- **2026-12-05 — The module loader, written in Allegretto (chunk E9 of
  the book pass).** `next/ext/lib/loader.alg` takes the name of a file
  and gives its module: it reads through the capability `files`, has
  the engine read the text in turns with its grammar, loads what the
  text needs first, has the meaning rules write the function, and makes
  the module through the capability `modules`. A module is found beside
  the text that names it, then among the platform's, handed over
  already made. One text is read once and is one module; a circle of
  texts is refused. `modules.make` answers with the module's identity,
  since a primitive function returns data, and a new kernel primitive,
  `made(identity)`, gives the module. With the loader, a module that is
  used may have a key, and the reader's stand-in for a loader is gone.
  10 tests in `next/ext/loader.test.ts`; a program of three files gives
  the bootstrap's module by identity.
- **2026-12-04 — The parser's state has parts by name (chunk E8 of the
  book pass, second part, second half).** A grammar says which parts it
  has (`grammar.with_part`); a terminal that keeps a state names the
  one it reads and changes; space that reads the state names its part.
  The layout's columns are the part `layout`. A notation adds a part
  with `change.part`, and a terminal it brings is held to the parts it
  adds: it can keep a state of its own, and cannot touch the layout's.
  A part a `use` brings begins at the `use`. Both readers give the same
  tree for 206 of 215 texts and both refuse 9; both emitters give the
  same module for 195 and both refuse 20. 12 deliberate faults, 12
  caught. A part ends with the block its `use` is in. The speed test
  reads a fixed text, `next/ext/speed-text.txt`, by ruling: its limits
  on steps were passed when the modules it read grew, with an engine
  no slower. With this E8 is built, but for the right to change the
  grammar as a capability of the launcher.
- **2026-12-04 — Worked examples for every rule of the parser, each
  one run by the suite.** Five modules, `next/ext/lib/examples_*.test.alg`
  with 92 claims, and the texts of `next/ext/examples/`, seven programs
  with `use` and the three modules they use. Each example names the
  decision it shows, gives a grammar and a text, and claims what is
  read. `next/ext/examples.md` is the index, and sixteen entries of the
  inventory name their example. The comparison of the two readers no
  longer stops at a text with `use`: it tells that text as refused and
  reads on.
- **2026-12-03 — A notation that only adds needs no `changing`: the
  text is checked, and not the grammar (chunk E8 of the book pass,
  second part, first half).** Each line after a `use` is also read in
  the grammar before it, and a line that no longer has the reading it
  had is refused, with both readings shown. So `use ratio.fractions`
  is enough, and a notation that would turn `1` and `+ 2` on two lines
  from 3 into 2 is refused where it was let by. `changing` stays for a
  notation meant to replace, remove or wrap a rule; its lines are not
  compared. Lines after a `use` take about twice the steps. 26 tests
  in `next/ext/use.test.ts`. Still to come in E8: the named parts of
  the parser's state.
- **2026-12-03 — The kernel's call `check` is removed, and the kernel
  reads no environment.** Both were ruled earlier and waited for the
  acceptance stream, which no longer uses either. A check is `evaluate`
  with `speculative`, and whoever asks goes over what the result lists
  as untouched; the nine kernel tests written for the call hold what
  they held through a helper that does that. The variant is chosen in
  the process, `useVariant` of `next/kernel/create.ts`, and no longer
  by the variable `ALLEGRO_KERNEL`. Two assertions changed, each with a
  comment. 184 kernel tests on each variant.
- **2026-12-02 — The speed test holds steps, and time only on
  request.** `next/ext/ext.test.ts` failed two pull requests on the
  machine that runs the suite for them: 13.4 seconds where the limit
  was 10, for the same 2,558,315 steps that take 6 to 7 seconds where
  the target was measured. Ruled: the steps stay held on every run,
  and the time is held with `ALLEGRO_SPEED=1`.
- **2026-12-02 — `use` is a reserved word; the rulings on PR #324.**
  A notation that adds a line of a name and an expression left a later
  `use` line two readings; `use` is now no name, as `import` is. One
  test. Recorded with it: a rival of a line that asks for a change
  ends at the same byte; and the rule to come for "A notation a text
  uses can only add", which checks the text and not the grammar.
- **2026-12-01 — A text changes the grammar it is read in (chunk E8 of
  the book pass, first part).** `use m.a` brings a notation: a list of
  changes a module exports, named by its path. The engine reads a
  text's lines in turns with the grammar (`grammar.turns`): at a `use`
  the reader (`next/ext/lib/reader.alg`) reads the used module's text,
  builds it, takes the notation from an instance with no capability and
  no input, and the lines after, to the end of the block, are read in
  the grammar changed. A notation's part of the tree reads its module
  through a binding no text can write, so the text may bind the
  module's name and need not import it. A notation only adds, unless
  the line names rules after `changing`; none changes the grammar
  again. `next/ext/run.ts` reads with the engine and runs through the
  kernel; 23 tests in `next/ext/use.test.ts`. The two readers give the
  same tree for 198 of 200 texts and both refuse 2; the two emitters
  give the same module for 190 and both refuse 10. 28 deliberate
  faults: 23 failed a test at once, a test was added for each of 4
  more, and one showed a step that did nothing, now taken out. Not in this part: the named parts of the parser's
  state.
- **2026-11-30 — The form `keyed` is ratified.** Ruled on PR #322: a
  description writes a structure's entry keyed by a module's key as the
  form `keyed`, with no key. The inventory's entry "A description is
  plain data in a fixed set of forms" says so, with fourteen forms.
  Records only.
- **2026-11-29 — What a tree of Allegretto means, written in Allegretto
  (chunk E7 of the book pass, second part).** `next/ext/lib/meaning.alg`
  takes the tree the engine reads and gives the description of the
  module's function, its declarations and its count of keys; the kernel
  builds the function. `next/ext/modules.ts` compares the module with
  the bootstrap's for every `.alg` under `next/`: 182 texts, 172 the
  same module by identity and with the same places, 10 refused by both
  (4 in the same words), none different, in 120,236,989 steps. Among
  the 172 are the engine's own modules and the meaning rules
  themselves. A description gains one form, `keyed`, for an entry keyed
  by a module's key, and keeps a symbol key as it is: a structure with
  a named entry, described and built again, had another identity. The
  refusals the bootstrap's reader makes after it has parsed are ported:
  a header line or `export` in a block, and a statement above `x <- e`
  that needs `x`. 34 deliberate faults: 27 failed a test at once, and a
  test was added for each of the other 7. The suite compares a part of
  24 texts and 26 small ones, in about 25 seconds.
- **2026-11-29 — The comparison of the two readers reads every text in
  one launch.** `next/ext/readers.ts`: the grammar is prepared once and
  one kernel reads all the texts. 180 texts, 178 the same tree, 2
  refused by both, in 105,563,911 steps. The part the suite compares
  takes about 15 seconds, where it took 30. A pass over the kernel's
  host code for speed found nothing that could be measured, and
  changed nothing.
- **2026-11-29 — A check is an ordinary evaluation, asked two things.**
  `Kernel.evaluate` takes `speculative`: nothing is performed, and both
  branches of what cannot be decided are evaluated. Its result lists
  what it did not go into, `untouched`: each function met, called or
  not, a binding nothing read, an argument nothing needed, an entry
  nothing read, each with its place. Whoever asked evaluates what it
  chooses of them. Nothing of such an evaluation stays in the kernel.
  `Kernel.check` is that evaluation followed by all it left untouched,
  and is to be retired when the launcher has moved. "Check reaches every
  claim" is reworded: every claim a run could reach, and what is not
  reached is told.
- **2026-11-28 — Three faults of the kernel's check, found by the
  acceptance stream, fixed on both variants.** A check opens a call a
  run would make, a function that calls itself among them, so a claim
  that rests on one is decided or refuted; a call stays a call only
  under a condition the check could not decide. What a check leaves
  waiting does not outlast it. A function nothing binds by name, written
  as an entry or handed to a function that does not call it, is opened.
  `createKernelOf(variant)` gives a kernel of a variant by name.
- **2026-11-28 — Allegretto read by the engine: the same tree as the
  bootstrap's.** `next/ext/lib/allegretto.alg`, new: Allegretto's whole
  grammar as a value, blocks by indentation among it, giving the tree
  of a text with the place of each part. `next/ext/readers.ts` writes
  the bootstrap's tree and the engine's in one form and compares them:
  of the 167 `.alg` texts under `next/`, 165 give the same tree, places
  among them, and 2 are refused by both. The engine's own text is one
  of the 165. A place's line is found in a table of where lines begin.
  With the whole grammar a module of 252 lines takes 3,954,627 steps
  and about 13 seconds, over the target of 10. What a tree means, its
  function's description, is not built yet.
- **2026-11-27 — Rows open to new signs, conflicts settled by the text,
  and errors refused before a text is read.** A row of signs keeps what
  it was made from: `change.level` adds a level to it and
  `change.signs` adds signs to a level it has, and a level may say what
  its own signs give. `change.changed_by` takes the using text's own
  change: where it replaces or removes a rule, what other changes do to
  that rule is set aside. Preparing a grammar, and changing one, refuse
  a rule or a reserved set named that the grammar has not; a rule
  nothing reaches is still only reported.
- **2026-11-27 — Grammars changed and combined.** `next/ext/lib/change.alg`,
  new: a change is operations on rules by name: add, append, replace,
  remove, wrap, and reserve for a set of words. `changed` makes a list
  of changes in whatever order, or refuses a conflict before any text
  is read. `used` is for a notation a text brings in: it refuses one
  that changes a rule it did not add, adds to a rule a guard in force
  tests cannot be read, reserves a word in a set in force, or brings a
  terminal that touches the state, unless the text names what is
  changed. `analysis.faults` gives what is wrong with a grammar: a rule
  or a reserved set named that it has not, and a rule nothing reaches.
- **2026-11-26 — What a parse gives.** In `next/ext/lib/engine.alg` a
  reading gives a value and no longer a tree: a terminal the text it
  read, a sequence and a repetition what their items give, and a form
  made with `grammar.giving` what its function makes of that, with the
  place it read: `{source, start, end}`, each end an index, a line and
  a column. `engine.parse` gives the one reading and claims there is
  one; a text that reads two ways refutes the claim. A rule a grammar
  marks settled is claimed to have one result at most wherever it is
  read. `next/ext/lib/levels.alg`, new: levels of binding by name, each
  placed by the levels it names, and a row of signs grouped by them.
  `flat.alg` groups its rows by Allegretto's eight levels. "A parser
  records where each expression came from in its text" is reworded to
  the ruling of 2026-11-22.
- **2026-11-26 — A rule that begins with itself costs in line with its
  text.** A turn reads on only from the results the turn before added:
  a row of 80 operands through `sum = sum "+" one | one` takes 62,129
  steps, where it took 711,225. Rulings recorded: a state is a bits
  value; `newline` holds only at the block's column, and "Offside rule
  through stateful indent terminals" is reworded; a tab counts as one
  column.
- **2026-11-25 — The engine reads rules that begin with themselves, and
  carries a state.** In `next/ext/lib/engine.alg` a rule that can begin
  with itself is read in turns at a position until a turn adds no
  result, so `sum = sum "+" one | one` reads "1+2+3" as (1+2)+3. A
  result carries a state, a bits value; a terminal made with `stepper`
  reads it and may change it. A grammar has a function for space, read
  after a terminal made `spaced`, and sets of reserved words by name,
  to which a grammar adds. `next/ext/lib/offside.alg` gives blocks by
  indentation as terminals over a state of columns: `newline`,
  `indent`, `dedent`, `sameline`. A rule that touches the state is not
  remembered. A module of 226 lines is read in 2,113,919 steps and
  about 7 seconds.
- **2026-11-25 — A parser engine written in Allegretto, and the speed
  target met.** Five modules under `next/ext/lib/`, each with a test
  module. `class.alg`: a class of bytes as 256 bits. `grammar.alg`: a
  grammar as a value in seven rule forms, and terminals as functions
  of a text and a position. `analysis.alg`: which rules can read no
  byte, the bytes each item can begin with, and the rules worth
  remembering. `engine.alg`: every reading of a text, with no meaning
  given to the order of alternatives, or the farthest position where
  no reading goes on. `flat.alg`: a grammar for Allegretto written
  with no indented block. The engine reads a module of 207 lines of
  Allegretto in 2,280,434 steps and about 7 seconds; the target is 10.
  The kernel's `specialize` makes the engine over a grammar 6 to 20
  percent cheaper on small grammars and does not finish on this one.
  Not yet: a rule that begins with itself, a state beside the
  position, and trees as descriptions.
- **2026-11-24 — What the parser engine stands on.** Allegretto modules
  under `next/ext/` now have tests: a module `<name>.test.alg` beside
  what it tests, its claims the assertions, run by
  `next/ext/ext.test.ts`. `next/ext/lib/map.alg` is a map from whole
  numbers to values, a tree that shares all but the path to a key;
  `next/ext/lib/set.alg` is a set on it. Four shipped primitives read a
  text from a byte position: `text.byte`, `text.span`, `text.starts`
  and `text.until`. An Allegretto text cannot name them until the
  emitter lists them. The kernel no longer builds a key and a record
  for every call of a primitive, nor a list of 64 numbers for every
  count: a map of 10,000 entries is built and read in 4,652,564 steps
  and about 12 seconds, where it took 18. The tests that run a module
  are left out on the reference kernel, whose depth the modules
  outgrow.
- **2026-11-24 — A plan for the parser engine and the module loader.**
  `docs/plans/book-pass.md` §10 and eleven chunks in its §5: an engine
  and a loader written in Allegretto under `next/ext/`, ending with the
  bootstrap deleted. No code yet.
- **2026-11-23 — A check that reaches every claim, in the kernel.**
  `Kernel.check` evaluates an expression ahead of what is done: nothing
  is performed, both branches of an unknown conditional are evaluated,
  and then everything left untouched is evaluated too: a binding
  nothing read, an argument nothing needed, an entry nothing read, and
  the body of every function met, with its parameters unknown. The
  result has a record for every claim reached and a list of the other
  refutations found, each with its place. On both kernel variants. The
  launcher's check does not use it yet.
- **2026-11-23 — A hook for diagnostics.** `Kernel.observe` gives the
  kernel's host one call for each branch taken, call opened, claim
  decided and effect performed, with the place of the part and whether
  it was evaluated ahead. A host can tell from it which branches a run
  took and which a specialization reached, with the program unchanged.
  Allegro code never sees it. Nothing uses it yet.
- **2026-11-22 — Places in the text; descriptions keyed by name.** An
  application, a function and a structure may say where they were
  written: the name of the text and two locations. A copy keeps the
  place, and so does what an evaluation leaves of the part. A claim's
  record gives it. A host gives a place through the three builders or
  a saved program's node, and reads it with `placeOf`. A description's
  entries are now keyed by name, `at` among them, and `build` passes
  over an entry it does not know. Three decisions are recorded from
  the discussion of early phases; nothing of them is built.
- **2026-11-21 — The machine is the kernel.** `next/kernel/create.ts`
  now gives the kernel variant that keeps its own stack. The reference
  kernel stays in the tree as the one to compare against, and
  `ALLEGRO_KERNEL=reference` gives it. The kernel's tests run on both.
  This closes the rebuild of the kernel that `docs/plans/book-pass.md`
  §9 planned.
- **2026-11-21 — Specialization and sampling.** Two kernel primitives,
  on both variants. `specialize(f, steps)` evaluates a function's body
  with its parameters unknown, both branches of an unknown conditional
  included, performs no effect, and gives a function of the same module
  whose body is what is left. `sample(claim, cases)` evaluates a claim
  on each case: true of all, it is recorded as sampled, and what rests
  on it is no stronger; a case it fails refutes it. A claim's record
  gains the count `sampled`. Fixed on the machine: a slice could pause
  work done ahead and leave the kernel performing no effect.
- **2026-11-20 — Sharing.** On the machine, values share what an
  operation does not change. Putting an entry at the end of a structure
  copies nothing; an entry is found by its key or its place without a
  search; a part of a bits value is a view of it; two bits values
  joined are laid out once, when something reads the bytes, and charged
  then. Building a list of n entries, and a text of n pieces, costs
  about n. A host that reads the bytes of a result is counted against
  the evaluation that made it, and where that budget does not cover the
  read it fails with `LimitFailure`; the length is read without laying
  anything out. Also fixed: a deep evaluation paid for its depth at
  every record of what it rests on.
- **2026-11-20 — The kernel's interface, version 2.** The older forms
  are removed: `Kernel2` and `CreateKernel2`, `scope()` and the scope
  argument of `evaluate`, and `steps` given to `advance`. `fill` now
  takes up what waited on the cell unless it is given `hold: true`.
  `advance` and `fill` take a slice and no budget: a budget is given
  once, to `evaluate`.
- **2026-11-20 — The first of two answers.** `first(a, b)` is the
  kernel's 23rd primitive: it starts both arguments and gives the value
  of whichever is known first. On the machine the work of the one that
  lost is dropped, and `waiting` no longer reports its cells, so a
  launcher may abort the operation behind them. A value with a name
  that loses is worked on again only when something reads it; until
  then its answer is kept, and `kept` reports the cell. A refutation of
  either argument refutes `first` at once. Fixed on the machine: a
  claim held by a waiting claim kept a waiting count after it was
  decided. The notation cannot write `first` yet.
- **2026-11-20 — The interface made one, first half.** `Kernel` and
  `Kernel2` are one interface; `Kernel2` and `CreateKernel2` stay as
  other names for it. `evaluate` needs no scope. `fill` with
  `hold: false` takes up what waited on the cell and returns what
  `advance` returns; with `hold: true` it only records. A budget given
  to `evaluate` is the evaluation's on the reference kernel too, and
  `advance` names an evaluation whose budget was spent. The older
  forms still work and are marked deprecated.
- **2026-11-20 — Budgets and slices.** `Limits` gains `slice`: a call
  on the machine returns "paused" when its slice is spent, and the next
  call of `advance` goes on with the paused task first. Effects, their
  order and the count of steps are those of one call. A budget given to
  `evaluate` is the evaluation's: later work for it counts against what
  is left, and when it is spent the evaluation is over and `advance`
  names it in `limited`. The reference kernel ignores a slice.
- **2026-11-20 — The machine: waiting.** On the machine a computation
  that needs a late answer stops where it stands. Its frames become a
  task, registered on the cell, and `advance` takes it up at that point
  when the cell is filled. Nothing is evaluated or counted twice: taking
  up a recursion 300,000 deep that waits at its bottom takes half a
  second and no step. Answers are acted on in the order they arrive. A
  task whose value nothing will read is not taken up. An attempt that
  waits keeps the budget it has left. The reference is unchanged.
- **2026-11-20 — The machine: evaluation.** `next/kernel/machine.ts`
  is a second kernel variant that keeps its own stack. The environment
  variable `ALLEGRO_KERNEL` chooses it (`machine`); the reference stays
  the one given. The kernel's tests run on both and count the same
  steps. A recursion a million calls deep completes, and a loop of a
  million turns runs in constant space; the reference ends both near
  two thousand. Waiting is unchanged in this chunk. The interface's
  part that evaluates nothing moved into `core.ts`, shared by both.
- **2026-11-20 — The reference kernel in parts.** `next/kernel/kernel.ts`
  is split in three, with no change in behaviour: `values.ts` is the
  representation, `core.ts` is what a kernel does that is no
  evaluation (52 definitions), and `kernel.ts` keeps the evaluator and
  the interface. A second kernel variant will share the first two.
- **2026-11-20 — A plan for the kernel that keeps its own stack.**
  `docs/plans/book-pass.md` §9 and nine chunks in its §5: a second
  kernel variant beside the reference, which stays as the oracle. No
  code yet.
- **2026-11-20 — Streams, large data and iteration (B-203, held and
  ruled).** A stream is a value: `{item, rest}`, with the rest
  evaluated when read. Iteration is recursion, with four functions
  written in Allegretto and no primitive. The kernel is to share what
  an operation does not change. `first` cancels only what nothing else
  can need. Nothing in the kernel changed: three tests hold that a
  stream over late answers already works. Two entries added: 253
  decisions.
- **2026-11-20 — A claim holds only where the statement is the claim;
  four readings and a literal.** From the review of the acceptance
  stream's PR #264. In `next/kernel/kernel.ts`: `also` holds its second
  only where its first is itself a claim that waits, so the line after
  `a <- f()` is started at once, as the forms say. In
  `next/ext/allegretto/forms.md`: the module's last statement is
  claimed, a claim statement stands for no second claim, where `sync`
  is written, and `-1.5` as one literal.
- **2026-11-20 — A value that needs itself is refuted.** A fault the
  acceptance stream found: `n <- n + 1`, now that the arrow's name is
  a binding of its block's one group, read itself until the steps or
  the host's stack ran out. In `next/kernel/kernel.ts` a value that is
  needed while it is being evaluated is a refutation. A function that
  calls itself, and a structure whose entry mentions the structure,
  are as before.
- **2026-11-20 — Threads and budgets at run time (B-202, held and
  ruled).** A budget bounds an evaluation and is never filled up
  again; a slice bounds one call and only pauses. One task runs at a
  time, and a slice never changes what happens. `first(a, b)` is ruled
  for the earlier of two answers. In `next/kernel/kernel.ts`: a
  refutation outranks a limit, and a result says where looking for
  more was cut short; the halving is gone. Two entries added: 251
  decisions.
- **2026-11-20 — Symbols and descriptions (the second review's
  cluster 14, closed; the review is ruled).** A symbol is defined by
  what it does, and a fully-qualified name is a spelling the
  language's reader writes. A new decision lists a description's
  forms and says what a parser returns. Five entries retitled, one
  withdrawn, one added: 249 decisions.
- **2026-11-20 — Wording (the second review's cluster 14, in part).**
  Five points ruled and written into the inventory: what the kernel
  does with bits, with a new title; a text that does not parse is a
  failure, and a refutation only at the loader; the order of the four
  strengths; a header note on entries not to build from as written;
  ten terms for the tour, drafted.
- **2026-11-20 — Notation (the second review's cluster 12, closed).**
  Ruled for the parser engine, not built: three rules keep "a notation
  only adds", checked on the grammar; a production may be marked
  `unambiguous`, and the form that changes the grammar is one; the
  right to call `parser.extend` is a capability that a notation
  brought in with `use` does not hold.
- **2026-11-19 — Allegretto's forms and four primitives (the second
  review's cluster 12, in part).** `x <- e` is a binding of its
  block's one group and a statement at its place; `int`, `float`,
  `text` and `bits` are structures. In `next/prims/index.ts`:
  `float.eq`, `float.gt`, `float.ge` and `bits.int`, 26 shipped. The
  forms document's wording gaps are closed. Ruled for the parser
  engine, not built: its table is kept by rule, position and state.
  And `attempt` answers the value itself, or a failure named `refuted`
  or `limit`, where it answered a tagged structure.
- **2026-11-19 — `then` waits for all of its first; an assumption is
  named and can be withdrawn.** Three rulings after cluster 8. In
  `next/kernel/kernel.ts`: `then` starts its second when its first's
  value is known and nothing the first started still goes on; what
  rests on an assumption names the assumption as written; `withdraw`
  makes the kernel evaluate an assumption as a claim. Two discussions
  are filed in the backlog: threads and budgets at run time, and
  streams, large data and asynchronous iteration.
- **2026-11-19 — What a refutation halts (the second review's cluster
  8, closed).** "Halts" has one meaning, in "A refuted value never
  reaches an effect"; seven entries reworded. In
  `next/kernel/kernel.ts`: a call of `advance` that meets a refutation
  performs no further effect in that call; after a refuted statement
  the rest is evaluated ahead, so a further refutation is counted, and
  one that only rests on an earlier one is not.
- **2026-11-19 — Statements do not wait (the second review's cluster
  8, the order of effects).** Ruled: need and `then` order effects,
  and nothing else does, so that effects which do not depend on each
  other run at once. In `next/kernel/kernel.ts`: a new primitive,
  `also(first, second)`, starts both and gives the second's value
  while the first goes on; a claim holds what is written after it;
  the arguments of a primitive function and the entries of a structure
  needed in full no longer wait for one before them. Allegretto's
  block is a chain of `also`, and `sync` writes a block in sequence.
  One entry retitled, one added: 249 decisions. And for late answers:
  a waiting evaluation knows its cells, and `advance` takes up only
  what waited on a cell that was filled, in the order the cells were
  filled. And for failures: a failure is plain data of one shape, with
  `is_failure` and `handle` as Allegretto functions; a statement whose
  value is dropped stands for a claim that it is no failure. One more
  entry retitled.
- **2026-11-18 — Recursion, loops and strength (the second review's
  cluster 9).** Ruled: the kernel never assumes a claim at a recursive
  call and gets no induction rule; the standard language's analysis
  decides recursion. In `next/kernel/kernel.ts`: ahead of what is
  done, a function being opened is not opened again, so a loop that
  carries state ends at a wait; an argument that is a pure primitive
  on known values is evaluated at the call. "Tail calls by sentinel
  and loop" is restated as "A loop written as a recursion runs in
  constant space".
- **2026-11-18 — What is trusted; a result lists its claims (the
  second review's cluster 13).** Ruled: the loader and the parser are
  named in every result; a project's choice of them is bounded by the
  ceiling; the holder of the kernel object is trusted as the launcher
  is; a primitive's hash and its "pure" are its registrar's statement.
  In `next/kernel/kernel.ts` and `next/kernel/interface.ts`:
  `evaluate` and `advance` return one record for each claim as
  written, with counts by outcome and how many wait.
- **2026-11-18 — Phases are rerun; a description means what it
  describes (the second review's cluster 10).** Ruled: no residual is
  saved between executions, the next phase of one execution evaluates
  the residual as the kernel holds it, and saving one returns with
  export. A new decision: an exported program behaves as the program
  does in a kernel. In `next/kernel/kernel.ts`: `describe` writes the
  bindings a function reads, and an argument used more than once and
  not yet evaluated, as a block around the function, renaming where a
  name is taken; `build` takes that form. 248 decisions.
- **2026-11-17 — The first adversarial review closed.** Issues 13,
  24 and 27 ruled: a module has one instance for each distinct set of
  arguments; a proposal holds no capability; an open module hands out
  its bindings and never its keys or capabilities. Of the review's 31
  issues, three remain, two of them to be settled by building.
- **2026-11-18 — Building data (the second review's cluster 11).**
  Five kernel primitives in `next/kernel/kernel.ts`: `put` gives a
  structure one more entry or another value under a key, `key` reads
  an entry's key, `kind` tells what a value is, `symbol` makes a
  symbol from a text and `spelling` reads its name. A program can now
  build a description, which is what a parser yields.
- **2026-11-18 — Attempts and limits (the second review's cluster
  7).** In `next/kernel/kernel.ts`: what goes on from an attempt's
  "limit" rests on a limit, and such an outcome is not restored; a
  step is a bounded amount of work, with joining, slicing and
  comparing bits charged by size and done a byte at a time, and a
  structure handed to a primitive function charged by its entries;
  the host's stack running out inside an attempt is the attempt's
  limit. Pausing at a limit waits for the evaluator's rewrite.
- **2026-11-18 — The weaker outcomes of a claim (the second review's
  cluster 5).** In `next/kernel/kernel.ts`: `assume(x)` records
  "assumed" without evaluating, and names the module whose code
  asked; `undecided(reason)` is what a decision procedure answers when
  it cannot tell, and a claim on it is done and holds nothing back. A
  claim that rests on an assumption comes out assumed. Ruled with it:
  a claim is needed where it is made. The inventory holds 247
  decisions.
- **2026-11-18 — An import is a call of the imported module (the
  second review's cluster 6).** In `next/kernel/kernel.ts`: a module
  is called with its capabilities and inputs only, and the kernel
  supplies each module it imports by identity; one instance for each
  distinct set of arguments, so a module's top-level statements
  happen once; `refuse(reason)`, which is what a withheld capability
  is. `Kernel2.instanceOf` is removed. Allegretto's forms gain
  `import … with …` and `without …`, and declarations may stand
  anywhere at a module's top level.
- **2026-11-17 — Every part of an expression is marked with its
  writer (the second review's cluster 4).** In `next/kernel/kernel.ts`:
  a module's parts are marked when it is made, with the module and
  the function each sits in; every copy and every residual keeps the
  mark; `describe` shows a part only under a right that covers its
  module, and shows any other as opaque with the parameters it
  mentions; a built function is its builder's. A callee can no longer
  read its caller's argument by wrapping and describing it.
- **2026-11-17 — Allegretto's forms for keys.** A header line
  `key name` and a private entry `[name]: e` in a structure literal,
  read as `p[name]`. Ruled and written into
  `next/ext/allegretto/forms.md`; the reader and emitter follow.
- **2026-11-17 — A private member is an entry keyed by a key (the
  second review's cluster 3).** In `next/kernel/kernel.ts`: `get`
  with the key reads the entry; a place and `count` pass over it; a
  primitive function is not handed it and it is not evaluated for
  one. A key slot written as an entry's key takes the module's key.
- **2026-11-17 — A module's identity covers what it declares (the
  second review's cluster 2).** In `next/kernel/kernel.ts`: `module`
  takes the declarations, and an import's identity is part of the
  module's own; calling a module function checks that each import is
  an instance of the module declared; `restore` refuses a claim with
  anything unknown under it. In the data form's second version an
  import is declared with the identity of the module it names.
- **2026-11-17 — A free name never gets a value (the second review's
  cluster 1).** A name means the innermost block's binding, and
  nothing binds a name from outside. In `next/kernel/kernel.ts`:
  `bind` removed; a module with a free name refused; `build` takes
  the values for a description's free names; a needed free name is a
  refutation; `waiting()` lists cells only. A function made in a
  block inside a module keeps the block's names. The inventory holds
  246 decisions.
- **2026-11-17 — The second adversarial review.** Four independent
  reviewers read the 245 decisions, Allegretto's forms and the
  kernel's interface with no reasoning: 60 findings, sorted into 14
  clusters in `docs/records/book-pass/adversarial-review-2.md`, with
  the reports and probes beside it. Nothing is ruled yet.
- **2026-11-17 — Two more rulings of the acceptance stream's session
  recorded.** A recursion's depth is bounded by its step budget and
  by memory only; a condition is a truth value, and anything else is
  refuted. Both from the speed tests of milestone 3.
- **2026-11-17 — The order of definition reworded.** "Order of
  definition carries no meaning" holds for bindings and names its
  three exceptions: a body's statements, a grammar change, a prompt's
  entries. The second adversarial review starts.
- **2026-11-17 — Inputs ruled.** An input is plain data the
  configuration supplies to the module being run, a cell until it is
  supplied; an imported module declares none.
- **2026-11-17 — Three more findings of the adversarial review
  ruled.** A notation a text uses can only add, and changes a
  production it does not own only where the using text names it. A
  grammar change is a statement, with exactly one parse before it.
  Where an access was written is read from a mark the kernel keeps on
  each part of an expression, naming its function. The inventory
  holds 245 decisions.
- **2026-11-16 — No interface call for a whole value.**
  `Kernel2.evaluateInFull`, which merged with the entry below, is
  removed by ruling: the kernel stays minimal, and a caller that wants
  a whole value evaluates the entries it reads. The kernel still
  evaluates in full what it hands a primitive function.
- **2026-11-16 — A structure's entries are evaluated when read.** In
  `next/kernel/kernel.ts`: building a structure evaluates nothing;
  `get` evaluates the entry it reads, at most once; a primitive
  function is handed its arguments in full. With this the
  reference kernel has everything Allegretto's forms ask of it.
- **2026-11-16 — The shipped primitives.** `next/prims/index.ts`
  holds the 22 pure primitives Allegretto's forms name: integer and
  float arithmetic, orderings, texts and conversions over 64 bits.
  Outside its domain a primitive refuses. Each has a content hash
  over its host code, committed in `next/prims/hashes.ts`.
- **2026-11-16 — The block of bindings, and recursion.** In
  `next/kernel/kernel.ts`: the kernel primitive `block(bindings,
  body)`, whose bindings may use each other and themselves, so a
  recursive function is one value. Ahead of what is done, a call
  with the same information is not opened again, so checking a
  program that loops for ever ends. The saved-program data form's
  second version gains the node `datum`, a symbol as data. The
  inventory holds 244 decisions.
- **2026-11-16 — The kernel reads structures and works on bits.** In
  `next/kernel/kernel.ts`: `same` tells two bits values or two symbols
  apart; `join`, `length` and `slice` join, measure and take apart a
  bits value; `get` and `count` read a structure. A primitive
  function refuses by throwing `Refusal`, which the kernel answers
  with a refutation. `Kernel2.symbolData` makes a symbol as data. The
  first three things Allegretto's forms asked of the kernel.
- **2026-11-16 — Allegretto's forms ruled.**
  `next/ext/allegretto/forms.md` states the forms of the first
  notation, each with what it stands for in the kernel, the shipped
  primitives it names, what the kernel stream owes for it, and how it
  differs from the present tree's base grammar. The maintainer
  approved it with one change: a capability is declared by the word
  `capability`.
- **2026-11-16 — Allegretto ruled.** The first notation is
  Allegretto: a small, usable language for the bare kernel and
  nothing else, shipped with the platform. The parser engine and the
  module loader are written in it. The inventory holds 243 decisions.
- **2026-11-16 — The order of effects ruled; sequence built.** The
  kernel gains the primitive `then(first, second)`: the one way a
  text's order becomes an order of effects. Effects on one capability
  keep their order; effects on different capabilities are unordered
  unless an order is declared; a structure's entries are evaluated
  when needed. In `next/kernel/kernel.ts`: `then`, with what follows
  a waiting statement evaluated ahead and no effect performed.
  Entries evaluated when needed and declared orders are not built.
  The inventory holds 241 decisions.
- **2026-11-16 — The acceptance stream's rulings recorded; five
  findings of the adversarial review closed.** The nine lines handed
  over under B-197 (evidence against a ruled decision) are in the
  inventory: effects and strength, a refused proposal, parameter
  claims, the laws of the core types, the standard deriver, sampling,
  how an obligation is named, and `import` against `use`. One entry
  is retitled "A refuted value never reaches an effect". Issues 17
  to 20, 26 and 30 of the adversarial review are closed, and two of
  its notes are filed in the backlog.
- **2026-11-15 — Decision titles made accurate.** Seven entries are
  retitled, and two are new: the general rule that an expression is
  evaluated when its value is needed, and "Describing a function
  requires authority", split from the entry it had been written
  into. Whether a structure needs its entries is open. The decision
  map keeps each former title. The table is in
  `docs/records/book-pass/adversarial-review.md`, "Titles made
  accurate". The inventory holds 239 decisions.
- **2026-11-15 — Solving ruled.** A solver's problem is a function of
  its unknowns. A new kernel primitive specializes a function: it
  evaluates the body with the parameters unknown and returns a
  function whose body is the residual. The solver describes that
  function to read the residual and calls it to try a candidate. Each
  part of a residual keeps the module whose function it came from, so
  specializing a wrapper reads nobody's body. Recorded, not built:
  the build is the next chunk's. The inventory holds 237 decisions.
- **2026-11-15 — Values and descriptions (K4).** Five rulings on what
  Allegro code may do with an expression, two reversing earlier ones.
  A function is opaque: describing one takes a key of the module that
  made it, or the inspection right, and a description is plain data
  that names an unforgeable value without holding it. A function is
  built from a description only when it holds none. No argument can
  be inspected. Arguments are evaluated when they are needed, at most
  once, in the scope where they were written, so a conditional needs
  only the branch taken and an effect happens when its value is
  needed. One primitive returns how an evaluation ended, as data. In
  `next/kernel/kernel.ts`: lazy arguments, `describe`, `build`,
  `attempt`; quotation removed. The inventory holds 236 decisions.
- **2026-11-15 — Identity and strength ruled; the contracts' second
  versions (K3).** A key is made with the module that holds it: the
  kernel hashes a module's content and makes its keys from that
  identity, the same in every kernel. Strength says how a claim was
  settled, and what a result rests on is recorded beside it: a claim
  that used arithmetic is decided and names its primitives. In
  `next/kernel/`: the interface's second version (`Kernel2`) with
  modules, keys, `restsOn` and restore; key slots and stored outcomes
  in the saved-program form; the reference kernel implementing both;
  a SHA-256 checked against the standard's vectors. A key is a
  structure the kernel marks, so the kinds stay seven. The kernel
  computes a key for each stored outcome and refuses one that does
  not match its claim.
- **2026-11-15 — The reference kernel, first part (K2).**
  `next/kernel/kernel.ts` implements the kernel's interface: values of
  the seven kinds, scopes and names, cells, and the evaluation of
  names, structures and calls of composed and primitive functions,
  under a step budget. A name not yet bound is a residual, and what
  waited on a name or a cell is evaluated again by `advance`. Three
  kernel primitives for now: a conditional, a claim and a quotation.
  Tested through the interface only (23 tests), and by the acceptance
  stream's launcher, which runs a saved program on it:
  `npm run launch -- next/launch/fixtures/hello.json` prints
  `hello, world`. Not yet: metadata fields, origins, recursion on
  unknown arguments.
- **2026-11-14 — How a name comes to be checked, ruled.** The kernel
  never refutes an unbound name; evaluating one gives a residual. A
  language checks the names it cares about, from the expression it
  built, and states the result as a claim; the standard language does
  so at the end of a text, so a name may be used before it is defined.
  `docs/plans/book-pass-inventory.md` gains the decision "A language
  checks the names it cares about", and "Only the module being run
  performs effects when instantiated" has its own entry: 233 decisions.
- **2026-11-13 — The kernel's interface and the saved-program data
  form, first versions (K1).** The kernel stream of the rebuild
  program begins. `next/kernel/interface.ts` states what host code can
  ask of a kernel: constructing the seven kinds of value, scopes,
  binding, cells, evaluation under a step budget, and reading results.
  `next/kernel/saved-program.ts` defines the data form of a saved
  program, with its check and its loader: a record that constructs
  values and nothing else, and yields a module function. Two rulings
  made them possible: a module is a function of what it declares, and
  only the module being run performs effects when instantiated. Left
  for the second versions: restored outcomes, keys, origins.
- **2026-11-13 — An adversarial review of phase 1's decisions.** Four
  independent reviewers attacked the 216 ruled decisions of
  `docs/plans/book-pass-inventory.md` for consistency, feasibility and
  security, and one read them as a newcomer. The review session
  checked each finding: 31 issues, none ruled, in
  `docs/records/book-pass/adversarial-review.md`, with the reviewers'
  reports beside it. The decisions are unchanged.
- **2026-11-13 — Phase 1 of the book pass closed.** The decision
  review has ruled every part of `docs/plans/book-pass-inventory.md`:
  231 decisions in 38 chapters, with the planning pilot's 15 entries
  held. The contents are renumbered and the counts recounted. What the
  phase leaves (designs to prove, held findings, what is owed) is in
  `docs/records/book-pass/phase-1-close.md`. Phase 2 is not started;
  the plan is to be revised first.
- **2026-11-13 — Part VI's decisions ruled; every part reviewed.**
  Building and running programs, in
  `docs/plans/book-pass-inventory.md`: 44 decisions in nine chapters,
  each with a use case. The kernel is passive and has a stated
  interface; a launcher does only what cannot be done in Allegro and
  sets the ceiling of capabilities; host code enters only as primitive
  functions, effectful or pure; the platform ships three phases,
  check, run and export; a saved program is a record of interface
  calls, and a stored outcome is restored stamped with its builder's
  name; a target platform is a model and export a transformation into
  it; three things are trusted, the kernel, the launcher and primitive
  functions, and a policy is a claim over what a result rests on. The
  decision review has now covered all six parts; the planning pilot's
  entries are held. No code changed. Record:
  `docs/records/book-pass/dr6-part-6-building-and-running.md`.
- **2026-11-12 — Part V's foundations ruled.** Vivace's part of
  `docs/plans/book-pass-inventory.md` now opens with an introduction
  (what a model and a meta-model are; Vivace's purpose) and eight
  decisions: a model is a value; a transformation is a model; two
  models relate only through a declared mapping; a change to a model
  is a mapping from the old one; solving is proposing a value for an
  unknown, checked by the kernel; a solver sees its problem
  unevaluated; feasible is decided and best says how strongly it
  holds; a model's quality is a question for analysis. The planning
  pilot's entries are held, not ruled. No code changed. Record:
  `docs/records/book-pass/dr5-part-5-vivace.md`.
- **2026-11-12 — Part IV's decisions ruled.** The standard language's
  decisions in `docs/plans/book-pass-inventory.md` are ruled: 66
  decisions in eleven chapters. Every check of the language is a
  claim, and nothing is a claim until someone makes it; an effect is
  the use of a capability; termination is a claim; a private member is
  one whose key not all code holds, and access rules are claims about
  where an access was written; knowledge travels with the value; the
  proof rules are functions of the standard extension; one vocabulary
  of four strengths. A match that can fall through and a failed
  construction become refutations. Part II gains "Reading an
  expression never yields authority". Where the code differs, the
  difference is a held finding on its decision. No code changed.
  Record: `docs/records/book-pass/dr4-part-4-the-standard-language.md`.
- **2026-11-12 — Part III's decisions ruled.** The decisions on syntax
  and modules in `docs/plans/book-pass-inventory.md` are ruled: 23
  decisions in four chapters (Parsing; Changing the grammar; The parser
  engine; Modules and programs). Parsing is evaluation; a grammar is a
  value and every notation stands for an expression; no parser is
  privileged; a text can change the grammar it is read in, with no scan
  ahead of the parse; ambiguity is a claim; grammars combine without
  regard to order; a module is an extension that arrives as a file;
  every program is evaluated the same way, however it arrives. Part II
  gains "What the kernel requires of an extension". Where the code
  differs, the difference is a held finding on its decision. No code
  changed. Record:
  `docs/records/book-pass/dr3-part-3-syntax-and-modules.md`.
- **2026-11-11 — Part II's decisions ruled.** The kernel's decisions in
  `docs/plans/book-pass-inventory.md` are ruled: 49 decisions in seven
  chapters. An extension is made of functions and metadata fields, with
  no fixed points where the evaluator calls into one; a field's rule is
  a pure, bounded function; authority is an unforgeable value;
  capabilities are granted, bounded by claims and supplied per target;
  machine arithmetic is a capability; every value keeps its origin; a
  refutation marks everything computed from it; a recursive call is
  evaluated once for each state of knowledge. Ids 783.

- **2026-11-11 — Part I's decisions ruled.** The first decision review
  is ruled item by item. Part I of the inventory is now a thesis
  statement ("Why a new language, now") and 23 decisions in two
  chapters, worded for a reader who does not know the project: partial
  evaluation as the one operation, phases as configuration, claims
  evaluated like everything else, one way to extend, host code only as
  a capability, and results that say how strongly they hold. The plan
  records the review's purpose: to restore Allegro's original goals
  where implementation choices blurred them. Ids 783.

- **2026-11-10 — the book pass in two phases.** The plan now reviews
  every decision of the inventory first, part by part, ruling each and
  checking it against the code, before any chapter content is written;
  the chapters follow, each with its IR, prose and the code changes its
  rulings named. A ruled decision becomes final with its code in the
  second phase. The briefs gain the decision-review brief. Ids 783.

- **2026-11-10 — the pilot's findings placed.** Four code defects the
  pilot's review found are held on their decisions in
  `docs/plans/book-pass-inventory.md`, to be fixed when the pass takes
  each decision; `docs/decisions.md` now records that the carrier's
  deletion superseded three older decisions on the carrier and the
  transparent structure, and that the composite ruling is executed, with
  its correction of one attachment operation, not four. Ids 783.

- **2026-11-07 — the pilot chapter, as a dry run.** "Metadata and the
  capability to write it" (`docs/book/allegretto/metadata-and-capability.md`)
  is reviewed decision by decision, written IR first, and rewritten as
  eleven decision sections; the content bound for the chapters on
  propagation and installs is held in a final section until they are
  written. No code changed; two defects the review found (a second viral
  field erases the first; any rule string registers) are recorded. The
  plan adds the rule that a review recommends the right decision, not
  the cheapest change. Ids 783.

- **2026-11-07 — the host chapter's claims re-stated.** PR #166 fixed
  the web bundle's load in a browser and the library sync, and the site
  was redeployed; `docs/book/platform/host.ir.md` now states that
  current state in thirteen claims, proposed for ratification, and cuts
  three that were history. Ids 784.

- **2026-11-07 — lane R, the book pass's own lane.** B-186 (a lane for
  the monotonic pass): `scripts/analyze/lanes.json` and the lane table
  gain lane R, whose globs cover the book, the pass's working files and
  the code, and the book pass's plan moves to it from lane A. The plan
  records the maintainer's rulings at and after the merge of PR #164:
  the ten type calls stand, and on PR #166 (rung 3 on the site) the
  host chapter's stale claims are re-stated in their own PR, its code is
  adopted, and the web host's module loader is a finding for the
  modules chapter. Ids 784.

- **2026-11-05 — the decision types, and how a decision is taken.**
  Every decision of `docs/plans/book-pass-inventory.md` is typed as
  capability or implementation (202 and 54), and no capability decision
  now depends on an implementation decision, by the maintainer's rule.
  The plan records that the book pass makes each decision's code changes
  itself, and proposes how a decision is taken: one PR per chapter, each
  decision ruled in order with its code changes, in a lane of its own.
  Ids 784.

- **2026-11-04 — the decision inventory, and the preface finished.**
  `docs/plans/book-pass-inventory.md` lists 256 decisions of Allegro in
  book order, with a proposed table of contents of six parts and
  thirty-three chapters after the preface and the tour, and maps
  today's chapters onto it. The preface drops the tour until it is
  written, and its aim sentence reads "clear, brief and engaging". The
  plan records that structure and correctness come first and polish
  later. B-185 (a sampled induction proof reported as discharged)
  filed. Ids 784.

- **2026-11-03 — the preface's rulings applied, and round 3.** The
  maintainer's rulings at the merge of PR #157, recorded in
  `docs/plans/book-pass.md` §6 (the preface's asks, the two finding
  kinds, claims merged for flow, spare ids picked by the maintainer):
  the preface's claims and terms ratified, its reading-order entry
  marked `"organized": true` and its table-of-contents row marked
  *organized*, the form of an open decision stated, and the sentence on
  how the prose is written cut. Round 3 of the preface's count: 10
  findings, not readable; fixes confirmed but one passage held for the
  maintainer (whether a vision or aesthetics decision carries the
  swappable-or-foundational label). The briefs' part (c) gains the rule
  that claims a reader takes as one idea are merged in the IR. Ids 784.
  Then, the same day: the maintainer's ruling on the label (every
  decision carries it; "aesthetic" names a rationale; the label depends
  on what rests on the decision) applied with two illustrations; rounds
  4 and 5 (6 and 11 findings); count 1 closed at round 5 without a
  readable verdict, on a meta-review in `docs/book/preface.review.md`.
  Two passages wait for the maintainer: the aim sentence and the tour.

- **2026-11-03 — the re-scope, and the preface.** The book pass now
  writes the book for human readers too: the re-scope rulings of
  `docs/plans/book-pass.md` §6, the twelve organizing principles in its
  §2.6, the three front chunks in its §5 (the preface, the decision
  inventory, a pilot chapter). The preface
  `docs/book/preface.md` ("How this book is organized"), written IR
  first (`docs/book/preface.ir.md`), is the book's first entry and the
  definition site of *decision section*, *swappable decision*,
  *foundational decision* and *open decision*. A count read as the
  curious programmer (`docs/book/preface.review.md`): round 1 not
  readable at 22 findings, round 2 not readable at 16; paused for the
  maintainer's rulings. The briefs gain the pattern checks and a
  human-reader stranger brief. F1's rulings recorded; B-183 (a trailing
  comment breaks a contract body's parse) and B-184 (the root README's
  corrections) filed. Ids 784.

- **2026-11-03 — the plan ratified, and chunk F1 reviewed.** The merge
  of PR #154 took rulings R1 to R9 of `docs/plans/book-pass.md` §6 as
  recommended; amendments M1 (the ids baseline in the boundary) and M2
  (R8 decided in effect) were ruled the same day. The plan's header
  reads `status: active`. Chunk F1, review only under R9 (the three
  chapters this stream may not edit): the record
  `docs/records/book-pass/f1-readme.md` checks 20 claims of the root
  `README.md` (13 hold, 6 wrong, 1 unverifiable), finds that its taste
  example does not parse, and puts rulings R-F1-1 to R-F1-8 to the
  maintainer. Listed as an appendix record in `docs/reading-order.json`
  and `docs/book/README.md`. Ids 784, one below the 785 the plan measured.

## Stream D — the pilot's findings

Plan `docs/plans/pilot-findings.md`; lane D; human-gated (lane D keeps
the per-chunk gate). Opened 2026-11-06 with the plan, active since its
PR #168 merged on 2026-11-07, closed 2026-11-09 at PR #180;
entries newest first, directly below this line. A second stream in
lane D, told apart from the closed `## Stream D — the
partial-evaluation rules` below by its name.

### 2026-11 — The pilot's findings stream closes (B-185)

B-185 (a sampled induction proof reported as discharged), the stream's
item, closed with the stream on 2026-11-09 at PR #180, after its
last chunk, PF4 (B-154 (unit-name shadowing)), merged as PR #179. Every
clause of the plan's outcome is met and quoted against the code in its
§7 closing entry: the four findings landed as PR #172 (B-183 (a
trailing comment breaks a contract body's parse), lane P), #173
(B-185), #175 (B-156 (short-circuit over an error value)) and #179
(B-154); no `// expect:` line moved, and the only `verify` verdict
changes over `tests/*.alg` and `demos/**/*.alg` are the ratified lines
on `tests/proofs-induction-demo.alg`. The close is status documents
only. It files three carry-overs, B-191 (a trailing block comment
breaks the dedent) for lane P, B-192 (the backing union of an
induction and a `by` proof) and B-193 (`by` read as a unit inside a
proposition) for lane D, and leaves B-190 (name capture) open for a
plan of its own. The chapter and IR sentences the four chunks named
for the book pass are consolidated in the closing entry.

### 2026-11 — Shipped units resolve in the module first (B-154, chunk PF4)

B-154 (unit-name shadowing), chunk PF4 of `docs/plans/pilot-findings.md`,
under ruling R2 (B-154: which fix, and the wider finding) option (b).
`units_grammar` in `lib/units.alg` gains `unit_atom`: one alternative
per shipped unit name whose template is the module's own binding, then
the identifier fallback, so a file that binds `s = 42` still reads
`30 s` as thirty seconds and the pilot's cycle (`s = solve(plan)` under
a `30s backoff`) no longer runs unbounded; any other unit name still
resolves in the file, so a file can define units (U-R2 kept). A suite
test holds the shipped bindings and the alternatives in step; a new demo
pins the probes. 204 of 204 corpus outputs identical. The parse counts
of six load-corpus sources rise (7.0% in `lib/units.alg`, under 4%
elsewhere), raised by lane P in its own PR; the three web pages'
generated copies of the library are regenerated, and lane D now holds
them for that purpose (PR #176).
### 2026-11 — Logical operators propagate an error value (B-156, chunk PF3)

B-156 (short-circuit over an error value), chunk PF3 of
`docs/plans/pilot-findings.md`, ruling R3 (a). `typed_and_impl`,
`typed_or_impl` and `typed_not_impl` in `src/primitives.ts` ask the
propagation table, through `viralOnto` in `src/metadata.ts`, whether an
evaluated operand carries a viral field, and return what the table gives
before reading the operand's bits: the left operand first, then the
right one when it is evaluated. `false || error "why"`, `true && e`, `e
|| true`, `e && false` and `!e` are now the error, as `if e then 1 else
2` and `1 + e` already were, and a refinement predicate written `x > 0
|| error "{x} is not positive"` refuses with ": -1 is not positive".
Speculation under an unresolved operand is unchanged. The new demo
`tests/logical-error-demo.alg` pins the rows; one test appended to
`src/test/types-core.ts` pins the annotation halt. No corpus output
moves. The record is the plan's §7.

### 2026-11 — A sampled induction reaches the verdict and the ledger (B-185, chunk PF2)

B-185 (a sampled induction proof reported as discharged), chunk PF2 of
`docs/plans/pilot-findings.md`, ruling R1 (a). `prove_induction_impl`
in `src/primitives.ts` stamps the record `sampled 'induction' of
'NonNeg'` on the transitive backing set of the proof it returns,
unioned with the base proof's own set, and `proof_check_impl` carries
the term's set through a `by` clause over a non-equality proposition.
A theorem discharged by `prove_induction`, directly, through
`tactics.by_induction` or by `by`, now reads `[resting on sampled
'induction' of 'NonNeg']` in `verify` and appears in the assumption
ledger; the verdict stays `verified`. The only outputs that move are
the ratified lines of the plan's §3 on `tests/proofs-induction-demo.alg`
(202 of 205 corpus runs identical). Five tests appended to
`src/test/proofs.ts`. No new field and no new slot. The record is the
plan's §7.
## Stream P — the trailing-comment dedent

Plan `docs/plans/trailing-comment-dedent.md`; lane P; human-gated; one
chunk, ratified and closed at the merge of its PR. Entries newest
first, directly below this line.

### 2026-11 — The dedent after a trailing comment (B-183, chunk TC1)

B-183 (a trailing comment breaks a contract body's parse), chunk TC1 of
`docs/plans/trailing-comment-dedent.md`, which is chunk PF1 (the dedent
after a trailing comment) of `docs/plans/pilot-findings.md`, run in
lane P under that plan's ruling R4 (B-183's lane). A block whose last
line ends in a `//` comment now parses whatever gap precedes the
comment, and so does a block followed by a comment-only line at its
column. The README's taste as the book pass printed it, with the
comment trailing `x + x`, runs and verifies "1/1 discharged".

- `src/grammar2/engine.ts`: `DEDENT` is tried mid-line, right after a
  block's last statement, and measured the gap before the comment as
  indentation. A new `skipTrailingComments`, called by `DEDENT` only,
  skips the rest of the line when it holds only whitespace and a `//`
  comment, and every following line holding only whitespace and a `//`
  comment; `DEDENT` then measures as before. `skipToNextContent` is
  unchanged, since `NEWLINE`, `INDENT` and `CONT_NL` share it and were
  not probed.
- `src/test/grammar2-engine.ts`: 21 tests named "(B-183)", the rows of
  the pilot-findings plan's §2.4 table in blocks indented 2 and 4, a
  comment-only line between two statements, nested blocks, and the
  book pass's minimal contract case through the file runner. 11 fail
  on `origin/main`.
- Oracle: 204 of 204 CLI runs identical (`run`, `inspect` and `verify`
  over the 59 programs of `tests/*.alg` and the 9 of `demos/**/*.alg`:
  stdout, stderr and exit code); `npm run lint:load` at the baseline,
  every parse count unchanged; `npm run test:shards` 1,321 of 1,321
  test runs (1,319 distinct tests), gate passed.
- Not changed: a trailing `/* … */` block comment is still measured as
  content by `DEDENT`; the chunk was measured for `//` only.

## Stream D — the planning loop

Plan `docs/plans/planning-loop.md`; lane D; human-gated. Opened
2026-11-06 with the plan, ratified 2026-11-07 at the merge of PR #167;
closed 2026-11-13. Entries newest first, directly below this line.

### 2026-11 — The planning loop closed, with the loop delivered (B-187)

B-187 (the planning loop, the next validating demo) closes on its first
part: the loop over a plan's obligations, delivered at chunk L7 as rung
4 scene 1. The maintainer ruled on 2026-11-13 that the pilots are
specified first and built on the rebuilt kernel, so the software system
model and the documentation model are carried to the acceptance stream
of the rebuild (`docs/plans/rebuild-acceptance.md`, its chunk of model
specifications). The plan
records the rulings of 2026-11-12 on PR #192 (R7 taken as (a); ask A8
of `docs/book/platform/tooling.ir.md` resolved; the term splice site),
and keeps as its §2b the measurements made for the second model: a port
names another model's type as an unchecked string; two grammar-bearing
libraries compose in one file and collide silently by name; B-188 (a
recursive binding or a library-named list stalls the precompile or the
load) stalls only a unit holding both a recursive binding and a caller
of `check_plan`; a mapping read as an open plan yields an obligation the
loop serves with no host change. The amendment that planned the second
model (PR #194) closed unmerged.

### 2026-11 — Rung 4 scene 1: the planning loop demonstrated (B-187, chunk L7)

B-187 (the planning loop, the next validating demo), chunk L7 of
`docs/plans/planning-loop.md`, the last chunk of its outcome (1). Rung 4
opens with one scene, `demos/rung4/01-loop.alg`: an open plan with a
hole and its `catalog yard:` block, the hole as an obligation in
planning words, three proposals with the kernel's answers (the next
dead end, the budget missed, the plan solved), and the solved plan's
ledger record with the promise it rests on. It is pinned by eleven
`// expect:` lines, with a break-it halt in `transcripts/`. The
walkthrough `01-loop.md` runs `obligations`, `propose`, the scripted
loop (refused once, accepted once) and quotes the maintainer's run with
a language model (refused once, accepted once). A test reproduces the
transcripts: the scripted loop is run again and compared with its twin,
and each reply of the keyed run is put through the kernel again and
compared with the recorded answer. Two CLI changes: `allegro prove`
skips a theorem the file does not declare, such as a library's law,
before any request ("no splice site in the file"), and `allegro verify
--transcript T.json` puts a transcript's accepted entries back into the
catalog and names their proposers in the plan ledger. The claims
register of `docs/plans/release-track.md` is re-graded for what the
scene shows: D3 (participant-neutral collaboration) gains the prover
loop over a domain model's obligations at demoable. L6 was dropped: both loops converged from the refusal text
alone. `docs/book/platform/tooling.ir.md` adds C205 to C210 (ask A8).
No public copy: public demos that need Claude API calls are deferred.

### 2026-11 — A solved plan's promises reach the ledger (B-187, chunk L5)

B-187 (the planning loop, the next validating demo), chunk L5 of
`docs/plans/planning-loop.md`, ruling R4 (a). `allegro verify` now says
what a plan value rests on. Each fixture on a plan's ports is an
admitted promise in the assumption ledger, never discharged: in Shape 1
no value exists to check it against. `demos/rung3/02-solve.alg` rests
on 6 admitted where it said 0. A new `plan ledger:` block records each
plan, solution and solved open plan with its well-formedness check
(discharged) and, for a solution, its bound, its decisions and the
catalog entries it uses with their authors; `verify --json` carries it
as the optional `planLedger` field, `pcp/1` unchanged. `allegro inspect`
prints the same record under the binding. The records are the
planning loop library's (`plan_ledger` in `lib/planning_loop.alg`); the
CLI asks for them only in `verify` and `inspect`, so a run of the file
is unchanged. `docs/book/platform/tooling.ir.md` replaces C72 by C200
and adds C198, C199, C201 to C204 (ask A7).

### 2026-11 — The LLM worker with a time box (B-187, chunk L4)

B-187 (the planning loop, the next validating demo), chunk L4 of
`docs/plans/planning-loop.md`. Each turn of the loop in
`pcp/llm-worker.ts` has a time box beside the attempt limit, as B-083
(the AI iteration loop) asks with "time-boxing": the kernel's check of a
proposal (`allegro prove --turn-timeout MS`, 30 s by default) and the
proposer's reply (`--reply-timeout MS`, 120 s). The evaluator has no
wall-clock guard and a loop in tail position passes its depth guard, so
the check runs in a worker thread (`pcp/turn-worker.ts`) that the loop
terminates when the box runs out; the kernel is unchanged. The turn is
then refused as `timeout`, the attempt counts, and the loop goes on. A
proposal whose estimate applies a function to itself, which ran without
an answer before, is now refused after the box and the next proposal
accepted. `prove --api-key KEY` is parsed, the flag the missing-key
message offered, which closes B-175 (the tooling chapter's findings)
item 6. `prove --transcript FILE.md` writes a run turn by turn as
Markdown with a JSON twin; `demos/rung4/transcripts/` opens with the
scripted loop's transcript on `tests/planning-loop-proposals.alg`. The
run with a language model is the maintainer's to make (the plan's §7).
As the maintainer ruled at the PR, it uses a second client, `prove
--proposer claude-code`, which runs Claude Code's scripted mode
(`claude -p`) on the maintainer's Claude subscription. The SDK client
stays for API billing. Public demos that need Claude API calls are
deferred. `docs/book/platform/tooling.ir.md` replaces C124, C175, C180
and C182 by C186 to C197 (ask A6).

### 2026-11 — The LLM-free worker and the scripted proposer (B-187, chunk L3)

B-187 (the planning loop, the next validating demo), chunk L3 of
`docs/plans/planning-loop.md`. The worker in `pcp/llm-worker.ts` is one
loop for every obligation kind, as ruling R3 (a) asked: a registry,
`OBLIGATION_KINDS`, gives each kind its request text, its splice, its
success test and its primer section. Theorems keep the H4a behaviour,
and their tests pass unchanged. A plan obligation's proposal is one
catalog entry, judged by `answerPlanProposal`. The worker loads a file
as the CLI does, `use` header included, once per run, which closes
B-175 (the tooling chapter's findings) item 5. `allegro prove FILE
--proposals FILE.md` answers from a Markdown file of prepared
proposals, one section per obligation and one fenced block per
attempt, with no key and no network. On L1's open plan, with its catalog
written as a block, the loop converges in two attempts: refused as
`open`, then accepted, authored by the scripted proposer. The chunk
stopped on one point: L1's demo writes its catalog as a list, which the
splice refuses, so the loop cannot run on that file as it stands (the
plan's §7). `docs/book/platform/tooling.ir.md` replaces C123, C127 to
C130, C132, C133 and C135 by C175 to C185 (ask A5).

### 2026-11 — The proposal protocol (B-187, chunk L2)

B-187 (the planning loop, the next validating demo), chunk L2 of
`docs/plans/planning-loop.md`. A catalog can now be written as
`catalog NAME:` holding node blocks, in `lib/planning_loop.alg`. The
open plan stores the kernel's answer: open with the next dead end,
unsolved with the budget missed or the failing finding, or solved.
`src/pcp.ts` splices a proposal, one node block, into the named catalog
and never into the plan, and judges the re-evaluated file. It refuses a
reply that is not one node block, a reused node name, a parse error and
a plan edit, the last by the identity hash. `allegro verify
--obligation` judges a plan obligation, and the verdict gains an
optional `planObligations` field. `docs/book/vivace/planning-dsl.md`
§2.9 is the proposer's output contract. `tests/planning-loop-proposals.alg`
is the demo. The chunk stopped before `propose` and `verify` list plan
obligations by default, since that moves a pin of L1's test; the
maintainer ruled yes on 2026-11-10 at the PR, so both list them (the
pin replaced; `verify` prints a `plans: N/M discharged` line after the
coercions, `propose` a TODO section per plan obligation).
`docs/book/platform/tooling.ir.md` replaces C109 by C173 and C174
(ask A4, ratified at the PR); the terms *plan state*, *plan surface*
and *refusal kinds* ratified there too.

### 2026-11 — Plan obligations reach the protocol; the open plan declared (B-187, chunk L1)

B-187 (the planning loop, the next validating demo), chunk L1 of
`docs/plans/planning-loop.md`. The new library `lib/planning_loop.alg`
declares an open plan with `plan NAME from CATALOG:`. The form binds the
plan and its catalog without the `WellFormedPlan` annotation, so a gap no
longer halts the file. The library builds a plan obligation for each
distinct gap that completion from the catalog cannot fill. Each
obligation is worded in planning terms ("nothing in the catalog produces
`Shipped`, which `Depot` needs") and says whether the catalog or the
depth stopped the search. `allegro obligations` lists them after the
theorem and law obligations, in text and JSON, as `pcp/1` obligations of
kind "plan" with a hash over the plan's declared surface and the gap.
`propose`, `verify` and the worker leave them to L2 and L3.
`tests/planning-loop-obligations.alg` is the demo.

`lib/planning.alg` is untouched. Its dead-end wording fix raises its load
counts and needs the web pages regenerated, so it waits for L2 or the
stream's close. Four defaults are recorded in the plan's §7 for the
maintainer: the library's underscored name, the deferred fix, the
catalog's name recovered by the protocol, and the concurrent stream.
Every `tests/*.alg` and `demos/**/*.alg` run gives identical output
before and after (272 runs). `docs/book/platform/tooling.ir.md`
re-proposes C111 as C171 and C172 (ask A3).

## Stream S — the rebuild program

Plan `docs/plans/rebuild.md`; lane S; human-gated. Opened 2026-11-13
with the plan; entries newest first, directly below this line.

### 2026-11 — The backlog marked under the freeze (B-195, chunk G3 (the backlog marked under the freeze))

B-195 (the rebuild program). The maintainer merged the record
`docs/records/rebuild/backlog-under-the-freeze.md` at PR #201 and ruled
its sixteen boundaries in session on 2026-11-17. `docs/backlog.md` now
carries each disposition. 52 dissolved items close: 49 with the present
title of each ruled decision the record names, and 3 by rulings of the
same day. 13 items stopped by the
freeze close as not done. Each closed entry stays in place with its box
checked. 15 items still needed in the kernel stream, 18 in the
acceptance stream, 6 outside the rebuild and 6 corpus cases stay open
with their class and chapter or milestone. The 7 items of another
session are untouched. Three items the record had still needed in the
kernel stream close as dissolved by the maintainer's rulings of the
same day: B-037 (embeddable grammars), B-047 (sync and async
modifiers) and B-116 (an interface's two guarantees). No code changed.

### 2026-11 — The backlog classed under the freeze (B-195, chunk G2 (the backlog under the freeze))

B-195 (the rebuild program). Every open item of the backlog carries a
recommended class under the freeze of the present tree, in
`docs/records/rebuild/backlog-under-the-freeze.md`. Of 117 items, 49
are dissolved by a named ruled decision, 6 stay as cases of the
acceptance corpus, 18 are still needed in the kernel stream, 18 in the
acceptance stream, 6 outside the rebuild, 13 stop with the freeze, and
7 belong to another session. The record groups each stream's share by
chapter of the inventory. No backlog item is marked until the
maintainer rules. The program plan is active since PR #197 merged. No
code changed.

### 2026-11 — The rebuild planned: a kernel beside the present code (B-195, chunk G1)

B-195 (the rebuild program). Phase 1 of the book pass ruled 231
decisions, of which the code settles 93, and left 83 held findings
against it, most of them structural. The maintainer ruled on 2026-11-13
that both sessions turn to the rebuild. The program plan states the
approach (a new tree `next/` built beside the present one, in the
inventory's order, the present implementation kept as bootstrap host
and comparison oracle), the split between the kernel stream (the review
session, lane R) and the acceptance stream (the orchestrating session,
the new lane Q), nine milestones, the gate (merge on green under D-2
(merge-on-green streams), the maintainer's gate on a contract change,
on evidence against a ruled decision and on each milestone), the freeze
of the present tree, and the rules by which the two sessions meet. The
lane manifest gains lane Q and lane R's paths in `next/`.
B-197 (evidence against a ruled decision) is the hand-off item. No code
changed.

## Stream Q — the rebuild's acceptance side

Plan `docs/plans/rebuild-acceptance.md`; lane Q; merge on green where a
chunk's row says so. Opened 2026-11-13 with the plan; entries newest
first, directly below this line.

### 2026-12 — The decision map has the state `not needed` (B-196)

B-196 (the rebuild's acceptance side). A row of `next/decisions.json`
may say `not needed`: the decision has nothing to build in the new
tree, because it says how the present tree's host code is organised.
The maintainer confirmed the word on 2026-12-08, after the kernel
stream's audit of Part II found eight such decisions. A row at that
state names no unit. No row is moved here.

### 2026-12 — The emitter writes `register`, `carried` and `apply` (B-196)

B-196 (the rebuild's acceptance side). The kernel has the primitives
`register` and `carried` since the kernel stream's metadata fields, and
`apply` before them. The bootstrap's emitter binds the three names as
it binds the other kernel names, in the block around a text's own, so a
text that binds one of them has its own. `next/ext/examples/units.alg`
is now a text both readers make the same module of.

### 2026-12 — A text in the standard language, read by the engine (B-196, chunk Q11 (a text in the standard language, read by the engine))

B-196 (the rebuild's acceptance side). `npm run allegro` takes the
setting `language`: `--language standard`, or `"language"` in the
project's file. With `standard` the kernel stream's engine and loader
read the text, and the records they make are launched as the driver's
are (`next/launch/engine-reader.ts`). The default stays `allegretto`, so
no existing invocation changes. The corpus gains the line
`// language: standard`, and three programs of milestone 4 under `m4/`:
the present tree's `tests/logical.alg`, `tests/types.alg` and
`tests/objects.alg` as written, which realise 41 pins.

### 2026-12 — The bootstrap's reader reserves `use` (B-196)

B-196 (the rebuild's acceptance side). The forms reserve `use`, as they
do `import`. The bootstrap's reader now refuses a text that binds it,
as a binding, a function's name, a parameter or `x <- e`. It waited on
two test texts of the kernel stream that bound the word, which their PR
#474 renamed. The line `use NAME` is refused with its reason as before.

### 2026-12 — The new tree's tests in four CI jobs, and the records made once (B-196)

B-196 (the rebuild's acceptance side). The kernel stream asked for both
in its PR #484: `npm run test:next` took 20 of a run's 23 minutes. CI now
runs the present tree's gate, four shares of the new tree's tests and
the new tree's other checks as jobs side by side, after one job that
makes the records under `dist/next-built/` or takes them from an earlier
run. `npm run test:next:shard -- <i>/<n>` runs one share, and every test
file is in exactly one. `npm run build:next` makes the records. The last
job, `test`, is the one check a merge requires, and passes only where
each job before it passed.

### 2026-12 — Ten corpus cases follow the present tree and the inventory (B-196)

B-196 (the rebuild's acceptance side). The kernel stream's PR #464 took
`, Int` out of two present-tree texts: a type with fields draws no
`Int`. The eight pins of `tests/mixins.alg` say so in their notes, and
the restated test "member descriptors: record type has Field
descriptors" no longer writes it. The restated test of field ownership
says the kernel registers three fields, as the inventory does. No case
changes class, decision or milestone.

### 2026-12 — The entry `allegro`: run, check and test (B-196, chunk Q14 (the commands), part 1)

B-196 (the rebuild's acceptance side). `npm run allegro` is the new
tree's one command for an Allegretto text. `allegro <file>` applies the
project's phases, and `allegro run`, `allegro check` and `allegro test`
name one. `allegro check` shows one line for each module: its word, its
file and the count of its claims. `--claims`, `--untouched`, `--summary`
and `--result <file>` show the rest of a result, and `--result` writes
it whole as JSON. `npm run allegretto` is another name for it.
The prompt is the next chunk.

### 2026-11 — The emitter writes the kernel primitive `made` (B-196)

The kernel stream's module loader added the kernel primitive `made`,
which finds the module function the kernel made under an identity. The
bootstrap's emitter writes it by its name, as it writes `specialize`
and `sample`, so its test of what the kernel has and the emitter does
not write passes with nothing to do.

### 2026-11 — A check on ordinary evaluation, and the checks a project chooses (B-196, chunk Q13 (check and run as configurations, and what a result holds), part 7)

B-196 (the rebuild's acceptance side). A check is now evaluations the
launcher makes with the kernel's `speculative`, and no call of the
kernel's `check`. The first is the program as written. The checks
(`next/launch/checks.ts`) choose what else is gone into of what an
evaluation left untouched, and say what the check found. The shipped
checks take four settings, `arguments`, `uncalled`, `unread` and
`waiting`, from `--check name=value` and the project's file. A check's
result keeps the claims of the program as written apart from those of
the broader analysis, and lists what was not gone into. Its findings go
to stderr, and a finding of level `error` ends the launch at the new end
`findings`. The corpus gains `// check:`, `// broader claim at:` and
`// untouched:`, and thirteen programs, `m3/checks-*.alg` and
`m3/checks-import/`.

### 2026-11 — The command line alone chooses, and six names the emitter writes (B-196)

B-196 (the rebuild's acceptance side). By the maintainer's rulings, the
command line alone chooses. `npm run launch`, `npm run allegretto`,
`npm run harness:next` and `npm run bench:next` take `--kernel <name>`
and make their kernel by `createKernelOf`; with no flag the variant is
the launcher's default, `machine`. A name that is no variant is refused
before anything is evaluated. No setting comes from the environment:
`ALLEGRO_STEPS` is removed as a source. `npm run test:next:reference`
runs this stream's tests on the reference, through
`next/launch/reference-run.ts`, with no variable. The emitter writes `text.byte`, `text.span`,
`text.starts`, `text.until`, `specialize` and `sample` by their names,
and `next/corpus/allegretto/m3/sample.alg` is the first program to state
`// summary: sampled`.

### 2026-11 — The test phase, first version (B-196, chunk Q13 (check and run as configurations, and what a result holds), part 6)

B-196 (the rebuild's acceptance side). `--phases test` runs the tests of
a test module, an ordinary text that imports what it tests. The launcher
loads the module once, and then calls each exported function of no
parameters, or each such function where nothing is exported, by an
evaluation of its own, with the step budget of the launch to itself. A
refuted test ends that test alone. Each test's outcome has its end, its
lines and its own result. Both commands print one line for each test,
the lines of a test that did not complete, and `tests: <n> passed, <m>
failed`, and hand an error message with the place of each refuted test's
claim. Under a test phase the timer moves itself and HTTP reaches
nothing. `--phases check,test` checks the test module first. The corpus
gains `// phases: test`, `// phases: check, test`, the line `// test:`
and eleven programs `m3/test-*`.

### 2026-11 — The launcher's check reaches every claim, and check then run (B-196, chunk Q13 (check and run as configurations, and what a result holds), part 5)

B-196 (the rebuild's acceptance side). `--phases check` now hands the
module to the kernel's `check`, which reaches every claim: one in a
function nothing calls, and one in either branch of a conditional on an
unknown input. Nothing is performed under check. Every input is
unknown, `report` is not needed, and every other capability is not yet
given. The check ends refuted where it finds a refutation, and
completes otherwise. `--phases check,run` is built: a run follows a
check that found nothing, and its lines and end are the run's. A result
gives the refutations a check found. The corpus gains
`// phases: check, run`, the line `// check claim at:` and eight
programs `m3/check-*`.

### 2026-11 — A claim's place in a result (B-196, chunks Q5 (the first notation and the bootstrap) and Q13 (check and run as configurations, and what a result holds))

B-196 (the rebuild's acceptance side). The bootstrap's emitter writes the
place of each part into a saved program: the file, and the line and
column of each end. Each claim of a launch's result gives the place it
was written. The corpus gains the line `// claim at:`, which states the
word of the claim written at a line and column. Nothing printed changes.

### 2026-11 — The check-output capability, first version (B-196, chunk Q16 (the capabilities the launchers ship), part 3)

B-196 (the rebuild's acceptance side). The terminal ships a fourth
capability, `report`, the maintainer's check output: `report.message`
hands a message and `report.status` an exit status to whatever ran the
program, and neither gives the program anything. Check supplies it and
no other capability; run supplies it with the rest. The terminal writes
each message to stderr as the line build tools read, and both commands
exit with the higher of the end's code and the highest status. The
corpus gains the lines `// reports:` and `// status:` and eleven
programs `m3/report-*`. The launcher is unchanged.
### 2026-11 — Milestone 3, brought for signing (B-196, chunk Q8 (the speed tests of milestone 3))

B-196 (the rebuild's acceptance side). The kernel stream's switch made
the variant that keeps its own stack the default kernel. The bench, run
once more on main, shows time growing in step with the work on both
speed tests on the default, and no run ending at a limit. The 99
programs pass on both kernels. Of the 131 cases due at the milestone,
117 are realised by a program, and the record names what each of the
other 14 waits on.

### 2026-11 — A result counts sampled claims (B-196, chunk Q13 (check and run as configurations, and what a result holds), part 4)

B-196 (the rebuild's acceptance side). The kernel now records a claim
it evaluated on some cases as sampled. A run's result carries that
count for each claim, keeps the number of cases among what the claim
rests on, and gives the summary `sampled` where that is the weakest
strength among the claims.

### 2026-11 — The speed tests measured after sharing (B-196, chunk Q8 (the speed tests of milestone 3))

B-196 (the rebuild's acceptance side). The bench run on main on both
kernel variants, after the kernel stream's sharing chunk merged. On the
machine the time of a step no longer grows with the size of the run: a
step of the parser costs about 4 microseconds from 4 terms to 256, and
no run ends at a limit. On the reference both findings stand. Milestone
3 is brought for signing when the machine is the default. The plan's
record also holds what stands and what is open of PR #293.
### 2026-11 — The loader's file reading, bounded (B-196, chunk Q16 (the capabilities the launchers ship), part 2)

B-196 (the rebuild's acceptance side). The texts a text imports are read
through a reader bounded to the project's directory
(`next/launch/files.ts`): a file whose real path, with every link
followed, is outside it is refused, and the driver reports the refusal
as a finding at the import. `npm run allegretto`, `npm run emit` and the
corpus's runner read through it. It is a host function the loader is
handed, and no capability a program can declare yet.

### 2026-11 — Check and run as phases (B-196, chunk Q13 (check and run as configurations, and what a result holds), part 3)

B-196 (the rebuild's acceptance side). The launcher applies a sequence
of phases, each supplying capabilities and inputs, and gives the result
of each phase. A declared capability no phase has supplied yet is a
cell. The setting `phases` (`--phases` on both commands, `"phases"` in
`allegro.json`, `// phases:` in the corpus) builds `run` alone, as
before, and `check` alone, which supplies no capability and no input.
Three programs under `next/corpus/allegretto/m3/` run under check.
`check, run` is a finding, and the launcher refuses a later phase that
supplies a capability before anything is evaluated: both kernel
variants fill a cell with plain data only, so no later phase can put a
capability into the cell that check left waiting.


### 2026-11 — A configuration from its sources (B-196, chunk Q13 (check and run as configurations, and what a result holds), part 2)

B-196 (the rebuild's acceptance side). A run's configuration is
resolved from four sources, highest first: the command line, the
project's file `allegro.json` beside the text, the environment's
`ALLEGRO_STEPS`, and the launcher's own ceiling. One table says which
source may set each setting, and a setting from a source that may not
set it is refused with a finding. Inputs are merged by name. Both
terminal commands gain `--ceiling`, which may only narrow the
terminal's ceiling. A run's result lists the source of each value. It
closes B-059 (the project root file) as far as this part goes. Nothing
printed for a run changes.

### 2026-11 — The notation writes `first` (B-196, chunk Q5 (the first notation and the bootstrap))

B-196 (the rebuild's acceptance side). The emitter binds the name
`first` to the kernel primitive the kernel stream built, so Allegretto
can write the earlier of two answers, and with the timer a timeout.
Three programs show it, on both kernel variants.

### 2026-11 — What a result holds (B-196, chunk Q13 (check and run as configurations, and what a result holds), part 1)

B-196 (the rebuild's acceptance side). The launcher gives back, with
how a run ended, what the run found. The result lists each claim as
written, with its counts of decided, assumed, undecided and refuted
evaluations summed over the run, the level that waits, the reasons and
what it rests on. It says what the run rests on: the kernel variant,
the primitives, the modules, the capabilities and the builder. Its
summary is one word, the weakest strength among the claims. It is plain
data with no kernel handle. A corpus program may state its summary in a
`// summary:` line. Nothing printed changes.




### 2026-11 — The HTTP capability (B-196, chunk Q16 (the capabilities the launchers ship), part 1)

B-196 (the rebuild's acceptance side). The launcher's target ships a
third capability, `http`, with one part, `request`. It takes a
structure of a method, a URL, headers and a body, and answers late with
the status, the headers and the body. A request with no answer is the
failure `unreachable`. The transport is the target's: the terminal's
is the host's `fetch`, and the tests and the corpus runner use one that
answers from a table and reaches no network. A corpus program states
what is served in `// serves:` lines. Eight programs show it. The
launcher is unchanged.




### 2026-11 — The launcher on the one interface (B-196, chunk Q9 (the launcher on the one interface))

B-196 (the rebuild's acceptance side). The kernel's interface became
one, and this stream's files moved to it: the launcher gives its step
budget once, to the evaluation; every `fill` says whether it holds;
`evaluate` takes no scope; and the names of the second version are gone
from the launcher, the corpus runner and the bootstrap. The plan's
amendment merged the same day, with each of its five defaults taken.

### 2026-11 — The decision map made current (B-196, chunk Q10 (the decision map made current))

B-196 (the rebuild's acceptance side). The map's rows no longer store
lists of cases, which were all empty: `decision-map.ts --cases` derives
a decision's cases from the corpus, where 181 of the 253 decisions have
one. Three rows of this stream move to written, each realised by the
launcher. The record names the rows that are begun and not yet moved.

### 2026-11 — The acceptance plan amended for the work after milestone 3 (B-196)

B-196 (the rebuild's acceptance side). The plan's first eight chunks are
delivered. The amendment plans what the stream owes to milestones 3 to
9 as chunks Q9 (the launcher on the one interface) to Q22 (the present tree's end): the standard
language's notation in the bootstrap, the cases of each milestone,
check and run as configurations, the commands, the tools for proposing,
the shipped capabilities, the units and planning libraries, the
bootstrap's retirement, the browser launcher and the present tree's
end. It lists what no milestone asks for, and puts five questions to
the maintainer. No code changed.

### 2026-11 — No default step budget; the launcher's test ends on both kernel variants (B-196, chunk Q7 (the minimal launcher and the output capability))

B-196 (the rebuild's acceptance side). The maintainer ruled that the
launcher gives no default step budget: a run whose configuration sets
none goes on. The launcher's test of such a run relied on the host's
stack to end a program that never ends, and did not end on the kernel
variant that keeps its own stack. It now uses a kernel that stops at a
limit of its own, and passes on both variants. The maintainer signed
milestone 2 the same day.

### 2026-11 — The bench finishes on both kernel variants (B-196, chunk Q8 (the speed tests of milestone 3))

B-196 (the rebuild's acceptance side). `npm run bench:next` did not
finish on the kernel's second variant, which stops at no depth. Its
search for the largest size that completes now ends at the first run
past 10 seconds, and a run in a fresh process is ended after 60. The
report names the variant. Both variants are measured and recorded: on
the machine no run ends at a limit, and on both the time of a step still
grows as calls nest.

### 2026-11 — A capability for waiting (B-196, chunk Q7 (the minimal launcher and the output capability), part 5)

B-196 (the rebuild's acceptance side). The launcher's target ships a
second capability, `timer`, whose one part `wait(n)` answers late with
`n`. Time is the target's: the terminal passes the host's timer, and
the tests and the corpus runner pass a clock that runs no real time and
answers the waits in the order they fall due. The terminal's commands
and the corpus runner grant `output` and `timer`. A value outside a
part's domain is a refutation, for `output.write` too, which ended the
run as a fault before. Ten programs realise the nine cases of milestone
2, and eight show the ruled statement and iteration forms over answers
that arrive late. Two cases on fully-qualified names move to milestone
4.

### 2026-11 — The four iteration functions shipped (B-196)

B-196 (the rebuild's acceptance side). PR #271 ruled streams and asked
this stream to ship `each`, `each_at_once`, `each_within` and `all`,
written in Allegretto in the forms. The emitter keeps their text beside
the two failure functions, held to the forms' text by a test, and binds
those a text names and those they name in turn. Their four helpers are
no names of a text. A program runs the four on streams it computes. The
maintainer's confirmation of every ask of the imports PR is recorded.

### 2026-11 — Imports: the driver, the emitter and the launcher (B-196, chunks Q5 (the first notation and the bootstrap) and Q7 (the minimal launcher and the output capability))

B-196 (the rebuild's acceptance side). Allegretto reads `import name`
with `with` and `without`, and refuses `use name` with its reason. The
emitter writes an import as a module parameter with its identity and a
binding that calls it. A new driver, `next/bootstrap/driver.ts`, emits
a text's imported texts first, in dependency order, finding each as
`name.alg` beside the importing text, and takes each identity from the
kernel. The launcher loads the imported records into the same kernel
before the main one and no longer refuses a module that imports.
`npm run allegretto`, `npm run emit` and `npm run launch` follow. The
corpus convention gains imports and the end `// end: refused:`, and
programs realise ten module cases, seven extension cases, the parse
error and the boundary case on a name bound nowhere.

### 2026-11 — A `-` written before a fraction is part of the literal (B-196)

B-196 (the rebuild's acceptance side). By the maintainer's ruling of
2026-11-20, recorded in the forms by PR #268, `-1.5` is one literal. The
reader reads it so: `float.text(-1.5)` prints `-1.5`, where it printed
`-3`. `readLiteral` no longer refuses a negative fraction as an input's
value. Before anything but a number written out, prefix `-` is still
`int.neg`.
### 2026-11 — The speed tests of milestone 3, measured again (B-196, chunk Q8 (the speed tests of milestone 3))

B-196 (the rebuild's acceptance side). `npm run bench:next` was run on
main after the kernel stream's changes to bits and the emitter's part 4.
Two of the four findings of the first run are closed: `==` on long texts
and a slice of a long text no longer cost time in the text's length. Two
are open: a step slows as arguments nest (the parser's time grows with
exponent 1.20, where it was 1.22), and a recursion still ends at the
host's stack, now at a lower depth. Milestone 3 is not ready to sign.
The record is `docs/plans/rebuild-acceptance.md` §7.

### 2026-11 — The corpus follows the retitles of PR #265; five symbol cases restated (B-196)

B-196 (the rebuild's acceptance side). 102 citations in 94 cases move to
the titles PR #265 gave five decisions; a sixth was withdrawn. The decision on symbols now says a
fully-qualified name is a spelling a language's reader writes: Allegretto
does not qualify, the standard language does. Five cases of
`src/boundary-tests.ts` are restated to it; three of them move to
milestone 4, and one is realised at milestone 1 by a new program,
`next/corpus/allegretto/m1/symbol-same-spelling.alg`. No class changes.

### 2026-11 — The emitter follows the forms as they stand (B-196, chunk Q5 (the first notation and the bootstrap), part 4)

B-196 (the rebuild's acceptance side). Allegretto's grammar, reader and
emitter follow `next/ext/allegretto/forms.md` as of 2026-11-19. A
block's statements are a chain of `also`, and of `then` after `sync`. A
dropped statement is a claim that its value is no failure, and
`is_failure` and `handle` are bound for every text. `x <- e` is a
binding of its block's group. The kernel's other primitives are names,
a structure literal takes computed keys and private entries, `key`
header lines declare keys, header lines stand anywhere at the top
level, and the least integer can be written. Ten programs show the new
forms. Imports are left for a later part.
### 2026-11 — The corpus follows two retitles; 30 new results wait for Part IV (B-196)

B-196 (the rebuild's acceptance side). 35 corpus cases move to the new
titles of two decisions: "A loop written as a recursion runs in constant
space" (19) and "A failure a program can handle is plain data of one
shape" (16). The second was replaced by ruling on 2026-11-19: nothing
carries a failure to later results. 30 cases state a new result that
rests on an exception being carried. Each is marked to be restated when
"The standard language's handled failure is an exception" is reworked
with Part IV. No class changes.

### 2026-11 — The emitter's test no longer reads what an attempt answers (B-196)

B-196 (the rebuild's acceptance side). The kernel stream's PR #261
could not merge while one test of this stream failed on it: the test
read the former answer of the kernel primitive `attempt`, a structure
of a tag and a value. By the ruling of 2026-11-19 an attempt answers
the value itself, or a failure. The test now holds only what the
emitter owes, and passes on both kernels.

### 2026-11 — The launcher and the corpus follow "A free name never gets a value" (B-196)

B-196 (the rebuild's acceptance side). PR #244 ruled that a free name
never gets a value, and the reference kernel now refuses a module that
has one. The launcher's list of unbound names is removed: a run left
waiting names cells and inputs only. The emitter's test of the kernel
primitive `build` gives it its two arguments. Three corpus cases cite
the new decision, and two of their notes no longer say an unbound name
leaves a residual. No class changes.

### 2026-11 — The launcher supplies inputs (B-196, chunk Q7 (the minimal launcher and the output capability), part 3)

B-196 (the rebuild's acceptance side). The launcher hands a module's
declared inputs the plain data the configuration supplies, by name, at
the start or in a later phase of the same launch; an input not supplied
is a cell, and a run that still waits on it ends waiting and names it.
An undeclared or twice-supplied input is refused. `npm run allegretto`
takes `--input` and `--later`, each value one Allegretto literal read by
`next/bootstrap/literal.ts`. Seven programs under
`next/corpus/allegretto/m1/` and `m3/` realise four cases of milestone 1
and three of milestone 3. One case of milestone 1 is class changes now, as the
maintainer ruled it: a name bound nowhere is refused by the notation
before anything is evaluated. Four tests follow the kernel stream's
ruling "A free name never gets a value" and pass on the kernel before
and after it. Record: `docs/plans/rebuild-acceptance.md` §7.

### 2026-11 — The condition case changes, as ruled (B-196)

B-196 (the rebuild's acceptance side). The maintainer ruled on 2026-11-17
that a condition is a truth value. The corpus case
`grammar2/base: if-then-else selects branch` (`if 1 then 42 else 0`, 42 in
the present tree) is class changes now, by "The kernel's primitives are
pure and few": the new result is the refutation "a condition that is
neither true nor false". `next/corpus/allegretto/m3/condition-not-truth.alg`
realises it. The corpus has 1,584 cases that survive, 262 that change and
146 of detail; 95 of milestone 3's 133 cases are realised by 28 programs.

### 2026-11 — The speed tests of milestone 3, measured (B-196, chunk Q8 (the speed tests of milestone 3), part 1)

B-196 (the rebuild's acceptance side). A toy parser engine and a typed
extension are written in Allegretto under `next/corpus/speed/`, with twins
in the present tree's base language and the present tree's own engine and
typed language as native baselines. `npm run bench:next` measures them;
`npm run test:next` runs the programs at their pinned size only. On the
new kernel the parser is 1.3 to 12.1 times slower than its twin and three
to four orders of magnitude slower than the native engine; its steps grow
linearly with the input and its time with exponent 1.35. The typed loop
reaches the kernel's own limit at 128 to 512 iterations, varying between
runs. Four findings go to the kernel stream: the own limit is not
deterministic, a step costs more under nested arguments, `==` on texts
is quadratic, and `bits.slice` costs time in the length of the whole
value. The record is `docs/plans/rebuild-acceptance.md` §7.

### 2026-11 — Two tests follow a structure's entries being evaluated when read (B-196)

B-196 (the rebuild's acceptance side). The kernel stream's PR #229
could not merge while two tests of this stream failed on it. One
launcher test record wrote two statements as a structure's entries and
is a link of `then` now; one emitter test read a yielded binding from
`entriesOf` and reads it through `get` now. Both pass on either kernel.
Record: `docs/plans/rebuild-acceptance.md` §7.

### 2026-11 — The rest of milestone 3's present cases, realised in Allegretto (B-196, chunk Q6 (the comparison harness), part 3)

B-196 (the rebuild's acceptance side). Forty-nine more cases of milestone
3 are realised by programs under `next/corpus/allegretto/m3/`. Six programs
are new, and eight older ones name more cases of their topic. The other 31
cases of the 80 outside `src/test/base.ts` are left with a reason: 21 assert
through a host API of the present tree, 14 of them through `ModuleLoader`;
5 need the standard language and are candidates for milestone 4; 3 read a
name a host extension or a library supplied; 2 are said plainly.
`npm run harness:next` counts 94 of milestone 3's 138 cases realised. The record is
`docs/plans/rebuild-acceptance.md` §7.

### 2026-11 — Allegretto programs in the corpus, and the harness counts the cases they realise (B-196, chunk Q6 (the comparison harness), part 2)

B-196 (the rebuild's acceptance side). A case is now shown on the new
kernel by an Allegretto program under `next/corpus/allegretto/m<milestone>/`
that names it in a `// realises:` line and passes. The thirteen programs
of milestone 3 moved there from `next/bootstrap/fixtures/`, and the
convention is `next/corpus/allegretto/README.md`. `npm run harness:next`
runs every program on the reference kernel and reports, per milestone,
the programs passing and failing and the cases realised, named only by a
failing program, and not yet named. Eight new programs and two
`// realises:` lines on the old ones realise 45 of the 58 milestone 3
cases of `src/test/base.ts`; the other 13 rest on the present host's
evaluation context, a host extension's names, or a refused text. Record:
`docs/plans/rebuild-acceptance.md` §7.

### 2026-11 — The emitter writes every form of Allegretto, and the launcher runs one (B-196, chunk Q5 (the first notation and the bootstrap), part 3)

B-196 (the rebuild's acceptance side). `next/bootstrap/emit.ts` writes
each form of `next/ext/allegretto/forms.md` §2 as what it stands for:
a block is the kernel's `block`, `x <- e` is
`block({x: e}, then(x, rest))`, `p.a` is `get` of a symbol as data,
and each operator is one shipped primitive named in `needs` by its
hash. Every record is of the second version. The launcher hands a
capability as a structure of its parts, and the terminal supplies the
shipped primitives. `next/launch/fixtures/hello.json` is the emitted
record of `next/launch/fixtures/hello.alg`. Thirteen programs of
milestone 3 under `next/bootstrap/fixtures/` run through the emitter
and the launcher, and `npm run allegretto` runs a text in one step.
Of the 134 cases of milestone 3 that read, 108 emit. Record:
`docs/plans/rebuild-acceptance.md` §7.

### 2026-11 — The emitter's test follows the kernel without failing (B-196)

B-196 (the rebuild's acceptance side). One test of
`next/bootstrap/emit.test.ts` held the kernel's list of primitives at
six names, so the kernel stream's PR #224, which adds six, failed in
CI on a file it may not edit. The test now turns to a todo that names
what the emitter can stop refusing. Record:
`docs/plans/rebuild-acceptance.md` §7.

### 2026-11 — The Allegretto grammar, reader and emitter (B-196, chunk Q5 (the first notation and the bootstrap), part 2)

B-196 (the rebuild's acceptance side). Allegretto's grammar is the
present base grammar edited as `next/ext/allegretto/forms.md` §5 says,
built by `next/bootstrap/allegretto-grammar.ts`. `next/bootstrap/reader.ts`
reads the engine's parse tree, never through the present tree builder.
`next/bootstrap/emit.ts`, run as `npm run emit`, writes a saved program:
literals, structures, functions, application, `if`, `claim`, statements
as a chain of `then` and `x <- e` today; every other form gives a
finding that names the item of forms.md §4 it waits on, and no record.
`npx tsx next/bootstrap/census.ts` finds 171 of milestone 3's 216 cases
read as Allegretto unchanged. 78 cases that need types moved from
milestone 3 to milestone 4, all 31 pins among them. The launcher's end at the kernel's own
limit now says that no budget was set. Record:

### 2026-11 — The corpus follows the retitle of PR #220 (B-196)

B-196 (the rebuild's acceptance side). "An effect consumes only values
whose claims are decided" is now "A refuted value never reaches an
effect": 4 cases moved, and three scenarios cite the title now. The
plan's record says what the rulings of 2026-11-16 change for this
stream: the first notation is Allegretto, as
`next/ext/allegretto/forms.md` rules it. Record:
`docs/plans/rebuild-acceptance.md` §7.

### 2026-11 — The corpus and the specifications follow the kernel stream's K4 (B-196)

B-196 (the rebuild's acceptance side). The corpus follows the seven
decisions that PR #216 (values and descriptions, solving ruled, titles
made accurate) retitled: 84 cases moved. Of the 54 that cited "A
function may take an argument unevaluated", 53 now cite "An expression
is evaluated when its value is needed" and keep their class, and one
changes by "No argument can be inspected". A sweep adds a citation to
3 cases. The planning specification's design B is the ruled one, and
both model specifications cite the kernel primitive `attempt`. Record:
`docs/plans/rebuild-acceptance.md` §7.

### 2026-11 — The launcher on the reference kernel (B-196, chunk Q7 (the minimal launcher), part 2)

B-196 (the rebuild's acceptance side). `next/launch/launcher.ts` now
uses the second version of the kernel's interface and of the data
form: it checks a record with `check2`, loads one of either version,
and passes `restoreAs` to `load` only when the configuration names the
builder it accepts. A refuted run carries the reason the kernel gives
for each refutation it reported. A run left waiting counts the cells no
capability will answer and names the names nothing binds. The tests run
on the reference kernel, and the stand-in kernel is deleted.
`npm run launch -- next/launch/fixtures/hello.json` prints
`hello, world` and exits 0, and a test holds that in a child process.

### 2026-11 — One corpus case restated after the cell decision's rewording (B-196)

B-196 (the rebuild's acceptance side). The kernel stream reworded the
decision on values that arrive later: the launcher fills a cell with
plain data and the standard language's wrapper makes a failure an
exception. The corpus case of the rejected request states that, and is
due at milestone 4.

### 2026-11 — The minimal launcher against the kernel's interface (B-196, chunk Q7 (the minimal launcher), part 1)

B-196 (the rebuild's acceptance side). `next/launch/launcher.ts` runs a
saved program as "Startup, step by step" has it, as far as milestone 2
needs: it creates a kernel, checks and loads the record, refuses a
declared capability the ceiling does not grant, applies the module
function to its capabilities under a step budget, fills cells whose
answers arrive and advances, and returns the lines printed and how the
run ended. `next/launch/output.ts` is the capability `output`, with its
one part `write`. `npm run launch -- <file>` is the terminal's entry;
until the kernel stream provides `next/kernel/create.ts` it says that
no kernel is built yet and exits 2. The 17 tests run on a stand-in
kernel kept with them.


### 2026-11 — The demo scenes restated as scenarios (B-196, chunk Q3 (the scenarios))

B-196 (the rebuild's acceptance side). Each of the eleven scenes of
rungs 1 to 4 is restated under `next/corpus/scenarios/` as who acts,
what they do and what the platform must find, in the words of the ruled
decisions and with no dependence on exact output. Each names what
changes by ruling: the strength words in four pinned lines, ten pinned
lines that read an error value, four break-it cases that print before
they halt, the verdict's `auto-PE` in place of a proposer. The
scenarios are the acceptance statement for milestones 5, 6 and 7 of
the rebuild. No code changed.

The maintainer then ruled five shared questions on 2026-11-15,
recorded in `next/corpus/scenarios/README.md`, "Rulings of
2026-11-15". A strength prevents no effect unless a policy requires
it; a refutation still does. A refused proposal never refutes its
claim. A predicate on a parameter is a claim with one meaning at every
phase, so a dimension mismatch is a refutation found when the program
is checked. `validate` is the plan's own predicate, answering true or
its explanation. Bool's equality laws are decided and those of Int,
Float and String assumed, and a standard deriver attempts undecided
laws within step budgets. The scenes state the ruled behaviour, nine
of their 37 questions are settled, and 37 corpus cases are restated,
14 of them changing class. Six per-scene rulings of the same day
settle seven more, among them `effects output` as the clause's name
and the explanation `_ > 0` does not hold of -5 in rung 1, scene 2.
Nine rulings of a third round and the planning specification settle
13 more: of the 37, 29 are settled and eight stay open, and the prover
loop's scene now answers a claim evaluation cannot decide. A third
overlay restates 28 corpus cases, 18 of them changing class. A fourth
round settles the rest: all 42 questions of the scenes are settled,
none open, and a fourth overlay restates 82 cases and rewrites every
note that cited an open question. The corpus moves from survives 1618,
changes 229, detail 145 to survives 1586, changes 260, detail 146.

### 2026-11 — The software system model specified (B-196, chunk Q4 (the model specifications), part 2)

B-196 (the rebuild's acceptance side).
`next/models/specs/software-system.md` states the second pilot's model
as the maintainer described it in a design session: system
participants (users by role, components, external systems), activities
made of one-to-one interactions toward a goal, and domain models that
supply the language of content and goals. A component is decomposed
into interfaces, subcomponents and internal activities, an interaction
is refined into an activity, and modelling may stop at any level. A
goal is a description; a guarantee is a claim, decided against the
model's rules and constraints. A few foundational claims make a model
sound. The first example is Allegro as the new tree rebuilds it. A
first draft, a structural model of components and data, is replaced.
The maintainer ruled its thirteen questions in the session: among
them, an activity and a plan stay uncoupled, and a guarantee the check
finds false is a flag, not a refutation. Nothing of the model is
built. No code changed.

### 2026-11 — The planning model specified (B-196, chunk Q4 (the model specifications), part 1)

B-196 (the rebuild's acceptance side). `next/models/specs/planning.md`
states the planning model and the loop over it against the ruled
decisions of the inventory's Part V: its values, its claims and their
strengths, an open plan as a model with an unknown, search as feasible
and best, the notation, failure, mappings and the result a tool reads.
It recommends on each of the 15 held planning decisions and puts 13
questions to the maintainer. The pilot as built is its evidence of use:
three of the pilot's mechanisms (a splice into source text, a hash over
rendered text, records of dead ends read by host code) are set out as
workarounds of the present implementation. No code changed.

### 2026-11 — The new tree's gate takes the kernel stream's files (B-196)

B-196 (the rebuild's acceptance side). Three changes the kernel
stream's first chunk asked of lane Q. `npm run typecheck:next` checks
every `next/<dir>/tsconfig.json`, not `next/tools` alone. The decision
map's test follows the inventory's count of decisions, so the
inventory can gain one. A decision can be retitled without editing
the corpus: the map's `--sync --rename` records the former title on
the row, the corpus check accepts a case that still cites it, and
`next/tools/corpus.ts --follow-renames` moves the cases afterwards.

### 2026-11 — The comparison harness on a stub kernel (B-196, chunk Q6 (the comparison harness), part 1)

B-196 (the rebuild's acceptance side). `next/corpus/harness.ts` runs
the pinned programs of the acceptance corpus through a runner and
compares each printed line with its pin by class: a survives pin
passes on the exact text, a changes pin is to review, a detail pin is
not compared. It reports the cases due and passing per milestone. Its
tests in `next/corpus/harness.test.ts` probe the comparison with stub
runners that are wrong in known ways. `npm run harness:present` runs
the present tree on its own pins: 586 of 589 surviving pins pass and
no printed line differs. The 3 others belong to
`tests/proofs-proven-demo.alg`, which the file runner cannot parse
without the extension the suite passes it; the command names the
program and counts its pins as not run.

### 2026-11 — The corpus's tests classed (B-196, chunk Q2 (the corpus inventoried and classed), part 3)

B-196 (the rebuild's acceptance side). Each of the 1,379 tests of the
acceptance corpus has its class, the decisions it tests and its
milestone: 1,029 survive, 207 change by a named ruled decision, 143
assert how the present tree is built. With the pins, all 1,992 cases
are classed: 1,618 survive, 229 change, 145 are detail. Six readers
classed one group of modules each from one brief, and the results were
reconciled before they were applied. The largest changes are the
strength words (68 tests) and effects as capability use (61). A test
that asserts a halt survives, restated as the refutation of the named
claim. `next/tools/corpus.ts` gains `--by-decision`, the cases that
list each decision: 56 of the 231 decisions are listed by no case, so
their cases are written new. The decision map's stored case lists are
not filled; the plan's §7 says why. Record:
`docs/plans/rebuild-acceptance.md` §7.

### 2026-11 — The corpus's pins classed (B-196, chunk Q2 (the corpus inventoried and classed), part 2)

B-196 (the rebuild's acceptance side). Each of the 613 pinned lines of
the acceptance corpus has its class, the decisions it tests and the
milestone at which the rebuilt implementation must pass it: 589
survive, 22 change by a named ruled decision, 2 are implementation
detail. A line is classed as changing only where a ruled decision
changes it; 151 surviving pins carry a note naming what is unsettled.
`next/tools/corpus.ts --apply` classes cases from an overlay file. The
1,379 test cases are the next part.

### 2026-11 — The acceptance corpus inventoried (B-196, chunk Q2 (the corpus inventoried and classed), part 1)

B-196 (the rebuild's acceptance side), chunk Q2 (the corpus inventoried and classed), part 1.
`next/corpus/cases.json` holds 1,992 cases, one per line: 613 pins,
one per `// expect:` line of the 71 programs the suite runs against
their pins, and 1,379 tests, one per registration of the suite, every
class null. `next/corpus/registered-tests.json` lists the
registrations, taken from the suite by a dry listing that runs no test
body. `next/tools/corpus.ts` generates both, syncs them while keeping
the hand-edited fields, and checks them; its tests probe the check
against known-bad inventories. `npm run lint:corpus` runs the check in
the new tree's CI step.

### 2026-11 — The decision map (B-196, the stream's first chunk)

B-196 (the rebuild's acceptance side), chunk Q1 (the decision map). `next/decisions.json`
holds one row per decision of `docs/plans/book-pass-inventory.md`, 231
in its order, one per line: part, chapter, type, status against the
present code, held, owning stream (R 141, Q 67, none 23), and the new
tree's state, unit and cases, all at none. `next/tools/decision-map.ts`
generates it once, checks it against the inventory and the owner rule,
and syncs it when the inventory changes. Its tests probe the check
against known-bad maps. Three npm scripts, `lint:decisions`,
`test:next` and `typecheck:next`, run in a CI step of their own.

### 2026-11 — The acceptance stream planned (B-196)

B-196 (the rebuild's acceptance side). Eight chunks: the decision
map, the acceptance corpus with every case classed as one that
survives, changes by a named ruling or is an implementation detail, the
ten scenes as scenarios, the model specifications of the planning and
software system pilots, the first notation and the bootstrap emitter,
the comparison harness, the minimal launcher, and the speed tests of
milestone 3. Written with the program plan; no code changed.

## Stream R — the reference-definitions trial

Plan `docs/plans/reference-definitions-trial.md`; lane R; merge on
green with a review round, under deviation D-2 (merge-on-green
streams). Opened 2026-12-12 with the plan; entries newest first,
directly below this line.

- **2026-12-02 — The trial stopped; its report (B-209 (the
  reference-definitions trial)).** Every one of the 30 pure primitives
  has a reference definition that agrees with its host code, and none
  is parked: the trial stopped on that condition, 4 hours 32 minutes
  after it started, with 9 of its 15 pull requests used. The plan's §7
  holds the report: the measures, set beside the book pass's, what
  the reviewers caught that the gate did not, and the weaknesses the
  orchestrating session knows of. Four asks wait for the maintainer
  there, and the maintainer's own estimate of the time the trial cost
  them. The plan is closed.

- **2026-12-02 — Chunk T6: the four operations on floats (B-209 (the
  reference-definitions trial)).** `float.add`, `float.sub`,
  `float.mul` and `float.div` each have a reference definition, on a
  shared text `float_arithmetic.alg`: a number is an exponent and 64
  digits, of which the last also stands for any 1 dropped below it,
  and one function rounds such a number to the nearest float, ties to
  even, through overflow and the subnormals. The plan had said this
  chunk too might end parked; it does not. The score is 30 of 30:
  every pure primitive has a reference definition that agrees. One ask
  is parked in §7: which NaN an operation gives. The record of §7 has
  the row of PR #363.

- **2026-12-02 — Chunk T7: a float's text (B-209 (the
  reference-definitions trial)).** `float.text` has a reference
  definition: the shortest decimal digits that read back as the same
  float, found exactly, in whole numbers of 1,024 bits that a new
  shared text `wide.alg` adds, four bits at a step by a table built
  from the one-bit sum. The plan had said this chunk might end parked;
  it does not. The worst float found takes about 1,580,000 of the
  2,000,000 steps a list is given. `integer.alg` exports its `below`,
  and gains `all_zeros` and `zeros_before` from `int.float.alg`;
  `decimal.alg` gains the digits of an integer from `int.text.alg`.
  The score is 26 of 30. The record of §7 has the row of PR #362.

- **2026-12-02 — Chunk T4: an integer's text and a text's integer
  (B-209 (the reference-definitions trial)).** `int.text` and
  `text.int` each have a reference definition, on a shared text
  `decimal.alg`. A digit is taken from a number by a long division
  whose quotient is four bits; a text of digits is read by ten times
  the number so far and the next digit, over its last 19 bytes, the
  bytes before them all "0". `integer.alg` gains `moved`, the one shift
  that four texts had each written out. The score is 25 of 30. One ask
  is parked in §7: the host answers for a text that begins with a byte
  order mark. The record of §7 has the row of PR #360.

- **2026-12-02 — Chunk T5: the float tests, the negation and the two
  conversions (B-209 (the reference-definitions trial)).** `float.neg`,
  `float.eq`, `float.lt`, `float.le`, `float.gt`, `float.ge`,
  `int.float` and `float.int` each have a reference definition, on a
  shared text `floats.alg`: the bits after a float's sign, read as an
  integer, put the floats in order, so the tests are tests of integers;
  `int.float` rounds to nearest, ties to even, by stepping to the next
  float; `float.int` is one slice at a place the exponent gives. The
  score is 23 of 30. A note on NaN bit patterns is in §7, with the row
  of PR #358.

- **2026-12-02 — Chunk T3: `bits.int` and four text primitives
  (B-209 (the reference-definitions trial)).** `bits.int`, `text.byte`,
  `text.span`, `text.starts` and `text.until` each have a reference
  definition, the text ones on a shared text `bytes.alg`: a text is
  held as whole bytes as the host holds it, and a position is checked
  once. The score is 15 of 30. `integer.alg` gains `difference`, and
  `int.sub` is that. One ask is parked in §7: how long a text a
  definition must answer for. The record of §7 has the row of PR #357.

- **2026-12-02 — Chunk T2: the product, the quotient and the
  remainder (B-209 (the reference-definitions trial)).** `int.mul`,
  `int.div` and `int.mod` each have a reference definition. The
  product halves its second factor and adds the first once for each
  bit that is 1. The quotient and the remainder are one long division
  of the two integers without their signs, in `integer.alg`, with the
  signs put back after. The score is 10 of 30. The score command now
  takes about two minutes and twenty seconds: a division costs up to
  about 465,000 steps of the 2,000,000 a list is given. The record of §7 has the
  row of PR #355.

- **2026-12-02 — Chunk T1: seven integer primitives defined (B-209
  (the reference-definitions trial)).** `int.lt`, `int.le`, `int.gt`,
  `int.ge`, `int.neg`, `int.add` and `int.sub` each have a reference
  definition under `next/prims/reference/`, on a shared text
  `integer.alg`: a value is halved until one bit is left, the sum is a
  ripple of full adders, and the order of two integers is their signs
  and then their bits. The score is 7 of 30. The reviewer's round
  found nothing wrong and five things to make plainer or sturdier,
  all mended. The record of §7 has the row of PR #353.

- **2026-12-02 — The trial is active (B-209 (the
  reference-definitions trial)).** The plan's header and status line
  say active: the plan's pull request, PR #350, merged on 2026-12-02,
  and chunk T0 merged in PR #351 at 2026-12-02T05:40Z, which starts
  the plan's budget of five days or fifteen pull requests. The score
  command joins the header's oracle. The record of §7 starts at 0 of
  30. The dates of 2026-12-12 in this section and in the plan were
  written before that merge and are left as written, for the
  maintainer to correct: the first parked ask of §7.

- **2026-12-12 — The plan (B-209 (the reference-definitions
  trial)).** Written at the maintainer's instruction: a trial of work
  the maintainer rules on before and audits after, in place of a gate
  on each pull request. The work is a reference definition for each
  of the 30 pure primitives. Draft until its pull request merges.

## Stream R — the harness-decided trials

Plan `docs/plans/harness-decided-trials.md`; lane R; merge on green
with a review round, under deviation D-2 (merge-on-green streams).
Opened 2026-12-02 with the plan; entries newest first, directly below
this line.

- **2026-12-04 — The census of the six types' members, chunk D1 (B-210
  (the harness-decided trials)).** `docs/records/book-pass/types-members-census.md`:
  77 named members of `Int`, `Float`, `String`, `Bool`, `Object` and
  `Array` in the present tree, each with its kind, what it takes and
  gives, and the pin or test that holds it; 37 are held by the five
  programs of the score and 25 by nothing. The first four programs
  need 29 members, 9 of them already built; the pull requests of
  D2 (the members, a program at a time) build 20. Ten questions are
  parked. No source changed.


- **2026-12-04 — Trial D started (B-210 (the harness-decided trials)).**
  The orchestrating session started at 19:05:03Z; the score is 30 of 96
  pins at the start. The record is in §8 of the plan under "Trial D —
  record".
- **2026-12-04 — Trial D planned (B-210 (the harness-decided
  trials)).** `docs/plans/harness-decided-trials.md` §12: the members
  of the standard module's six types, decided by the pins of five
  programs of the present tree. The oracle is
  `npx tsx next/ext/types-score.ts`, 30 of 96 at the start. A census
  first, then one pull request for each program. The review session
  first moves the types into a file of their own.

- **2026-12-04 — Trial C reviewed; the maintainer's rulings (B-210 (the
  harness-decided trials)).** Every ask ruled as the review session
  recommended: no wider boundary before B-208, costs 2 and 6 are not
  mends, the score stays in steps, a later score counts preparing
  apart from reading, tests join a boundary. The maintainer's minutes
  on the trial: none. Plan §8, "The maintainer's rulings on trial C".
- **2026-12-04 — Trial C ends; its report (B-210 (the harness-decided
  trials)).** Four of the trial's pull requests merged in 2 hours 4
  minutes: #405 (the record's start), #407 (C1, the measure of where the
  engine's steps go), #408 (C2a, the lines table, -288,567 steps) and #409
  (C2b, `class.made`, -152,360 steps). The score went from 8,420,188 to
  7,979,261 steps, every tree the one kept. The report, with nine asks to the
  maintainer, is in `docs/plans/harness-decided-trials.md` §8.
- **2026-12-04 — C2b (B-210 (the harness-decided trials)).** Cost 4
  of the C1 record (a class made again for every item) is mended in
  part, in `next/ext/lib/class.alg` only: `made` writes each range over
  a class of no bytes instead of sorting the ranges, merging those that
  touch and laying the runs out. Measured on the tree with C2a, the
  score keeps all 31 trees and costs 7,979,261 steps where it cost
  8,131,621: 152,360 fewer, 54% of the cost's 279,642. The three texts
  that fell most are `uses.main.alg` as the standard language (349,966
  to 334,367), `after-block.main.alg` (234,349 to 222,885) and
  `block.main.alg` (246,587 to 235,163). Not mended: the class is still
  made again for each item that has one (1,339 times in the C1 record),
  because `analysis.alg` calls `class.made` for each and lies outside
  the boundary; that question is parked. Costs 2 and 6 are untouched.

- **2026-12-04 — C2a (B-210 (the harness-decided trials)).**
  The first mend of trial C: the table of line starts in
  `next/ext/lib/engine.alg` is built from one newline to the next with
  `grammar.reach`, not a byte at a time (cost 5 of the C1 record). The
  score: 31 of 31 trees are the ones kept; 8,420,188 steps before,
  8,131,621 after (-288,567, 3.4%). No test added: the lane check
  holds `next/ext/lib/engine.test.alg` outside the boundary.
- **2026-12-04 — C1 measure (B-210 (the harness-decided trials)).**
  Chunk C1 of trial C measured where the 8,420,188 steps of the 31
  texts go: class 1 (work the engine need not do) 25.3%, class 2 (the
  cost of being interpreted) 28.1%, unsorted 46.6%. Six class-1 costs
  are ranked, largest first, with four mends tried on copies (lines
  table -288,567 steps, integer tests -257,972, class test -138,807,
  second errors check -83,193). Costs in `analysis.alg` and
  `change.alg` are outside the boundary. Record:
  `docs/records/book-pass/reading-cost-measure.md`. No source changed.
- **2026-12-04 — Trial C starts (B-210 (the harness-decided
  trials)).** The orchestrating session started at 01:07Z. Its record
  is under "Trial C — record" in §8 of the plan. The score at the
  start: 31 of 31 trees are the ones kept, 8,420,188 steps. No code
  changed.
- **2026-12-03 — Trial C planned (B-210 (the harness-decided
  trials)).** `docs/plans/harness-decided-trials.md` §11: the engine's
  reading made quicker by mends of its own source, of costs
  specialization could not remove; four hours or two million tokens,
  with no target of steps. It starts after two chunks of the book
  pass and its own oracle have merged.
- **2026-12-03 — The maintainer's rulings on trial B (B-210 (the
  harness-decided trials)).** Every ask ruled as the review session
  recommended, recorded in `docs/plans/harness-decided-trials.md` §8
  with the maintainer's minutes (less than ten) and seven changes
  adopted for trial C.
- **2026-12-03 — Trial B ends; its report (B-210 (the
  harness-decided trials)).** All three chunks merged: B1 (#389: `known`,
  `knownInFull` and `asData` keep a stack of their own), B2 (#390:
  `contained` and `captures`), B3 (#391: `saidIn`, and `keyOf` with
  `contentKeyOf`, with the count of 400 gone). `deep-walks-score.ts` reads
  10 of 10 on `main`. 3 hours 37 minutes, 5 of 6 pull requests, none
  held or reverted. The plan's §8 holds the report and seven asks.
- **2026-12-03 — Trial B starts (B-210 (the harness-decided
  trials)).** The clock starts at the merge of #387, 16:01:20Z, which
  amended §10 of `docs/plans/harness-decided-trials.md` with the
  oracle. §10 says so in the two places that named the merge of chunk
  B0 (the oracle of trial B). The score at the start is 0 of 10, and
  the record of the trial begins in §8.
- **2026-12-03 — Trial B planned, by amendment (B-210 (the
  harness-decided trials)).** `docs/plans/harness-decided-trials.md`
  §10: the kernel's seven walks that still call themselves once a
  level, in three chunks after an oracle of tests at depth. Two were
  measured: `known` fails near 5,200 levels of a nested structure
  and `asData` near 6,700. Five rules are added from trial A's
  report, among them a worktree for each worker and a description
  written once. Four more places that call themselves are named and
  left out. Nothing is built; the trial starts at the merge of its
  oracle.
- **2026-12-03 — Trial A ends; its report (B-210 (the
  harness-decided trials)).** A1 held (#371: the three mends of host
  code), A2 merged (#374: the harness tells the host's stack from
  steps), A3 merged (#377: each text primitive is checked on a long
  text on the machine kernel). `mends-score.ts` reads 2 of 5 on `main`,
  3 on A1's branch, 5 with all three; `reference-score.ts` 30 of 30. 4
  hours 12 minutes, 4 of 6 pull requests. The plan's §8 holds the
  report and nine asks.
- **2026-12-02 — Trial A starts (B-210 (the harness-decided trials)).**
  The plan is active: its pull request, #366, merged, and chunk A0 (the
  oracle, `next/prims/mends-score.ts`) merged in #367 at 20:54Z,
  which starts the day of ruling S6 (the budget of trial A). Scores at the start: mends 0 of
  5; reference definitions 30 of 30.
- **2026-12-02 — The plan (B-210 (the harness-decided trials)).**
  Four more trials of work a harness decides, each reviewed by the
  maintainer before the next, changed by what B-209 (the
  reference-definitions trial) showed. Draft until its pull request
  merges.

## Stream T — the trace observer

Plan `docs/plans/trace-observer.md`; lane T; human-gated. Opened
2026-12-09 with the plan; entries newest first, directly below this
line.

- **2026-12-11 — T7b, bodies as left (B-223 (a trace observer and
  debugger for the new kernel)).** With a body open, the trace page
  shows the function as written and, beneath it, what the specializer
  left of it, written out in lines; for a specialization, the function
  it made. It reads `left` and `made`, which the kernel stream built
  in PR #523.
- **2026-12-11 — The facts in force (B-223 (a trace observer and
  debugger for the new kernel)).** The specialization view lists the
  facts in force in the open body at the selected entry: those learnt
  and not yet lapsed. It reads the "lapsed" entries the kernel stream
  built in PR #518, and falls back to the facts learnt, saying so, for
  a recording without them.
- **2026-12-10 — T7a, the instance tree (B-223 (a trace observer and
  debugger for the new kernel)).** The specialization view's first
  increment: a fourth pane beneath the list of trace entries shows
  each specialization and the instances it made as a tree, marks the
  body open at the selected entry, and links the calls sent to an
  instance made before or to the one open. The pane on the right
  lists the facts learnt in the open body. The test case `counted`
  reads as one specialization and 109 instances, where the list
  holds 4,989 specializing entries.
- **2026-12-10 — The specialization view proposed (B-223 (a trace
  observer and debugger for the new kernel)).** Chunk T7 in the plan
  `docs/plans/trace-observer.md` §5.2: the instances a specialization
  made as a tree, stepped through, with the facts in force. Two needs
  of the kernel are added, 8 and 9: an instance's body as left, and
  the function made. No code.
- **2026-12-10 — The program's view is on when a page opens (B-223 (a
  trace observer and debugger for the new kernel)).** Ruled by the
  maintainer. Where the view would show nothing, the page opens
  without it.
- **2026-12-10 — T6, the program's view (B-223 (a trace observer and
  debugger for the new kernel)).** A setting of the trace page that
  shows a higher-level reading of a trace: the calls of the program's
  own functions and their results, the branches the program wrote,
  effects, and claims that are not decided. The language at work is
  hidden. A typed program that tells 1,090 things reads as 13 trace
  entries: `area(3, 4)`, `area(3, 4) = 24`, `fact(2)` and so on. A
  call with no place is worded by the values it was handed and shown
  at the place of the call around it. The recording's form is
  version 3.
- **2026-12-10 — T3, bindings and results (B-223 (a trace observer
  and debugger for the new kernel)).** The trace page shows what a
  call was handed, what it gave, and the bindings evaluated. The
  result of a call and a binding evaluated are trace entries of their
  own. The selected pane lists the calls open, innermost first, each
  with its arguments, result and bindings. Depth now counts calls:
  Over a call lands on its result. Every entry carries the steps
  spent. The recording's form is version 2. Built on the kernel
  stream's pull request #507.
- **2026-12-10 — The recorder holds before and after the kernel
  tells more (B-223 (a trace observer and debugger for the new
  kernel)).** The kernel stream's pull request #507 builds needs 1 to
  4 of the plan's §5.1: steps on every kind, a call's arguments, the
  end of a call, a binding evaluated. `next/trace/record.ts` passes
  over the two new kinds and keeps steps for the specializer's kind
  only, so its tests and typecheck hold on `main` and on that branch.
  Chunk T3 takes the new things up after #507 merges.
- **2026-12-10 — T2's rulings recorded (B-223 (a trace observer and
  debugger for the new kernel)).** The maintainer ruled the four asks
  of T2's pull request, #497, with its merge: Over and Out go by the
  specializations open until the kernel tells a call's end; search is
  a filter; the terms marked line and depth are ratified. The plan's
  §7 holds them. The stream now waits on the kernel stream for T3.
- **2026-12-09 — T2, stepping as a debugger does, over a recording
  (B-223 (a trace observer and debugger for the new kernel)).** The
  trace page steps at two scales. Entry is one trace entry. Line,
  Over, Out and Mark are the debugger's: by the line of the text, past
  what was opened from here, out of it, and to the next line marked by
  a click on its number. Each goes back as well as on. Filters by
  kind, by what was evaluated ahead and by a word. A step says how
  many trace entries it passed and the steps spent between. Over and
  Out go by the specializations open, and not by calls, until the
  kernel tells a call's end.
- **2026-12-09 — After T1: what a claim says, and "trace entry"
  (B-223 (a trace observer and debugger for the new kernel)).** By the
  maintainer's notes on the page. A claim's line says what is claimed,
  `claim decided: standard.conforms(write(value, t), Int)`, where it
  showed the text of the whole function the claim was written in. The
  page and the command say "trace entry" for one thing the kernel
  told. The list and the selected pane lose their titles.
- **2026-12-09 — T1, a recorded run on a page (B-223 (a trace
  observer and debugger for the new kernel)).**
  `npx tsx next/trace/show.ts f.alg` runs a text on the new kernel and
  writes one `.html` file: the text with the selected part marked,
  every thing the kernel told in order, and the values each names with
  their metadata fields. Next and Previous step one thing told at a
  time. New under `next/trace/`: the recording's form, the recorder,
  the page, the command and fourteen tests. The case `counted` records
  as 15,528 things, 142 about the program's own text, in a page of
  4.6 MB. The plan is active and its §7 holds the record.

- **2026-12-09 — The plan (B-223 (a trace observer and debugger for
  the new kernel)).** Proposed at the maintainer's request: a web page
  that shows any evaluation on the new kernel against its source. A
  draft until its pull request merges. It proposes lane T
  (`next/trace/**`), five chunks, five rulings, and seven needs asked
  of the kernel stream. Nothing is built.

## Unstreamed

Work outside any stream: per-chunk gated lanes and one-off chunks.
Entries newest first, directly below this line.

### 2026-12-07 — Two old texts no longer draw `Int` into a type with fields

By the maintainer's ruling on the proposal
`docs/records/book-pass/types-and-conformance.md` (§14): a type
with fields does not draw a type whose values are not structures.
`tests/mixins.alg` (five lines) and `tests/typed-types.alg` (one)
wrote `Type.define({x: Int, y: Int}, Int)`; the `, Int` is taken
out. No pin changes: both texts print their pins as written, in
the present tree and in the standard language of `next/`. The
present tree still accepts the form, and its own tests in
`src/test/` that write it are left as they are.

### 2026-11 — Allow rules for the sessions' routine tool calls

`.claude/settings.json` is new: a `permissions.allow` list read by
every Claude Code session on this repository, so that a session no
longer stops for the maintainer's approval on its routine calls. The
list was built from a count of the calls in 71 session transcripts. It
holds the GitHub pull request calls (read, list, create, update,
comment, merge, job logs), the PR subscription and check-in calls, the
board's publish, the gate's commands in their exact forms (`npm test`,
`npm run test:shards`, the lints, `bash scripts/typecheck.sh`, the
`npx tsx scripts/…` checks, `npx tsx src/index.ts`), and the git
commands a chunk needs (fetch, add, commit, push of a new branch,
merge, checkout, worktree). Left out on purpose, so each still asks:
interpreters run on inline code (`python3 -`, `node -e`), `git reset`,
`git stash`, `git rebase`, `git filter-branch`, `rm`, `cp`, and the
calls that change or delete a scheduled task, since those reach every
scheduled task on the account. Merging by an agent stays governed by
D-2 (merge-on-green streams) of `docs/classification.md`; the rule
only removes the prompt.

### 2026-11 — Rung 3 on the site; the web bundle loads in a browser and the registry is in the gate (B-151 E2, B-093 slice 2, B-176 items 1 and 2)

B-176 (the host chapter's findings), items 1 and 2: line 23 of
`src/evaluator.ts` now guards its `process.env` read, so the web bundle
loads in a page; the suite builds the bundle with esbuild, loads it in a
`node:vm` context with no `process` or `Buffer` global and runs a `use`
through it (`src/test/tooling.ts`). The three pages' copy of
`lib/units.alg` is re-synced, and `scripts/sync-web-libs.ts --check`
runs in the suite; its verifier ended a literal at the first "`);" and
so failed a correct sync of the current `lib/units.alg`, which is fixed.
B-151 (the planning pilot) E2, B-093 (rung-3 packaging) slice 2:
`totality` and `planning` join the web library registry, and
`web/allegro-web.ts` resolves a registered library's own `use` header
through the registry, one extension per library per evaluation.
`use planning` plus the sandbox plan takes 0.62 to 0.73 s in the vm.
`website/index.html` gains the section "A domain model the kernel
checks and searches" (a sandbox plan, a captured halt, what the rung
does and does not show), and both sandbox pages the preset
"Walkthrough 6 — A domain model (planning)". The deploy is the
maintainer's.

### 2026-11 — The root README's corrections (B-184): the taste parses, and lane S holds the two READMEs

B-184 (the root README's corrections), lane S, filed by the book pass
(`docs/plans/book-pass.md`) from its review of the root README
(`docs/records/book-pass/f1-readme.md`, rulings R-F1-1 to R-F1-4) and
worked by the orchestrating session. `README.md`: the taste example's
trailing comment moves above `double_pos`, so the example parses (as
printed it hit B-183 (a trailing comment breaks a contract body's
parse)); the example is named `first.alg`, the file the next commands
run; `allegro` is said once to stand for `npx tsx src/index.ts`;
"Node.js 22 or later" replaces "18+", 22 being the version CI runs; "No
claim is a bare yes or no: each resolves to a tier" replaces "No boolean
"verified" anywhere", since the verdict carries and prints a boolean
`verified`; rung 1 is described as four runnable scenes and a
walkthrough of the prover loop, three scenes carrying a "break it" block
and a captured transcript, here and in `demos/rung1/README.md`.
`scripts/analyze/lanes.json`: lane S gains `README.md` and
`demos/rung1/README.md`, which no lane held, so later README edits are
checked; lane A gains `book-pass-inventory.md` under `docs/plans/`, the
decision inventory that the book pass's chunk P1 (the decision
inventory) writes, which waited for this widening.

### 2026-10 — The book writes IR first (B-173): W-009 (IR first) adopted for the new chapters

B-173 (the book writes IR first), lane S, the prerequisite of stream
A's first chapter. The maintainer adopted the methodology's W-009 for
the five new chapters of B-170 (the book, Part II and III chapters
writable now): each chapter is written first as an intermediate
representation beside it. `docs/classification.md` gains "Rules adopted
by declaration" with the owner's designations (the evaluator chapter is
normative, rendered by the reasoning role and reviewed in stranger
rounds; the other four are IR-only for now; the stranger is a fresh
Haiku instance per round; as-implemented claims are proposed with
evidence and ratified in bulk at the chapter PR) and a custom
definition making the chapter's `def-` anchor the definition site.
`npm run lint:ir` (`scripts/ir-lint.ts`) runs `mtool ir check` from a
methodology-tools checkout over every `*.ir.md`, in the suite and in
CI, which clones the tool; the suite probes the tool against a
known-bad IR (a bad reader, a bare pronoun, a dangling relation) before
trusting it, and passes vacuously while the repository holds no IR.
The bare-identifier lint skips `*.ir.md` and `*.review.md`, whose
provenance tags cite identifiers by convention. The retrofit of the
existing chapters is filed as B-174 (the book's existing chapters
retrofitted to IR), a later stream. Suite +1.

### 2026-10 — The document lints join the gate (B-150)

B-150 (the document lints join the gate), lane S, landed as the oracle
the book stream needs before its first chapter. `scripts/doc-lint.ts`
now exports `lintDocs`, `readBaseline` and `gateFindings`; `npm run
lint:docs:check` (and the same check in `src/test/tooling.ts`, every
shard) fails when any anchored link is unresolved, any `#def-` link
points forward in `docs/reading-order.json`, or the bare first-use
identifier count exceeds `scripts/doc-lint-baseline.json` — 796 at
landing, a ratchet that `--update-baseline` lowers and refuses to
raise. Each lint was probed against a known-bad pair of documents in a
temporary root (one bad anchor, one forward reference, one bare id
counted once) before being trusted, and the probe runs in the suite.
The ids heuristic stays approximate, which is why it ratchets rather
than hard-failing at zero. `npm run lint:docs` without `--check` still
reports by file. Suite +2.

### 2026-10 — Two lane-lint fixes found by the first stream plans

B-163 (the lane manifest and its check), two follow-ups found while
preparing the first stream plans, both in `scripts/analyze/lane-lint.ts`.
First, the check let a plan's `boundary` header REPLACE the lane's
globs, so a plan could declare files outside its lane and pass. A file
is now allowed only when it is inside the lane's globs and, when the
plan declares a boundary, inside that too; the finding names which of
the two refused it. Two tests pin it: a lane-S plan declaring `src/**`
still cannot touch the evaluator, and a boundary narrower than the lane
refuses a lane file outside it. Second, a closed stream's `reserves`
records what it minted, and a later stream may take one of those items
as its own (B-159 (precompile of recursive definitions) is in the
performance stream's reserves and the recursive-precompile stream's
`backlog` item); the resolver took the first plan alphabetically, so
the new stream's PR was checked against the closed plan's boundary.
`declarationRank` now ranks claims: an open plan beats a closed one, a
`backlog` match beats a `reserves` match; a test pins the order and
that a closed stream still declares its own item when no open plan
claims it. No manifest change.

### 2026-10 — Lane K for kernel hygiene; the branch-protection setting recorded

B-167 (lane K for kernel hygiene), asked by the maintainer at the gate
of the pre-stream arc's last chunk. The kernel-hygiene band (the M1
residue, fourteen open L0 items from B-104 (retire the dunder
convention) to B-147 (diagnostics), named in the lane row) had no lane
of its own and fell under D, so a
kernel-hygiene stream and an L2-semantics stream could not run
concurrently. Row K in the lane table of `docs/backlog.md` §"Parallel
lanes" and its entry in `scripts/analyze/lanes.json`: the L0 unit
files, the boundary battery, `scripts/analyze/`, the Allegretto
chapters; overlapping D in the evaluator, the primitives and the type
files under the P rule (taken only when D is not in them). The suite's
manifest check holds the row and the entry together. Also:
`docs/classification.md` gains "Repository settings (owner-run)",
recording the branch protection the owner set on `main` the same day
(required check `test`; up to date with `main` before merge), which
makes the stale-base case of B-164 (ratchet baselines under concurrent
merges) impossible. Docs and manifest only.

## Record before streams (to 2026-10-30)

The flat record as it stood when the sections above were created
(B-162). Newest first; original `##` entries; not appended to.

## 2026-10 — The owner-module invariant joins `CLAUDE.md`

Ratified by the maintainer 2026-10-29 after
B-158 (in-place write through a library alias) landed: a library's values
are immutable after load, and a module writes only into values it
constructed. One bullet in the
invariant list, next to the in-place-write rule it is the cross-module
form of, pointing at the three guarded writers, the ownership set
(`libraryOwnedValues` in `src/runtime.ts`) and the library-immutability
test in `src/test/modules.ts`. Docs only.

## 2026-10 — B-158 (in-place write through a library alias): the owner-module invariant

Since B-157 P2 (a library loads once per run) a library's values are
shared by every program in the process. The maintainer ruled the design
on 2026-10-29: a library's values are immutable after load, and a module
writes only into values it constructed. The **owner module** is the
module whose evaluation constructed a value
(`docs/book/extension/modules.md`, "Loaded once per process"). No corpus
program binds such an alias; no `// expect:` line changed, and the 68
corpus files print what they printed on `origin/main`.

- **Reproduced first.** Program A (`T = Quantity`, `g = lib_f` beside its
  own diverging `helper`) re-keyed `lib/units.alg`'s `Quantity` members
  onto `<type#<main>::T>` and stamped `div` on the scratch library's
  `lib_f`. Program B, run next in the same process, then halted with
  `effects mismatch in h: declared pure, inferred div`; run alone it
  prints `[2, 3]`.
- **Member re-keying is write-once.** `stabilizeTypeMemberScope`
  (`src/types-std.ts`) re-keys only a type whose `localMemberScope` is
  still its construction's counter scope (`<type:N>`); a type on a
  name-stable scope (`<type#…>`) is left alone. The two namespaces are
  disjoint by shape, so no marker was added:
  `isNameStableTypeMemberScope` (`src/symbols.ts`) reads the shape.
- **The divergence stamp writes only to owned functions.**
  `libraryOwnedValues` (`src/runtime.ts`) collects, by reference, the
  values `evalSource` (the program pipeline) was handed: each
  extension's bindings and each module object's fields. The stamp skips
  them. A program's analysis no longer stamps a library function
  through an alias; the library's own load stamps its functions as
  before.
- **Beyond the brief: the precompile write gets the same guard.** The
  brief held that P10 (a binding evaluated once) had taken aliases out
  of precompile. It had not: an alias evaluates to the library's own
  function object, which is a function definition, and
  `precompileFunction` (precompile) replaced its inferred effect set
  with a new one. `precompileFunctionsInner` now skips a library-owned
  function.
- **The check.** `module: B-158` in `src/test/modules.ts` (next to the
  P2 loader tests, which already load through `libExtensions`;
  `src/boundary-tests.ts` builds its own type systems and is imported by
  `src/test/alg-files.ts`, so it cannot import the harness without a
  cycle). It snapshots every own host field, metadata field, effect set
  and member key of every value `units` and a scratch library bind, runs
  two aliasing programs, and asserts the snapshot is unchanged and that
  `instanceof` and member dispatch on the aliased type still work. With
  any one of the three guards removed it fails.
- **Docs.** `modules.md` defines owner module (`def-owner-module`);
  `structures.md` points to it from the in-place rule; B-135 (host-plane
  declaration) takes a rider for a branded `Unshared<Value>` write
  accessor.
- Suite 1238/1238 (`npm run test:shards`), one test added.


The stream's ten chunks are merged and the plan
`docs/plans/fast-library-load.md` is closed (its §7 closing entry is the
record). On the gate's machine the planning library's parse went from
68 s to 0.2 s (the load 0.6 s with evaluation), `lib/units.alg` from 13 s
to 0.3 s, `tests/planning-solve-demo.alg` from 151 s to 5.2 s; the CI
gate job from 11 min at P1 (instrumentation and the corpus) to 7.6 min
at P10 (a binding evaluated once). No `// expect:` line
changed; one semantics change ratified at P10 (an effect in a named
binding runs once, as under `--base`). The maintainer's rulings of
2026-10-29: P10's change and its three terms ratified; computed function
bindings lose their top-level precompile; the stream closed. Filed:
B-159 (precompile of recursive definitions — the gate's floor is now the
totality battery), B-160 (Bits decoded per member lookup), B-161 (CLI
startup). Lane P in the backlog's lane table keeps them. Open from the
stream: B-158 (in-place write through a library alias). Docs only.

## 2026-10 — B-157 (the performance stream) P10 (a binding evaluated once): the precompile pass evaluates definitions only; P8 (measure and the scanner) and P9 (cached parse artifacts) not taken

The stream's last chunk (`docs/plans/fast-library-load.md` §5 row P10,
move M6 (a binding evaluated once)), closing B-153 (re-evaluation per
reference). Every corpus program prints what it printed and no
`// expect:` line changed.

- **P8 and P9 recorded as not taken.** After P7 (the ladder without left
  recursion) the planning library parses in 0.2 s and whitespace is 11%
  of its attempts, so R4 (the tokenizer question) is applied as "not
  now": the scanner layer stays a recorded option. M7 (cached parse
  artifacts) is unnecessary for a 0.2 s parse. Both decided by the
  orchestrating agent on the plan's text and R4 (plan §6, §7).
- **`ALLEGRO_EVAL_STATS=1`.** One stderr line per run at process exit:
  `evaluate`, `applyComposed` and `applyPrimitive` calls, the precompile
  pass's inline expansions, and how many times each top-level binding's
  expression was evaluated (total, in precompile, maximum, bindings
  evaluated more than once). A sink, `setEvalStatsSink` in
  `src/evaluator.ts`, receives one report per `evalSource` call. Off,
  each counting site is one null test. `npm run bench:load` prints the
  counts per full run; `lint:load` is unchanged.
- **The mechanism.** Not symbol resolution: the evaluation loop already
  stores each binding's value on its cell. `precompileFunctions` in
  `src/runtime.ts` evaluated every named binding to find the functions,
  in a context holding the bindings' expressions, so each reference
  re-evaluated the referenced binding's expression, transitively, and
  the values were discarded. A five-binding chain whose first binding
  printed printed ten times in Allegro Standard and once under
  `--base`; the solve demo's precompile ran `solve` and rebuilt the plan.
- **The fix.** Precompile evaluates function definitions only (a literal
  or a `typed_function` application, `isFunctionDefinition` over
  `asFunction` in `src/effects.ts`, the shapes the effects declaration
  check reads). A value binding a definition reads is evaluated at most
  once in the pass (`precompileMemoEntry`). Seven computed function
  bindings in the corpus and suite (`add5 = make_adder(5)` and the
  like) lose a top-level precompile that nothing read before
  evaluation. A named binding's effect (`x = print("hi")`) now runs
  once, as under `--base`.
- **Numbers** (`npm run bench:load`, before with only the instrument
  added): the solve demo, binding evaluations 455 to 91, `evaluate`
  calls 13.58 M to 9.95 M, precompile inline expansions 219,519 to 502,
  6.4 s to 5.2 s; `demos/rung3/02-solve.alg` 7.21 M to 3.59 M calls,
  4.0 s to 2.3 s. The gate is unchanged (235.5 s before, 236.2 s
  after): its longest shard is the totality battery's recursive-function
  precompile, which this chunk does not touch.
- **Tests.** `src/test/language.ts`: the five-binding chain evaluates
  each binding once (both modes); the release demo's plan bindings are
  evaluated once; a type named in three signatures at most twice; a
  named binding's print runs once; forward references and mutual
  recursion still resolve. 1,235 distinct tests, all passing.

## 2026-10 — B-157 (the performance stream) P7 (the ladder without left recursion): precedence levels run as repetitions

The stream's seventh chunk (`docs/plans/fast-library-load.md` §5 row
P7, move M8 (the expression ladder without left recursion)), after the
maintainer ratified the chunks P7 to P10 (B-153 or its hand-off)
and the built-program oracle (plan §6, R5 (P7–P10 ratified)).
No parse semantics change, no `// expect:` line changed, and the
language accepted is the same.

- **Specified left-recursively, run as a ladder.** `LEVELS` in
  `src/grammar2/base-grammar.ts` still specifies each level as `self OP
  tighter | … | tighter`. `ladderLevels` rewrites each left-recursive
  `expr_*` level into the ordered choice over its non-recursive
  alternatives of `first (tails before it)*`; for the base levels that
  is `tighter (ws OP ws tighter)*`, and `expr_atom (call | dot |
  bracket)*` for the postfix level. A level that another alternative
  reaches without consuming input (a user `expr_form` starting with
  `expr`) stays as specified. `buildBaseGrammar` is the specification
  (`buildLeftRecursiveBaseGrammar`) plus the rewrite.
- **User operators through the same rewrite.** `buildExtendedGrammar`
  in `src/grammar2/fragments.ts` edits the specification (level
  insertion, operator splicing, rule surgery by alternative name) and
  calls `ladderLevels` last, so left-associative user operators become
  tails and right or non-associative ones the level's other
  alternatives. `getGrammarWithFragments` takes `{ ladder: false }` for
  the battery's comparison.
- **The tree builder folds back.** `foldLadders` in
  `src/grammar2/tree-builder.ts` runs over the whole tree at the start of
  `buildProgram` and rebuilds the left-nested operator nodes, children
  and ranges, of the specification; no per-tag builder changed.
- **Oracle.** Outputs and exit codes identical for all 68 `tests/*.alg`
  and `demos/**/*.alg` files on both engines; the folded trees identical
  to the old raw trees for all 128 runtime parses (84 distinct sources);
  `inspect` identical on five files; parse errors identical on nine
  malformed sources; the analyzer's left-recursive set for the base
  grammar falls from nine levels to none.
- **Measured.** Load ratchet baseline lowered: planning match attempts
  38,205,561 → 649,616 (−98.3%), memo writes −95.9%, invalidation
  entries and growth iterations to 0; every source falls by similar
  shares; the final memo size (not gated) rises 3–19%. The planning
  parse 3.51–3.57 s to 0.125–0.134 s. The gate: 322.8 s before,
  313.2 s after (556.1 s and 535.3 s of work).

Tests: five added to the grammar-2 battery (`src/test/grammar2-language.ts`:
the ladder against the specification on base inputs and on left, right
and non-associative user operators; the guard for a user form starting
with `expr`; the analyzer's report); no assertion changed; the gate
1,232 runs green. Docs: plan
§4, §5, §6 (R5) and §7; `docs/book/grammar-formalism.md` §6.4;
`docs/book/extension/grammar.md` §1; `docs/book/implementation-map.md`;
backlog B-157 progress; plans manifest.

## 2026-10 — B-157 (the performance stream) P5 (dependency-tracked invalidation): a growth round removes only what read the seed

The stream's fifth chunk (`docs/plans/fast-library-load.md` §5 row P5,
move M2 (invalidation that does not clear)). No parse semantics change,
no `// expect:` line changed, the growth loop unchanged (`lrIterations`
identical for all 7 load sources), and every parse tree identical over
the 68 `tests/*.alg` and `demos/**/*.alg` files.

- **Dependence is observed.** `MemoBucket` in `src/grammar2/engine.ts`
  is a class holding the entries (`byKey`), a per-position count of
  seed reads (`seedReads`) and the dependent keys (`dependents`).
  `matchRule` counts a returned seed and a hit on a `dependent` entry;
  an entry whose evaluation moved the count is marked `dependent`.
- **Failures carry the mark.** A failed attempt is one of two shared
  frozen entries, `FAILED` or `FAILED_DEPENDENT`, instead of `null`.
- **A round removes only dependents.** `invalidateAtPos` calls
  `clearDependents` (replacing `clearPos`). The soundness argument is
  stated above `invalidateAtPos` and in `docs/book/extension/grammar.md`
  §1: matching moves forward, so an entry at P can be stale after a
  growth step at P only if it read a seed at P, directly or through a
  marked entry.
- **The load ratchet gates four counts.** `bench/load.ts --check` gates
  match attempts, memo writes, invalidation entries and left-recursion
  iterations; the final memo size is recorded and reported, not gated,
  since keeping work means keeping entries (it rose 4–10%). Baseline
  lowered: planning attempts −68%, memo writes −86%, invalidation
  entries −83%; every source falls by similar shares (plan §7).
- **Measured** (`npm run bench:load`, before and after, same sandbox):
  the planning parse 14.5–14.9 s to 3.2–3.5 s; `lib/units.alg` 2.6 s to
  0.7 s. The gate: 343.7 s before, 309.4 s after. Profile after:
  `matchRule` 37.5%, `memoSet` 12.7%, the collector 7.1%, invalidation
  7.2% (was `clearPos` at 25.8%).

Tests: none added; the grammar-2 battery, the full suite (1,227 runs)
and the corpus tree comparison are the oracle. Docs: plan §3, §4, §5
and §7; `docs/book/extension/grammar.md` §1; backlog B-157 progress and
pointer; plans manifest.

## 2026-10 — B-157 (the performance stream) P4 (fewer and cheaper entries): a failed attempt allocates and hashes less

The stream's fourth chunk (`docs/plans/fast-library-load.md` §5 row P4,
move M3 (fewer entries)). No parse semantics change, no `// expect:`
line changed, and every count in `bench/load-baseline.json` is
identical, memo writes included.

- **One hash operation per memo write.** `matchRule` in
  `src/grammar2/engine.ts` looks up the position's bucket once
  (`ParseState.bucketAt`) and holds it for the attempt. `memoSet` takes
  the bucket and an `added` flag in place of a `has` lookup; the flag is
  known at each write, since the first write follows a miss and a
  failure's `null` overwrites the in-progress entry `clearPos` keeps.
  A missed and failed attempt does four hash operations instead of
  eight. `memoGet` is gone.
- **No array per failed attempt.** `ParseState.advance` takes the failed
  rule, not a one-element array: 75.8 M arrays fewer for planning.
- **No allocation before a match is known.** `matchTerminal` builds its
  zero-width range only for `eof` and `empty`; `matchSeq` makes its
  children array after the first item matches.
- **Measured and left** (plan §7): `memoSet` by the size difference
  (subsumed), a `Set` for the farthest rules, a free list of failed
  entries, one hidden class for `MatchResult`: no gain. A flat memo
  `Map` keyed by position and key was not built: `clearPos` needs one
  position's entries, and the keys would leave V8's small-integer range.
- **Measured** (`npm run bench:load`, before and after, same sandbox):
  the planning parse 31–33 s to 27–31 s, about 12%; `lib/units.alg`
  parse 5.9 s to 4.6 s. The gate: 774.6 s before, 789.2 s after, no
  gain beyond run-to-run noise.
  Profile after: `clearPos` 26.4%, `matchRule` 19.1%, the collector
  15.1%, `memoSet` 14.0%, `memoKey` 5.3%. What `memoSet` still costs is
  the map write itself, the bucket churn that invalidation causes, and
  P5 (invalidation by generation) acts on it.

Tests: none added; the grammar-2 battery and the gated counts are the
oracle (`finalMemoSize`, identical for all 7 sources, checks the entry
count `added` keeps). Docs: plan §5 and §7; backlog B-157 progress and
pointer; plans manifest.

## 2026-10 — B-157 (the performance stream) P3 (numeric memo keys): memo keys without strings

The stream's third chunk (`docs/plans/fast-library-load.md` §5 row P3,
move M1 (memo keys without strings)). No parse semantics change, no
`// expect:` line changed, and every count in `bench/load-baseline.json`
is identical: none rose, none fell.

- **One number per memo key.** `ParseState.memoKey` in
  `src/grammar2/engine.ts` replaces `ruleKey`, which built a string
  `nt:NAME:stack` or `rN:stack` for every lookup and write. The key is
  now `ruleId * 1024 + stackId`. A non-terminal's id is interned by
  name, any other rule's by object, from one counter, so the key's
  identity is the string's. `clearPos` and `invalidateAtPos` compare the
  numbers and keep the in-progress left-recursion entries as before.
- **Indent stacks are interned.** The stack is an `IndentStack` node of
  a per-parse trie (top, parent, id): INDENT steps to a child, DEDENT to
  the parent, and equal stacks are one node. The id travels with the
  node, so every assignment of `state.indentStack` keeps it in step and
  no stack is joined. Deviation from the plan's sketch (a `Map` on the
  joined stack, updated at push, pop and restore): the trie needs no
  update site.
- **More than 1,024 stacks** in one parse take a disjoint negative key
  form; no corpus source opens more than 8.
- **Measured** (`npm run bench:load`, before and after, same sandbox):
  the planning parse 64–71 s to 30–33 s; `lib/planning.alg` run
  85.0 s to 38.5 s; `tests/planning-solve-demo.alg` 100.2 s to 49.7 s.
  `npm run lint:load` 93 s to 48 s. The gate: 902.7 s to 737.6 s
  wall clock. Profile after: `clearPos` 23.7%, `matchRule` 22.5%, the
  collector 14.6%, `memoSet` 10.4%, `memoKey` 6.0% (plan §7).

Tests: +1 in `src/test/grammar2-language.ts` (a parse that opens 1,191
distinct indent stacks, so its later blocks use the wide key form, and
its misaligned twin fails). Docs: plan §5 and §7; backlog B-157
progress, **B-158** (in-place write through a library alias) filed from
the finding of P2 (a library loads once per run); plans manifest; `docs/book/extension/modules.md` (the
pointer to B-158); `docs/book/implementation-map.md` (`engine.ts`).

## 2026-10 — B-157 (the performance stream) P2 (a library loads once per run): one library cache per process

The stream's second chunk (`docs/plans/fast-library-load.md` §5 row P2,
move M5 (load a library once per run)). It closes B-155 (library load
per module). No parse semantics change and no `// expect:` line
changed.

- **One library cache per process.** `src/modules.ts` keeps one map from
  a module file's resolved path plus a hash of its text to the
  extension its first load built: bindings, grammar fragment and module
  object. A hit also compares the text, so an edited file loads afresh.
  Every `ModuleLoader` instance reads and writes the map: the CLI's
  `use` loader, its `import` loader, and the test harness. Loading is
  one synchronous core, `loadModuleSync`; the async `loadModule` reads
  the sources of the load first and then calls the core. A loader's
  extension list holds each extension once, so a cached library that the
  loader's context already carries is not listed twice. `forgetLibrary`
  drops a file's entries, for a test that needs a genuine reload.
- **The harness loads through the production loader.** `libLoader` and
  `libExtensions` in `src/test/alg-files.ts` were their own copy of
  library loading, with one cache per call. They are now the module
  loader, synchronous, over the system `lib/` (and, for an `import`, the
  file's own `lib/` first). The suite builds a library exactly as the
  CLI does: export-filtered bindings, a module object, the file path as
  its FQN scope (the defining scope of its symbols). Across a shard, the
  planning library now loads once instead of about nine times.
- **The file runner parses its program once.** `scanImports` in
  `src/use-scanner.ts` finds the top-level `import NAME` lines without
  parsing. `runFile`, `runInspect` and `pcpLoadAndEval` in `src/index.ts`
  use it instead of the "import scan" parse, and the harness uses it
  instead of its regular expression.
- **Measured** (`npm run bench:load`, before and after, same sandbox):
  `lib/units.alg` 22.2 s to 11.0 s; `lib/planning.alg` 142.1 s to
  80.4 s; `tests/planning-solve-demo.alg` 180.5 s to 95.6 s, 9 parses to
  5. Each corpus source is now parsed once per run. The gate:
  1,056 s to 917 s wall clock, 2,742 s to 1,815 s of work across shards. `npm run lint:load` counts are unchanged, and so is
  its baseline.
- **The sharing assumption, checked** (plan §7). The in-place passes
  that reach a loaded module's values (tail-position marks, body-metadata
  collapse) are idempotent. Two writes are not: the effect stamping in
  precompile and divergence, and the member re-keying of a type. Both
  reach a shared value only through a top-level program alias of a
  module's function or type, which no corpus program binds. Recorded in
  `docs/book/extension/modules.md`, not fixed.

Tests: +5 in `src/test/modules.ts` (the cache across loaders and across
the sync and async paths; an edited file; one name in two directories;
the harness and the CLI loader sharing an extension; `scanImports`). The
C5.1 FQN reload test now calls `forgetLibrary` before its second load,
so the reload it checks still happens. Docs: plan §5 and §7; backlog
B-155 closed, B-157 progress; plans manifest;
`docs/book/extension/modules.md` ("Loaded once per process");
`docs/book/implementation-map.md` (`src/modules.ts`,
`src/use-scanner.ts`, `alg-files.ts`).

## 2026-10 — B-157 (the performance stream) P1 (instrumentation and the corpus): the load corpus and its ratchet

The stream's first chunk, after the maintainer ratified the plan on
2026-10-28 (`docs/plans/fast-library-load.md` now **active**; rulings
R1 (counts, not time) and R2 (the target as a direction) taken as
recommended, R3 (merge policy) taken as merge-on-green, R4 (the
tokenizer question) taken as in scope, decided at the plan's decision
chunk). Instrumentation only; no parse semantics change and no
`// expect:` line changed.

- **The stats switch.** `ALLEGRO_PARSE_STATS=1` prints one stderr line
  per program or library parse: source, characters, milliseconds,
  match attempts, memo writes, invalidation rounds and entries,
  left-recursion iterations, final memo size. The runtime's parse sites
  (`evalSource` in `src/runtime.ts`, the import scans in `src/index.ts`)
  call `parseSource` in `src/grammar2/engine.ts`, which is `parse` when
  the switch is off and no sink is installed. `ParseStats` gains
  `memoWrites`; `finalMemoSize` now counts entries, as `peakMemoSize`
  does, not position buckets.
- **`npm run bench:load`** (`bench/load.ts`) runs `lib/units.alg`,
  `lib/planning.alg`, `tests/planning-solve-demo.alg` and the two
  `demos/rung3/` scenes as the CLI does and reports wall clock and the
  summed counts. In the sandbox: 30 s, 191 s, 226 s, 103 s, 111 s;
  parsing is 93% to over 99% of each.
- **`npm run lint:load`** (`bench/load.ts --check`) parses each corpus
  source once, in one process, and fails when a count rises above
  `bench/load-baseline.json` (planning: 118.9 M match attempts,
  165.6 M memo writes, 89.3 M invalidation entries, 1.67 M
  left-recursion iterations). It runs once per gate:
  `scripts/test-shards.mjs` after the shards, and `src/test/tooling.ts`
  `runLoadLintTests` in the unsharded suite. About 110 s in the sandbox.
- **Found by the numbers** (plan §7): the file runner parses its own
  file twice (once to find its imports, once in `evalSource`), and
  B-155 (library load per module) re-parses each library under an
  already-extended grammar.

Docs: plan status, §6 and §7; backlog B-157 unblocked and lane P's
merge policy recorded; plans manifest; `CLAUDE.md` commands;
`bench/README.md`; `docs/book/implementation-map.md`. Test count: +1
(the load lint, unsharded runs only).

## 2026-10 — B-157 (the performance stream): plan drafted from measurement

The first of the parallel streams the maintainer asked for on
2026-10-27. `docs/plans/fast-library-load.md` (draft, awaiting
ratification of its §5 chunk sequence and §6 rulings). Measured on
`3675a3e`: startup 4 s; `use units` 13 s; `use planning` 68 s, of which
87% is the grammar-2 engine (`src/grammar2/engine.ts`) and 68% of the
parse is the memo table (`ruleKey` string building 16.6%, `memoGet`
14.4%, `clearPos` 13.7%, the garbage collector 11.5%, `memoSet`
11.4%); evaluation, totality and type checking under a second together;
1.1 ms per character, linear in the source. The plan takes the memo
costs first (numeric keys, cheaper entries, invalidation by
generation), loads a library once per run (B-155 (library load per
module)), and decides on B-075 (parser constants / tokenizer layer)'s
tokenizer and on cached parse artifacts with the numbers in hand; its
oracle is deterministic engine counts ratcheted in the gate, not wall
clock. Backlog: B-157 filed under T-perf; lane P added to the lane
table. Docs only; no code.

## 2026-10 — B-151 (the planning pilot) E1: rung 3 packaged, slice 1 of B-093 (rung-3 packaging)

The public story of the rung-3 pilot, derived from delivered material
only. `demos/rung3/`: `01-model.alg` (the worked example through the
`plan` form; rollup and bound; escalation; three refusals in planning
vocabulary) and `02-solve.alg` (choices and `solve` under two budgets,
the counterexample, completion from a catalog), both validated by the
suite through their `// expect:` comments (`src/test/language.ts`),
each with a break-it halt captured in `transcripts/`; a README that
says what was built for planning, what was inherited, and what the
rung does not show. The claims register (`docs/plans/release-track.md`)
re-graded under D6 (models as live values): "model authoring surface +
solution finding" hypothesis → demoable, "units/dimensions as
refinements" hypothesis → delivered; D7 (the capstone) unchanged; §8
"rung 3 landed". `docs/messaging.md`: the rung-3 story,
the claim row with receipts, the not-claimed line (one model, pilot
scale, Shape 1). README and `docs/book/getting-started.md` list the
rung-2 and rung-3 demos. Slice 2 (the website loop: landing section,
sandbox preset, `planning` in the web library registry) waits on a
browser load-time measurement. Test count: +2 file tests.

## 2026-10 — B-151 (the planning pilot) C1: refusals explain themselves, the slice of B-081 (counterexample legibility)

Stage C1 of the rung-3 plan, on the maintainer's reasoning of
2026-10-27. The first proposal was an explainer attached to the
Refinement kind through a registered slot; the maintainer's two
objections (a new kernel slot, a hook broader than its use) led to the
kernel's own channel instead. A refinement predicate that answers an
**error value** instead of `false` has refused the value and said why,
and the refusal sites now read that text through the registered `error`
channel: a binding annotation halts with "Type error: refinement
predicate failed for `Small`: 42 is not small: a small number is below
10", a parameter annotation likewise, and guarded construction yields
the text as its error value (`src/primitives.ts` `explained`,
`src/types-std.ts` `explainedBy` and the two construction sites;
`textOf` in `src/types.ts` reads the channel so the discriminator
ratchet holds). A plain `false` keeps the kernel's message, domain
rendering included. No new slot, no renderer registry: the explanation
rides the predicate, so importing a type imports its words
(`docs/book/standard/contracts.md` §7).

`lib/planning.alg`: `well_formed` answers `not_well_formed(p, errs)`,
the plan's name and every finding, and `validate` yields the same
sentence; the `plan` statement halts with "… for `WellFormedPlan`:
`Broken` is not well-formed: input `Missing` of `Work` is not produced
by any node of `Broken` or by its inputs". One pin changed with
discussion: `validate(unwired)` in `tests/planning-checks-demo.alg`
names both findings. Tests: the halt test asserts the explanation; a
new test covers the three refusal sites for a refined `Int` and a
refined record, and that `false` keeps the domain-rendered message.
Filed, not fixed: `false || error "x"` yields `false`, so a predicate
explains itself with `if` (B-156 (short-circuit over an error value);
the maintainer will discuss). Test count: +1.

## 2026-10 — B-151 (the planning pilot) D2: completion from a catalog; the template checked once

Stage D2 of the rung-3 plan, on three rulings of 2026-10-27: the
second search is completion from a catalog, not the kernel's residuals;
the gap is the wiring or outcome finding itself, with no marker; a
catalog is a library value, and completion chains backward to a depth.
A gap is an input nothing produces or a declared outcome no node
produces; a catalog is a list of nodes and plans (a plan is borrowed as
`uses` borrows); `solve_from(plan, catalog)` fills each gap of the
plan's own scope with a catalog node that produces the missing port,
chained when that node opens gaps of its own, then resolves the choices
as `solve` does (`lib/planning.alg`: `gaps`, `gaps_show`, `catalog`,
`fillers`, `completions`, `completions_within`, `solve_from`,
`solve_from_within`, `complete`; chapter §2.8, convention 14). The
completed plan is a plan like any other, checked by the same checks and
ranked by the same objective; `Solution` carries the steps and
`solution_show` opens with them. Counterexamples: the dead end, the
depth, and the cheapest completion that fails with its steps and the
measure it misses or its first finding.

The enumeration checks the template once. Options carry the choice's
ports, so the structural checks of every scope above a choice read the
same for every resolution; they run once over the template
(`template_findings`), each option's own graph is checked once and
charged to the resolutions that pick it (`option_table`), and a
candidate re-checks only the budgets and handlers above its picks
(`resolved_findings`). Same semantics as stage D1 (solution finding), whose demo's 19 pins hold
unchanged. Measured: the library's load (about 68 s, and once more per
importing module, filed as B-155 (library load per module)) is what a demo spends its seconds on;
the search costs a fraction of a second per candidate. The kernel's
residuals and interval domains were weighed and not taken, with the
reasons in the chapter's §7. `tests/planning-complete-demo.alg` (19
pinned lines). No kernel work; no surface change. Test count: +1 file
test.

## 2026-10 — B-151 (the planning pilot) D1: choices and solution finding; two kernel fixes

Stage D1 of the rung-3 plan, ruled 2026-10-26 (R3: choice, not
inference). A choice is a node with options (convention 13; `options:`
in the surface), a plan with open choices a template, and `solve` the
search over its resolutions for the best one that passes every check,
the budget included, by the bound's effort and then its duration
(`lib/planning.alg`: `choice`, `with_options`, `choices`,
`resolutions`, `candidates`, `check_choice`, `check_template`,
`feasibility`, `solve`, `Solution`, `solution_show`). The chosen option
takes the choice's name and brings its own graph, handlers included; a
template is well-formed when some resolution is; the counterexample
names the cheapest resolution and the measure it misses.
`tests/planning-solve-demo.alg` solves the worked example with `Test`
and `Deploy` as choices under three budgets, refuses it under a fourth,
and refuses three unsound choices (19 pinned lines).

Two kernel findings, fixed and pinned. (1) **A library's pattern
variable was captured by the calling file.** `eval_when` evaluated a
Symbol pattern through the dynamic scope, so `is x and x instanceof
Duration` in `lib/planning.alg` read the consumer's `x`; with `x = e`
after `e = est(30 min, …)` the match recursed without bound. A pattern
name the module can see stays dynamic, as two existing tests require
(same-file names and forward references resolve at run time); a name
the module cannot see is a binder, and the resolver marks it as one
(`markPatternBinders` in `src/evaluator.ts`, the `when_bind` marker in
`src/primitives.ts`, recognised by the exhaustiveness analysis) before
any consumer scope exists (pinned in `tests/units-core.alg`). (2) **A local
binding's expression was one object under every use site.** The block
builder substituted the same expression into each site, so the
tail-call mark set at a tail site (`then unsound`) was present at an
argument site (`unsound.length`) and a pending call leaked there as a
value. `substName` inserts a fresh copy of the expression tree at every
site (`cloneExprTree`, `src/parser-helpers.ts`; pinned in
`tests/functions.alg`). The same sharing was the mechanism of B-152 (the
kernel fault on one call shape). New dev
aid `ALLEGRO_TRACE_DEPTH=<step>` (`src/evaluator.ts`): the Allegro
function applied each time the evaluation depth passes another step,
which is how both were found. Two footguns recorded as B-153 (a
top-level binding is re-evaluated at every reference) and B-154 (a
binding named like a unit rebinds a file's quantity literals). Suite
1214 distinct tests plus one pinned demo file.

## 2026-10 — B-151 (the planning pilot) B2: cross-file `uses` through `import`; stage B complete

Stage B2 of the rung-3 plan. The `uses` target in the surface is any
expression, so `Build: uses build_pipeline.BuildPipeline` borrows a plan
from an imported module. `tests/lib/build_pipeline.alg` declares
`BuildPipeline` as a module of its own (its `use` headers, fixtures and
`plan` statement); `tests/planning-split-demo.alg` imports it and
declares `SoftwareRelease` against it, with the same counts, rollup,
bound and escalations as the one-file demo (8 pinned lines). The module
system needed no change: `import` resolves `lib/` beside the file
first, a module runs through the same pipeline as a file, and an open
module exposes its bindings. The test harness loads a demo file's
imports from `tests/lib/` the same local-first way
(`src/test/alg-files.ts`), through `buildModuleObject`, so the demo is
suite-pinned. The archived design's open item 4 (cross-file plan
references) closes in the chapter. Suite 1213 distinct tests plus one
pinned demo file.

## 2026-10 — B-151 (the planning pilot) B1: the `plan NAME:` surface, the first offside-rule fragment in lib/

Stage B1 of the rung-3 plan. `planning_grammar` in `lib/planning.alg`
carries the chapter's §5 syntax as a `stmt_form` over INDENT/NEWLINE/
DEDENT blocks: `inputs:`/`outcomes:` inline or as a block, `[ fixture ]`
constraints naming predicates in scope, `estimate:`/`budget:` measures
(`30 min` through the units sugar, `1 person-hour`, `0.5 person-hours`),
`retry: max N attempts[, Q backoff]`, `fails:`, `instructions:` text
blocks, `on NAME:` handlers, `Name: uses Other`, nested node blocks.
Items lower to tagged records folded by `build_node`/`build_handler`/
`build_plan` into the library's own values; the statement expands to
`binding_decl(name, build_plan(…), WellFormedPlan)`, so a plan that does
not check halts the build. `tests/planning-release-demo.alg` is the
worked example verbatim (13 pinned lines; both plans built, bound,
checked, rolled up); a harness test pins the halt.

Engine, four small additions, each a gap the fragment hit. (1) The EBNF
mini-grammar can name the layout terminals: `INDENT`, `NEWLINE`,
`DEDENT` in a rule body are the formalism's stateful terminals, treated
as explicit whitespace by the interleave (`src/grammar2/fragments.ts`).
(2) A statement form may declare a binding: an expansion
`binding_decl(name, value[, type])` becomes a binding, type-checked as
`name: type = value` (`src/grammar2/tree-builder.ts`; the marker is a
registered primitive so a library template resolves it hygienically).
(3) A label's matched text builds as a `typed_string` literal; it was a
bare Bits typed by its length, and the eight-byte node name `Validate`
came out as an Int. (4) `typeLiterals` (`src/runtime.ts`) leaves a
literal that already carries a type alone: a template's free `none` is
resolved to its value at definition time and arrived in the consumer's
tree pre-typed, and re-stamping it as Int was refused. `lib/units.alg`
gains the plural spellings `hours`, `minutes`, `seconds`. The harness's
library loader is exported (`libLoader`, `libExtensions` in
`src/test/alg-files.ts`) for inline tests under libraries. Suite 1211
distinct tests plus one pinned demo file and one harness test.

## 2026-10 — B-151 (the planning pilot) A4: the planning DSL's failures and handlers; stage A complete

Stage A4 of the rung-3 plan, the last chunk of the library stage. A node
declares the failure types it can raise (`with_failure`; the `fails` key
joins convention 4's reserved keywords). Escalation is a property of the
graph: `escalations` says, for every declared failure, the scope that
handles it or that it escalates to the plan's caller; `unhandled_failures`
lists what leaves the plan. A borrowed plan's unhandled failures are the
`uses` node's; a failure inside a handler's graph escalates past the
scope it recovers; a failure no scope handles is not a finding. Handler
validity (`check_handlers`) checks each handler as a scope of its own:
wired from the scope's inputs plus the outcomes upstream of every node
that raises its failure (what had been produced when the failure
occurred), compatible, acyclic, producing the scope's declared outcomes,
and refused when no node beneath the scope declares its failure. The
bound (`rollup_bound`) adds each handler's graph at the handler's retry
at every scope and the budget check verifies the bound; `rollup` stays
the main graph. `tests/planning-handlers-demo.alg` checks both handlers
of the worked example clean, renders the escalations, shows 440 min and
8.75 person-hours for the main graph against 1345 min and 24
person-hours for the bound, catches a failure one scope up, and refuses
three handlers each wrong in one way. The A2 and A3 demos declare the two
failures (construction only); three A3 pins changed because the budget
checks the bound. Four readings recorded in the chapter §7. Suite 1210
distinct tests plus two pinned demo files.

## 2026-10 — B-152: a primitive stub shared under two expressions resolves under both

The bounded chunk the maintainer ruled after B-151 (the planning pilot)
stage A3. The parser leaves
primitive stubs (`fn: null`) that `resolvePrimitives` (`src/runtime.ts`)
replaces while walking a binding's value with a `seen` set against
cycles. The set was consulted before the stub case, so a stub object
reached a second time under a different parent came back unchanged and
evaluation failed with "`type_dispatch` has unresolved stub". A stub
sits under more than one Expression whenever the block builder
substitutes a local binding into several use sites: `substName` rebuilds
each enclosing expression around the new argument and keeps its `fn`
object. A nine-line library-free reproducer, a record type and a local
binding used under a method call, an index and a lambda, had eight
shared stubs. The stub is now resolved before the `seen` check (a stub is
replaced in its parent, not rewritten in place, so every parent must see
it). Pinned in `tests/functions.alg`. `lib/planning.alg` drops the two
workarounds (`names_producing`, `compatibility_with`); their call sites
are back in the shape that failed. Neither suspect recorded in the item
(cloning at the binding, IC-6 (expression memo sharing)) was the cause. Suite 1210
distinct tests plus one pinned demo file.

## 2026-10 — B-151 A3: the planning DSL's measures, rollup and budget check; a local `if` binding no longer holds a pending call

Stage A3 of the rung-3 plan. `lib/planning.alg` types the measures:
durations are the units DSL's `Duration` (R2; the library says `use
units`), effort and money are planning-local `Effort` (`person_hours`) and
`Money` (`money(n, currency)`) (R1), records with their own arithmetic in
the manner of `Quantity`, so `+` and `*` dispatch and a mismatch is an
error in planning words ("cannot add money to effort"). `est` and
`budget` guard every measure: `est(3 m, …)` is refused as "a duration is
a time quantity such as 30 min, not a length quantity (3 m)". The rollup
(`rollup`, `node_rollup`) is an upper bound: leaves, composites, borrowed
plans, a retried node at `max_attempts` times its estimate (convention
12); `check_budget` joins the scope checks at the plan and at any
composite (`with_budget` serves both). Readings recorded in the chapter
§7: an omitted measure contributes nothing; durations add serially;
handlers stay outside the bound until A4. `tests/planning-budget-demo.alg`
builds the worked example with every estimate (rollup 440 min, 8.75
person-hours against a 200 person-hour budget), discharges it, and
refuses it at 8 person-hours, `Deploy` under a 2 h budget (160 min, the
comparison dimensional), a plan over a money budget, and wrong measures.
The A1 demo's estimates became typed; its one `estimate_show` pin
changed accordingly.

Substrate finding, fixed. **A local binding of an `if` or `when` whose
chosen branch was a call held the tail-call sentinel**: `y = if c then
f(x) else 0` bound the sentinel as `y` and any later use of `y` crashed
the evaluator ("Cannot read properties of undefined (reading 'kind')").
The tail-call marking marks every branch thunk's body as a tail
position, and `eval_if`/`eval_when` evaluate that body in place, so a
branching expression that is not itself in tail position handed the
sentinel back as its value. The marking cannot simply stop (it is what
keeps a typed recursive function's precompile from unfolding forever; a
first attempt at that hung `tests/totality-termination-demo.alg`), so the
fix is the invariant at the escape point: `evaluateExpr`
(`src/evaluator.ts`) runs a sentinel that would leave an expression not
in tail position, and `markTailCalls` now descends through the body
wrappers (`type_check`, `ensures_check`, `seq`, the `*_attach`
passthroughs) so the `if` under a typed function's return check carries
the mark and keeps the 100k-deep TCO through the wrapper. Only a
branching expression takes the mark through a wrapper, never a bare
call: marked, `bad(n: Int): Int => bad(n)` spun precompile's tail-call
loop to its bound on every pass, where the inline cutoff residualizes
the speculative call at once. Pinned in
`tests/functions.alg` (binding, `when`, top level); the TCO test still
passes. B-152 was re-run against the fix and is a distinct fault; it
stays open. `ALLEGRO_STACK=1` makes the file runner print the JS stack of
a kernel fault.

## 2026-10 — B-151 A2: the planning DSL's wiring and graph checks; `&&`/`||` fixed with a call on the right

Stage A2 of the rung-3 plan. `lib/planning.alg` derives the edges
(convention 5: an outcome flows into every input of the same type among
the siblings; the scope's inputs are sources) and checks the graph:
wiring completeness and ambiguity; type compatibility (a constrained
input needs its producer to carry the same fixture); acyclicity (edges
derived, nodes eliminated until none can be, the rest is the cycle);
outcomes (each declared outcome produced by exactly one node; every node
outcome consumed or declared). The checks recurse into every composite
and into a borrowed plan. `check_plan` answers findings in planning
vocabulary; `validate` yields an error value carrying the first;
`WellFormedPlan = Plan & well_formed(_)` halts on annotation.
`tests/planning-checks-demo.alg` builds the whole `SoftwareRelease`
worked example (14 nodes, 10 leaves), checks it clean both ways, and
refuses five plans each broken in one way. Two readings settled by the
example and recorded in the chapter §7: a fixture on a declared outcome
is a promise, not a producer requirement; every node outcome is consumed
or declared.

Substrate findings. (1) The invariant-totality gate (D32/CE-R7) refuses a
refinement predicate whose callees may diverge; the library's tree walks
are `assume terminates` (no verified `decreases` metric describes a walk
into a child list). Correct behaviour, recorded for analyzer authors.
(2) **`&&` and `||` were wrong when the right operand was a call**:
`p && f(x)` was true and `p || f(x)` was false whatever `f` answered,
because `typed_and`/`typed_or` unwrapped the right-hand thunk by
evaluating its body, which hands back the TailCall sentinel for a call
in tail position. They apply the thunk now (`src/primitives.ts`); four
lines appended to `tests/logical.alg` pin it. (3) A kernel fault on one
call shape, "`type_dispatch` has unresolved stub" — **B-152** filed with
the minimal pair; the library routes around it in two named places.
Suite 1209 distinct tests.

## 2026-10 — Vision §4 names the pilots (Tier 0, maintainer sign-off 2026-10-25)

Ruling R4 of `docs/plans/planning-pilot.md`: `docs/book/vision.md` §4
gains one paragraph, "The pilots", naming the three domain pilots (a
project planning workflow, a software system model, physics simulations)
and the Shape 1 / Shape 2 staging (specify and verify first, execute
later), the text proposed in the plan's §7 and signed off as recommended.
The maintainer noted that the paragraph becomes obsolete once the pilots
have run; until then it is what rung 3 is built against. Tier-0 change,
in its own PR.
## 2026-10 — B-151 A1: the planning DSL's library core, and `Array.length` typed

Stage A1 of the rung-3 plan (`docs/plans/planning-pilot.md`), the
primitive version: `lib/planning.alg` as plain Allegro, loaded with
`use planning`. The types are records (`Fixture`, `Port`, `Estimate`,
`Retry`, `Handler`, `PlanNode`, `Plan`); one record serves leaf,
composite and `uses` nodes, told apart by what they carry; constructors
(`leaf`, `composite`, `uses`, `plan`, `handler`, `retry`, `est`, `port`,
`port_where`, `fixture`) and immutable `with_*` builders; queries over the
graph (`node_count`, `leaf_count`, `node_names`, `find_node`,
`handler_count`); one-line renderings. `tests/planning-core-demo.alg`
builds the worked example's `BuildPipeline` sub-plan by hand, then a
`SoftwareRelease` skeleton with a `uses` node and a composite, and pins
22 lines: renderings, queries, handler fields, structural equality of
plans, `instanceof`. Registered in `src/test/language.ts`.

Substrate finding, fixed in the chunk: `Array.length` returned an
untyped `Bits`, so `xs.length.toString()` and any interpolation of a count
failed with "'toString' not found on Bits", against the invariant that
every Standard-mode value has a type. `arrayMethods.length` in
`src/types-std.ts` now returns a typed `Int`. The plan's rulings R1 to R4
(measures, durations, solution finding, the Vision amendment) taken as
recommended by the maintainer the same day. Suite 1208
distinct tests.

## 2026-10 — B-079: the planning DSL revalidated into the book; the rung-3 plan

The archived v1 design (`docs/plans/archive/project-1-planning-dsl-design.md`)
is revalidated against `structures.md` and the code at 2026-10-25 into
`docs/book/vivace/planning-dsl.md`: the outcome-graph model (plan, plan
node, wiring, estimates and budgets, failure handlers), the twelve
conventions each with a revalidation note, the rejections, the
`SoftwareRelease` example, a checked table of what Allegro provides today
and three findings (effort and money are not SI measures; the surface is
the first offside-rule fragment, and the engine's indent terminals are
unused by any library; well-formedness has two enforcement shapes, error
value at construction and halt at annotation), the six graph checks, and
the open questions. `docs/plans/planning-pilot.md` is created: stages A
(library first, the primitive version), B (surface), C (B-081
legibility, delayed by ruling), D (solution finding, defined from A's
constraints), E (packaging); rulings R1 to R4 (measures, durations,
solution finding, the Vision amendment) asked; the Vision §4
pilot-roster text drafted in §7 for the maintainer to land or decline,
not landed. B-151 (the planning pilot) filed for the stages; B-079
closed; the archive row
marked incorporated; reading order, TOC (II.19), the L3 README, the
plans manifest and the census updated. Documentation only.

## 2026-10 — B-149: the unit DAG joins the gate

`scripts/analyze/index.ts units --check` (`npm run lint:units`) holds the
report at `scripts/analyze/units-baseline.json`: the set of edges the DAG
does not permit and the set of mixed files may not gain an entry, the
discriminator count may not rise, and a file under `src/` with no unit in
`units.json` is refused outright. A fall is reported with the hint to
lock it in through `units --update-baseline`; it never fails. Wired the
way the plane lint is (B-128(a)): once in `scripts/test-shards.mjs` after
the shards, once in `npm test` through `src/test/tooling.ts`, skipped
when sharded. Probed before being trusted: a lowered baseline fails on
all three ratchets, a stray `src/` file fails the closed rule. Baseline
at landing: 2 violations (`evaluator → refinements`, `evaluator →
effects`; B-146's), 5 mixed files, discriminator 458. The count is 458,
not the 437 the C1 report recorded and later entries repeated: the
checks and dispatch that moved out of the evaluator (an allowed unit)
into `types-std.ts` at C2 and C3 carried twenty-one kind comparisons the
rule now counts; `units.md` §8 and plan §9.8 corrected. Also: the B-146
backlog entry's scope note, which C5 had placed inside the item's wrapped
title, is moved under it. CLAUDE.md commands and the D50 invariant
updated.

## 2026-10 — B-112 exit: the propagation rules move to the metadata unit; the evaluator is one unit and its two L2 edges are visible

The last row of the plane-interfaces plan. `viralScan` and
`mergeOverMeta` are `viralOnto` and `mergeOverMeta` in `src/metadata.ts`
(presence and an installed merge: the two rules the base applies without
meaning); the evaluator's three application sites call them, and the
duplicate viral loop on the unresolved-application path is gone.
`src/evaluator.ts` is assigned to the `evaluator` unit alone in
`units.json`, so the `units` report passes judgement on its edges for
the first time: 162 edges, 57 ok, **2 violations** (`evaluator →
refinements`, `evaluator → effects`), 103 unresolved, 5 mixed files.
The two violations are the effect and knowledge inference the evaluator
still performs inside its loop, the population plan §7 filed as B-146
and sequenced after rung 3; the hooks were never meant to remove them,
and the plan's done-condition (§3.3) is therefore not met and is owed to
B-146, whose item now names the effects path explicitly (plan §9.8).
The `proofs` unit's real edge to `evaluator` is recorded in the
manifest. The §5.7 survey re-run: `kind === Structure` sites 152 → 166,
`meta` accesses 15 and all sanctioned; B-128 (b) and (c) unblocked with
the two violations as the ratchet's known baseline. Docs: plan exit row,
§9.8 and change record; `units.md` row 13, §5, §8, M11; the metadata
chapter §5 and §9; `concepts.md` §23; implementation map; backlog B-112,
B-128, B-146; plans manifest.

## 2026-10 — B-112 C5: the two analysis probes become one gated install

Ruling 2 option (a) of the ratified plane-interfaces plan. The base
holds an analysis table (`src/metadata.ts`: `Analysis`,
`analysisOf(channel, question)`) and a gated install
(`src/capability.ts` `installAnalysis(writer, question, answer)`, keyed
`channel:question`, P4 (capability-gated registration) on the field's writer). The type primitives
install `effects:inferred` at module init; the pipeline installs
`effects:diverges` at the start of every pass (answering null, "not
analysed") and again with the real identity set after the typed path's
divergence analysis. The equality-law, coercion and invariant gates in
`types-std.ts` read both by name and error if either is missing once a
pass has begun; before any pass (epoch 0) they stand down, because the
kernel builds its own refined types at module load, through the invariant
gate, before any producer exists (plan §9.7). `setEffectsInspector`,
`setDivergenceProbe` and their nullable module-level state are deleted;
`src/runtime.ts` joins the kernel-writer allow-list. Found:
`setInlineCutoff` in the evaluator is a fourth injection point of the
same shape, not named by the ruling, left for the exit or B-148 (the
law-instantiation flag). One
boundary test added. The C4 plan row's exit measure corrected to one on
the base (§9.6, 2026-10-24), with the two base sections of
`primitives.ts` that still apply L2 visibility named there. Suite 1207
distinct tests.

## 2026-10 — B-112 C4: the projection hook; the base's read path names no field

Hook (c) of the ratified plane-interfaces plan. The base holds a
projection table (`src/metadata.ts`: `Projection`, `projection`) and a
gated install (`src/capability.ts` `installProjection`, P4: a projection
reads as a field, so its gate is that field's writer). `metaReadRaw`
answers from three sources in order and names none: the value's own
`meta`; a registered field still stored on the binding plane, found
through its registration's `bindingKey` and read through the new generic
accessor `readBindingSlot`; an installed projection. Its three
name-specific branches are gone (`shape` by calling `typeShape`,
`discharged` by name, and a dead carrier-era `type` fallback);
`metaFieldList` lists binding-plane fields through the same
registration. `types-std.ts` installs the `shape` projection with the
`shape` writer it now holds.

`typeShape` and `equalityShape` moved from `src/slot-accessors.ts` to
`src/refinements.ts`: a refinement chain is that unit's structure,
`type-core` imports the walks from below, and the accessor layer encodes
no L2 semantics any more (the defect plan §6.1 named). The plan's exit
measure for C4 ("`refs typeShape` finds the installer only") is
therefore not met as worded and should not be: the walk's eighteen
callers are the type system's and knowledge's own modules and none is
L0 (plan §9.6). `units`: 161 edges, 52 ok, 0 violations. One boundary
test added (foreign writer refused; the `shape` projection installed and
nothing storing `shape`; a projection for fields the base never heard of
reads through the free reader; `discharged` read and listed through its
`bindingKey`). Suite 1206 distinct tests.

## 2026-10 — B-112 C3: the dispatch hook; the evaluator imports nothing from the type system

Hook (a) of the ratified plane-interfaces plan, with call-site
unification ruled onto the same install (maintainer, 2026-10-22). The
base holds a dispatch table (`src/metadata.ts`: `DispatchInstall` with
`primitive` and `call` entry points, `CallSite`, `CallBinding`,
`dispatchers`) and a gated install (`src/capability.ts`
`installDispatch`, P4: capability-gated registration). The evaluator runs the installed dispatchers at a
primitive application — with the residual when an argument is
unresolved, with the arguments when resolved — and at a composed call,
where it hands over the check loop and takes back the context, the
substituted arguments and a result finisher. A dispatcher declines with
null and the base proceeds as Allegretto: no uninstalled error, by
design. `types-std.ts` installs both with the `type` writer: the
`PRIM_TO_METHOD` table, the equality protocol, operator dispatch behind
the availability and reachability gates, user-defined operator members
with the type's privilege; unification, the per-argument checks through
the base's loop, the boundary bound, the inferred return type. Moved
code is unchanged except its home; precompile's inferred return type is
read as the free `type` field rather than through `getType`.

Measured: `refs` finds no `PRIM_TO_METHOD`, `typeMethod`, `unifyTypes`
or `protocolEquals` in the evaluator; `src/evaluator.ts` has no
`types-std` import; its L2 imports are 7 (from 21), all propagation on
residuals (the exit; B-146, knowledge propagation). `units`: 161 edges, 52 ok, 0 violations,
109 unresolved. The manifest row keeps `type-core` for precompile's
placeholder seeding and the post-call `type` stamp, carrying by field
name (plan §9.5). One boundary test added (foreign writer refused;
type-core's dispatch installed; a dispatcher for a field the base never
heard of answers an operator application on an untyped operand carrying
it; an operand without it falls through). Suite 1205 distinct tests.

## 2026-10 — B-112 C2: the check hook; argument checking is installed, not imported

Hook (b) of the ratified plane-interfaces plan. The base holds a check
table (`src/metadata.ts`: `FieldCheck`, `FieldReader`, `CheckSite`,
`fieldChecks`) and a gated install (`src/capability.ts`
`installFieldCheck`, P4: the installer holds the field's writer). The
evaluator's 150-line `checkArgType` is gone; `checkArg` runs every
installed check at a typed call site with `metaReadRaw` as the reader and
an evaluator bound to the site's context, hands the Param over as an
opaque handle, and throws if no check is installed at all. `types-std.ts`
installs the `type` check with the `type` writer (structure, generics,
futures and refinement predicates, the predicate evaluated through the
site); `effects.ts` installs the `effects` check with its writer (the
effect bound on an effect type, and the Surface C `param_effects` bound
read off the Param), which also takes the call site's Surface C block out
of the evaluator. Messages byte-identical. The `effects` unit gains a
`structure` edge for `getEffectBound`.

Measured: `refs checkArgType` finds only the installer; evaluator L2
imports 27 → 21 (`impliesDomain`, `EffectsDomain`, `AbstractDomain`,
`normalizeType`, `typeContextName`, `futureElementType`,
`typeNameOnRefinesChain` and five accessors gone). `units`: 162 edges,
52 ok, 0 violations, 110 unresolved. Two installers, not the plan's
three: `checkArgType` never read the argument's `predicates`, it
evaluated the expected type's predicate, and refined types are types
(plan §9.4, correcting ruling 1's measured claim). Finding for a ruling:
call-site unification (`unifyTypes` and four companions) is a deciding
activity no chunk or population names. One boundary test added (foreign
writer refused; both kernel checks installed; a check for a field the
base never heard of runs at a typed call site). W3 strengthened per the
maintainer's review of #83: a minted field is accepted only when minted
in the current pass. Suite 1204 distinct tests.

## 2026-10 — The book's first Part II chapter: `allegretto/metadata-and-capability.md` (units 10 and 11)

D52 Phase 2 begins with the band whose code moved at B-112 C1. The
chapter is the design truth for the `metadata` and `capability` units:
the metadata plane on every value, the field registry and who registers
what (a twelve-row table pinned by the "field ownership" boundary test),
channels as a set of fields plus the module that owns them, the
propagation vocabulary and the two evaluator paths that apply it, writer
capabilities with the four surfaces that mint or guard them and the
forgery scenarios A to G that pin them, the two gated installs
(`installFieldMerge`, `installFactsMerge`), and the base's own `source`
and `error` fields. Every section carries a status tag and a current
delta with an owner (B-111 for the three ownerless registrations, B-112
for the projection and the two propagation paths, B-146 for the facts
merge, and `positional` as vocabulary without a path).

The four definition sites moved out of the spine: `concepts.md` §19,
§19b, §20 and §21 are pointers now and the anchors `def-metadata-field`,
`def-channel`, `def-propagation` and `def-writer-capability` live in the
chapter (`docs/book-changes.md` row). The spine's stale identifiers from
the channel-era naming (`channelReadRaw`, `registerChannel`,
`installChannelMerge` and six more) are renamed to the code's; R3, R12
and SC-7 carry current deltas; §24's name-list warning is closed.
Examples are `tests/metadata-channels-demo.alg`, a new suite-pinned demo
registered in `src/test/language.ts` (registration, free reads,
attenuation, same-pass re-registration, viral and drop propagation).
Found on the way: the boundary lint's `kernel-writer-acquisition` rule
still named `kernelChannelWriter`, so the kernel-only acquisition
discipline was unenforced since the rename; it names `kernelFieldWriter`
now, with the same two excluded files and no hits outside them. The
registry-completeness walk (W3) over the demo corpus met its first
Allegro-minted fields and now accepts a key the live field table holds as
minted; kernel fields must still appear in the static slot registry. Reading
order, TOC (II.4), `units.md` rows 10 and 11, census, book plan and
manifest updated. Suite 1203 distinct tests.

## 2026-10 — B-112 C1: `slots.ts` split three ways; merge installation is capability-gated; the scope's facts plane is opaque

First chunk of the ratified plane-interfaces plan
(`docs/plans/plane-interfaces.md` §9). `src/slots.ts` (962 lines, three
units in one file — `units.md` M5) is deleted and its three interfaces
are three files: `src/slot-accessors.ts` (unit `structure`: the D39 slot
registry, typed accessors, stamps, `SLOT_KEYS`), `src/metadata.ts` (unit
`metadata`: the field registry, propagation vocabulary, free reads, the
carry idioms, the installed-merge table) and `src/capability.ts` (unit
`capability`: writers, `registerMetaField`, the base's five own fields).
Twenty-seven importers rewritten; no behaviour moved.

Two interfaces changed shape. `installFieldMerge(writer, merge)` takes
the field's writer and refuses any other object (P4: a field's merge is
its owner's meaning); `effects.ts` installs with the writer it minted.
The scope unit no longer imports `refinements` (M12, the one DAG
violation): `scopeAssume` takes `Map<string, unknown>`, `scopeFactsFor`
returns `unknown` and merges layers only through `installFactsMerge`,
gated on the `predicates` writer and installed once by `refinements.ts`
with `mergePredicateSets` — hook (e), the facts-plane instance of carry
versus decide. Deviation: a fact is a host `PredicateSet`, not an encoded
Value, so the facts merge is a second function beside the field merge
until B-146 says otherwise (plan §9.3).

Tooling: the plane lint's accessor layer is `structure.ts`,
`slot-accessors.ts`, `metadata.ts`; `units.json` has the three new rows
and `refinements`/`effects` gain their real `capability` and `scope`
edges; the boundary baseline regenerated (every count fell or held; the
stale `components-direct` rule name gone) with the three files as allowed
dunder sites; the owners table pins the base's fields to `capability.ts`.
One boundary test added (foreign writer refused by both installers; the
holder's merge is the one served; the facts merge installs once).
`units` report: 162 edges, 51 ok, 0 violations, 111 unresolved, 6 mixed
files (was 142 / 26 / 1 / 115 / 7). Suite 1202 distinct tests, gate
green. Docs: `units.md` rows 8/10/11, M5 and M12 closed, §8 remeasured;
`implementation-map.md`; the L0 README invariant now enforced for facts;
`concepts.md`, `structures.md`, `type-system.md`, the actors study and
CLAUDE.md renamed the file; plan §9 status and §9.3; manifest row.

## 2026-10 — `docs/book-changes.md`: the book's structural change log replaces the retired-identifier table

Maintainer ruling 2026-10-21: a retired-identifier list leaves numbering
gaps and an inconsistent book; log every non-monotonic structural change
with a date instead, and let removed identifiers be reused. The new Tier 2
register logs renames, merges, removals, renumberings, reclassifications,
moves and splits (newest first; row shape in its header), seeded with the
thirteen changes since 2026-08: the constitution move, R3′ → R3, the four
removed requirement IDs now free, the chapter moves, the Part 0 split,
SC-6's supersession, the S4b withdrawal, the S2d merge, the S2c
reclassifications, the S2b renumbering, the field/channel rename and the
`Context` retirement. The record's §0 is removed; the standards proposal's
record type loses the table and gains a **structural change log** row; the
book plan's settled decision 3 says so. Reading order, CLAUDE.md pointer and
census row added. Documentation only.

## 2026-10 — R3′ renamed R3; the book carries only live identifiers

Maintainer ruling 2026-10-21: book content must be consistent and depend
on no history that is not in the book, and PROCESS §6's naming rule
(flat sequence numbering, never primes) applies. The merged metadata
requirement, R3′ since the S2d merge, is now **R3**, taking the number
of the statement it replaced; its anchor is `def-r3`. Part 0 §1.0 lists
only live, criterion, derived and candidate identifiers; the merged (R5,
R11, R13), reclassified (R7 stays, as the sufficiency claim) and
withdrawn (R15) rows move to a new **retired-identifier table**,
`docs/records/concepts-analyses.md` §0, which also records the rename.
Two T0 entries that still cited retired IDs ("satisfies R2, R5, R11";
"satisfies R3, R5") now cite R3. The record's verbatim text keeps R3′
with a note that it is today's R3. The standards proposal's record type
gains the retired-identifier table as required content. Documentation
only; anchor and doc-ref lints clean.

## 2026-10 — The constitution joins the book (Tier 0, maintainer ruling 2026-10-21)

`docs/VISION.md` and `docs/PROCESS.md` move to `docs/book/vision.md` and
`docs/book/process.md` (chapters I.4 and I.5), with tombstone stubs at
the old paths for external links. The maintainer's reason: the two should
be edited for book inclusion rather than do double duty. PROCESS §1's two
Tier-0 rows name the new paths; every current-intent reference follows
(CLAUDE.md, the classification, the registers, the plans manifest and
active plans, the book's own cross-references, the reading order).

Vision §4 no longer cites backlog IDs: the seven gaps are "open work; the
backlog carries each as an item", and B-082 to B-085 now say "as described
in Vision §4" (B-081 and B-086 already cited it). Documentation only;
doc-ref lint clean.

## 2026-10 — PROCESS: the book's chapters are at `docs/book/` (Tier 0, maintainer sign-off)

The eight sites that said "`docs/design/` today" after PR #75, and §6's
registry pointer, now name `docs/book/` and `docs/records/`. The Tier-0
rows are unchanged. Documentation only.

## 2026-10 — D52 Phase 1b: the book folder

The chapters now live in `docs/book/`: the former `docs/design/` tree
(the table of contents, the vocabulary, the spines, the study, the
spine, and the five layer folders) plus the four top-level chapters
(`grammar-formalism.md`, `proving-in-allegro.md`, `getting-started.md`,
`language-reference.md`). The record `concepts-analyses.md` lives in
`docs/records/`. Every old path carries a tombstone stub, so history
(the changelog, closed plans) and external links keep resolving; the
doc-ref lint is clean without rewriting a line of history.

Current-intent pointers follow the move: `docs/reading-order.json`,
CLAUDE.md, the decision and backlog registers, the census, the plans
manifest and the active plans, source comments, and the PCP worker's
primer loader (`pcp/llm-worker.ts` reads `docs/book/proving-in-allegro.md`).
Moved with `git mv`, so blame and history are intact.

**Tier-0 follow-up reported, not edited**: `docs/PROCESS.md` §1 and four
prose sites say "`docs/design/` today", which is now false; the registry
pointer in §6 names `docs/design/standard/type-system.md`, which resolves
through its stub. One-line fixes for a signed-off PR. Suite green;
typecheck clean.

## 2026-10 — D52 Phase 1a: Part I readable in order

The readability pass over the book's Part I (`docs/reading-order.json`):
every non-Tier-0 chapter has a reader statement and every first-use
identifier carries its name or a plain-words citation. `units.md`, the
census's priority-1 case, now states its reader and terms and puts the
problem (requirement, challenge, approach) before the mechanism; the
language reference no longer cites decision IDs to a language user; the
actors study, the layer spine, the implementation map, the vocabulary and
the spine's Part 0 are named through. `scripts/doc-lint.ts ids` learned
three things from the pass: an identifier a document defines itself is
never bare there; `ID — name` counts as named; blockquote tables are data.
Bare identifiers: Part I zero outside Tier 0; corpus 802 (was about 1,140).

**Phase 1b, the folder, is blocked on Tier 0.** `PROCESS.md` §1 names the
paths of the Tier-0 and Tier-1 documents, so moving them into `docs/book/`
contradicts a Tier-0 statement; a dedicated flagged proposal carries the
amendment. Two Tier-0 findings reported, not edited: `VISION.md` line 220
cites backlog IDs bare, and `PROCESS.md` §6's naming rule forbids primes
while the spine's R3′ carries one. Documentation and lint tooling only;
doc-ref lint and anchor lint clean.

## 2026-10 — D52: the documentation as a book in dependency order, Phase 0

The maintainer's proposal, ratified in discussion: the documentation
becomes ordered chapters following vision → requirements → specification
→ implementation and then the unit DAG, with the thesis test as Part III,
rendered later. Phase 0 lands the order and the links without moving a
file.

- `docs/reading-order.json`: the order as data, three parts plus
  appendices; planned chapters carry `status: planned` and the units they
  will cover; introductions and the glossary are marked `lookahead`.
- `docs/design/README.md` is now the table of contents in that order.
- Term anchors: 64 definition sites carry `<a id="def-…">` (every tier
  entry and Part 0 entry of the spine; layer, track, unit, actor,
  activity). The vocabulary and the B-112 plan's terms table link to them.
- `scripts/doc-lint.ts` (`npm run lint:docs`): `anchors` (every anchored
  link resolves), `order` (no link to a definition in a later chapter from
  an earlier one), `ids` (bare first-use identifiers, heuristic). Day one:
  anchors 0, order 0, bare identifiers about 1,140. Report-only; **B-150**
  files the gate.
- `docs/plans/documentation-book.md` (active): the settled decisions, the
  four phases, the anchor convention. D52 entered, next free D53.
- The standards proposal gains §6.5 (a declared reading order, checkable)
  and §6.6 (a book is a collection type over existing document types); the
  conceptual-model proposal's "one document" becomes "one sequence, which
  may be a book's chapters".

Suite green with the new package script; doc-ref lint clean. Documentation
and out-of-gate tooling only.

## 2026-10 — concepts.md Part 0 revised: the model separated from its analyses

`docs/design/concepts.md` Part 0 (foundations) now holds only the model, in
the four-part entry shape the header promises: every requirement,
specification choice and implementation choice carries Level, Definition,
Rationale, As implemented and Delta. §1.0 states the status of all twenty
requirement IDs in one table (eight live, one criterion, one derived, five
candidates, four merged, one sufficiency claim, one withdrawn), so a reader
no longer reconstructs the live set from three revision passes. SC-6 (scopes
are values) is marked superseded by D49 with B-136 as owner, which it was
not. SC-7 (the fixed propagation vocabulary) and SC-8 (specified aborts, the
S2d classification as a specification) are entered as proposed items instead
of living inside the analyses. Part 0 falls from about 1,000 lines to
about 730, and none of the remainder is analysis.

`docs/design/concepts-analyses.md` (new, Tier 1 record) holds the moved
text verbatim: the two known tensions, the S2c cohesion pass, the S2d abort
classification and metadata merge, and the B-108 measured rulings on IC-1,
IC-2 and IC-3. It is the first instance of the record type the
documentation-standards proposal asks for. Cross-references in the spine's
T2 and T5 entries, the backlog's B-110 row and D48's pointer updated.

**One ask carried, not closed**: the requirement set remains proposed, not
ratified as a set. Part 0 §1.0 and §4 say so once instead of in three
places. Documentation only; doc-ref lint clean.

## 2026-10 — grammar-formalism.md: status corrected from "not implemented" to implemented

The specification's header said "Draft for review. Not implemented" and its
§6.4 bullet said "Phase 1 in progress", while `src/grammar2/` has been the
Allegro parser built to it, with the analyzer and indent engine shipped and
Pratt + Earley replaced. Both now say so, name the retained Earley parser's
one remaining role, and list the four gaps still open per
`docs/design/extension/grammar.md` §3. Second K-010 finding from
`docs/documentation-census.md` closed; the third waits on B-112 C1.
Documentation only.

## 2026-10 — PROCESS §5 and §10: stale commands corrected (Tier 0, maintainer sign-off)

The landing checklist cited `npx tsc --noEmit` and `npx tsx src/test.ts`;
it now cites `bash scripts/typecheck.sh` and `npm test` / `npm run
test:shards`, which are what the gate and CI actually run. §10 no longer
says CI is to be added: `.github/workflows/ci.yml` runs the typecheck
script and the sharded suite with the plane lint, and the doc-ref lint runs
inside the suite. First K-010 finding from `docs/documentation-census.md`
closed. Documentation only.

## 2026-10 — Architecture vocabulary; the B-112 plan rewritten for a new reader

`docs/design/architecture-vocabulary.md` (new, Tier 1) defines the six
abstractions the design documents use (layer, track, plane with field and
channel, plane interface, actor and activity, unit), says which question
each answers, how they relate, and records that "capability" carries three
senses. Each definition is by citation to its existing site; nothing is
restated.

`docs/plans/plane-interfaces.md` (B-112, still draft) rewritten after the
maintainer's review found it unreadable outside the conversation that
produced it: a terms table, the problem stated as requirement, challenge
and pattern (dependency inversion by registration, capability-gated), six
principles each with a standard name and a test, every identifier named on
first use, and a change record. No ruling, hook or chunk changed in
substance. It also carries the 2026-10 review against `units.md`: a
done-condition on the `evaluator` unit's imports, a fifth hook (the facts
merge, M12) folded into channel registration's form, ruling 2 checked
against the DAG, and the proposed chunk sequence C1 to C5.

`docs/plans/documentation-standards-delta.md` (draft proposal for
`majodali/methodology`): five P- rules, a two-pass authoring process with
promotion from report to documentation, four lints, and (§6, 2026-10-16)
a documentation architecture: declared document types with content rules,
five types the methodology lacks, and the project model as the horizon
under an instances-first constraint.

`docs/documentation-census.md` (new, Tier 2 register, 2026-10-16): all
fifty documents typed and checked. Fifteen types by purpose and reader,
eight of which the methodology names. Findings by class: six unpromoted
design docs and plans; `concepts.md` mixing model, analyses and unratified
proposals; three K-010 findings (`PROCESS.md` §5's stale commands,
`grammar-formalism.md`'s "not implemented" status, the L0 README's facts
invariant); four narrative registers; eight closed plans not archived;
bare identifiers in about forty documents. Priority 1 for migration:
`PROCESS.md` §5 (maintainer sign-off), `concepts.md`, `units.md`,
`grammar-formalism.md`. Documentation only.

## 2026-10 — D50/D51: the implementation as units in a narrow DAG, specified and measured

`docs/design/units.md` — the organizing principle below the layer spine:
thirty-five units, each holding named decisions, ordered in a DAG, with
today's files mapped onto them and a ledger of the moves owed. Specification
only; no source moved. Suite green, typecheck clean.

**The `Value` definition (D51)** is the foundation: a contract naming no kind,
seven kind units registering by declaration merging, one assembly that closes
the set per build. `meta` is mixed in by the metadata unit, not declared by
the contract. Three probes on TypeScript 7.0.2 back it: a deleted kind leaves
the build green, a stale arm fails by name, and a kind unit cannot name
`meta` below the metadata unit.

**Measured, not asserted.** `npx tsx scripts/analyze/index.ts units` reads
`scripts/analyze/units.json` and reports every import edge against the DAG.
Day one: 142 edges, 26 permitted, 1 violation, 115 unresolved across 7
mixed files, 434 kind comparisons outside the allowed units. The violation
is a finding — `scope.ts` imports `mergePredicateSets` from
`refinements.ts`, an L0→L2 edge the layer README forbids ("fact payloads are
opaque to base ops") that no file-grain check could see (M12). The report
also overruled the draft once: the grammar registry sits *below* the tree
builder, not above it. The report does not fail yet; **B-149** makes it a
ratchet.

**Actors and units reconciled** (§6): thirteen misalignments, M1–M13, each
with the reading taken. M11 is the one that matters now: the evaluator holds
three Type-system activities, and B-112's four hooks are exactly that unit
boundary — which is why this landed before B-112 chunk 1, and why B-112's
done-condition is now a graph property.

## 2026-09 — B-128(a): the storage plane is policed

`npm run lint:planes` — a binder-aware check that the Structure storage is
reached only through the accessor layer (`src/structure.ts`, `src/slots.ts`).
Built on B-127. Suite 1203/1203, typecheck clean.

    .meta         CLOSED  — 0 outside the accessor layer, any hit fails
    .entries      CLOSED  — 0 on a Structure, any hit fails
    .bindingList  ratchet — 22, committed, may only fall

**Verified to fail before being trusted.** A `.meta` reach was reintroduced in
`src/scope.ts`; the check reported it with file and line, and removing it
returned the check to green.

### The surface was smaller than B-128's row assumed, and only the binder could say so

The row named `.primary`, `.meta`, `.bindings` and `kind ===
ValueKind.Structure` as *reachable from anywhere today*. Measured:

- `.primary` is deleted (B-121).
- `.meta` is **already 0** outside the accessor layer — B-121 closed it, which
  is the proof the discipline is reachable rather than aspirational.
- `.entries` is **0 on a Structure**. There are 21 `.entries` accesses outside
  the accessor layer; 13 are `Object.entries` and the rest are Maps. **A regex
  would have reported 21 violations and every one would be false.**
- `.bindingList` is the only open one, at **22**, seventeen in `runtime.ts`.

### `.bindings` is deliberately not policed

B-128's row listed it as storage. That was true before B-120 E3 and is not
now: `bindings` is the derived, read-only view declared on `StructureValue` —
the sanctioned way to read the slot plane by name. Policing it would forbid
the interface rather than the reach past it.

### It runs in the gate

Maintainer ruling, 2026-09: *yes, we need to live with it.* Once per run, not
per shard. `scripts/test-shards.mjs` runs it after the shards;
`src/test/tooling.ts` runs it for the sequential `npm test` and skips it when
sharded. The check inspects the whole program, so one answer is enough and
three Program builds would buy nothing.

The maintainer's reason for accepting the cost is worth recording: a gate that
only ran tests for changed code would make this free, and the project is not
there yet.

### What (a) does not cover

`kind === ValueKind.Structure` has **152** sites, and
`scripts/analyze/index.ts kind-tests` can already classify them by the
subject's static type. Which of them are plane questions in disguise cannot be
ruled until B-112 supplies the vocabulary — which is B-128's own recorded
counterexample: `unifyTypes`'s `isCarrier` reached for storage because the
interface had no word for what it meant. Parts (b) and (c) stay open on B-112.

## 2026-09 — B-127: surveys stop being regexes

`scripts/analyze/` — four analyses over `ts.createProgram`, answering
questions a pattern over characters cannot. Suite 1203/1203, typecheck clean.

    props <name>        accesses to a field, with the receiver's STATIC type
    any-props           accesses whose receiver is `any`
    kind-tests [Kind]   `x.kind === ValueKind.K`, with the static type of `x`
    refs <name>         references by SYMBOL identity, not by spelling

### Validated against known answers before being trusted

`.primary` returns **0**, matching B-121's deletion. `refs
isMetaProtocolSlot` returns **3** real sites where grep returns 4 — the
fourth is a doc comment. `kind-tests Structure` returns **152** sites and
flags **6** whose subject is already a single type, which is exactly the
judgement call B-121 C2 had to make by eye for 23 of its 38 risk sites.

### The finding: `any` propagates, and the regex census was 4.5× low

The implementation carries **721** property accesses on an `any` receiver,
over ~93 distinct properties. **B-137's regex census reported 159** for the
same scope.

The gap is not sloppiness in the pattern. It is that a regex counts *casts*
while the compiler counts *unchecked accesses*, and one cast produces many:

    const dom = (typeCtx as any).abstractDomain;   // the regex sees this
    dom.kind ... dom.lo ... dom.hi                 // and none of these

`docs/backlog.md` B-137 and `entry-sequence-composite.md` §5.7 both carried
the regex numbers as authoritative. Both now carry the correction — the
declared-versus-registered split still holds for the sites the regex found,
but the population is several times larger.

### Two infrastructure facts found on the way

**The project had no pinned TypeScript.** `scripts/typecheck.sh` ran
`npx tsc`, which with no local install fetches the latest — so the gate
compiled against an unpinned compiler.

**`npx tsc` resolves through `node_modules/.bin`**, where any package shipping
a `tsc` bin shadows the intended one. Alias-installing TypeScript 5 for the
analyzer silently moved the gate from 7.0.2 to 5.9.3, which I noticed only by
checking `npx tsc --version` afterwards. Both compilers agree on this codebase
— clean, 5 sanctioned TS6059 — but the gate should not be decided by link
order, so it now invokes `node node_modules/typescript/lib/tsc.js` explicitly.

**Two TypeScript packages, on purpose.** `typescript` 7.x gates the build;
TypeScript 7's package no longer exports `createProgram`, so the analyzer uses
TypeScript 5 alias-installed as `ts-compiler`. Keeping them separate means the
analyzer cannot change what gates the build.

## 2026-09 — B-134: the immutable bit is deleted

`Structure.immutable` is gone. One write (the constructor, always `true`), one
read (a copy in `deriveWithMeta`), zero branches anywhere. Suite 1203/1203.

### Why it could go unread, and why that is the finding

D22's text names *deep immutability via an O(1) immutable bit*. C4.1 landed
one as **declared state**, with enforcement deferred to a C4.3 that never ran.
So the field recorded an intention, and nothing consulted it.

It was also **false where it mattered**. `scopeNew` goes through
`makeStructure`, so every evaluation scope carried `immutable: true` while the
comment three lines above said scopes are mutable. That contradiction sat in
`structure.ts` from C4.1 until now without a single consequence — which is the
proof that the bit was carrying no information.

### Delete rather than give it a reader

The only candidate reader is `deriveWithMeta`'s argument for sharing the entry
array by reference, and an assert there is vacuous while the bit is always
true. A real reader refuses writes to a finished structure — and **nothing
marks a structure finished**. Construction-phase population is a standing D22
carve-out, so enforcement needs a notion of *escaped* first, which is what the
in-place rule states in prose. That is an arc, not a field: **B-143**.

### D22's execution state corrected, not superseded

Born-immutability and the carve-outs are executed. The bit never was. Three
places said otherwise and now do not: the decision register,
`docs/design/allegretto/structures.md` §2, and `implementation-map.md`'s
`structure.ts` row. D22 itself stands unchanged — what was wrong was the claim
that it had been implemented the way its text describes.

## 2026-09 — B-133: `positional` becomes a derived cache

The last residue of B-120, and the answer to the question that opened the
host-plane audit: the maintainer's challenge to `Structure.positional` at the
E4 gate. Suite **1203/1203** (one test added), typecheck clean.

### The count always answers

`getSlotCount` returned `Value | undefined`, where `undefined` meant *not
wholly positional*. Eleven of its thirteen callers already knew they held an
array and wrote `?? makeInt(0)`; **two read the `undefined` as a type test**.
It now returns the positional-entry count for any structure — **0 for a
record, and 0 for an empty array, which is the true answer for both** — and
the eleven lose their fallback. `slotCount` is the same number for host-side
callers doing arithmetic.

### The two type tests ask structural questions instead

`grammar2/builder.ts` threw *"value is not an Array (no length slot)"*. It now
rejects a value that carries **keyed** entries, which an array never does.
`types-std.ts`'s generic-type cache branched on the same `undefined` to decide
whether to key a Context as an array; it now branches on whether the Context
has bindings.

### The bit is now a cache

`Structure.positional` is `private _positional`: `entries.every(e => e.key ===
null)`, computed on first use and remembered, cleared by a keyed write and by
a removal that might restore the property. It has exactly `_view`'s status —
derived, private, unobservable — and no module outside `structure.ts` can read
it. The O(1) index path is unchanged, still pinned by the
200-vs-200,000-element scaling test.

### The behaviour change, stated because it was accepted in advance

An empty record and an empty array are the same entry sequence, and L0 no
longer distinguishes them. The generic-type cache keys them alike, and
`grammar2/builder.ts` reads an empty record as an empty array rather than
refusing it. That diagnostic is narrowed, not lost — a record carrying
bindings is still refused — and **whether a value IS an array is the type's
question**, which is what the audit concluded and what this chunk executes.

## 2026-09 — B-120 E6: the spine catches up, and B-120 closes

The last chunk. `docs/design/concepts.md` now describes the composite that
exists, and **B-120 is closed** — all six chunks landed, completion test met:
`dense` 0, `__length` 0, `isMetaSlotKey` 0, `bindingList` no longer a separate
store.

### Two concepts retired in place, per §10

**§16 Dense region** and **§17 The legacy view** keep their numbers and become
markers, the way §10 Carrier did — the numbers are stable identifiers other
entries cite. §16 records that the dense region was a second storage shape for
the one case the entry sequence already described. §17 records that it had no
users: 0 of 166 dense structures ever materialized a view, so W6 was vacuous.

§17 also keeps E3's mistake, because the correction is the useful part: E3
concluded the string-key protocol had no consumer from a corpus walk that
covered `tests/*.alg` and not the TypeScript harness. **A measurement's scope
is part of its claim.**

### §12 has two roles, and IC-2 is EXECUTED

Structure roles are Record and Scope. The dense role is gone, so IC-1 — *roles
are read from field presence* — dissolved with it, which is what D48(d)
predicted. A forward pointer notes D49 would leave one role and no table.

IC-2 gains a *what landed* block naming **two places execution corrected the
ruling**. The index policy is not the one the ruling implied: it assumed
scopes index and data structures do not, and measurement put **93.4% of 4.24M
lookups on a scan averaging 3.63 entries** with only **0.3%** on scopes at
all — so the split is by size, not by role. And an empty array and an empty
record are the same entry sequence, which the ruling did not anticipate; the
one host bit that tells them apart is what opened the host-plane audit.

### Deltas 17 and 22 closed; 30 re-measured

Delta 30 — the type-Context namespace is closed by construction and nothing
enforces it — is the residue, now carrying E5's measurement and owned by
B-104. It is the only thing standing between the deleted partition and a
future writer.

### Drift the earlier chunks should have fixed

E6's scope was `concepts.md`. Four present-tense claims about deleted code
were sitting in three other design docs: `type-system.md`'s section headed
*What `isMetaSlotKey` is actually for*, `structures.md`'s I1 line still
reading *"optional dense region"*, and `core-types.md`'s `Array` entry
describing the lazily-materialized string-key view as current. All corrected
rather than marked (K-010's converse).

The miss is the arc's own shape: the change landed, the gate was green, and
the documents describing the thing were not in the diff. **A doc-ref lint
catches dangling links; nothing catches a paragraph that still describes
deleted code.**

## 2026-09 — B-120 E5: `isMetaSlotKey` is deleted

The partition test between engine slots and user fields in one shared bindings
map — `key.startsWith("__")` — is gone, and with it ten skip-guards that were
doing nothing. Suite 1202/1202, typecheck clean.

### Measured before deleting, not after

The predicate was instrumented and the full suite run. **748 distinct binding
keys reached it; none began with `__`.** Every `if (isMetaSlotKey(key))
continue;` was a no-op at every observed call, so all ten are deleted.

The first attempt at this measurement was wrong and worth recording:
`scripts/test-shards.mjs` captures each shard's stderr into a buffer it only
parses for result lines, so a stderr probe reports zero whether or not it
fired. The probe was rewritten to append to a file, and re-verified by
confirming it records a known hit before being trusted.

### Two sites were not no-ops

**Member dispatch** inverts the test — `if (!isMetaSlotKey(name)) return
null;` — so a dead predicate would make B-097 V-R1's fallback unreachable
rather than unchanged. It is reachable: `x.__getMember` parses and reaches
`type_dispatch`, checked directly; the suite simply never does it. It now
reads `isMetaProtocolSlot`, **declared membership in a closed set** instead of
a prefix over arbitrary keys. That is the replacement B-104(b) required before
the prefix could go.

**Source attachment** in `runtime.ts` short-circuits behind `complete`, so the
probe never reached it with a cell key. Its keys are the only dunder families
a scope carries, so it names them: `isFutureBindingName` / `isBareBindingName`.

### What this does not close

The guards could go because nothing walks a type structure's entries as
fields. That remains a property of how members are written rather than an
invariant anything checks — **B-104** owns enforcing it. E5 replaced the
partition; it did not add the check that keeps the replacement sound against a
future writer. `src/slots.ts` states this with the measurement.

### Two superseded comment blocks corrected rather than marked

K-010's converse (methodology v1.5.0). `slots.ts`'s binding-write-discipline
block still described the two-store representation E1 and E3 deleted, together
with three disciplines whose subject no longer exists. The `__length` registry
row still described the slot as retained, three chunks after E4 deleted it.

## 2026-09 — Deviation D-1 retired; the sequence mode is the rule

Methodology v1.5.0 released the pre-ratified chunk-sequence mode with allegro
as its evidencing instance, so the practice D-1 recorded as a deviation is now
the rule. Retiring it took one Tier-0 change and three register edits.

### PROCESS §3 states all four stop conditions

The released W-001 lists four; §3 listed two. A reader following §3 would not
have stopped where the binding rule requires, so §3 gains **a failed check**
and **a chunk whose landing summary carries asks** — anything requested of the
maintainer, a decision or an action. Asks are never rolled up across chunks,
and pre-ratification never waives the asks stop. Also added from the released
text: only the maintainer pre-ratifies, an agent never does, neither its own
sequence nor one it dispatches. The heading drops "exception": the mode is no
longer an exception to anything.

### The register edits

`docs/classification.md` records no deviations. `CLAUDE.md` reads
`Deviations: none`. `docs/backlog.md` §"Parallel lanes" states the four stop
conditions in place of the deviation note, and **B-131 is closed**.

### Two corrections found while doing it

**B-131's own row was wrong about its second half.** It said the work included
dropping a deviation note from PROCESS §3; PROCESS carried no D-1 or W-001
reference at all. The real defect was the opposite — §3 stated the mode more
narrowly than the rule it implements — so the fix added text rather than
removing it.

**Two backlog entries carried B-133.** The `Structure.positional` item (10
citations across the plan, the actor model doc and four sibling rows) and a
form-audit item filed at the 1.5.0 migration (no citations). The uncited one
is renumbered **B-142**; a duplicate ID breaks the register's own rule that
IDs never change meaning. Three of its seven violations also clear on their
own, since they were an `mtool` parser artefact of D-1's fielded entry.

## 2026-09 — B-137 (mechanical half): the compiler takes over 75 weak casts

The maintainer's target at the B-120 E4 gate was *eliminate ALL weak typing
(`as any` etc.) in the L0 host implementation*. This lands the half the
compiler can verify. In `src/` excluding the generated `parser.ts` and the
test harness: **`as any` 316 -> 250**, **`as unknown as` 22 -> 13**. Suite
1202/1202, typecheck clean, no behaviour change.

### One structural fix does nine of them

`Structure` (the class) and `StructureValue` (the interface) are the same
object, and nothing said so. Adding `implements StructureValue` to the class
makes the compiler check the correspondence it had been asserting: the six
`ctx as unknown as Structure` bridges in `structure.ts` collapse to single
casts, and the three factories in `types.ts` (`makeStructure`,
`makeDenseArray`, `withMeta`'s Structure case) return their `Structure`
directly with no cast at all.

### The rest is the compiler enumerating, not a search

The method was the one E1 and E3 used: make the change and let `tsc` list the
sites rather than guessing which ones are safe. Dropping `(x as any).prop`
to `x.prop` for the fourteen properties declared in `types.ts` left **69**
casts gone outright — a kind guard was already narrowing the receiver at every
one of those sites, so the cast had been suppressing a check that would have
passed. Twelve did not compile, and each of the twelve was informative rather
than a nuisance.

### What the twelve failures taught, and the census correction they forced

**Eight were misclassified.** `effectBound` and `grammarFragment` are declared
in `types.ts` — on `ParamValue` and `Extension` respectively — but the sites
that failed read them off a `Structure`. Same name, different owner: those are
host-plane expandos, and they belong to B-135's census, not to this chunk.
They are restored as `as any` deliberately.

That prompted a recount, and the census in
`docs/plans/entry-sequence-composite.md` §5.7 is corrected: of the 185
accesses reported as reaching a field declared nowhere, **79 reach a property
that IS declared — in `src/slots.ts`'s SLOT_REGISTRY, as a `js-property`
storage**, `genericParams`, `abstractDomain` and `inferredEffects` among them.
Only **106** are declared in neither place. The host plane already has a
partial census; what it does not have is a TypeScript declaration.

**Three showed a guard that cannot be a type predicate.** Making
`isPatternPrim(v, name)` return `v is ExpressionValue` narrowed three later
call sites to `never`, because a FALSE result from a name-parameterised guard
does not mean "not an Expression" — and the first guard in `matchSubPattern`
therefore excluded Expression from every guard after it. The predicate stays
`boolean`; the three sites cast to `ExpressionValue` at the point of use.

**One was a real narrowing cast** that had been written as `any`
(`grammar2/builder.ts`, a slot count read as `BitsValue`).

### What is left, and why it is not this chunk

The remaining 250 `as any` are B-135's: removing one means deciding where the
property belongs. `structure.ts`'s two `undefined as unknown as` constructor
initializers also stay — they exist so every structure shares one hidden
class, which is a representation decision, not a typing lapse.

## 2026-09 — B-120 E4: the dense role collapses into the entry sequence

An array is its entries, every key null. The `dense` array, `materializeView`,
`viewMaterialized`, `slotCountBits`, the `__length` slot, `isDense` and the
**W6** invariant are all deleted. E5's list arrived with the region rather than
after it; only `isMetaSlotKey` remains for E5, which closes B-104(b). B-104(f)
closes here.

### One host-plane bit survives, and the plan missed it

§3.3 said an array is *`entries` with every key null*. True, and not
sufficient: an empty array and an empty record are then the same object, so
`getSlotCount` cannot tell "zero elements" from "not a sequence".

`Structure.positional` replaces the `dense` **array**, not the question it
answered. The dense ROLE — a second storage shape with its own accessors and a
materialized view — is what D48(a) deletes; *are these entries positional?*
survives as one boolean, the way `isScope` does. It also buys O(1) indexing: a
wholly-positional structure reads `entries[i]`, anything else walks the unkeyed
subsequence. A keyed write clears the flag, because after one the index and the
position disagree.

### The string-key protocol had consumers after all

E3's write-up said an array's elements being reachable as `bindings.get("0")`
had no consumer, citing E2's measurement that 0 of 166 dense structures ever
materialized their view, and that no `.alg` source indexes an array by string.

Both facts were true and the conclusion was wrong. E2's corpus walk covers
`tests/*.alg`, not the TypeScript test harness — which read analyzer output
positionally in three places. Nine tests failed. Those three move to
`indexGet`, correctly: they consume Allegro arrays.

The fourth case is the useful one. `grammar-legacy.ts`'s JSON grammar builds an
array-shaped value as a **genuine string-keyed record** — `"0"`, `"1"`, `"2"`
plus a `length` key. Migrating it to `indexGet` broke it, because it never was
a positional structure. `bindings.get(String(i))` is not reliably the retired
protocol; sometimes it is an ordinary record read with numeric keys.

**A measurement's scope is part of its claim.** "Zero in the corpus" was
reported as "zero", and the gap between those is where the nine failures lived.

Suite **1202/1202**, typecheck clean.

## 2026-09 — B-120 E3: the stored map is deleted; the by-name view is derived

`entries` is the slot plane. The `Map` beside it is gone, replaced by
`SlotView` — a derived, cached view that scans small structures and builds a
hash index only for large ones.

### What changed

`Structure._bindings` is deleted. `Structure.entries` is the store, and
`bindings` returns a `SlotView` implementing the `ReadonlyMap` surface the 193
call sites already used. `types.ts` now declares `bindings` as
`ReadonlyMap<string, Binding>` and `bindingList` as `readonly Binding[]`, which
is what makes the write path the only way in.

The index threshold is §6a's, ruled on the E2 measurement: build on first
lookup, only when the structure holds more than 8 entries.

### Measured on the implementation, not the model

| | |
|---|---|
| Lookups | 4,238,700 |
| …served by a scan | 3,959,000 (93.4%) |
| …served by an index | 279,700 (6.6%) |
| Indexes built | 268 |
| Mean entries per scan | 3.63 |

Per-file wall clock is within noise of the previous representation: 4396 vs
4374 ms on `arrays.alg`, 1188 vs 1159 on `dot-access.alg`, 49 vs 51 on
`effects-demo.alg`.

### A false alarm worth recording

The first reading compared the corpus's total wall clock — 235 s for 29 full
`evalSource` runs — against §6a's 49 ms, and looked like a 50× regression.
Those are different quantities. §6a models slot lookup and index construction
alone; the corpus figure is all of evaluation. The A/B against `main` is what
answers the question.

### One site reverted, for a recorded reason

`grammar2/tree-builder.ts` called `putEntry` on a parse-time context. Those are
plain `{ kind: 'Context', bindings, bindingList }` literals from
`parser-helpers.ts`, not Structures (**B-132**), so the Structure write path
does not apply. E1 got away with it because `putEntry` only touched fields the
literals happen to have; E3's view invalidation is a method they do not. The
site is back to direct writes with the reason in a comment.

Suite **1202/1202**, typecheck clean.

## 2026-09 — B-120 E2: the crossover measured, and D48(a)'s revisit trigger fires

The plan required the scan/index crossover measured before the index policy was
set. It is measured, and it moved the policy.

### What was measured

`scripts/bench-slot-lookup.ts` times lookup and index construction at sizes 1
to 64. A scan wins outright to N=4 and stays within 2× to N=8. Past N=12 the
map dominates. Building the index costs 30 to 160 lookups' worth at the sizes
structures actually are.

A second measurement counted lookups per structure across the same 29 corpus
files, by subclassing the slot map to tally `get`.

| | |
|---|---|
| Data structures constructed | 277,378 |
| …never looked up once | 166,558 (60%) |
| Total data lookups | 5,341,280 |
| Total scope lookups | 13,693 |
| Share of lookups landing in a scope | 0.3% |
| Lookups held by the top 10 structures | 68.1% |

### The ruling's own revisit condition is met

D48(a) ruled that the O(1) requirement belongs to one role and that role is not
data. It named the condition that would reopen it: a measured workload putting
large by-name lookup on the data path rather than the scope path.

Scopes take 0.3% of lookups. The other 99.7% are on data structures, and ten
structures hold 68% of them. The hottest is a three-slot type Context taking
1.92M lookups alone. Two more are the compile context — 227 primitive
bindings, not a scope.

### What survives

The conclusion holds; the reason given for it does not. A scan does beat a map
at the sizes that matter, and the hot structures are small — three to five
slots — which is exactly where the scan wins. Lookups are not rare on data,
they are almost all on data. Option E is still right, on better evidence than
it was ruled on.

§6 ruling 3 — index scopes only — is superseded. It would leave 99.7% of
lookups unindexed while building 92 indexes that earn nothing.

### What is proposed instead

Plan §6a: build the index lazily on first lookup, if the structure has more
than 8 entries. No counting.

Every policy was costed against the corpus, from the measured `(size, lookups)`
of all 277,378 data structures and the per-operation costs above. The counter's
own cost is charged at a measured 1.79 ns per lookup.

| Policy | Total | Indexes |
|---|---|---|
| Lazy, size > 8, no counter | **49.1 ms** | 86 |
| Count ≥ 16 | 55.2 ms | 832 |
| Count ≥ 32 **and** size > 4 | 61.2 ms | 708 |
| Always index (today) | 74.8 ms | 277,347 |
| Never index | 771.0 ms | 0 |

Counting loses because it taxes every lookup — 9.5 ms across the corpus — to
sharpen a decision size already predicts. That answers §6a's earlier open
question: the counter does not pay for itself.

The threshold is not a tuning knob. Every value from 6 to 64 costs 49.1 ms,
because the case for an index rests on 86 structures of 277,378, one of which
is most of it.

### A correction, prompted by the maintainer's question

The first §6a argued no size threshold could work, because the hottest
structure in the corpus has three slots. That was wrong. Indexing it saves
**1.92 ms** across its 1.92M lookups, because at size 3 a scan and a map
lookup differ by about a nanosecond. Being hot and being worth indexing are
different properties, and the measurement was needed to tell them apart.

No behaviour change. Suite **1202/1202**.

## 2026-09 — B-120 E1: the slot plane becomes one store

A Structure held its slots twice — a `Map` for lookup, an array for ordered
enumeration — kept in step by convention. Every write now goes through one
path, so the two are views of one store.

### What was wrong

`slotWrite` allocated two `{ key, value }` objects on adjacent lines, one per
container. Measured over the 29 self-contained `tests/*.alg` files:

| Class | Before | After |
|---|---|---|
| Different objects for one slot | 2254 of 2540 | **0** |
| List holds stale duplicate entries | 28 | **0** |
| Map holds entries the list lacks | 15 | **0** |

Anything iterating the list saw a different structure from anything iterating
the map.

### Two disciplines become structural

`slots.ts` documented four binding write disciplines. Two of them —
`renameInPlace` mutating only the map's copy, and a delete not mirroring the
write that created the entry — were described as safe "for a reason that is
not local to them", and the comment called the exemption "circumstantial, not
structural".

One store removes the circumstance. An in-place mutation reaches every reader
because there is one object. A delete cannot leave a stale entry because there
is one place to delete from.

The set-only discipline goes with them. It produced the "map holds entries the
list lacks" class — 15 proof contexts carrying `proposition`, `__discharged`,
`lhs` and `rhs`. Those slots are list-visible now and the suite is unchanged.

### How the write sites were found

Declaring `bindings` as `ReadonlyMap` and `bindingList` as `readonly Binding[]`
made the compiler list all 80 mutation sites — 63 in `src/`, 17 in tests. That
is B-127's argument in miniature: the question "who writes this store?" is a
type question, and the type checker answers it exhaustively where a grep
guesses.

### W7 asserts it, and the assertion was verified to fail

The boundary walker gains **W7 slot-store-coherence**: for every corpus
structure, the keyed entries in the list are the same objects as the map's, in
the same number, with no duplicate keys.

The defect was reintroduced deliberately to confirm W7 catches it. It reported
violations; restoring the fix returned it to zero. A check that has never been
seen to fail is not yet a check — this session has now been bitten twice by
assertions that could not fail.

### Two writers deliberately left alone

`src/parser.ts` is generated and self-contained by design, and `parser-helpers.ts`
mints plain object literals with the retired `'Context'` kind rather than real
Structures. Neither is a Structure writer, so neither is E1's business. The
second is filed as **B-132**.

Suite **1202/1202**, typecheck clean.

## 2026-09 — Deviation D-1 recorded: the per-lane gate policy contradicts W-001

The parallel-lane gate policy has contradicted W-001 (two delivery modes,
human-gated) since 2026-08, with nothing recorded. D-1 records it.

### What the contradiction is

W-001 requires agents to "gate every chunk on summary and human review".
`docs/PROCESS.md` §3's per-lane exception says a pre-ratified lane lands its
chunks in order without stopping between each. Both statements cannot hold.

The practice is not wrong. Approval moves from per-chunk to per-sequence
rather than being removed, and the sequence stops on a failed check, a scope
change, or a chunk that needs a decision. What was missing is the record.

### Why it went unrecorded

W-001 did not change in v1.3.0 or v1.4.0, so the gap predates the migration
and the migration assessment did not surface it. Reading the release notes for
changed rules does not find a contradiction with an unchanged one.

### What happens next

An amendment adding the pre-ratified sequence mode to W-001 is drafted, with
allegro as its evidencing instance. D-1 is the interim. B-131 retires it once
the amendment is released and adopted.

The deviating practice now carries a pointer to D-1 in `docs/backlog.md`
§"Parallel lanes", so a reader of the gate policy sees the deviation there.
The matching pointer in `docs/PROCESS.md` §3 needs a Tier-0 PR and is folded
into B-131.

## 2026-09 — The PR is the gate (PROCESS §3 amendment, Tier 0)

A merged PR is the maintainer's approval. Nothing else is.

### What the rule says

An open question does not open a new branch. The same branch is updated and its
PR description is brought up to date.

A new branch waits for the current PR to merge. Starting the next chunk on a
fresh branch while a PR is open splits the review across two branches.

The maintainer reviews and merges at any time, without checking which branch is
in flight. The discipline sits on the agent's side.

### What prompted it

On 2026-09-01 a session opened a PR against a stale `origin/main`. The
maintainer had already merged that branch's earlier work through two other PRs.
The description claimed 41 commits and described the whole B-121 arc; the actual
diff held two commits and five documentation files.

The description was corrected before review. The failure was procedural, not
technical: the session never re-fetched `main` after starting work.

### Where it is recorded

`docs/PROCESS.md` §3 (feature lifecycle) holds the rule, as a labelled
paragraph beside the per-lane exception. `CLAUDE.md`'s branch-practice bullet
mirrors it and adds the operational step: fetch `origin/main` before opening a
PR.

## 2026-09 — Migrated to methodology v1.4.0 from v1.2.0

The Classification pin moves to 1.4.0. No deviations recorded (owner ruling,
2026-09-01).

### Why the migration is small

All eight amendments across v1.3.0 and v1.4.0 ship a migration note of `none`
or `none mandatory`. Nothing required immediate rework. The pin bump and one
Workflow reword are the whole migration, per release process step 5.

v1.3.0's four amendments do not bind this project. Project families and
citation-form custom definitions are opt-in. Q-001 (template scaffolds stay
compliant) applies to `[type: template]` projects only. The links-move
limitation adds no project duty.

### Rules that bind from adoption

P-001 to P-006 (prose and presentation) bind new and edited prose. They cite
the methodology's new style guide. P-006 (registers hold uniform rows) is the
one with existing debt here, and B-129 schedules that pass.

W-008 (reports map their deliverables) binds chat reports that deliver an
artifact. A report separates restatement from novelty and ends with its asks.

K-010 (superseded content is never silently readable) and K-011 (found
contradictions are marked, not routed around) bind decision propagation. Both
use the style guide's supersession marker: a blockquote starting "Superseded
by", citing the decision by identifier and name.

The B-121 arc met exactly the problem K-010 and K-011 address. Three documents
described the carrier after it was deleted. Each was fixed by judgement rather
than by rule.

### The Workflow declaration is reworded, not changed

The methodology now defines a canonical three-part form: ordered stages, the
designated live stage, and the Backlog default rule. Review round 1 named this
project as one of three whose declarations prompted the amendment. The three
parts were already present in substance. Rewording them makes `deployed`
derivable by tooling and clears a standing audit info finding.

### Two editorial passes are filed, not done

B-129 brings the registers to P-006. B-130 brings the Tier-1 design corpus to
P-001 through P-005. Both wait until the rules have been exercised in ordinary
work; the technical-writer session then takes the rewrites (owner ruling,
2026-09-01).

### Owner action outside this repo

The methodology's Portfolio register still records this project's earlier pin.
Refreshing it needs a change in `majodali/methodology`, which this repo cannot
make. Coordination item C1 in the adoption plan already covers portfolio rows.

## 2026-08 — B-121 C7 closes the arc: the in-place rule, and one delta left open on purpose

The carrier arc is complete. Every completion count is zero — `primary`,
`isCarrier`, `CarrierStructure`, `withMetadata`, `dataOf`.

**The in-place rule is stated where the carve-outs live**, having been an idiom
in two places and a rule in none. `structure.ts` carries it beside the D22
immutable-bit carve-outs — *write in place only while the value is provably
unshared; after it escapes, derive* — together with the measurement it follows
from: 19,817 of 59,027 attachments target an already-stamped object, so a
post-escape write would overwrite the first stamp at every position holding
that value. `writeShape` now cites it as the rule's second clause rather than
as an exception, since all 24 of its call sites stamp a fresh Context before it
escapes.

**§10 is retired in place rather than renumbered.** The plan said the entry
"leaves the spine", and in substance it has. But section numbers are stable
identifiers here — §19b and §33b exist precisely because entries are not
reflowed — and other entries cite them, so renumbering forty entries to remove
one buys nothing. The marker records what the carrier was, why it went, what
went with it, and what the deletion taught, which is what a reader of a concept
spine wants from a retired entry.

**§11 (data plane) lost the distinction that was the carrier's shadow.** It had
described two consumers with different interfaces: from inside the language a
value simply is its data, while the host could see the wrapper and needed
`dataOf` to see past it. That split was never a property of the plane. With the
wrapper gone they are one view. The rule that survives is the one that mattered
— primitives receive FULL values, and an impl that stripped its arguments would
drop every field they carry.

**One delta is left OPEN on purpose**, against this plan's pattern of closing
what it touches. §11 now names a plane with no reader at all, which runs
against B-128's "police the planes with interfaces". The argument for it is in
the entry — no projection remains, so an accessor would advertise a boundary
that does not exist — but it was settled inside a deletion chunk that was not
weighing enforcement. Marking it closed would hide a decision from the work
most likely to want to revisit it.

**Spine delta 51 closes as CORRECTED, not as delivered.** It read
"`withMetadata` is four operations under one name". It was one. The D48
write-up's sentence proposing four names is amended in place rather than left
standing, because a ruling half-withdrawn should say so.

Suite **1202/1202**, typecheck clean, doc-ref lint clean.

## 2026-08 — B-121 C5: `dataOf` is deleted, 849 call sites with it

The data-plane peel is gone — definition, `slots.ts` re-export, every import
specifier, and **849 calls across 32 files**. The retired-name boundary lint,
which already forbade `primaryOf`, now forbids both spellings.

**Why 849 sites in one pass was safe, which is not the argument C2 could make.**
After C4, `dataOf`'s entire body was `return v`. It was *provably the identity
function*, so removing a call cannot change runtime behaviour whatever the call
site does. Only the static types move, and every way they can move is a
typecheck error rather than a silent one. C2's risk was the exact opposite:
checks that stopped firing without saying so.

**Three classes the type shift surfaced, all caught by `tsc`:**

*Precedence, 2 sites.* `dataOf(a ?? b) as BitsValue` becomes `a ?? b as
BitsValue`, which binds the cast to `b` alone. Removing a call wrapper re-binds
a following `as`. Found by re-scanning HEAD for the shape — *a call whose
argument holds a top-level low-precedence operator and which is followed by
`.`, `[` or `as`* — rather than by waiting for the compiler. It reported
exactly two, both already known, which bounded the class instead of leaving it
open.

*Inference barrier, 4 sites.* `dataOf`'s declared `Value` return was breaking a
control-flow cycle in `walkForWhen`: narrowing `cur` inside the loop depends on
`cur = elseFn.body`, which depends on `args`, which depends on the narrowed
`cur`. TS7022 once the barrier went. Fixed by annotating what the peel implied.

*Self-assignment, 1 site.* `cur = dataOf(cur)` became `cur = cur`.

**Two assertions the deletion disarmed — the C4 lesson, this time
self-inflicted.** `eq(dataOf(p) === p, …)` reduces to `eq(p === p, …)`: a line
that reads like a check and tests nothing. The mechanical transform created
them rather than merely failing to notice old ones. Both retired — what they
asserted (this value is not wrapped) is structural truth now, and the
behavioural line beside each already carries it.

**One tension recorded rather than resolved.** Deleting the data-plane accessor
runs against B-128's "police the planes with interfaces": the data plane loses
its named reader. The counter is that there is no projection left to name — a
value's data IS the value — so an identity function would advertise a boundary
that does not exist. Worth revisiting when B-128 designs the enforcement, since
that work may want the accessor back for reasons this chunk did not weigh.

Suite **1202/1202**, typecheck clean.

## 2026-08 — B-121 C6: the factories take metadata, and "four operations" turns out to be one

`makeBits`, `makeInt`, `makeFloat`, `makeExpr` and `makeSymbol` now take an
optional `meta`, and the **12** create-then-attach sites collapse into one
construction — **PE Rule 1 first**, on the path that allocates 101,611
Expressions. The guarantee is a lifecycle one (D48(c)): there is no window in
which a value exists without what it must carry. Skipping the intermediate
allocation is a consequence, not the reason. The parameter is optional because
Allegretto defines no fields (R6/R11), and it is always declared on the object
either way, per the stable-hidden-class convention.

**The chunk delivered §3.2 rather than its own row**, which predated the
maintainer's correction. The plan had classified 45 `withMetadata` call sites
into four patterns and proposed four names. Asked what distinguishes derive,
map and stamp in their *logic* rather than their purpose, the answer was
nothing: all three are `(datum, metadata) → value`, differing only in where the
two arguments come from.

**The ten derive sites became stamps by deleting a word.** `withMeta(dataOf(v),
m)` differed from `withMeta(v, m)` only while `dataOf` peeled a carrier. That
is the concrete evidence for the correction — derive was never an operation, it
was stamp seen through the peel, and `mergeOverMeta`'s two exits collapsed to
one line for the same reason. Naming the patterns separately would have been
B-111's finding in mirror image: several concepts under one word there, one
concept under several here.

**`withMetadata` is renamed `withMeta`**, joining `carryMeta`, `cloneMeta`,
`metaOf` and `metaReadRaw`. The completion test asked for that count to reach
zero and it does — but by rename, not by the decomposition the test was written
to expect. Recorded in the plan so a green count does not imply a
decomposition that did not happen. Consistency with the family is the only
argument for the change; it is churn otherwise.

**What was deliberately not added**: a name for each of the ~24 remaining stamp
sites. That vocabulary would describe where arguments come from rather than
what the code does. `carryMeta` survives as the one named pattern and earns it
on a hazard argument — the map case is two calls and the second is forgettable,
the same convention-only obligation as the TailCall sentinel — not a logical
one.

`docs/design/allegretto/structures.md` is marked superseded where it describes
the carrier; the prose rewrite is C7.

Suite **1202/1202**, typecheck clean.

## 2026-08 — B-121 C4: the carrier surface is deleted, and W2/W3 follow the plane instead of the representation

`primary`, `isCarrier`, `newCarrierStructure`, the `CarrierStructure` type, and
the W1/W5 invariants are gone. `dataOf` is now literally `return v` and waits
for C5, which deletes it and its ~900 call sites as its own chunk.

**The carrier was already gone before C4 began.** `newCarrierStructure` had no
callers — the `types.ts` import was unused — and instrumenting the factory and
running the full suite recorded **zero carriers constructed across 1200 tests**.
Every deletion here removed dead code rather than changing behaviour, which is
what made a single pass safe.

**The review §6 ruling 3 required found a live regression, which is the point
of having had the rule.** W2 and W3 were checked inside the boundary walker's
carrier branch — the only place metadata could be found on a non-Structure
value. C2 stopped constructing carriers, so that branch went dead and silently
took both checks with it. Measured on the corpus walk: **564 of 2034**
metadata-bearing values reached had their metadata inspected by nothing, and
**W2 had no coverage at all**. A walk over nothing still passes, so the gate
could not see it — the same silent-failure shape as C2's six sites, in the
mechanism meant to catch them. Both checks now key on `meta` being present
rather than on kind, which is what they were always about; the corpus inspects
**3062** values instead of 1470.

**Retired, each reviewed individually.** W1 (carrier non-nesting) and W5
(role-transparency) both described two roles sharing one class; with one role
left, neither has a subject. W1's successor property — attaching metadata never
nests — is asserted behaviourally in C2's test as an idempotent `dataOf` peel.
W4 lost its carrier arm and kept its Context arm.

**One test is worth recording.** `types-battery.ts` asserted
`getType(result) !== null || result.primary === undefined`. Deleting the field
makes the right disjunct permanently true, which would have turned a real check
into an unconditional pass — a test that stops testing rather than failing.
The disjunct was dropped, strengthening it to what its name claims. Deleting a
field can silently disarm any assertion that merely mentions it.

**The deletion itself was uniform.** 46 `.primary` reads across twelve files
were almost all one shape — a dead tree-walk arm, one per walker — plus the
peel inside `dataOf`, `isResolved` and `asStructure`. Every `CarrierStructure`
cast was a route to `.meta`, which C1 had already put on all seven kinds, so
the casts dropped rather than moved.

Suite **1202/1202**, typecheck clean.

## 2026-08 — B-121 C2 lands: metadata rides every kind, and the carrier stops being created

`withMetadata` now attaches to a **per-kind clone** — a typed `42` is a `Bits`
carrying a `type` field, not an eleven-field `Structure` wrapping one. This is
D48(b) implemented. `dataOf` still compiles and returns its argument, so the
read side has not moved; C5 deletes it.

**Three gated steps, after a first attempt was backed out at the gate.** Steps
1 (the 14 kind-test fixes) and 2 (`carryMeta` at the seven clone sites) landed
earlier and were behaviour-neutral while carriers still existed. This entry
covers step 3, the switch itself.

**Two classes of defect the survey could not see**, each found by instrumenting
the failing guard and reading the call sites it recorded — one run per class,
no iterating the suite.

*`dataOf` was doing double duty*: peeling the carrier and, as a side effect,
**stripping metadata**, because a carrier's inner value held none. Five sites
used it to reset a value before re-stamping a type, then tripped `withType`'s
shape guard when the old type came forward. All five mean "replace", and
`withTypeReplacing` already exists: `typed_float_impl` and the four built-in
constructors.

*Six sites asked "does this carry metadata?" without naming a kind*, so the
survey's `ValueKind.Structure` regex could not match them — and each silently
disabled a check rather than throwing. `f(s: String) => s; f(42)` stopped
rejecting, because `isCarrier(currentFnRaw)` gated the entire call-site block
including `checkArgType`. A failing `proven` clause downgraded to an info
"skipped" notification, because `checkProvenClauses` read the function's type
only off a Structure. `effects` stopped unioning, because only the `Structure`
case of `evaluate` merged an outer value's metadata over what it evaluated to.
Full table in `docs/plans/metadata-on-values.md` §5.1c.

**One of the six was not a stand-in.** `unifyTypes` used `isCarrier` to
separate a *value carrying a type* from a *type Context*, whose `getType`
reports its meta-type — a real distinction that survives C2 and was restated
directly rather than deleted. Classifying by what a guard DOES, not how it is
written, is what caught this; the same rule caught `totality.ts` in step 1.

**The blocking question is answered and the third pinning test is rewritten.**
Per the maintainer's ruling — *behavioural assertions are gold, structural
tests are lead* — "typed scalars are transparent structures" is now "a typed
scalar is one value — data plus metadata, never nested", asserting an
idempotent `dataOf` peel where it walked `.primary`.

Suite **1202/1202**, typecheck clean.

## 2026-08 — B-121 C2 steps 1 and 2 land; step 3 finds a class the survey could not see

C2 re-attempted in three gated steps, which worked far better than one change.
**Steps 1 and 2 are landed and green**; only the attachment switch is
outstanding, and it is now blocked on a question rather than on defects.

**Step 1 — the 14 kind-test fixes**, applied *while carriers still exist*, so
each is behaviour-neutral today and load-bearing after. Most needed the guard
**deleted** rather than replaced: the metadata accessors are total, so the kind
test was a pre-C1 necessity that had become redundant.

One site was mis-classified, and it is the instructive one. `totality.ts:336`'s
guard was doing **two** jobs — gating a metadata read *and* selecting a code
path, since its branch ended in `return null` and the `Param` branch was the
alternative. Deleting it wholesale made every Param subject return null and
silently disabled exhaustiveness checking. That refines the survey's rule:
classify what the code does, and **a guard may be doing more than one thing**.
(The survey said 15 sites; the true count is 14 — one re-classified on reading.)

**Step 2 — `carryMeta` at the seven clone sites.** It lives in `slots.ts`, not
`types.ts`: the boundary lint flagged `.meta` access outside the accessor
layer, correctly, and moving the helper beside `cloneMeta` is the right home
anyway — better than widening the `allowedFiles` exemption, which would have
exempted `types.ts` from the dunder patterns too.

**Step 3 found a fourth class the survey missed by construction.** The survey
classified `kind === Structure` tests; this one is invisible to that.
**`dataOf` was doing double duty** — peeling the carrier *and*, as a side
effect, **stripping metadata**, because a carrier's inner value held none. Now
`dataOf` is the identity and strips nothing, so every site that used it to
RESET a value before re-stamping carries the old type forward and trips
`withType`'s shape guard. Five call sites, all saying "stamp" where they mean
"replace" — `typed_float_impl` and the four built-in constructors — and
`withTypeReplacing` already exists for exactly this.

**What blocks step 3 is a question, not a defect.**
`types-construction.ts:290` — *"error: creates error MultiValue"* — asserts
`result.kind === ValueKind.Structure` for an error value. C2 deliberately
makes that a Bits, so the assertion is not wrong; it is **about the thing being
changed**. PROCESS §6 makes that a discussion, and the same question likely
covers sibling assertions. Also outstanding: generic type variables, three
checks that stop firing (one cause, not three), and one shard exiting early.

**Method note, worth more than the fixes.** Each class was enumerated in ONE
instrumented run — instrument the failing guard, record the call site, read the
list — rather than found by iterating the suite. Three classes, three runs, no
guessing.

Suite **1200/1200** with steps 1 and 2 landed.

## 2026-08 — The C2 survey: 182 sites, 15 that break

Run before re-attempting C2, to convert the unknown failure tail into a list.

**182** comparison sites against `ValueKind.Structure` in `src/`. Classified by
what each branch DOES rather than how the test is written, because the syntax
carries no information — a site is dangerous only where `kind === Structure`
stands in for *"carries metadata"*.

| | |
|---|---|
| branch never touches the metadata plane — composite tests | **144** |
| risk set | **38** |
| …of which the subject is definitionally a TYPE (a type IS a Structure) | 23 |
| **sites that actually break** | **15** |

**The survey validates itself.** It independently flags all three sites the
first C2 attempt found by trial, and it explains the failures that attempt saw
but had not traced: `formatValue` (`primitives.ts:92`) is why strings printed
as `Bits(24, 0x736579)`; viral-field propagation (`evaluator.ts:259`, `503`) is
*"E1 equality: errors stay viral through `=='"*; and the error-carrying `if`
condition (`primitives.ts:576`) is `provable-demo.alg`.

**The fix is smaller than the count.** The metadata accessors are already
total — `metaOf` answers an empty map, `metaReadRaw` answers `undefined` — so
at most of the 15 the kind test is not a guard needing replacement but a
**pre-C1 necessity that is now redundant**, and the fix is to delete it. The
rest ask a real question and get `metaReadRaw(v, "type") !== undefined`.

**One site is also a plane violation.** `totality.ts:173` detects a carrier by
reading `(v as any).primary` — through an `any` cast, so the boundary lint
cannot see it. It dies with the carrier regardless, but it belongs on B-104's
ratchet rather than being discovered by C2.

**Method note.** This is what §2's four probes should have been. All four were
type-level and all came back clean; one classification pass over behaviour
found the whole set. The rule: *classify what the code does at each site, not
what it looks like.*

Documentation only. Suite unchanged at **1200/1200**.

## 2026-08 — `param.owner`'s identity is read nowhere: the C2 blocker dissolves

Maintainer pushed back on the clone→origin back-link C2 proposed, and asked
what prevents pointing each `param.owner` at the clone. Answering it properly
removed the question instead of settling it.

**Why pointing `owner` at the clone is not free.** The params array is SHARED
between a function and its metadata clone, so mutating `p.owner` re-points the
ORIGINAL's params too — which the codebase already calls out in two places:
*"CRITICAL: clone params so mutating p.owner doesn't corrupt the original"*
(`modules.ts:83`) and *"mutating p.owner affects every previous substitution
result"* (`evaluator.ts:770`). To do it safely you must clone the params, and
then the body still holds references to the OLD Param objects, so you must
rewrite the body as well. Nothing prevents it; it costs a full body walk per
attachment.

**The third option, which is one line.** The test `param.owner === fn` asks
*"is this Param one of this function's own?"* — which is exactly
`fn.params.includes(param)`. A clone that shares the array owns them; a nested
lambda's params are different objects that are not in it, so nesting still
disambiguates. Verified before proposing: the suite is green with the identity
test replaced by membership, **independently of C2**.

All three functional readers converted — `evaluator.ts` (substitution),
`proven.ts`, `grammar-ext.ts` — behind `ownsParam` in `types.ts`.

**What it retires.** `param.owner`'s IDENTITY is now read nowhere. Its
null-ness still is: the parser collects not-yet-claimed params with
`owner === null`. So the field survives with a much smaller job, and keeping
the back-pointer accurate across clones stops being an obligation — which
retires the hazard both comments above are warning about, and removes the C2
blocker without a back-link.

Suite **1200/1200**, typecheck clean.

## 2026-08 — B-121 C2 attempted and backed out: one idea, three symptoms

C2 was the chunk the plan called risky, and the risk materialised. It is
recorded rather than landed: the working tree is back at the previous commit
and the gate is green at **1200/1200**. Nothing was committed red.

**The root cause is one idea repeated, not a list of sites.** Throughout the
evaluator, *"does this value carry metadata?"* is asked as *"is its kind
`Structure`?"* — true only because attaching metadata WRAPPED a scalar in a
carrier. The moment a typed Bits is a Bits, every such test silently inverts.
It does not fail loudly: the guard stops firing, propagation stops, and the
first visible symptom appears somewhere else.

Three instances, each one line, each with a different symptom:

| the test | what it meant | symptom when it inverted |
|---|---|---|
| `result.kind === Structure` | already typed | a typed method result was re-stamped with the operand's type |
| `evalArgs[0]?.kind === Structure` | the argument carries a type | arithmetic results came back untyped — the first failure was a declared RETURN type not checking |
| `result.kind === Bits` | untyped | `float(x)` returns a Float-typed Bits, re-stamped Int; `withType`'s shape guard refused |

Each fix asks the metadata plane directly, and each is **more correct than the
kind test was** — an untyped record used to take the already-typed branch.

**A second class.** Seven hand-written ComposedFunction clones carry
`genericParams` and `PRESERVED_FN_META_KEYS` but not `meta`, because metadata
used to live on the carrier *wrapping* the function. All seven dropped it
silently. That is §3.2's `carryMeta` case, now demonstrably load-bearing.

**And a correction to a ruling's premise, which was mine.** I told the
maintainer that keeping `param.owner` on the ORIGINAL function was
behaviour-preserving *because `remapParams` already does that*. It is not:
`subst` substitutes a Param only when `param.owner === theFunctionBeingApplied`,
so a metadata clone sharing its params matches nothing and **every function
call residualises**. The ruling stands; it needs `sameComposedFn` at the
comparison sites, through a host-plane back-link from clone to origin.
`remapParams` gets away with sharing params because its result is not what
gets applied.

**The method lesson.** The plan ran four probes before C2 and all four came
back clean — because all four were **type-level**, and the risk was
behavioural. §5.1 said so in words. A probe that cannot fail the way the
change fails is not evidence about that change.

Roughly 20 failures down to 14 with the classes narrowing rather than
multiplying, but the tail was unknown and the gate was red, so the chunk stops
at the gate as PROCESS §3 requires. The next attempt starts from the three
kind-test fixes, `carryMeta` at the seven clone sites, and `sameComposedFn` —
all recorded in the plan §5.1a precisely enough to redo in minutes.

## 2026-08 — C3: the base registers five fields, not eleven

B-109(a) complete. `slots.ts` used to register eleven metadata fields at
module init, including every layer's own — the R6/R11 violation the concept
spine recorded as delta 19.

**The split was decided by running the code, not by reading the layer
diagram.** A field belongs to the base if the concept it serves survives in
Allegretto. `make_error("boom")` and `source of x` both work under `--base`,
so **`error` and `source` are Allegretto's own** and stay. That also corrects
something C1 wrote into `types.ts` — "Allegretto defines no fields" was too
strong. The accurate rule is that the base defines fields for *base concepts*
and must not define the layers'.

**Six moved to their owners**: `type`, `shape` and `discharged` →
`types-std.ts`; `effects` → `effects.ts`; `predicates`, `domain`, `bound` →
`refinements.ts`.

**Three have no owner to move to**, and each is a B-111 finding rather than a
relocation: `knowledge` is a capability whose storage is other fields and
which nothing ever writes; `warnings` is registered `union` and unused;
`exported` was retired at B-097 V1 when visibility became a property of the
Binding. They stay in the base, wrongly, until B-111 says what they are.

**Three findings from doing it, none visible from the plan.**

**`discharged` could not go to `proofs.ts`.** Module init threw at once:
`types-std.ts` acquires the discharged writer at *its* init, and `proofs.ts`
imports `types-std.ts`. Looking at why, `proofs.ts` only reports —
`isFailedProof`, `checkProofs`, `describeFailedProof` — while the origination
site, `makeProof`, is in `types-std.ts`. **The proof kernel lives inside the
type system.** That is a layering smell of B-110's family, and it was
invisible until ownership had to be named.

**Registration by module side effect is a load-order dependency.** It works
here only because `runtime.ts` imports the owners eagerly. An integrity field
registered too late would leave its gate *unarmed* rather than fail loudly —
a worse failure than the one that threw. This is an argument for B-112(d),
registration as an explicit interface with an init step, rather than as a
module side effect. Pinned meanwhile by a boundary test asserting the gate is
armed at evaluation time.

**The boundary lint caught the move dragging debt out of the accessor
layer.** `discharged`'s registration carries `bindingKey: "__discharged"`, and
a dunder string literal outside `slots.ts` is a hard-fail (B-104). Fixed with
`SLOT_KEYS.discharged` — the lint working as designed on a change it had never
seen.

A new boundary test pins the ownership split field by field, so one cannot
drift back into the base without the move being deliberate and visible.

Suite **1200/1200** (one test added), typecheck clean.

## 2026-08 — B-109(b)(c) landed, and `type` finally has an owner

Pulled ahead of B-121's C2 by maintainer ruling, because B-125 found the
`type` field's write capability unclaimed and claimable today.

**`type` is registered by `types-std.ts`** — its owning layer, not the base —
as `{ rule: "computed", integrity: true }`. `channel_register("type", …)` is
now refused, so the capability is held by its owner rather than by the first
asker. `computed` is the honest rule: type propagation happens at annotated
evaluator sites, not through the generic table, and it is non-fabricating,
which D23 requires of an integrity field. Registered at module scope rather
than inside `createTypeSystem()`, because that runs once per evaluation and
registration is one-shot.

This is **B-109(a)'s pattern applied to one field** — the one where the gap
was live. The other ten registrations move at the concept campaign's C3, and
`type` is now the template.

**`source` gained the `integrity: true` it was missing.** It had been sitting
in the hardcoded `INTEGRITY_FIELD_NAMES` list while registered without the
flag — two sources of truth holding different beliefs about one field, which
was B-109(c) exactly. **`assertNotIntegrityKey` now reads the registry** and
both hardcoded sets are deleted.

**A finding the fix depended on, and the reason it is not a one-line change.**
The old guard checked **bare field names**, which conflated two planes. An
object literal writes the **binding** plane and cannot originate a metadata
field at all — `{type: "widget"}` gives the record a `type` slot while
`type of` it still answers `Object`. So the bare-name check defended nothing,
and it cost users two ordinary field names: `{discharged: 1}` and
`{source: 1}` were **refused outright** in a record literal. Marking `type`
integrity under the old guard would have added `type` to that list — breaking
a very common record shape.

The guard now checks binding-plane **storage** keys (`__discharged`), derived
from the registry, which is a real origination path. Verified in both
directions: `{type: …, source: …, discharged: …}` is accepted, and
`{__discharged: 1}` is still refused.

**A loosening, stated rather than slipped in**: `{discharged: 1}` and
`{source: 1}` used to be errors and are now ordinary records. No test pinned
the old refusal — the forgery tests pin the `__discharged` form — so nothing
was weakened, but it is user-visible, and *forgery G* now pins the new
behaviour in both directions along with the three capability refusals.

Suite **1199/1199**, typecheck clean.

## 2026-08 — B-125: `mv_set` deleted, three tests rebuilt, and a bigger defect behind it

`mv_set` is gone — the primitive that wrote any non-integrity metadata field
with no capability, making `mv_set(5, "type", String)` a type-forgery from
ordinary user code. Verified closed: the two probes that previously printed
garbage through `String` and `Int` annotations now residualise.

**The three tests, rebuilt.** Two used `mv_set` as the attacker's tool against
an integrity field, and their property became **unfalsifiable** once the path
was gone — an impossible operation cannot be tested for refusal. Each now
asserts the stronger form: *there is no path*, rather than *one path is
refused*. The third used it **benignly**, to show that writing metadata yields
a new value and leaves the original proof untouched; that is copy-on-attach
(D22), unrelated to the gate, and it now runs through a properly minted writer
— a better test, because it exercises the real capability surface instead of
the legacy bypass.

**A new boundary test, *forgery G*,** pins what the deletion buys, so that
reintroducing an unguarded write fails there rather than silently.

**And the correction that matters: deleting `mv_set` closed the demonstrated
exploit, not the underlying defect.** `type` — the field carrying 99.4% of all
metadata, and the one the type system dispatches on — **is not registered at
all.** The base registers eleven fields; `type` is not among them, it has no
owner, and it is absent from the integrity set. Under D23/D24 the first
registrant holds the writer, so **the type field's write capability is
unclaimed**.

**The decisive evidence arrived by accident.** A first version of forgery G
asserted the gap by running `channel_register("type", "viral")`. It **broke six
unrelated tests** — refinement knowledge across a function boundary, the
knowledge-bounds matrix, the conformance split, the kind tower, carrier
transparency, and the `basics.alg` baseline. Registering `type` re-rules its
propagation for the whole **process**: one Allegro program can change how types
propagate for everything evaluated afterwards. That is a larger defect than the
forgeable read. Forgery G therefore asserts through the registry —
`metaFieldSpec("type") === undefined` — rather than by attempting the
registration, and says why in the test itself.

What is *not* established: whether one program can exploit this against itself
end to end. Probes through the writer path residualised rather than computing a
wrong answer, apparently because the chain stays unresolved rather than because
of any guard. Recorded as unknown rather than claimed either way.

**The fix belongs to B-109** — which already found that the base registers the
layers' fields and that integrity is enforced by a hardcoded list disagreeing
with the registry. This is its sharpest instance, and the remedy is the concept
campaign's C3: registration moves to the owning layers, and the type system
registers `type` with integrity at layer init.

**One more instance for B-117**, found while probing: a program calling an
**undefined function** verifies clean. `x = no_such_function(1)` residualises —
correct under R2 — and `verify` reports "Verdict (verified)" with a clean
assumption ledger, while `inspect` on the same program reports
`unresolved refs: no_such_function`. The information exists and does not reach
the verdict, which is B-117's thesis and B-057's.

Suite **1199/1199** (one test added), typecheck clean.

## 2026-08 — Why the suite missed two soundness holes, and what would catch them

Follow-up to B-123. The two holes are **one class of defect**: a guarded
operation reachable by a second, unguarded path. `mv_set` reached the metadata
write without the capability check; `channel_read` reached the `source` field
without the observe guard `component_get` enforces. Both were found by reading
the surface while renaming it, not by testing.

**The precise reason testing missed them.** The forgery battery enumerates
**attacks** — `discharged`, `source` — not the **protected surface**. It
asserts "this attack is refused", so a field nobody thought to attack (`type`)
was never asked about. A hand-written attack list finds only the attacks
someone imagined.

**The fix has the shape of a mechanism the project already trusts.** Both
sides are enumerable from data the codebase already holds: the guards are few,
and the paths reaching them are the registered primitives. So the test becomes
a **cross-product** rather than a list — for every guarded operation × every
path that reaches it, assert the guard fires — with a newly added path failing
the suite until it is reviewed. That is `boundary-baseline.json`'s ratchet,
applied to capability instead of to lint patterns. Filed as **B-124**, with
the guard × path table itself as the first deliverable, before any generated
test: write down what is there, and the gaps are visible without a test having
to find them.

**Scope discipline, stated rather than assumed.** B-124 is deliberately not an
open-ended soundness review. Both known holes are instances of one enumerable
class, and an unbounded review would produce a document rather than a fix.
And the limit is recorded so the audit is not oversold: **a suite refutes
soundness, it never establishes it.** The cross-product moves the claim from
"we tested the attacks we thought of" to "we tested every combination the
registries admit" — bounded and checkable, still not a proof. The project's
own thesis names the end state: the property stated in Allegro and discharged.

**`mv_set` is ruled for deletion** (maintainer), and its three test call sites
divide two ways — filed as **B-125**. Two of them (`equality-laws.ts:750`,
`boundary-tests.ts:859`) use it as the attacker's tool against an integrity
field; those properties survive and become true **by construction**, since
with `mv_set` gone the only user-reachable write is a registered writer and
re-registering an existing field is refused. They become unfalsifiable as
written — an impossible operation cannot be tested for refusal — so each is
replaced by the assertion that no path exists. The third
(`boundary-tests.ts:842`) uses `mv_set` **benignly**, to show that writing
metadata produces a new value and leaves the original proof untouched; that
property is copy-on-attach (D22), is unrelated to the gate, and gets rewritten
against a properly minted writer — a better test than the original, because it
exercises the real surface rather than the legacy bypass.

Documentation only; no `src/` changes. Suite unchanged at **1198/1198**.

## 2026-08 — Base-surface review: two unguarded metadata paths (B-123)

C1 stopped at the ten registered primitives carrying the old
`channel`/`component` vocabulary, because renaming a primitive is a language
change. Reviewing each one for the rename decision turned up two soundness
holes and five primitives a ratified decision already said to delete.

**`mv_set` forges the `type` field from ordinary user code.** It writes any
non-integrity metadata field with no writer capability —
`assertNotIntegrityKey` blocks only `discharged` and `source`, so `type` is
writable by anyone. Verified end to end:

- `mv_set(5, "type", String)` succeeds, and `type of` it answers `String`
- `f(s: String) => s` **accepts** it and prints the bits of `5` as text
- `g(n: Int) => n + 1` applied to `mv_set("hello", "type", Int)` returns
  **478560413033** — the bytes of `"hello"`, plus one

That contradicts D23 (writes are capability-gated) and D28, which names
`type` as owned by the type-system extension. Annotation checking is defeated,
and the failure is garbage rather than an error.

**`channel_read` bypasses the D47(e) observe guard.** `component_get` returns
`none` for the `source` field precisely so the observe effect cannot be
laundered around; `channel_read` has no such check. Verified:
`channel_read(x, "source") == none` is **false** while
`component_get(x, "source")` is `none`. Two readers of one plane, one guarded
and one not — and the unguarded one has zero uses anywhere.

**D28's subsumption never ran.** It ruled `mv_new`/`mv_primary`/`mv_get`/
`mv_set`/`mv_components` and `component_get` subsumed into `channel_read` /
channel writers / `channel_list`; the `*_attach` half landed and this half did
not. Two of them stop meaning anything under D48(b) — `mv_new` builds a
carrier with no metadata, `mv_primary` is `dataOf` — and two are worse-behaved
duplicates: `mv_get` throws where `channel_read` returns `none`,
`mv_components` returns an `id`-Expression where `channel_list` returns a
typed array.

**Usage, measured**: none of the ten appears in `lib/`, `tests/*.alg`,
`demos/`, `website/`, `pcp/` or `bench/`. `component_get` is reached only as
the lowering target of `Y of x`, so renaming it is invisible to users. Five of
the ten have zero suite references as well. No public-surface exposure —
these names appear only in `docs/design/`, `docs/decisions.md` and the
untracked `web/dist` bundle.

**`mv_set` is both the hole and the test of the hole**: its only five suite
references are forgery-attack tests proving the *integrity* gate holds.
Deleting it removes the surface those tests exercise, so they need rewriting
against whatever write path survives — the same individual review B-121's
ruling 3 gives W1/W5.

Filed as **B-123**. Documentation only; no `src/` changes. Suite unchanged at
**1198/1198**.

## 2026-08 — B-121 C1: the metadata vocabulary, and the field on every kind

First chunk of `docs/plans/metadata-on-values.md`. Nothing writes the new
field yet; the readers already read it, so no behaviour changes.

**Vocabulary, per the maintainer ruling.** The plane is **metadata**, the data
attached to a value is **meta**, metadata has **fields** which are registered,
and a **channel** is a higher-level system capability that uses metadata
fields. Examining every `component` and `channel` identifier gave a clean
answer: **today every registry entry is a metadata field, so the host-side
rename is total.** No channel-level mechanism exists yet — B-111 introduces
one and takes the word back. That also settles **B-111's naming half**,
leaving it structural work only.

**430 renames across 28 files.** `channelReadRaw` → `metaReadRaw` (94),
`components` → `meta` (122), `componentsView` → `metaOf` (49),
`cloneComponents` → `cloneMeta` (35), `registerChannel` → `registerMetaField`
(16), and 28 more, plus the registry's own labels (`"mv-component"` →
`"metadata-field"` on 13 rows; the `"channel"` disposition on 14).

**`Metadata` and `MetadataBearing` are declared, and all seven kinds extend
them.** `meta` is optional because **Allegretto defines no fields at all** —
the base owns the mechanism, layers own the fields (R6/R11) — so under
`--base` a value legitimately carries nothing. Every factory sets it
explicitly, per the stable-hidden-class convention `types.ts` already states
on `makeParam`.

**A scope boundary, stated rather than crossed.** Six of the names carrying
the old vocabulary are **registered Allegro primitives** — `channel_register`,
`channel_read`, `channel_list`, `channel_attenuate`, `component_get`,
`mv_components` — named in ratified decisions D23/D24/D27/D28 and in
`language-reference.md`. Renaming those is a language change, not a code
rename, and it needs its own decision and the website loop. C1 did the host
side only. (The `mv_*` primitives are also D46 residue in the language
surface, which C9 did not reach.)

**Two things the chunk turned up.**

The boundary lint that forbids direct access to the metadata storage keyed on
`.components`, a distinctive name; `.meta` is not. It now fires on
`import.meta` — a JS language construct — so the pattern excludes it
explicitly. The general lesson is worth keeping: **a lint keyed on a
distinctive name gets less precise when the name becomes a common word.**

And `grammar2/types.ts` had its own `meta` field: declared on two grammar
records, initialized in both constructors, and **read nowhere**. Renamed
`grammarMeta` to clear the collision, and recorded as a **second instance** of
B-107(d)'s pattern — `ParamValue.predicates` is the first. Two instances in
different subsystems make it a pattern rather than an oddity: a reserved slot
with no reader is indistinguishable from dead code, and the project has no
rule about it.

**Correction to the plan, from a maintainer question.** §3.2 claimed four
operations — create, derive, map, stamp. Asked what separates the last three
in their *logic* rather than their purpose, the answer is nothing: all three
are `(datum, metadata) → value`, differing only in where the two arguments
come from. **Derive disappears entirely** once carriers are gone, because
`dataOf` becomes the identity. The surface is one operation plus two
conveniences — construction-with-metadata, which buys a lifecycle guarantee,
and `carryMeta`, which exists because the map case is spelled as two calls and
omitting the second silently drops metadata. The original was an
over-decomposition, and the mirror image of B-111's finding.

Suite **1198/1198**, typecheck clean, doc-ref-lint clean.

## 2026-08 — B-121 plan: delete the carrier, build values with their metadata

`docs/plans/metadata-on-values.md`, draft, chunks C1–C7. D48(b)(c) settled
the *whether*; this is the *how*, and it is written from four probes rather
than from reasoning about the code.

**The probes, each one a risk the plan would otherwise have hedged against:**

- Retype `withMetadata` from `StructureValue` to `Value` and typecheck →
  **0 errors.** Nothing in the codebase depends on attaching metadata
  producing a Structure. The step that looked riskiest is type-safe.
- `newCarrierStructure` has **2 callers, both inside `withMetadata`** — so
  carriers are constructed in exactly one function and can be eliminated
  atomically rather than hunted.
- The evaluator's carrier arm is `if (!isCarrier(value)) return value;` then
  *evaluate the primary and re-wrap*. It is a **hand-written dispatch to the
  inner kind's behaviour**, which the new representation performs by
  construction. Three such arms exist and all three become dead.
- **185** `kind === / !== ValueKind.Structure` comparisons — the real risk,
  and it is behavioural rather than type-level.

**The one thing that must move rather than vanish** is the re-wrap. Today
only carriers get "evaluate the inner value, then carry the metadata onto the
result"; afterwards every kind needs it. Doing it once in `evaluate` is one
place instead of three, and C3 exists for that alone.

**The risk is stated in the direction it actually runs.** A site meaning "is
this composite?" is currently *wrong about carriers* and is defended by
peeling with `dataOf` first — those get more correct. The danger is the
inverse: a site relying on a typed scalar answering `Structure`. The plan
does not claim to have found them all by reading, because it has not; the
suite is the oracle and C2 is where they surface.

**And what the plan refuses to claim.** It is not a performance arc.
Attachment count is unchanged; what changes is *what* is allocated — a
same-kind clone instead of an eleven-field `Structure` — and the metadata
`Map` is **not** removed. The justification is R7 and the measured fact that
74% of all structures existed to work around a missing field.

Four rulings requested at §6: the names (which should be chosen beside
B-111's field/channel vocabulary, landing at C1 of the concept campaign);
what to do about metadata on an interned Symbol (measured at zero —
recommend asserting, so a silent identity break becomes a loud one); whether
retiring W1/W5 counts as a PROCESS §6 test weakening when their subject
ceases to exist; and whether the ~903-site `dataOf` deletion is its own
chunk (recommended) or folded in.

Documentation only. Suite unchanged at **1198/1198**.

## 2026-08 — B-122: the constant, hoisted — 17,169 allocations, exactly as predicted

The fix the investigation pointed at, landed. `wrapAsUntypedFunction` is now
memoized per primitive, and the result matches the prediction to the unit:

| | before | after |
|---|---|---|
| **carriers** | 56,123 | **38,954** |
| records / dense | 14,704 / 1,864 | unchanged |
| **total structures** | 72,691 | **55,522 (−23.6%)** |

17,169 removed — precisely the repeat count the memo-key measurement
predicted. That the model and the outcome agree exactly is worth recording
on its own: it is why the same investigation could rule *against* the general
content-keyed memo with confidence rather than by taste.

**Memoized only for `PrimitiveFunction`, where determinism is provable rather
than argued.** A PrimitiveFunction has no `primary` (so `dataOf` is identity)
and no `components` (so `cloneComponents` is empty), and `UntypedFunctionType`
is a module-level const — so the result is exactly
`withMetadata(fn, {type: UntypedFunctionType})` for the life of the process.
Every other input takes the unmemoized path, because a Structure's components
can still be populated during construction and a cache must not rest on a
claim about all possible inputs. A `WeakMap` keyed on the primitive: ~177
entries, collected with their keys, no content key to build.

**The test pins the property, not the mechanism.** One half asserts the same
primitive answers the same wrapper; the other asserts that **two independent
evaluations resolve `print` to the same object** — which is what makes the
saving scale with scopes and modules instead of being per-call, and which
would still be the right assertion under B-121's representation.

Baseline note added to B-121: its ruling cites 56,123 carriers at 74% of
structures; the live figures are now 38,954 and 70.2%. The ruling rests on
the shape, which is unchanged — **carriers still outnumber the Bits values
they wrap** (38,954 vs 35,060).

Suite **1198/1198** (one test added), typecheck clean.

## 2026-08 — The memoization investigation: don't build the memo

Ordered first by the maintainer, ahead of B-121. The answer is **no memo** —
and the reason is a better finding than a cache would have been.

**Keying every attachment by `(datum identity, field names + field-value
identities)`** over the 50-file corpus: **19,070 of 59,027 attachments
(32.3%) are exact repeats**. They are not spread across the system.
**17,169 of them — 90% — are one kind**: PrimitiveFunction, repeating at
**66.4%**. Bits repeat 5.8%; Structure and Param, 0%.

**One function accounts for it.** `wrapAsUntypedFunction(prim)` is
`dataOf(fn)` + `cloneComponents(fn)` + `set("type", UntypedFunctionType)` —
for a bare registry primitive that is deterministic: same object, same
constant type, same result. It is called from **two** Layer-1 builders that
each iterate every primitive (`runtime.ts:148`, the resolution map;
`runtime.ts:743`, the primitive scope layer), and again on every module load.
Single-process: `tests/arrays.alg` → **354 calls over 177 distinct
primitives**; `tests/modules.alg` → **708 over the same 177**.

So it is not a memoization opportunity. It is a **loop-invariant constant
rebuilt in a loop**, and the fix is D48(c) — build the typed primitive where
the primitive is built, once, and let both builders reference it. No content
key, no ~40,000-entry table, no values held alive by a cache. Sharing one
wrapper is safe by an argument the code already depends on: the *untyped*
branch of both builders already binds the same singleton into every scope,
visibility lives on the Binding rather than the value (D42/V-R4), and the
wrapper is immutable.

**And the measurement argues against the general mechanism as clearly as it
argues for the specific fix.** After the hoist the residue is **1,901
repeats — 3.2% of attachments**. A content-keyed memo would exist to avoid
3% of allocations while holding 40,000 values alive.

Filed as **B-122**, independent of B-120/B-121 and surviving both unchanged.
Also recorded: **`param.owner` continues to represent the original function**
(maintainer ruling), closing the question B-121(e) left open.

Documentation only — no `src/` changes. Suite unchanged at **1197/1197**.

## 2026-08 — B-108 ruled: the composite, and the question was one level too high

**D48**, minted. B-108 asked whether unifying MultiValue and Context actually
simplified anything — a doubt its own author had carried for years and could
not resolve, because nothing recorded what the alternatives were or which
criterion selected one. It now has an answer, and the answer has a shape
worth stating: **yes at the specification level, no at the implementation
level, and the question could not be answered while those were fused.**

**SC-5 is upheld.** One composite kind is a win under R1 and the review did
not disturb it. What the review found is that the cost was pushed downward:
kinds went 2 → 1 while *configurations* went 2 → 4, and 74% of every
structure allocated became the configuration that exists only to hold one
metadata field. That is exactly the confusion Part 0 exists to prevent, and
the pilot's own central decision was the case that proved it.

### The rulings

- **(a) IC-2 → option E.** The composite becomes a **sequence of
  optionally-keyed entries** — one thing that is both map and list. → **B-120**
- **(b) IC-3 → the alternative.** Metadata becomes a `meta` **field on every
  representation kind**, deleting the carrier, `primary`, `isCarrier`, W1 and
  the `dataOf` indirection. → **B-121**
- **(c) Construction takes metadata.** Factories gain a metadata parameter,
  and the four operations currently sharing the name `withMetadata` — create,
  derive, map, stamp — get four names. → **B-121**
- **(d) IC-1 dissolves** rather than being decided: (a) and (b) delete the
  roles an explicit tag would have tagged. B-108's premise that the three
  could not be judged separately proved itself — ruling IC-1 first would have
  built a discriminant for configurations that are being removed.

### The measurements, because two of them overturned the reasoning

50-file corpus, instrumented through the real CLI.

| | |
|---|---|
| Value allocations | 240,820 — of which **75,595 Structures**, and **56,123 (74%) carriers** |
| Carriers vs Bits values | **56,123 vs 35,060** — more carriers than the values they wrap |
| Metadata fields per carrier | mean **1.0**; **98.5% hold exactly one**; 99.4% of it `type` |
| Slots per data structure | mean **4.6**; 97% ≤ 8; modal size **2** |
| Scope objects, ever | **227** (mean 70 bindings, max 177 — the prelude) |
| `scopeLookup` vs `dataOf` calls | **10,309** vs **453,199** (40% really unwrap) |
| Attachments targeting an already-attached object | **19,817 of 59,027 — 33.6%** |

**The O(n) objection was about the wrong operation.** Name lookup — the cost
that ruled out a sequence-first composite for years — happens 10,309 times;
the carrier indirection happens 453,199 times. A `Map` was put on every
composite to make the rare operation fast and the common one was paid for
with an extra object per value.

**And the O(1) requirement belongs to one role.** Data structures average 4.6
slots, where a `Map` is overhead; every large by-name lookup is in a **scope**,
and there are 227 of those in the whole corpus. Scopes are host-plane
machinery, not data — so the indexing requirement that shaped the entire
composite comes from the one role that is not a value. That is what selects E
over B: a scope keeps an index, and the index sits *below* the specification.

**The 33.6% figure defended copy-on-attach rather than overturning it**, and
ruled out both no-allocation designs at once — in-place mutation lets a second
stamp overwrite the first at every position holding the value, and a side
table (`WeakMap<Value, Metadata>`, the obvious candidate nobody had listed)
fails identically because its key is the object. Metadata is a property of a
value *in a position*, not of the datum. D22 is the rule adopted **because**
of that, not the reason itself.

### The lifecycle ruling came from a question, not from measurement

The review had framed IC-3 as "make attachment cheaper". Asked why values are
cloned to receive metadata at all, the honest answer is that most of them
should never have existed without it: **12 call sites literally read
`withMetadata(makeInt(0), m)`**, and one of them is **PE Rule 1** —
`withMetadata(makeExpr(residualFn, evalArgs), components)`, on the path that
allocates 101,611 Expressions. A residual is *born* with propagated metadata
by definition.

Classifying all 45 non-test call sites showed `withMetadata` is **four
operations wearing one name**: create (12), derive (10), map (9), stamp (~14).
The map case is spelled as **two** calls — `withMetadata(newP,
cloneComponents(v))` — and omitting the second **silently drops metadata**,
the same convention-only obligation as the TailCall sentinel (B-113) and the
ComposedFunction clone helper. Naming it removes the way to get it wrong.

`meta` stays **optional, and not out of laziness**: Allegretto defines no
fields (R6/R11), so under `--base` a value legitimately carries nothing. It
cannot become a required argument of `makeInt` — that would make L0 depend on
a concept it does not have, which is B-110's violation in the construction
path.

### What follows

Together, (a) and (b) leave **one role — record** — which is what SC-5 said
it was buying. Neither alone gets there.

**B-104(f) is decided: `__length` is deleted, not re-keyed** — it dissolves
with the dense role, and it was the last key `isMetaSlotKey` ever fired on. So
the `__*` convention ends inside B-120 rather than needing a replacement.
B-105 (unions) waits for the new composite rather than preceding it.

Both are **arcs, not chunks**, and each gets its own plan before code. Their
placement against C1–C6 is recorded as open (plan §9.5(5)): interfaces
designed against a carrier model D48 has decided to delete is work already
chosen to be redone, but moving them ahead would reorder a ratification, so
it is the maintainer's call rather than an assumption.

One thing left unmeasured and flagged: **25,842 carriers wrap
PrimitiveFunctions** — registry singletons — each holding one `type` field.
That smells like the same primitive typed identically over and over, and
memoizing it is orthogonal to both arcs and possibly larger than either.

Documentation only — no `src/` changes. Suite unchanged at **1197/1197**.

## 2026-08 — Campaign C9: the naming, and what a mechanical pass turned up

The concept spine's code campaign starts. Maintainer ruled C9 first — *"if
any names are modified later we can address them as we go"* — so the
vocabulary is fixed before C1–C8 are authored in it, which was the argument
for going first: writing eight chunks in names the spine calls wrong is
deliberately created debt.

**976 identifier sites across twelve names, and the alias is gone.**

| was | now | sites |
|---|---|---|
| `ContextValue` | `StructureValue` | 703 |
| `makeContext` | `makeStructure` | 101 |
| `makeMultiValue` | `withMetadata` | 68 |
| `asContext` | `asStructure` | 30 |
| `MultiValueType` | `CarrierStructure` | 25 |
| `makeCtxWith` | `makeStructureWith` | 13 |
| `extensionToContext` | `extensionToStructure` | 9 |
| `asCtx` (primitives-local) | `asStructureArg` | 9 |
| `makeRawArrayCtx` | `makeRawArray` | 5 |
| `makeDenseArrayCtx` | `makeDenseArray` | 4 |
| `newMultiValueStructure` | `newCarrierStructure` | 4 |
| `newContextStructure` | `newRecordStructure` | 3 |

`export type ContextValue = StructureValue` is deleted. D1 and D46 were
recorded **executed** when only the runtime unification was; the rename had
been done by aliasing. Counts are the completion test, per the methodology
proposal §8 — the falsifiable form those two decisions lacked.

**Two things the rename was not looking for.**

`withMetadata` (was `makeMultiValue`) **declared a carrier return type while
one of its three paths returns a non-carrier** — a record/array/type primary
takes the copy-on-write derive, which has no `primary`. Corrected to
`StructureValue`; **exactly one site** in the whole codebase depended on the
fiction, and it was a cast in a test. A declared type that nothing production
relies on was never describing the code.

And the four binding write disciplines have a **cause**, not just a
convention: `slotWrite` and `addBinding` each construct **two separate
`Binding` objects** for one key, so `bindings` and `bindingList` are not
aliases and an in-place mutation reaches exactly one view. Every discipline
follows from that one fact, which was documented nowhere. The rule is now
stated above `slotWrite` — including why the map-only deletes are safe today
(nothing enumerates a type structure's `bindingList` as fields, the same
measurement that found `isMetaSlotKey` fires on one key) and that the
exemption is **circumstantial**, so B-104's partition retirement has to
preserve it.

**Declaration fixes.** `StructureHostFields` now declares `parent`,
`isScope` and `scopePredicates` as their own interface that `StructureValue`
extends, so the host plane is legible in the type instead of only in
per-field comments the declaration contradicted (spine deltas 15 and 18).
Both stale headers rewritten: `types.ts` said "Five value kinds" where there
are seven, `structure.ts` described two planes where there are four. And
§30's closed type-structure namespace — the property the whole `__*`
partition rests on — is now **stated** on `isMetaSlotKey`, with its
enforcement half moved to B-104(f), since a replacement that failed to
preserve it would be unsound and nothing would say so.

**Where the pass stopped, and why.** C9 renamed every DECLARED name in which
"Context"/"Ctx" denoted the retired composite KIND. It did **not** touch the
~300 role-qualified locals, because `Context` names three different things
and only one of them is settled: `evalCtx` (**603**, and a public field of
`evalSource`'s result) is a **scope** and §15 settles it, but it is an API
change and was not in the ratified scope; `typeCtx` / `typeContextName` and
~45 others denote a **type Context**, a term `concepts.md` itself still uses
in §30's own delta, so renaming them means first deciding what a Structure in
the type role is called; and `src/parser.ts` has its own unrelated
`makeContext` for a **parse** context. **→ B-119**, with the line drawn by
B-107's own scope rule: anything whose right name is still an open question
waits for its spine entry.

**Held.** B-107(d) — `ParamValue.predicates`, declared, reserved, with no
reader and a test asserting it stays empty. Deleting the field means deleting
that test, and PROCESS §6 makes removing a test condition a discussion rather
than a judgement call. Not a naming fix either way.

Spine deltas closed: **2, 9, 10, 12, 13, 15, 18** (30 narrowed to
enforcement). Three new entries recorded (47/48/49). Rulings taken on the
campaign order: plane and layer-boundary interfaces first, the Interface
*type* deferred until Allegretto is judged stable, B-108 discussed next, and
the fifth-interface question left open for C5's gate.

Gate green at **1197/1197 on the first run**, typecheck clean.

## 2026-08 — Concept spine S5: the delta triage, and the campaign is ordered

The spine's tiers are complete, so S5 turns the accumulated deltas into the
code campaign's plan — **produced from evidence rather than guessed**, which
was the point of recording deltas as defect reports in the first place.
`docs/plans/concept-spine.md` §9 carries it: all **34** distinct deltas
across 49 entries (16 clean), each owned, clustered by its **fix** rather
than by the symptom that surfaced it, and ordered into **C1…C13**.

**Interfaces first**, ratified by the maintainer. C1 splits field from
channel, C2 makes registration an interface and reads integrity from the
registered flag, C3 moves the eleven registrations out of the base to the
owning layers — the first chunk where the layering becomes *visible* — C4
installs the projection, C5 the dispatch and check hooks, and C6 consumes
all four to move `checkArgType` and the 27 upward imports out of L0. The
recommended reading of "interfaces" is recorded in §9.5 alongside the other
one (the Interface *type*, C8), because the two do not conflict and C8 is
independent.

**Auditing the delta table found five things a transcription would not.**

- **One orphan.** Delta 7 was owned by "T2 §9" — a spine section, not a work
  item, filed when T2 did not exist. T2 landed; the delta did not move.
- **Four deltas, three owners, one fix.** Deltas 7, 34b, 39 and 41 all say
  the same sentence about different subjects: *X rides the host plane and
  §18 says it belongs on the metadata plane* — inferred effects, the abstract
  domain, ComposedFunction's analysis expandos, the transitive law backings.
  Filed against B-107, B-111 and B-115; none of those is the fix. **→ B-118**,
  and **B-115 closes inside it**. The distinction that makes it a cluster:
  deltas 15 and 18 are host-plane data *correctly placed and wrongly
  declared* (B-107(f), now unblocked); these four are *wrongly placed*.
  Undeclared planes made the two indistinguishable, which is exactly why
  they were filed apart.
- **One stale row.** Delta 45 was owned twice — once by candidate R15,
  withdrawn at S4b. Deleted.
- **B-108's "blocks nothing" is false.** Option E dissolves `__length`, the
  legacy view and W6 together, so the composite ruling decides whether
  B-104(f) is a re-key or a deletion. **B-108 gates the retirement of the
  last dunder** — the highest-leverage unruled question in the set, and a
  ruling rather than code, so it can be taken at any time.
- **A ratified chunk never ran.** §6 ruling 3 pulled the naming campaign
  forward "ahead of the S5 triage"; S2a–S4b ran instead. Its justification —
  easier reading *during* S2–S4 — has expired, so its placement takes a fresh
  ruling rather than inheriting the old one. Recorded rather than quietly
  re-planned: a decision taken, partially executed and recorded as done is
  this campaign's own subject matter, and the campaign is not exempt.

**The completion test is the spine itself.** A chunk is done when the delta
rows it claims read `—` — not when the code lands, but when the document that
motivated it no longer records a gap. C9 carries counts (`ContextValue`
701 → 0, `makeContext` 104 → 0, `MultiValueType` 25 → 0), which is the
falsifiable form D1 and D46 lacked and how they came to be recorded executed
while unexecuted.

Ten of the thirty-four deltas are naming and declaration debt. Of the
remaining twenty-four, **thirteen are one root**: the plane boundary has no
interfaces, so everything needing to cross it went around.

Documentation only — no `src/` changes, per the standing direction that
nothing is modified until the design and plan are committed. Suite unchanged
at **1197/1197**.

## 2026-08 — Concept spine S4b: R15 withdrawn; the verdict should accumulate

Five corrections from the S4 review. Two overturn findings rather than
refining them.

**R15 is withdrawn, and the correct account is better.** S4 claimed the
verdict as a *requirement* gap: the requirement set is per-value, the verdict
is program-level, therefore nothing enables it. The maintainer's counter is
right — **a program is a value**, and accumulating metadata across an
expression is what channel operations already do (effects union upward,
errors are viral, `div` is an effect and unions too). The verdict *should be*
the top-level value's accumulated metadata, with each channel defining an
accumulation that reaches it. R3′ plus SC-7's `union` already say this.

The real finding is an **implementation delta**, with direct evidence:
`buildVerdict` **walks `evalCtx.bindings` out-of-band**, iterating top-level
bindings looking for discharged proofs rather than reading accumulated
metadata off a value — and the `warnings` field is registered with rule
**`union`**, precisely the accumulating discipline, and is **unused**. The
mechanism exists and nothing reaches for it. **→ B-117.**

**And it explains §46.** Contracts are missing from the verdict *because
contracts have no accumulating field*. Under out-of-band assembly, adding
them means adding a case to `buildVerdict`; under accumulation it means
giving contracts a field with `union` propagation and they arrive for free. A
channel that does not accumulate is simply absent — a better account than
"somebody forgot".

**§36 rested on an unenforced assumption that my own proposed change would
have falsified.** "An interface always has a name" — hence the marker being
0-decisive — holds only *because `structuralWrap` erases the marker*. Swap in
a meta-type test and the case is **created**: `~Printable` keeps meta
`InterfaceKind` and has no name, so it would take the *declared* path instead
of the loose one. A regression, introduced by the fix. The correct change is
to drop the marker check and **not replace it** — anonymity alone is the
loose/declared switch. Method rule worth keeping: **a delta measured before a
change does not survive the change.**

**§32 made refinements second-class; the code does not.** "Refinements are
knowledge, not different behaviour" over-claimed. A refinement *may* add
behaviour, and when it does it stops being member-transparent and becomes a
shape in its own right — which is exactly what `typeShape`'s walk already
tests, and what `preserveOps` / `mixin` / `extend` already do.
`NonEmptyList.head` returning `T` rather than `Option[T]` is the motivating
case rather than a contrived one: the refinement is precisely what makes the
total signature sound.

**§37 was too narrow.** Generics must parameterise over **values of any
type**, not only over types — `Vector[3]`, `Matrix[3,4]`, units over
dimension exponents. The machinery already admits non-Type parameter kinds
(`apply[e: Effect](…)`); which kinds the language offers is recorded as open.

**§34b: "domain" was used in four entries and never defined** — the same
failure as "loose", one round later. Now defined, including the property that
makes it usable: an abstract domain approximates in one direction only,
answering "definitely yes" or "cannot tell", never "definitely no" by
omission. Its delta: the domain rides the **host plane** while the knowledge
it belongs to is a metadata channel, so `knowledge` is a capability whose
fields span two planes (**B-111**).

Two undefined terms in two consecutive rounds is a pattern rather than bad
luck. The ordering constraint is meant to catch exactly this, is enforced by
reading, and both were caught by the maintainer instead.

No `src/` changes. Gate: **1197/1197, `GATE: PASSED`**.

## 2026-08 — Concept spine S4: T5 obligations; the spine's tiers are complete

Seven entries — effect, declared and inferred effects, totality, divergence
and the D34 discharge tiers, proof and discharge, **obligation/verdict/
ledger**, contract. Six deltas. The tier was predicted to be "mostly
reconciliation" and largely was, with two exceptions that matter.

**§45 is where sufficiency gap S1 stops being abstract.** Every requirement
in Part 0 is per-value or per-evaluation. The **verdict** is not: it
aggregates over a whole compilation, and it is the artifact on which "nothing
is silently trusted" is actually delivered. An Allegretto satisfying every
stated requirement could carry per-value metadata perfectly and give Allegro
nowhere to accumulate a verdict. **Candidate R15** now has a named consumer —
`Verdict`, `CompilationReport`, `Notification` — rather than an argument.

**§46 makes CT-R6 measurable.** `src/pcp.ts` contains **zero** occurrences of
"contract", "requires" or "ensures". An undischarged precondition is a
pending obligation in D34's sense that reaches `inspect` and never the
verdict — so a project can read a clean verdict while carrying unproven
preconditions, contradicting §45's entire purpose. The ruling recorded this
as a gap; the count is what makes it checkable. **→ B-057.**

**Two deltas are defects already found, reached from a different direction.**
§42 — exhaustiveness and termination are L2 post-passes hardcoded into the
base pipeline — is §29. §44 — `discharged` is the **last** metadata field
still on the binding plane, registering with `bindingKey: "__discharged"`
while every other field moved to `components` at B-104 chunk 3, and the one
whose integrity flag and guard list disagree — is B-104/B-109 residue. The
repetition is a good sign: dependency-ordered tiers converging on the same
defects independently is what the ordering is for.

Two more: inferred effects ride the host plane with §18's placement rule
never applied (**B-107**), and the T-R6 inlining cutoff was broadened on
measurement without the soundness review it was recorded as needing
(**B-100**).

**Three maintainer questions parked**, recorded rather than settled because
they are **Allegro** design questions that do not change what Allegro
requires of **Allegretto** — Part 0 §1's subject line doing its job:
is "Interface" the right name for an abstract inheritable type; what
distinguishes `Interface` from `InterfaceKind` (a gap in this document, not
only in the code); and is structural comparison useful on *types* or only on
data, given §33b defines the loose path as "aimed at data values" while `~T`
applies it to types.

**The spine's tiers are complete** — Part 0 and T0–T5, 46 entries. Next is
**S5**, the delta triage that turns the accumulated list into an ordered code
campaign.

No `src/` changes. Gate: **1197/1197, `GATE: PASSED`**.

## 2026-08 — Concept spine S3b: the interface definition was wrong

Two maintainer questions, and both changed the entry rather than defending it.

**"Is `InterfaceKind` *has no construct*, or *all members signature-only*?"**
Neither, and the alternative fails a one-line test: `Type.define({v: Int})`
has only signature members and a construct, so "all members signature-only"
would make every plain record an interface.

What is actually true is that **two properties are enforced in two different
places, and neither is the definition**: the *predicate* tests no-construct
(checkable from any value); `Interface.define`'s *construction* guarantees
signature-only members (not checkable from the value). The definition is
neither — an interface is a type that exists **to be drawn from rather than
instantiated**.

The deeper point is the maintainer's own. "Has no construct" reads like
**abstractness**, and abstract-vs-interface is a genuine distinction *in a
language with inheritance* — an abstract type has no constructor and some
implementations. **Allegro has no abstract types**, because D44 deleted the
declared is-a edge and abstractness is defined by what you can *extend*. With
nothing to extend, "cannot be instantiated" and "exists to be drawn from"
have no daylight between them, so the predicate happens to select exactly the
interfaces. That is a property of *this* type system, not a general truth,
and it is worth stating precisely because the type system is being rebuilt
around the absence of `extends`.

A second delta falls out: the two guarantees are enforced **independently**
and nothing ties them, and one fails silently —
`Interface.define({greet: self => "hi"})` accepts the lambda, records `greet`
as a **signature**, and **discards the body** with no diagnostic (measured:
the member carries a `fieldType` and no `value`). **→ B-116.**

**"What does *it's also loose* mean?"** A fair question, because the document
used "loose" **six times without defining it**. §33b now does: **declared**
conformance is holding the expected type's member *symbols*, obtained by
drawing them — identity, not spelling; **loose** conformance is having
members with the same *base names* — spelling, not identity, the duck-typing
surface aimed at plain data. **Anonymity is the switch**, which is precisely
what `~T` erases.

So "`~Printable` is an interface **and** also loose" means two independent
facts about one type: it is declaration-only, *and* it matches by base name
rather than by drawn symbols. Unstated, that read as a contradiction.

**The omission is a process failure worth recording.** The spine's own rule
is that every salient concept gets an entry, and the ordering constraint
should have caught a term used before it was defined. It did not, because the
constraint is enforced by reading rather than by anything mechanical — a
finding about the method, and one the eventual Vivace model would catch for
free.

**And a measurement was under-scoped.** S3 reported the `__interface` marker
0-decisive at `shapeAwareSubtypeof`. There are **three** readers, not two.
Re-measured across all of them: 42 interface encounters and **0 decisive at
both** subtypeof sites, 0 hits at the third. The conclusion survives — an
interface always has a name, so the name test beside the marker already
excludes every interface — but the first number covered one site and was
quoted as though it settled the question.

No `src/` changes. Gate: **1197/1197, `GATE: PASSED`**.

## 2026-08 — Concept spine S3: T4 types, and `~Printable` follows from a definition

Ten entries — type, kind and meta-type, shape, member and member symbol,
knowledge, refinement, **interface**, generic, identity, law and coercion —
plus two maintainer corrections.

**§36 resolves B-104(g) by defining "interface" precisely enough that the
question has an answer.** That is what the plan predicted this tier would be
for, and it worked: `InterfaceKind` is literally `Type` refined by the
predicate *"has no `construct`"*, so declaration-only is a **checkable
property of the type**, not a flag someone sets.

From that, the conflict dissolves. The `__interface` marker is doing **two
jobs with one bit**: `applyBoundaryBound` reads it for *is this an
interface?*, `shapeAwareSubtypeof` reads it for *is this in the loose,
base-name world?*, and `structuralWrap` erases the marker **and** the name
together — so one erasure answers both questions. The facts are
**orthogonal**. `~Printable` has no construct (interfaces have none to copy),
so it satisfies `InterfaceKind`'s own predicate: it **is** an interface, and
it is **also** loose.

The maintainer ruled that months ago. What the tier adds is that it is now
**derivable** rather than asserted, and the derivation names exactly what
changes: drop the marker check in `shapeAwareSubtypeof` (measured
**0-decisive** — 42 interface encounters across the suite, none where it
changed the outcome, because the name check beside it already carries the
loose-world meaning); read the meta-type in `applyBoundaryBound` (a behaviour
change, and a **fix** — that path has zero suite coverage, so tests land
first); delete the marker. It also **retracts** the `structuralWrap`
re-stamp I proposed before the definition existed — there is nothing to
re-stamp, since anonymity already carries the loose-world signal.

**Two maintainer corrections, both of which changed entries.**

*`dataOf` is a host function.* §11 had it as "the only sanctioned way to ask
what a value is" for everyone. Wrong: the data plane has **two consumers with
different interfaces**. From inside Allegretto or Allegro a value simply *is*
its data — the carrier is invisible, which is exactly what D46's
*transparent* carrier means, and there is no accessor to call. `dataOf` is
the **host's** interface, for the interpreter reaching into a value it is
implementing. §24's interface table now has two data rows.

*The engine/meta-slot interface row.* Asked whether it disappears once
`__length` goes: **no.** `__length` is the last key the partition test fires
on, so removing it retires `isMetaSlotKey` — but the *interface* is the
accessor layer over engine-owned bindings, which persists while such bindings
exist. It should nonetheless shrink to zero, and D39 already says how: **14**
registered slots are dispositioned as declared members, and the proof fields
are the executed precedent — `proposition`, `lhs`, `rhs` are plain-named,
engine-written and user-visible, which puts them on the *ordinary* binding
interface. As the remaining 14 follow, the row dissolves and "engine meta
slot" stops being a concept.

**Five more deltas**: the type-Context namespace is closed by construction
but nothing states or enforces it (B-107); the `shape` projection is
hardcoded in `channelReadRaw` rather than installed (B-112(c)); `knowledge`
is a registered field nothing ever stores — a channel, not a field (B-111);
`__args`/`__generic` are host-read with no language surface, deferred since
C7.2 and still deferred (B-107); and **law backings ride two carriers** — the
per-proof backing is a data binding while the transitive set the ledger
aggregates is a host-plane property, split by aggregation depth rather than
by meaning, with nothing telling a reader which to use (**B-115**).

**The ordering constraint caught its second real thing.** §32 (shape) and
§34 (knowledge) cannot be defined in terms of each other, and the plan
predicted the ladder would strain around here. It held: shape is *what
dispatches*, knowledge is *what is established about a value*, and both read
the same stored `type` field — two computations over one storage, the same
structure the chunk-3 work found for `shape`/`type`.

No `src/` changes. Gate: **1197/1197, `GATE: PASSED`**.

## 2026-08 — Concept spine S2f: metadata/field/channel, plane interfaces, T3

Three maintainer items and the T3 tier.

**The plane is renamed *metadata*; it holds *fields*; a *channel* is a
capability.** A field is storage; a channel is the whole apparatus by which
one capability rides values through PE — its fields, their rules, their
writer, and the layer-side semantics. Typing is a channel. Effect analysis is
a channel.

**The rename is not cosmetic — the distinction already existed and had no
name.** Eleven things are registered in one registry as if alike. They are
**five different kinds**: seven stored fields; one *projection* (`shape`, no
storage of its own, a computed view of `type`); one **capability with no
field at all** — `knowledge`, where nothing ever stores a `knowledge`
component and its own comment says its storage *is* `predicates`/`domain`
plus the refinement layers; one retired entry (`exported`, moved to
`Binding.visibility` at B-097 V1); one unused (`warnings`). `knowledge` is
the proof: registered exactly like `predicates`, and not the same kind of
thing at all. Nothing could have flagged that while all eleven were called
"channels". **→ B-111.**

**Plane interfaces become a first-class entry (§24).** A plane interface is
the sanctioned route to a plane; reaching one any other way is a plane
violation *whatever it computes correctly*. The entry carries the full
producer/consumer table — and it reframes everything T2 found: **every T2
delta is an instance of an absent interface.**

Four are owed, and they have one shape:

1. a **dispatch hook** — the evaluator needs type-directed dispatch during
   evaluation (R2) and must not know what a type is;
2. a **check hook** — `checkArgType` currently lives in the evaluator;
3. a **projection hook** — `shape` is hardcoded in `channelReadRaw`;
4. **channel registration** (B-111).

All four are *the base holds an inspectable symbol, the layer installs the
meaning* — SC-7's argument generalised from propagation to every plane
boundary. Today two of eight interface rows have a real mechanism, four are
conventions enforced by lint or nothing, and the layer→base row has one
instance and no general form. **→ B-112**, which supersedes the open question
inside B-110 by naming it.

**T3 · Evaluation** — PE Rules 1 and 2, resolved/unresolved/residual, tail
calls, future cells and completion, the `evalSource` pipeline. Its own
finding is **§29: the L2 post-passes are hardcoded into the base's stage
list** (effects, exhaustiveness, termination, proofs). That is §23's
violation in its other form — not an import into the evaluator, but layer
stages baked into the base pipeline. One root, two surfaces; a layer should
*register* a post-pass.

Two smaller T3 deltas: **TailCall forwarding is convention-only** (a body
wrapper that swallows the sentinel is a silent performance cliff, not an
error — **B-113**), and **completion confluence is not guaranteed by
construction** — the B-028 arrival-order bug was *fixed*, not precluded, and
candidate R16 (determinism) still has no specification item and no test that
would catch a recurrence (**B-114**).

**Recorded for the long term**: the maintainer intends this model to become
**formal** — logical statements over requirements, specification,
implementation choices, constraints and test cases, implemented in Vivace,
with coverage, traceability and correctness checks automated. The plan gains
§4a stating what that implies *now*: traceability links as data rather than
prose, stable unique identifiers as join keys, the three orphan checks as the
first automatable rules, and a **"Verified by" row** as a known-missing
column (requirement ↔ test coverage is not yet derivable — recorded rather
than guessed at). Explicitly *not* implied: contorting the prose into
pseudo-formal notation ahead of the tooling.

No `src/` changes. Gate: **1197/1197, `GATE: PASSED`**.

## 2026-08 — Concept spine S2e: T2 planes, absorbing B-110

The planes are written down. Six entries — plane, channel, propagation,
writer capability, meta slot, and **the layer boundary** — and the last one
absorbs B-110 per maintainer ruling.

**§18 supplies the rule nobody could state.** A plane is distinguished by
*who may write it* and *what evaluation does to it*: **data** (what the value
is), **binding** (its named parts), **channel** (information about it,
propagated per its declared rule), **host** (interpreter bookkeeping, not
part of the value and invisible to Allegro). The placement rule is four
questions in order — is it what the value *is*, is it a part a user names, is
it information that must survive operations, or none of those. That question
had no written answer for four years, which is why B-104 happened.

**Absorbing B-110 was the right call, and the reason is sharper than
"related".** §23 draws the contrast: `evaluator.ts` propagates channels
through the plane interface — `viralChannels()`, `channelSpec(k)?.rule ===
"union"`, `channelMerge(k)` — entirely layer-ignorant, exactly as R3′ and
SC-7 intend. **In the same file** it imports 27 L2 symbols and hosts
`checkArgType`, which evaluates refinement predicates and throws
`Type error`. The plane discipline is not missing; one subsystem bypasses it.
B-110 is therefore not a separate arc — it is §18's rule unapplied.

**And the plane framing supplies the decomposition**, found by reading rather
than assumed: **`getType(v)` is literally `channelReadRaw(v, "type")`** plus a
kind check — an L2 alias for an L0 call. So the halves separate cleanly.
*Reading* a type is already layer-ignorant (a channel named `type` is opaque
to the base) and the L2 import is gratuitous. *Interpreting* it —
`typeMethod`'s FQN member lookup, `unifyTypes`, `applyBoundaryBound`,
refinement-predicate evaluation, `assertMemberAvailable` — is genuinely L2
and must be **installed rather than imported**, in the shape
`installChannelMerge` already has. Type-directed dispatch genuinely is needed
during evaluation (R2 — discharge happens *by* evaluating), so the fix was
never "delete the import"; it is that the evaluator needs a dispatch hook the
layer installs.

**Six deltas**, and they resolve the shape S1 could only gesture at. S1 found
three entries that were "the same underlying gap — the planes are real and
undeclared". Writing the planes down turns that into four *named* defects:
the host plane is declared inside the value interface it is said not to be
part of (§18 → B-107(f), which was blocked on this entry existing); the base
registers eleven L2 channels itself (§19 → B-109(a)); integrity is enforced
by a hardcoded name list rather than the registered flag, and the two sources
disagree about `source` (§21 → B-109(b)(c)); and the meta-slot partition
fires on exactly one key in the whole suite (§22 → B-104(b)(f)). Plus §23.

**§20 has an empty delta** — the propagation mechanism is correct as built.
Worth recording, because a document where every entry is a defect report is
not being read carefully either.

No `src/` changes; B-109 and B-110 remain untouched pending design sign-off,
per maintainer direction. Gate: **1197/1197, `GATE: PASSED`**.

## 2026-08 — Concept spine S2d: the base implements the type system

Two maintainer corrections, and the first one overturns S2c's central
conclusion.

**S2c read a requirement off the implementation, and that is backwards.**
Finding 117 throws in the base, it concluded R4 had been over-broad. The
maintainer's correction: *inconsistent behaviour is evidence of
inconsistency, not of an alternative cohesive requirement.* If Allegretto
aborts, that behaviour must be a **specification**, supported by a
requirement — the code does not get a vote on what the requirement is. The
methodological error is kept visible in §6.2 C4 because it is the exact
inverse of the implementation-first rule, which says write down what the code
does *and then compare*, not adopt it.

**So every base abort is now classified** (§7), into six classes: host-
invariant assertion, plane violation, capability denial, resource guard,
type errors thrown by the base, and primitive argument errors. Four become
specifications under requirements that **did not exist** — candidates
**R18** (resource bounds), **R19** (plane separation), **R20** (ill-formed
application). One is already covered by R12, and denial-as-abort is the right
shape there: an error *value* would be forgeable, since the forger chooses
what to do with it.

**R4 was never the problem.** Classes A–D and F are aborts that are not
"getting stuck on unresolved information" — invariant violations, denials,
bounds, ill-formed applications — so none contradicts R4. The gap was that
**no requirement covered aborting at all.**

**And one class is rework, not specification.** `checkArgType` **lives in
`src/evaluator.ts`** — the L0 evaluator — where it calls `getType`, reads
`typeContextName`, evaluates refinement predicates, dispatches through an
`instanceof` binding, and throws `Type error`. Three L0 modules import from
L2: `evaluator.ts` takes **27 symbols** from `types-std`/`refinements`/
`effects`; `scope.ts` takes `PredicateSet`; `futures.ts` takes `withType`,
`ErrorType`, `StringType`.

This violates the project's **own** stated invariant — `CLAUDE.md`:
*"Dependencies point downward only."* It is the largest delta the spine has
produced, and it is a different scale from B-109(a): eleven hardcoded channel
names are a naming leak, this is a whole subsystem one layer too low. **→
B-110**, recorded as an arc rather than a chunk, with the question it must
answer written down rather than pre-empted: type-directed dispatch genuinely
IS needed during evaluation (R2 — discharge happens by evaluating), so the
fix is not "delete the import" but to find the concept-free capability the
evaluator needs, shaped like `installChannelMerge`.

**Also: one exception class for six kinds of failure.** `AllegroError` is the
only error class and nothing in `src/` catches it outside the suite, so a
host-invariant assertion ("has unresolved stub — check resolvePrimitives") is
indistinguishable from a user's argument error. The classification above had
to be done by reading 117 call sites for exactly that reason.

**Second correction: four metadata requirements become one** (§8.1).

> **R3′ — Metadata channels are independent.** A value may carry named
> information about itself. Each channel's handling is independent of every
> other: an operation's treatment of one channel may not depend on which
> others are present, and **no operation may disturb a channel it does not
> know about**. How a channel is handled is determined by that channel's own
> declaration, not by the operation.

R3, R5, R11 and R13 collapse into it, and it says **more** than they did: the
old R5 ("metadata survives per its declared rule") could not forbid a `drop`
channel being dropped by an operation that had never heard of it, because
dropping was its rule. R3′ can, because non-interference is about *which
operation* disturbs a channel rather than whether it survives. That is the
sharpening §6.2 C5 asked for and could not express.

**Is the fixed vocabulary necessary? Yes — and R12 is why** (§8.2). The
vocabulary is specification, as ruled, and the open question was whether
channels could simply register arbitrary propagation functions.
`registerChannel` enforces *"integrity channels may not register fabricating
propagation rules (viral/union)"* — forgery vector C — and that check is
possible **only because rules are inspectable symbols**. Given an arbitrary
closure the base cannot tell a fabricating rule from a non-fabricating one,
and R12 degrades from enforced to hoped-for. Recorded as **SC-7**, whose
criterion is R12 enforceability, revisit-if a layer needs a discipline the
vocabulary cannot express — at which point the answer is to extend the
vocabulary, not to open it to closures. R13 lands here too: "channels can
merge" is not a requirement, it is the argument that `union` must be in the
vocabulary.

`installChannelMerge` already has this shape — the base holds the symbol
`union`, the layer installs the merge function — which is more evidence the
design is right where its wiring is wrong.

Running total: **14 proposed requirements → 6 surviving + 6 candidates.**

No `src/` changes; B-109 and B-110 both untouched pending design sign-off.
Gate: **1197/1197, `GATE: PASSED`**.

## 2026-08 — Concept spine S2c: cohesion, and seven requirements that are not

The requirement set was checked as a **set** rather than item by item. All
three questions found something, and the headline is subtractive: of fourteen
proposed requirements, **seven do not survive as requirements**, **two
conflicts are real**, and **three capabilities Allegro needs are enabled by
nothing**.

**Derivability (§6.1).** A requirement that follows from others is a theorem,
and listing it as an axiom hides how few independent commitments exist.

- **R7 is not a requirement** — "any implementation satisfying the others
  supports Allegro" is the *sufficiency claim*, which is §6.3's question. As a
  requirement it is unfalsifiable; as a claim it is the most falsifiable
  statement in the document.
- **R11 is derived from R3 + R6**, by its own text — it introduced itself as
  "the R6-compatible form of R3".
- **R13** is a specification item on the propagation vocabulary.
- **R3 conflates two levels**: "layer information must be associated with
  values and preserved" is a requirement; "it rides *on* the value" is a
  specification choice with a visible alternative (an occurrence-keyed side
  table). The alternatives test — this document's own — says so.
- **R1 is a purpose plus a criterion**, not a falsifiable requirement.
  Nothing an implementation does could violate it, which is §0's own test.
- **R8's derivation is wrong**: it claims R4, but R4 would apply per-universe
  if there were two. What forces one universe is R1 + R9.
- **R10 is largely derived** from R2 + R14; what it adds beyond them is only
  the external (async) source.

Fourteen → **nine** independent requirements. That is the good outcome:
a smaller independent set is a stronger one, and every item removed was
removed by an argument that also says where it now lives.

**Conflict (§6.2) — and R4 was simply wrong.** The first draft of R4 said
*"Failure is a value, not a control-flow escape."* The base contradicts it
**117 times**: `primitives.ts` 99 throws, `evaluator.ts` 11, `slots.ts` 5,
`scope.ts` 2, against **2** error-value constructions. The sentence is struck
rather than caveated — a requirement the code contradicts 117 times is not a
requirement anyone is holding. The genuine requirement is narrower
(evaluation never gets stuck on *unresolved information*), and what halts
versus what yields an error value is CE-R8's, a **layer** decision.

Also: **R5 is weaker than it reads.** "Survives per its declared rule" is
near-vacuous when `drop` is a declared rule. The requirement worth having is
**non-interference** — no operation may drop a channel it does not know
about, whatever its rule.

**Sufficiency (§6.3) — three gaps.** The only falsification of the set as a
whole, tested by naming Allegro features and asking what enables them.

- **Program-level aggregation is enabled by nothing.** Every requirement is
  per-value or per-evaluation, but `Verdict`, the assumption ledger,
  `CompilationReport` and `Notification` are whole-program artifacts — and
  they are the surface on which "nothing is silently trusted" is actually
  delivered. **Candidate R15.**
- **Determinism is required and unstated.** PE-as-compilation needs same
  source ⇒ same residual, or a build is not reproducible and a discharged
  proof is not re-checkable. R10 actively introduces ordering, and the B-028
  arc was bitten by exactly this as an arrival-order non-confluence bug.
  **Candidate R16.**
- **The host boundary is unstated.** Primitives perform I/O and call the
  host; R9 covers the syntax surface and nothing covers the capability
  surface. SC-1 specifies `PrimitiveFunction` with no requirement above it —
  an orphan by §0's own rule. **Candidate R17.**

**What the pass says about the method (§6.4).** Cohesion found more than the
per-entry Delta check, and a *different kind* of thing: Delta compares a
statement to the code, cohesion compares statements to each other. The R4
error is the case in point — Part 0 was the one part written without an *As
implemented* row, and it is the one part that stated something false. Two
amendments fed back into the methodology proposal: **requirements carry an
As-implemented row like every other entry**, and **cohesion runs as its own
pass**, since none of the seven derivability findings is visible one entry at
a time.

Findings are recorded, not applied: the set is unratified, so §6 proposes and
the maintainer disposes. Challenged requirements are marked ⚠ inline and left
in place. The one exception is R4's false sentence, struck immediately —
leaving a known falsehood in a Tier-1 document is worse than an unratified
correction.

No `src/` changes; B-109 stays untouched pending design sign-off per
maintainer direction. Gate: **1197/1197, `GATE: PASSED`**.

## 2026-08 — Concept spine S2b: the level split, R8–R14, and two live violations

**The register splits in two.** Some of what S2a called implementation
choices were specification choices, and the difference is whether Allegro can
*see* it: a specification choice has alternatives, but changing one changes
what the layers above are written against; an implementation choice is
invisible to every program. Per maintainer ruling — a single value universe
is a **requirement** (it follows from totality); the value kinds are
**specification** (options exist, and L2 dispatches on them); metadata
storage and structure indexing are **implementation**.

So SC-1…SC-6 and IC-1…IC-6 now sit under R1–R14, with the old numbering
mapped in place. The split immediately did work: **the old IC-2 was two
choices wearing one number.** Reducing the composite kind count 2 → 1 is
**SC-5**, a specification win under R1. What it cost — 11 fields, 4 role
configurations, role read by field presence at 146 sites — is **IC-1**, and
entirely at the implementation level. That separation is what makes the
maintainer's original doubt answerable: the specification improved and the
implementation did not, and one number could not say both.

**Seven new requirements**, filling the gaps §3 had recorded: one value
universe (R8, derived from R4); an extensible language surface (R9);
resumable evaluation (R10 — the temporal generalisation of R2, covering
async and module loading); **declared, not coded, propagation** (R11);
capability-controlled metadata origination (R12); mergeable channels (R13);
separately-loadable units with visibility boundaries (R14 — `use`/`import`
is a surface, not the requirement).

**Requirements now carry a subject**, and it earns its place immediately.
Two candidates raised as requirements — *discharge* and the *knowledge
lattice* — are Allegro requirements, not Allegretto ones, and their base
counterparts are strictly weaker: discharge ↦ R2+R4 (evaluate as far as
possible, residual otherwise; the base knows nothing of "obligation"), and
the knowledge lattice ↦ R13 (the base supplies merge, the layer supplies the
lattice). Conflating the two levels is exactly what makes R6 look violated
when it is not.

**Two objections, answered — and both are violations in the code.**

*Does declared propagation contradict R6?* No: **R11** is the resolution. The
base owns a fixed vocabulary — `viral`, `union`, `computed`, `drop`,
`positional` — over an opaque payload, and the layer registers `(name, rule)`
and installs its own semantics. Knowing "some channels are viral" is
layer-ignorant; knowing "the error channel is viral" is not. The correct
pattern **exists and is used exactly once** — `effects.ts` calls
`installChannelMerge("effects", …)`. But `slots.ts` registers **eleven L2
channel names itself** and special-cases `shape`/`type`/`discharged` by name.
The mechanism is layer-ignorant; the wiring is not.

*Does externalising registration break counterfeit protection?* No: **R12** —
authority is the capability, not the name. Registration is one-shot and
returns the writer closure, so the base never needs to enumerate sensitive
channels. But `INTEGRITY_CHANNEL_NAMES = ["discharged", "source"]` is a
hardcoded list, which is protection by name — the one form that cannot
survive externalising. And the two sources of truth **disagree**: `source` is
in that list yet is registered *without* `integrity: true`.

Both → **B-109**, with the small fix for the second (consult
`channelSpec(name)?.integrity`; mark `source` at registration) and the larger
one for the first deferred behind the T2 planes entry.

**Cohesion is explicitly not done.** §5 states the method rather than
claiming the property: is any requirement derivable from the others (R8
already declares itself derived from R4 — is R10 from R2? R11 from R3+R6?);
does any pair conflict under a reachable design; and is the set *sufficient*
— can an Allegretto satisfying all fourteen fail to carry Allegro? The last
is the only falsification of the set as a whole. **→ S2c.**

§5 also records, by the traceability rule's own logic, that **five of the
seven new requirements have no specification item yet** (R9, R10, R12, R13,
R14) — unmet or met implicitly. That is the orphan check working as designed
rather than a gap to hide.

No `src/` changes. Gate: **1197/1197, `GATE: PASSED`**. Typecheck clean,
doc-ref-lint clean.

## 2026-08 — Concept spine S2a: requirement, specification, implementation

The spine gains **Part 0 · Foundations**, at maintainer direction, and it
answers the question the whole campaign turned out to be about: *which of
three kinds of statement am I making?*

**The three levels.** A **requirement** is something that must be true for
Allegro to be buildable — falsified by showing it can be built without it,
and it has **no alternatives**. A **specification** is what Allegretto
commits to in service of a requirement — few alternatives, and visible. An
**implementation** is how this host currently realises the specification —
many alternatives, replaceable silently. The enforcement is one question per
entry, the **alternatives test**: if you can list alternatives to a
"requirement" it is a specification; if you cannot list any for an
"implementation choice" it is probably specification.

**Traceability, both ways.** Every specification item names the requirement
it satisfies; every implementation choice names the specification item it
realises. Orphans are findings — an unjustified spec item, an unconstrained
implementation choice, an unmet requirement. This is the *consistency* check;
the per-entry Delta is the *code-fidelity* check. A model needs both, and the
format previously had only the second.

**Requirements R1–R7.** Three from the maintainer — Allegretto as the
simplest base that can carry Allegro (R1); partial evaluation as the
mechanism by which types, effects, proofs and errors are built on top (R2);
values carrying metadata in orthogonally-processed channels (R3). Four
surfaced by writing them down: evaluation is **total** over the value space
(R4 — residuals, never stuck, which is what R2 depends on); metadata
**survives** evaluation (R5 — why primitives take full values); the base does
**not know** about the layers (R6 — stated about concepts, not mechanism:
Allegretto provides the channel plane and does not know one channel is called
`type`); and Allegretto is **replaceable** (R7 — anything satisfying R1–R6
supports Allegro, which is what makes everything else an implementation
choice unless traced upward).

**The implementation-choice register, IC-1…IC-7.** Each with the alternatives
that were available, the criterion that selected one, and what would justify
revisiting. This is the element that was missing, and its value showed up
immediately as a counter-example.

**IC-2 — the finding.** The maintainer doubted that condensing MultiValue and
Context into one Structure had simplified anything. It had not, and more
usefully: **it was never a simplification decision.** The recorded rationale
is entirely performance — `structures.md` I1 gives the payoff as *"known type
⇒ known shape ⇒ slot access compiles to offsets (feeds codegen)"* (future),
and the class comment gives *"so every structure shares a single hidden
class"* (present, V8). Measurement agrees:

| Measure | Value |
|---|---|
| Declared fields on `Structure` | 11 |
| Role-groups | 4 (carrier, record, dense, scope) + 2 universal |
| Sites discriminating role by field **presence** | **146** |
| Constructors | 3 |

Representations went 2 → 1 while configurations went 2 → 4, and the variation
moved from an explicit kind tag to implicit field presence read at 146 sites.
A reasonable trade for a performance goal; a poor one for a comprehension
goal — and it was read as the latter for years, by its own author, purely
because the levels were not separated.

**IC-3 — the comparison that was never run.** Four options set against each
other: map-first (current), sequence-first (LISP-style, the maintainer's
suggestion), two representations (the original), and **one entry-sequence** —
a single composite of optionally-keyed entries that is both map and list,
which nobody had proposed and under which the dense region becomes a
representation optimisation *below* the specification, dissolving `__length`,
the legacy view and the W6 invariant with it. The argument for sequence-first
that is usually missed is recorded too: O(n) name lookup only costs if lookup
is a runtime operation, and under R2 most scope resolution happens once at
`resolveSymbols` — so interpreter asymptotics argue much more weakly in a
partial evaluator. The counter-pressure is that channel reads *are* hot and
*are* by name.

**IC-4 had no recorded criterion at all** — "channels by wrapping" was never
written down as a choice. Its alternative (an optional channel map on every
value) would delete the carrier concept outright: no `primary`, no 67
presence-checks, no W1 non-nesting invariant, no `dataOf` indirection.

All three go to **B-108** as one review, because they interact.

**What level-tagging revealed.** Tagging the seventeen T0–T1 entries produced
a finding the four-part format had missed on its own: **four of them are
Implementation, not Specification** — the carrier, Structure roles, the dense
region and the legacy view. All four had been written as concepts of the
language; none would exist in a different Allegretto satisfying R1–R6. A
quarter of the tier sitting one level above where it belongs, the same
mistake four times, all tracing to IC-2/3/4.

**Also landed**: `conceptual-model-methodology-delta.md`, proposing the
practice as a methodology amendment — the three levels, the alternatives
test, two-way traceability, implementation-first authorship, and choices
recorded with alternatives + criterion + revisit trigger. §6 states the cost
honestly (the deltas are added work, not removed work; a project that would
rather not see the list should not adopt it) and §8 carries three process
improvements adoptable independently: a decision may not be marked "executed"
on a partial execution; prefer measurement to reasoning on questions about
the running system; a lint that cannot see the artifact being added is a
false negative.

No `src/` changes. Gate: **1197/1197, `GATE: PASSED`**. Typecheck clean,
doc-ref-lint clean.

## 2026-08 — Concept spine S1: T0–T1, and the format survives its own test

`docs/design/concepts.md` exists. It is the document a reader — or an agent —
is meant to read first and completely: every salient Allegro concept in
**dependency order**, four parts each (Definition / Rationale / As
implemented / **Delta**), with the deep treatment left in the area docs.

**S1 was the falsifiable chunk.** The plan committed to it: if the four-part
entry produced no useful deltas on the tier we understand best, the format
was wrong and had to change before being applied 28 times. It produced
**nine deltas across seventeen entries** (T0 representation, T1 structure and
binding), so the format stands and S2 proceeds.

**What the deltas are.** Six are naming or documentation lag; three are one
underlying gap.

- **One concept, three names.** The class is `Structure`, the interface is
  `StructureValue` (**2** occurrences — its own declaration and the alias),
  and the name the codebase actually uses is `ContextValue` (**701**),
  existing only as `export type ContextValue = StructureValue`. The
  constructor is `makeContext` (**101**); `makeStructure` does not exist.
- **`MultiValueType`** (25 uses) names a kind D46 retired, and its own
  comment says it survives "so existing casts keep compiling".
- **Stale headers.** `src/types.ts` opens "Five value kinds + Param
  placeholder" — there are seven and Param is one of them.
  `src/structure.ts` describes two planes; there are four.
- **`ParamValue.predicates`** is declared, documented "reserved", has no
  runtime reader, and a test asserts it stays empty.
- **Four binding write disciplines**, one comment between them, no stated
  rule for choosing.
- **The three that are really one**: ComposedFunction's analysis metadata is
  invisible in its declared shape; `parent`/`isScope`/`scopePredicates` are
  declared on the value interface their own comments say they are not part
  of; and `__length` is the sole remaining job of the partition test. All
  three are *the planes are real and undeclared* — which is what T2 is for,
  and why it is the highest-value tier in the document.

All nine are filed: **B-107** (a–e now, f blocked on T2 §9).

**The ordering constraint earned its place immediately.** "No entry may use a
concept defined later" forced one genuine cycle into the open: *carrier* and
*data plane* are mutually referential in prose — a carrier is a Structure
whose data rides in `primary`, and the data plane is the carrier's primary.
It resolves by defining the carrier **structurally** (a Structure with a
`primary` field) and the data plane as the **accessor** over that shape. That
is recorded in the entry rather than written around, which is the whole point
of the constraint.

**Every number in the document was verified, not remembered.** The counts
were re-run against current `main`; the `__length` finding was re-measured by
re-instrumenting `isMetaSlotKey` over the full suite *after* the union
removal, on the chance that removing `makeUnionType` had changed it. It had
not: still **296 hits, `__length`, nothing else**. The instrumentation was
reverted; the working tree is clean.

No `src/` changes. Gate: **1197/1197, `GATE: PASSED`**. Typecheck clean,
doc-ref-lint clean.

*The v1-era per-phase history formerly embedded in `CLAUDE.md` is
migrated verbatim to the "v1 era" section at the bottom of this file
(2026-08, B-095 chunk 3); new entries are appended at the top.*

## 2026-08 — B-104 chunk 3: shape storage becomes uniform

`__type` is gone from the binding plane. Every value now carries its shape as
the `type` **component**, the same plane every other channel already used —
carriers, flattened records, proofs, arrays and bare type Contexts alike.
`channelReadRaw` loses its three-way special case; `SLOT_KEYS.type` and the
`bindingKey: "__type"` on the shape channel registration go with it.

Before → after, on a type Context:

```
Point  bindings: ["__name","__type","__construct","__getMember","__members"]  components: []
Point  bindings: ["__name","__construct","__getMember","__members"]           components: ["type"]
```

**The condition this was gated on held.** The shape-vs-knowledge split
(C3.1/D36) is a **read-time computation**, not two storages: `typeShape()`
walks `__refines`/`__members`/`__predicate`, all still binding-plane, so
`shape` and `type` continue to answer from one stored value and the move
does not touch the distinction. `channelReadRaw` now reads that one storage
and applies `typeShape` for `shape` only — which is what the split always
meant.

**Identity is why `writeShape` does not use the channel writer.** The
registered writer (`buildWriter`) derives a NEW value via `makeMultiValue`.
Type Contexts are identity-sensitive — memoized generics, law registries, and
the single reference comparison in the system,
`typeShape(stored) === typeShape(expected)` in `applyBoundaryBound`. All 24
`writeShape` call sites mint a fresh Context and stamp it, so the in-place
component write preserves exactly the old binding write's contract. The shape
channel's writer capability is never acquired anywhere, so dropping its
`bindingKey` costs nothing.

**Three clone paths were inheriting the meta-type by accident.**
`structuralWrap`, `preserveOps` and `buildMethodLayer` all build a derived
type by copying the source's bindings — which silently carried `__type` along
because it was a binding. With shape on the component plane those clones
would have come out **untyped**, and nothing in the type signature would have
said so. A `carryShape(from, to)` helper makes the inheritance explicit at
all three. The paths that re-stamp their own shape (`buildRefinedType`,
`buildDistinctType`) correctly need nothing.

This is the failure mode worth recording: moving a slot between planes breaks
every reader that never named it — and a bindings-copy loop is exactly such a
reader.

- `structuralWrap` still does **not** carry `__interface`. That erasure is
  C5.2c and deliberate, and it is why B-104(g) is still open: the wrap keeps
  meta `Interface` while leaving the declared-conformance world, so the
  marker is not redundant with the meta-type.
- One hand-built test fixture stamped a descriptor's shape as a `__type`
  binding; it now calls `writeShape`. No test condition changed.
- `channelList` no longer reports `shape` and `type` differently depending on
  where a value stored it — a bare type Context used to answer `["shape"]`
  while an instance answered `["type"]`. Both now answer `["type"]`.

Gate: **1197/1197, `GATE: PASSED`**, first run. Typecheck clean.

## 2026-08 — B-104 chunk 2: the partition was imaginary; union types retired

**The measurement that changed the plan.** `isMetaSlotKey` — the test the
whole `__*` convention exists to serve — was instrumented to record every key
it returned true for, then run against the full suite. Across **1,197 tests
it fired for exactly one key**: `__length`, 296 times. `__name`,
`__members`, `__type`, `__construct`, `__refines`, `__predicate`,
`__getMember`, `__interface`, `__wraps`, `__union`, `__args`, `__generic`,
`__discharged` — never once.

The reason is structural, not luck. A type Context's namespace is **closed**:
`Type.define({name: String, type: Int, members: Int, length: Int})` routes
every one of those into `__members` under an FQN key
(`<type#<main>::Collide>::name`), never beside `__name`. An instance carries
**no metadata at all** — shape moved to the component plane at C4.3b, so
`p = Point(1,2)` is `bindings: ["x","y"] / components: ["type"]`. And
`__members` is itself FQN-keyed. Two populations that never meet do not need
a partition — so **the `meta`-plane recommendation from the previous entry is
withdrawn**. It would have been a new pile for old debris. These slots become
ordinary bindings on a kernel-only Context.

**Union types are removed** (maintainer ruling: *if not used outside tests,
remove it*). Usage at removal: **four test assertions and nothing else** — no
`lib/`, no `tests/*.alg`, no demo, no bench, no entry in the language
reference or getting-started guide. What went: the `A | B` production in
`grammar2/base-grammar.ts` and its `grammar-ext.ts` Earley twin, the
`type_union` tree-builder case and primitive, and `makeUnionType`.

- **It was the only genuinely mixed Context in the system.** A union type
  Context held `__name`, `__type`, `__length` and `__union` beside plain
  `instanceof` / `subtypeof` bindings beside numeric element keys — engine
  slots and ordinary names in one namespace, which is the collision the
  prefix was invented for and the only place it ever happened.
- **Array-shaped but not dense.** `makeUnionType` stored alternatives via
  `addBinding(union, String(i), …)` — the string-keyed path — so it needed an
  explicit `__length`. It predates the C4.2 dense region and was never
  migrated. That is the maintainer's question at ratification (*"if a union
  type is implemented as an array, why isn't it dense?"*) and it is the first
  thing B-105 has to answer.
- **Its marker held the wrong thing**: `__union` stored `makeInt(1)` while
  D39's registry named `Type.variants` as its target. Deleted with the
  feature, per the `__isGeneric` ruling — the flag IS the kind.
- **C6 had carved it out and never returned**: the structures plan's ruling
  R6 kept `makeUnionType` outside member storage, deferring a re-derivation
  that never happened.
- **The assertions were replaced, not dropped.** A removed feature must not
  degrade into a confusing partial one, so the new tests hold both halves of
  the removal: `A | B` fails as a **parse error** rather than silently
  building a half-formed type, and `type_union` is gone from the primitive
  registry so the surface and the kernel cannot drift apart. The
  suite-count floor caught the net −1 test and **failed the gate** — the
  tripwire working exactly as designed. The floor was not lowered to get
  past it; the missing coverage was written instead.
- **One assumption corrected while writing those tests**: calling
  `type_union(...)` by name does *not* throw. An unresolved symbol
  residualizes (PE Rule 1) — correct base-language behaviour. The condition
  that actually matters is that nothing MINTS a union, so the test asserts
  the call stays an Expression.

**Also deleted**: `__invariantsList`'s accessors — zero readers, zero writers
since C6.1b folded invariants into refinement layers. Dead code for a slot
swept two arcs ago.

**Four registry rows reclassified.** `__el_`, `__start__`, `__error__` and
`__anon_` were registered as `context-binding`. None of them is one, and no
binding by any of those names has ever existed: the first three are local JS
variables and element `.name` properties inside the *generated* Earley parser,
and `__anon_` is a gensym'd grammar precedence-LEVEL name living in a fragment's
level table. Two were PREFIX rows — the same hazard removed for
`__grammar`/`__parse` in chunk 1, where a row matching nothing silently
pre-approves every future key beneath it. Storage corrected; renaming the
generated-parser three waits for the legacy parser's retirement (ruling).

**Two corrections to the audit that produced this chunk.**

- **`__length` is not deletable.** The audit called it debris. Its one
  arbitrary writer is gone with unions, but `materializeView` emits it as part
  of the C4.2 legacy-view compatibility contract — held by the W6
  dense-view-coherence invariant and by boundary tests asserting the view
  carries it and that `bindingList` has 3 elements + `__length`. Deleting it
  would have weakened existing test conditions. It stays, and it is therefore
  the **entire remaining job** of `isMetaSlotKey`: hiding one derived slot
  from field walks.
- **`__interface` is not the same shape as `__union`.** Both were ratified as
  pure presence-markers on the audit's word. On implementation they diverge:
  `__union` was redundant with a kind, but `structuralWrap` deliberately
  **erases** `__interface` while **copying** `__type`, so `~SomeInterface`
  keeps meta `Interface` while leaving declared conformance for the loose
  base-name world (C5.2c, pinned by a boundary test). The marker encodes
  something the meta-type does not. Removing it requires `structuralWrap` to
  re-stamp the wrapper's meta-type — a semantic change to what `~Interface`
  *is*, not a redundancy removal. Held back for its own gate rather than
  folded into a deletion chunk.

**Confirmed for the next chunk** (maintainer's condition on moving `__type` to
the `type` component): the shape-vs-knowledge split is a **read-time**
computation — `typeShape()` walks `__refines`/`__members`/`__predicate`, all
of which stay binding-plane — so it is indifferent to where the raw stored
type lives. The one constraint is identity: all 24 `writeShape` call sites
mutate in place on a freshly-minted Context, and exactly one reference
comparison exists (`typeShape(stored) === typeShape(expected)`). The generic
channel writer derives a NEW value via `makeMultiValue`, so the move must
write `ctx.components` in place rather than route through it.

## 2026-08 — B-104 chunk 1: the host plane loses its dunders

The `__*` prefix was added long ago to keep engine metadata from colliding
with user names. Maintainer directive: retire it everywhere. The survey
found that "everywhere" is two unrelated problems wearing the same prefix,
and this chunk lands the one that is genuinely free.

**What the prefix is actually for.** On the BINDING plane it is
load-bearing: engine slots (`__name`, `__members`, `__type`, …) live in the
same `bindings` map as user fields, and `isMetaSlotKey(key) =
key.startsWith("__")` is the partition test between them — read by
`types-std.ts` (member-dispatch narrowing, spec walks, refinement key
filters), `runtime.ts` (source attachment), `primitives.ts` (pending-future
scan) and the W3 completeness walk. On the HOST plane it is decoration:
`(cfn as any).__partial` is a JS expando on a host object that shares a
namespace with nothing. **27 host-plane names, ~180 sites, renamed; zero
behaviour change**, typecheck clean, **1197/1197**.

*Three test NAMES changed, because they quote the property under test
("…stamps Param.effectBound from `__effectBound`" → "…from `effectBound`").
No test condition was touched. Shard assignment is by test-name hash, so
this moved exactly one test between shards — 407/418/374 became
407/417/375, with the total and the corpus walk unchanged. Recording it
because a shifting per-shard count is otherwise the signature of a lost
test, and that signature should never go unexplained.*

- **`__compileMode` was mis-registered.** `SLOT_REGISTRY` gave it
  `storages: ["context-binding"]`, but every reader and writer is a JS
  expando (`evaluator.ts` precompile flag, `scope.ts` chain probe) — there
  has never been a binding by that name. It renamed with the host plane and
  its storage class was corrected.
- **Two dead PREFIX rows retired.** With `__grammarValue` /
  `__grammarHandle` / `__grammar_fragment` renamed, the `__grammar` and
  `__parse` prefix registrations matched nothing. A prefix row that matches
  nothing is not inert: it pre-approves every future `__grammar*` binding,
  which is exactly what would hide one from the W3 walk. Removed, and the
  walk still passes — confirming nothing was riding them.
  `__inline_grammar` IS a live binding prefix and stays.

**The lint could not see most of what it was ratcheting.** The
`dunder-string-literal` pattern matched quote-delimited literals only, so
three spellings never entered the count — synthesized template keys
(`` `__future_${n}` ``, `` `__anon_${n}` ``, `` `__bare_${n}` ``: five
sites, zero counted), property access, and primitive diagnostic names
(`"record.__construct"`). Each now has a pattern, and `bindings-get-dunder`
covers `.has`/`.set`/`.delete` alongside `.get`.

- **New patterns ratchet rather than hard-fail.** `hardFail: true` treats
  any nonzero count outside `allowedFiles` as a breach, so a pattern that
  counts PRE-EXISTING violations for the first time would fail the suite on
  the very commit that made them visible. `LintPattern.ratchetOnly` marks
  those: they hold at the committed baseline and hard-fail once B-104's
  remaining half drives them to zero. Hard-fail is the end state, the
  ratchet is how a pattern gets there.
- **Property access is matched against literal-blanked source**, so
  `makePrimitive("record.__construct", …)` is counted as a diagnostic name
  rather than miscounted as a host-plane read.
- **Backticks were deliberately NOT folded into the existing hard-fail
  pattern.** In this codebase a backticked `__name` is nearly always a
  markdown code span in a doc comment — prose *about* a slot, not a use of
  one. Folding them in would have added ~30 false positives to a
  hard-failing pattern and taught the next reader to route around it.
- **B-102 closed** in passing: the `src/test.ts` entry in `SCAN_EXCLUDE`
  is gone (the file has not existed since lane B; the suite modules under
  `src/test/` are scanned like production code).

**`src/slots.ts` was invisible to grep.** `unionBackings` built its dedup
key with two literal NUL bytes instead of `\x00` escapes, so git and
ripgrep classified the file as binary. The one file where every slot name
is defined was silently absent from plain-text searches — dunder searches
included, which is part of why the host-plane population went uncounted
for so long. Escaped; the file reads as text.

**What remains (B-104(b))** is the binding-plane partition, and it needs a
ruling rather than a rename: a fourth `meta` plane on `Structure` (the
recommendation — it makes the partition a storage question instead of a
name question, and stays compatible with D39's per-slot dispositions),
registry membership (cheapest, but it makes `name`/`members`/`length`
unusable as ordinary user field names), or interned keys (soundest,
largest). The synthetic binding-name families are a separate sub-problem:
they are real names in the user namespace, so their answer is likely a
`Binding` attribute beside `cell`/`visibility`/`isComplete`.

## 2026-08 — Lane merge tidy-up; the parallel-lane experiment ends

Lanes A and B are merged (PRs #32/#33/#34) and the working model reverts to
**serial** at the maintainer's call — the coordination overhead of watching
three sessions outweighed the throughput. The merged state was verified
before closing the experiment: **1197/1197, `GATE: PASSED`** (114.2s wall,
3 shards), typecheck clean, doc-ref lint clean. Both lanes' work composes;
nothing needed reverting. What the merge left behind:

- **A duplicate backlog id — the collision the lane model was supposed to
  prevent, in the one file both lanes had to touch.** Lane A filed
  **B-101** (predicate-carrier residue cleanup, from CT-R5/CT-R3) and lane
  B independently filed **B-101** (a CI registration-count check). Neither
  session could see the other's uncommitted work, and the merge was clean
  because the two entries landed in different sections of `backlog.md` —
  a textual non-conflict over a semantic one. Lane A keeps the number: it
  is cited by ratified CT-R3/CT-R5 rulings in `docs/decisions.md`, so it
  is the one that cannot move. Lane B's is renumbered **B-103**. The
  general lesson for the proposed methodology amendment: *lane
  disjointness over source files does not extend to shared registers with
  a monotonic id space* — `backlog.md` and `decisions.md` mint ids, and
  two lanes minting concurrently collide silently.
- **Four stale `npx tsx src/test.ts` invocations** outside lane B's file
  set, so it could not fix them: `docs/getting-started.md` (a consumable —
  the command a new reader would run first), `demos/rung1/README.md`,
  `bench/README.md`, and the header comment in `scripts/doc-ref-lint.ts`.
  The getting-started entry now names both `npm test` and
  `npm run test:shards`; the two READMEs point at `src/test/tooling.ts`,
  where those tests actually live. `doc-ref-lint` never caught these:
  it resolves markdown *references*, and these are shell commands in
  fenced blocks.
- **`docs/PROCESS.md` §5 still lists `npx tsx src/test.ts`** in the
  landing checklist. Tier 0 — surfaced, not edited (PROCESS §7).
- **B-104 filed**: retire the `__*` identifier convention (maintainer
  directive). The survey behind it is in the item: the host-plane half is
  a mechanical rename, the binding-plane half is a partition-test
  replacement and needs a ruling, and the lint ratchet cannot presently
  see template literals or property access.

## 2026-08 — The suite splits: `src/test.ts` becomes `src/test/` (lane B)

The file two work streams could not avoid meeting in is gone. `src/test.ts`
was 12,281 lines and appeared in **88% of source commits** (35 of 40) — not
a hot file but a universal one, which is why lane B was a prerequisite
rather than an optimization (CHANGELOG "Parallel lanes"). It is now
`src/test/`: **21 modules behind an index that registers nothing**, largest
1,556 lines. A lane-D session working `effects.ts` and a lane-C session
adding a tooling test no longer touch the same file. **Lane C opens.**

- **The index is an index.** `src/test/index.ts` is 66 lines: the area
  imports in suite order, the async section chain, the summary call. Each
  area registers its own tests when its module is imported. Roster and
  per-module roles: `docs/design/implementation-map.md` §`src/test/`.
- **Everything the sharding model needs stayed single-sourced.** The
  counters, the name-hash shard assignment, the registration count and the
  corpus-walk accumulators live in `harness.ts`/`alg-files.ts`, so N
  modules registering into them is indistinguishable from one file doing
  it. The proof is arithmetic: per-shard counts were **407/418/374 at every
  one of the six commits**, identical to the pre-split suite. Shard
  assignment is by test NAME, so which module a test lives in — and when
  that module loads — cannot move it between shards. That property is what
  made the split tractable, and it is why the split did not disturb it.
- **1197 throughout**, sequential and sharded, with the `everyShard`
  registry-completeness check, the 49-file corpus walk, the `>= 15`
  tripwire on both paths, `ALLEGRO_TEST_FILTER` (async included) and
  `ALLEGRO_TEST_TRACE` verified at each chunk. No test condition was
  weakened; three were changed, each with maintainer sign-off, recorded
  below.

**C0, the prerequisite nobody had noticed.** `src/boundary-tests.ts`
excluded `src/test.ts` from the accessor lint ratchet by exact path, and
**92 violations** had accumulated behind that exemption — 45 `__*` string
literals, 29 `bindings.get("__…")`, 18 direct `.components` reads. Moving
any of them into a new module would have hard-failed the ratchet
(`hardFail: true`, scan glob `src/*.ts` + `src/**/*.ts`). CLAUDE.md already
stated the rule without carve-out, so the exemption was a hole in
enforcement rather than a sanctioned exception, and it was closed at the
source: 89 sites migrated mechanically onto accessors `src/slots.ts`
already exported (`getName`, `getMembers`, `channelReadRaw(x, "type")`,
`componentsView`, `SLOT_KEYS`, …). Three had no accessor and were decided:
the `__isGeneric` retirement guard was dropped (retired slots are retired
as a class now), the `__anon_` prefix match became a check by exclusion,
and one dead `??` fallback arm — probed, never reached — was removed in
favour of a strictly stricter `channelReadRaw`. Zero violations remain, and
the suite modules are ratcheted like production code.

**The near miss, recorded because every gate missed it.** C1's first cut
took everything between the math extension and the module-loader header,
which swallowed nine `extension: *` tests living in that span. Typecheck
was clean, a filtered smoke run was green, and the suite would have
reported **1188/1188 with `GATE: PASSED`** — a uniformly smaller suite is
perfectly self-consistent. What caught it was diffing `registered=` against
the previous commit: 1197 vs 1188. Same cross-check that caught the
original 93-test loss (CHANGELOG "Suite & compile performance"), applied
across time instead of across shards.

Two things followed, both landed as **C1b**:

- **The floor was slack.** `suiteFloor` was 979 against a 1197-test suite —
  a fifth of the suite could vanish before the mass-disablement tripwire
  fired. Now 1197, negative-tested: with nine registrations disabled the
  run reports `suite shrank: 1188 tests < committed floor 1197` and exits
  1, on both the sequential path and the aggregate. The baseline note
  carries the rule that keeps it honest — hold the floor AT the suite size;
  a floor kept comfortably below it is not a tripwire. Follow-on **B-101**:
  make this a CI check rather than a number someone remembers to raise.
- **`npm test` had never run.** `tsx` was undeclared, so the sequential
  entry point documented in CLAUDE.md and PROCESS §5's checklist failed
  from a clean install with `tsx: not found`. CI never noticed: it runs
  `test:shards`, which spawns `npx tsx`. Declared; `npm test` completes.

**Method.** After C1, extraction ran through a tool that MOVES a
marker-delimited range verbatim and refuses to write when the total
registration count changes — a range cannot be deleted while only part of
it is copied. It caught nothing further, which is the point. Its own faults
(hoisting only single-line imports; inserting an import into the middle of
a multi-line one) were found by typecheck and fixed in the tool, with C3
redone from a clean backup rather than patched.

Sequence: C0 accessors · C1 harness + rename · C1b floor/tsx · C2 leaves
(grammar2, PCP, async, tooling) · C3 semantics (refinements, effects,
totality, proofs) · C4 type system · C5 the rest, index rewritten.
Follow-on **B-102**: `SCAN_EXCLUDE` still names the now-deleted
`src/test.ts` — inert, but a stale exemption invites reopening the hole.

## 2026-08 — B-014 close-out: CT-R1–CT-R6 ratified and indexed

The gate decision on the contracts reval. B-014 closes.

- **CT-R1–CT-R6 ratified as recommended** (maintainer). `contracts.md`'s
  header and §10 flip from "proposed, awaiting ratification" to binding
  design truth for the contracts area.
- **Indexed** (`docs/decisions.md`): the **CT-R** family joins the D-,
  E-R, U-R, R-R, V-R, CE-R and T-R sections as one-line rows with status
  and reasoning pointers, per the register's rule that plan- and
  design-scoped ruling families are indexed when their gate passes.
- **Follow-ons routed to real owners** rather than left in the closed
  item's prose: **B-057** — its scope was settled by this item, as its
  own entry always said it would be (relocate the undischarged
  `requires` check to the call site, which also supplies the missing
  counterexample origin; relational predicates; the `assumes`
  trust-boundary form against D34's admitted tier; contracts in the
  verdict / `obligations` / assumption ledger; `ensures` over params).
  **B-101** (new, lane D) — the predicate-carrier residue: the legacy
  `domain` dual-read that v1's own Chunk-1 cleanup task never landed,
  the writerless `type-invariant` predicate source, and the
  `assume_invariant` retirement CT-R3 calls for. **B-099** — carries the
  contract severity knobs alongside the totality ones.

Docs-only. 1197/1197 green

## 2026-08 — B-014: contracts design revalidation (`contracts.md`)

The M4 reval line continues in **lane A**: the v1 Phase-C contract design
(`lucid-discharging-lambek.md` + `crystal-proving-curry.md` §Phase C) is
revalidated against the shipped post-B-028 system and lands as the
durable Tier-1 doc `docs/design/standard/contracts.md`. Docs-only, no
`src/` touched — lane B holds `src/test.ts` concurrently.

- **The model was absorbed, not just shipped**: v1's standalone
  `predicates` component became one arm of the D36 knowledge lattice.
  The doc restates contracts over that lattice — two carriers
  (intrinsic on the value, occurrence in the §4 facts plane) meeting at
  each check — which is why an earlier `assert` and a construction
  certificate discharge a later `requires` through one path.
- **Lowering recorded as it shipped**, not as planned: marker primitives
  consumed by the tree-builder's contract preprocessor (`requires`
  sequenced ahead of the body through `seq`; `ensures` wrapping the
  result via a parse-built one-param lambda over `_`), rather than the
  planned assert-at-entry plus let-binding wrapper. `ensures_check`
  forwards TailCall sentinels, so the post-condition fires against the
  eventual base-case value.
- **Sink-based checking splits in two** (CT-R1). The v1 principle —
  check where the property is demanded — already ships as *discharge*:
  PE evaluates a `requires` with the caller's knowledge, so
  `abs_pos(PositiveInt(7))` emits nothing. What never shipped is
  *relocating the residual* to the call site, which is codegen and
  diagnostics (it is also what would supply the call-site origin missing
  from counterexamples). `--strict` was never built at all.
- **Invariants are refinements** (CT-R4): the `Type.invariant` fluent
  API is deleted (D45/C6.1b), `__invariantsList` is writerless, and
  "inheritance" is refinement layering over the `Type.refines` chain
  after D44 retired the declared is-a edge. The v1 chunk-4 design is
  discarded rather than carried forward; the D32 construction guard
  shipped considerably stronger than the plan asked for.
- **`assume` was never actually rejected** (CT-R3). `Law.assume` (E-R4)
  and `assume terminates` (CE-R3) both ship as ledger-visible admitted
  tiers. The outlier is `assume_invariant`: registered and callable by
  name, but given no grammar sugar and called from nowhere in the tree,
  and it attaches a fact *without recording it* — the one path in the
  system that trusts silently. Recommended for retirement rather than
  surfacing.
- **The gap worth naming** (CT-R6): contracts reach `inspect` and
  nothing else. Theorems, law obligations, coercion obligations, div
  obligations and liveness axioms all reach the verdict and the
  assumption ledger; an undischarged `requires` — a pending obligation
  by D34's own definition — does not. A project can read a clean verdict
  while carrying unproven preconditions.
- **Guidance the sources never wrote down**: when to reach for a
  refinement vs. a contract vs. `assert` vs. `proven`/laws, with the
  preference ordering and its reasoning (§8).
- Follow-ons proposed rather than assumed: **B-057**'s scope settled per
  the item's own "scope decided during B-014" (relocation, relational
  predicates, `assumes`, ledger visibility, `ensures` over params);
  **B-101** filed for the predicate-carrier residue (legacy `domain`
  dual-read — v1's own unlanded cleanup task — plus the writerless
  `type-invariant` source and `assume_invariant`); contract knobs
  ridered onto **B-099**.

**CT-R1–CT-R6 are PROPOSED with recommendations — awaiting maintainer
ratification. B-014 closes on the gate decision**, at which point the
family is indexed in `docs/decisions.md` per that register's gate-pass
rule.

Docs-only. Typecheck clean; 1197/1197 green (sharded gate, 89.3s);
doc-ref lint clean.

## 2026-08 — Parallel lanes: the working model, plus register cleanup

A development-structure review, prompted by the question of what can be
worked concurrently. The grouping is empirical: co-change frequency over
the last 40 `src/`+`lib/` commits, not the layer spine.

- **The lane model** (`docs/backlog.md` §"Parallel lanes",
  maintainer-ratified): items share a lane when they edit the same
  files. **A** reval docs (no `src/` at all) · **B** the suite split ·
  **C** capability tracks · **D** L2 semantics. A and B run now; C opens
  once B lands; **D is internally serial permanently** — B-089, B-100,
  B-099 and the rest of the Standard band converge on `types-std.ts` /
  `primitives.ts` / `evaluator.ts`, which is architectural coupling no
  tooling change removes. Landing B lets C and D run as lanes in
  parallel with *each other*; it does not make D internally parallel.
- **The measurement behind it**: `src/test.ts` is touched by **88% of
  source commits** (35 of 40) at 12,281 lines — not a hot file but a
  universal one, so any two code streams meet there. Second tier:
  `types-std.ts` and `primitives.ts` at 45% each. This is why lane B is
  a prerequisite rather than an optimization.
- **Gate policy per lane** (ratified): A/B/C run pre-ratified chunk
  SEQUENCES — the chunk list is approved once per arc and lands in
  order; D keeps the per-chunk stop-and-summarize gate. This needed two
  Tier-0 PROCESS sentences (§3's per-lane exception to stop-after-every-
  chunk, and §7's lane rule); they were proposed rather than landed, per
  the rule that agents never land Tier-0 changes, then **approved by the
  maintainer in-session and applied**. Record of the proposal:
  `docs/plans/parallel-lanes-process-delta.md` (now closed). The
  maintainer additionally recorded intent to evaluate the lane model as
  a candidate majodali/methodology amendment — this run is its evidence,
  so observations against it should be gathered as the lanes proceed.
- **Register cleanup**: **B-058 superseded by B-099** — the same
  per-project severity surface described twice, B-099 having been minted
  during the B-018 close-out without checking; B-099 keeps the work
  because the ratified design docs point at it. The Tranche C head
  claimed B-027's chunks were "underway" when the arc closed three arcs
  ago. `implementation-map.md` still described a 1149-test suite (1197,
  now with the sharding surface recorded).
- **Withdrawn finding**: the review also reported 13 merged branches left
  undeleted. That was wrong — they are auto-deleted on merge; the local
  remote-tracking refs were simply stale, and `git fetch --prune` shows
  zero. No hygiene issue exists.

Docs-only.

## 2026-08 — Suite & compile performance: T-R6 executed and broadened, sharded gate

The landing gate took ~17 minutes and ran twice per PR. It now takes
~5.5 minutes sequentially, ~3 minutes sharded, once per PR — and the
biggest win is a compile-time fix that helps every user, not just CI.

- **T-R6 executed, then BROADENED (maintainer-ratified).** PE inlines a
  call by substituting arguments into the body and re-evaluating. With
  an unresolved argument a RECURSIVE call cannot converge — the base
  case is undecidable without a concrete argument — so PE unfolded to
  MAX_DEPTH, blew the JS stack, and discarded the result as a
  `precompile-type-error`. As ratified, T-R6 cut only `undischarged`
  bindings, which left the pathology in place for exactly the functions
  that were PROVEN total: `factorial(n: NonNeg)` (tier `auto`) cost
  **71.1s** to compile and emitted a spurious "Maximum call stack size
  exceeded" on correct code, while the same function over bare `Int`
  (undischarged, hence cut) took **0.1s**. Proving termination was
  punished ~700×. Termination discharge was the wrong predicate; the
  cutoff now keys on **cycle membership** (SCCs the analyzer already
  computes). After: **0.2s**, no notification.
- **The cutoff has to precede precompile.** The first implementation
  changed nothing (78.8s → 76.1s) because 124k inline expansions
  completed before the analysis block that computes the tiers was even
  reached. The divergence analysis — pure static AST work that does not
  consume precompile's output — now runs ahead of precompile; the
  STAMPING half stays after it, since it writes into the
  `__inferredEffects` precompile populates.
- **String conversion**: `stringToBits`/`bitsToString` constructed a
  fresh `TextEncoder`/`TextDecoder` per call on the hottest path in the
  system. Hoisted to module singletons (~5.5% on an interleaved A/B of
  the round-trip; browser-compat invariant unchanged).
- **Sharded gate**: `ALLEGRO_TEST_SHARD="i/n"` plus
  `scripts/test-shards.mjs`, which aggregates the shards and applies the
  gate to the total. Assignment is by NAME HASH, not registration index
  — an index scheme desynchronizes the moment one shard registers
  conditionally, and the first version did exactly that, silently losing
  93 tests until the aggregator's registered-count cross-check caught
  it. **Everything distributes, including the `.alg` corpus**: tests
  whose subject is the shard's OWN work (the registry-completeness walk)
  run in every shard over that shard's files, so the union covers what
  the single-process run covers. Two conditions can only be evaluated
  where the total is known, so the aggregator owns them at the SAME
  thresholds — the suite-count floor and the `>= 15` corpus-coverage
  tripwire — and it cross-checks that every shard registered the same
  suite. Nothing was softened per shard.
- **CI**: `push:` and `pull_request:` both fired for same-repo PR
  branches, so every PR ran the full gate TWICE on one commit. push is
  now restricted to main; superseded runs are cancelled (never on main).
- **`asyncTest` honored neither the name filter nor sharding** — a
  "filtered" dev run still paid for the entire async block, which is
  what made short timeouts look like hangs during this work.

Measured end to end: **1015s → 333.7s sequential (3.0×) and 129.5s
sharded (7.8× overall)**; on GitHub's runners the single check went from
~10m54s (twice per PR) to **2m43s** (once). 1197/1197 green throughout;
no test conditions weakened.

Follow-ups registered rather than assumed: **B-100** — a soundness
review of the broadened T-R6, and of the checking algorithm itself,
since PE reaching host stack overflow (surfacing as a
`precompile-type-error` on correct code) is a symptom the cutoff hides
rather than cures.

## 2026-08 — B-018 close-out: T-R1–T-R6 ratified; ruling families indexed

The gate decision on the totality reval, plus the register hygiene it
surfaced. B-018 closes.

- **T-R1–T-R6 ratified as recommended** (maintainer). `totality.md`'s
  header and §8 flip from "awaiting ratification" to binding design
  truth; the D34 register row now points at the severity
  reconciliation instead of forward-referencing B-018.
- **Ruling families indexed** (`docs/decisions.md`): the register's own
  rule — plan-scoped `X-R` families are indexed here when their plan's
  gate passes — had three outstanding debts, all from arcs closed this
  session. **V-R1–V-R8** (S3 visibility, B-097), **CE-R1–CE-R8**
  (completion effects, B-028) and the new **T-R1–T-R6** are now one-line
  rows with status and reasoning pointers, matching the E-R/U-R/R-R
  sections' shape.
- **Follow-ons routed to real owners** rather than left in the closed
  item's prose: **B-099** (new) — project severity configuration, the
  T-R2 surface: per-kind promotion, `total`-by-default, blanket axiom
  patterns, and the two CE-R8 severity knobs, blocked only on Allegro
  having no project-config substrate yet; **B-087** — now carries the
  T-R6 divergence-aware inlining cutoff (`undischarged`/`partial`
  bindings are never PE-inlined) with the measured ~43s/compile
  pathology.

Docs-only. 1197/1197 green.

## 2026-08 — B-018: totality design revalidation (`totality.md`)

The M4 reval line resumes: the v1 Phase-E totality design is
revalidated against the post-B-028 system and lands as the durable
Tier-1 design doc `docs/design/standard/totality.md`.

- **The severity reconciliation** (the item's reason for existing):
  v1's notify-by-default and D34's strict-by-default bind at different
  levels and compose — strictness is unconditional at discharge
  ACCOUNTING (every tier recorded, nothing silent) and at the CONTRACT
  (declarations, `total`, annotations halt since F3); info remains the
  migration-era default for UNDECLARED code; the flip to strict is a
  per-project config decision (designed shape recorded), never a
  global break. Proposed as T-R1–T-R3.
- **Archive disposition** (§6): per-stage map of
  `phase-e-totality-plan.md` — Stages 0/2/3/6 shipped (some
  strengthened: `total` real, unrecognized `decreases` a recorded
  admission), Stage 1 shipped narrower with the closed-sum/record/
  dead-case taxonomy kept [designed], Stage 4 reshaped
  (all-edges-decrease over Tarjan SCCs replaces the common-lex-measure
  requirement — T-R4), Stage 5's `[t: Totality]` marker system
  DISCARDED (totality polymorphism is subsumed by div riding the
  effect calculus — T-R5).
- **Riders recorded**: T-R2 project severity config (owns
  `total`-by-default, per-kind promotion, blanket axioms, the CE-R8
  severity knobs); T-R6 divergence-aware inlining cutoff for the
  measured ~43s precompile pathology (with B-087).
- Hygiene: `lib/totality.alg` header refreshed (comments only — it
  still described `total` as "reserved"); the standard-layer README's
  halt claim corrected per CE-R8 (same correction CLAUDE.md got at
  F4); design indexes updated.

Docs-only (one lib comment block). T-R1–T-R6 proposed —
awaiting maintainer ratification; B-018 closes on the gate decision.
1197/1197 green.

## 2026-08 — B-028 F4: D32 guarded projection + arc release

The completion arc's final chunk: the D32 guard is real end-to-end,
arrival order is confluent, and the arc's decisions are stamped
EXECUTED. B-028 closes.

- **Guarded projection** (D32): the success arm was already emergent
  (projections, touched-field reads, and method calls on a guarded
  construction re-fire through the cascade and resolve — now pinned by
  tests). The FAILURE arm was the new machinery: a failed construction
  completes as an error value, and its dependents' member accesses
  THREW out of the completion cascade (an uncaught throw in the async
  drain — host crash). The dispatch not-found exits now propagate
  viral channels: a projection over a failed guarded construction
  completes as the CONSTRUCTION's error, never a fresh dispatch error
  and never a throw. Error's own members still dispatch normally.
- **Stages-of-arrival confluence** (D33): when the invariant's field
  landed FIRST, construction completed with the untouched slot still a
  pending symbol — the stored instance and `print` output were
  arrival-order dependent. Two coordinated fixes: COMPLETION
  REPLACEMENT (a resolving future substitutes into complete
  dependents' data slots — copy-on-write, monotone, write-once
  untouched; gated to slots referencing marked future/import cells so
  quoted-AST data held in slots is never re-executed by the cascade)
  and `print` DEFERRING past pending slots (io must not observe
  scheduling order without a `sched` label). Folded and both arrival
  orders now agree byte-for-byte — instance and output alike.
- **Invariant-predicate div gate** (D32/CE-R7): a value-inspecting
  invariant predicate must be div-free or the guard could hang.
  Identity probe + callee sweep (analysis stamps for same-compilation
  callees, effect channels for module leaves) — deliberately NOT an
  on-demand predicate precompile, which re-opened the F3
  branch-exploration hazard on a hot path. Recognized scalar domains
  discharge without running the predicate (the shipped opaque-domain
  discriminator); the D34 spectrum lifts the gate (`assume
  terminates` / `decreases`), and the refusal names the diverging
  callee.
- **Docs release**: structures.md §10 stamped EXECUTED (with recorded
  residues); D16/D31–D34 → EXECUTED in the register; effects.md
  roster gains `sched` and `div`; language-reference gains the
  async/completion section; CLAUDE.md's halt invariant corrected to
  shipped reality per CE-R8 (construction-path invariant failure =
  error value; non-exhaustive match = info — promoting either is a
  maintainer decision, deliberately not smuggled). Plan closed;
  backlog B-028 checked with riders routed (B-047, B-048, D35, B-018
  severity + the F4-measured precompile-inlining rider, select/
  cancellation/timers, S5 conformance, nested-slot replacement).
- **Chunk-time finding** (for the rider): the pre-existing precompile
  PE-inlining of divergent non-same-arg recursion (`loop(n + 1)`)
  measured ~43s for a single compile on the session container — first
  hard number behind the divergence-aware inlining cutoff.

4 new tests (guard success arm; failure arm; stages-of-arrival
confluence; invariant div gate + discharge). 1197/1197 green.
B-028 closes — the completion arc is released.

## 2026-08 — B-028 F3: `div` — the flip (D31/D34 live)

The completion arc's policy chunk: divergence is a first-class
computed effect and D34's discharge spectrum is real.

- **`div` rides the effect calculus** (CE-R1): the termination
  analysis runs BEFORE effect-declaration checking and writes `div`
  into each undischarged binding's inferred set — the existing
  inferred-⊆-declared check and its existing halt carry it with no
  new enforcement machinery. `effects pure` on a possibly-diverging
  function HALTS ("undeclared: div"); an undeclared function carries
  `div` visibly without halting. The closure propagates div up the
  call graph (admitted axioms block it; witnessed metrics transmit
  it — they prove only the function's own recursion); cross-module
  leaves answer through their effect sets. The long-reserved
  needs-annotation notification finally fires for inherited div.
- **D34 tiers recorded per binding** (CE-R2): auto (non-recursive, or
  provable recursion) / witnessed (kernel-checked `decreases`) /
  admitted (`assume terminates`, or an unrecognized `decreases` shape
  — the formerly SILENT trust is now a recorded admission) /
  undischarged (`partial`, or unproven recursion). `checkTermination`
  is now a thin wrapper over the unified `analyzeDivergence` — same
  findings, one pass.
- **Surface forms** (CE-R3): `total` (per-function strict opt-in —
  undischarged div on a `total` function is a compile error) and
  `assume terminates` (the admitted liveness axiom) land in
  `lib/totality.alg` through the sanctioned lowering chain.
- **The purity gates see div** (CE-R7): a possibly-diverging `eq` or
  coercion fails the E-R5 gate mechanically.
- **Verdict/CLI wiring** (CE-R2/CE-R4): the verdict gains a
  "completion (div discharge, D34)" block; admitted terminations and
  admitted liveness of USED async sources join the assumption ledger;
  undischarged div counts as a pending obligation and exports through
  `obligations` for PCP workers; inspect's totality filter carries
  the new kinds. All additive — pcp/1 unchanged, clean modules'
  verdicts byte-stable.
- **The corpus sweep (deltas 3–4) found exactly one customer**:
  `lib/units.alg`'s `dim_render_from` — unprovable count-up recursion
  whose inferred div cascaded through `dim_name` into the arithmetic
  surface and tripped the units `eq` on the E-R5 gate. Discharged by
  unrolling over the fixed 7-dimension domain (output byte-identical;
  web lib registry re-synced). Deltas 5–6 landed as pre-declared
  (finding messages unchanged; trusted `decreases` now recorded).

Six new tests: tier assignment, the declared contract halting on own
and inherited div, propagation notices, `total`/`assume terminates`,
the verified/trusted `decreases` split, and the eq gate.

## 2026-08 — B-028 F2: typed futures + detection (D33/D16 complete)

The completion arc's second chunk — futures become honest typed
values and incompleteness detection becomes an effect:

- **`Future[T]` exists** (CE-R5): minted through `buildGenericType`
  (memoized — identity equality free) with D33's flattening
  (`Future[Future[T]]` IS `Future[T]`) in the constructor; bound as
  `Future` in the standard extension. `delay` stamps `Future[Int]`,
  `fetch` stamps `Future[String]`. The annotation vanishes on
  resolution for free — carrier re-evaluation lets the resolved
  value's own type shadow it.
- **The call boundary checks landed knowledge, defers the rest**
  (CE-R5/D11) at BOTH sites: `checkArgType` (call path — a
  `Future[String]` where `Int` is expected is a real type error NOW;
  a matching element type flows into the body as a residual per PE
  Rule 1) and `type_check_impl` (annotation/return path — same
  element check, but deferral is a RESIDUAL that re-fires on
  resolution, so refinement predicates run against the real value:
  `w: NonNeg = delay(5)` completes to a checked 0).
- **`is_resolved` ships** (CE-R4/D33): lazy (an eager registration
  would residualize and never answer false), `sched`-labeled — the
  `certificate_peek`/`observe` precedent: scheduling-dependent
  answers break congruence, so pure code cannot ask. The label rides
  the existing calculus end-to-end: `effects pure` + `is_resolved`
  halts compilation naming `sched`; `effects sched` passes; F3a
  compile-mode deferral comes free (the answer never folds at
  compile time).
- **Modules evaluate with the session's FutureManager** (CE-R6): the
  loader threads it (option → evalSource), the CLI file runner
  creates one manager before module loading, and F1's mint-capture
  makes module-minted futures settle correctly after the manager
  re-points. Top-level async inside a module works and drains with
  the session; absent a manager the explicit host-capability error
  stands (a configuration error, not value incompleteness).
- **Liveness dispositions declared** (CE-R4/D34): `delay` = live by
  construction (a timer fires); `fetch` = admitted, resting on the
  named axiom "the fetched endpoint eventually responds" —
  registered at source-registration time, ledger wiring lands with
  F3's tiers.

Six new async tests. Conscious delta 2 (pending bindings now render
with `Future` typing) surfaced no snapshot changes — no pinned output
contains a pending value.

## 2026-08 — B-028 F1: substrate hardening (completion arc opens; CE-R1–CE-R8 ratified)

The completion-effects arc opened (plan `completion-effects.md`,
CE-R1–CE-R8 ratified as recommended, PR #23) and its first chunk
landed — no policy change; every fix makes shipped design words true:

- **Write-once is an invariant, not a convention** (D33): a second
  phase resolution of a completed cell now throws
  (`applyPhase` — the interface future/import cells actually resolve
  through; `resolveCell` keeps serving legitimate same-pass
  rebinding). Boundary-tested.
- **Cross-pass future resolution fixed** (REPL/web): the resolving
  closure captured the manager's registry/ctx at RESOLUTION time, so
  a future minted in pass N that resolved during pass N+1 applied its
  phase into a registry that never tracked the cell — dependents
  silently never re-evaluated. `createFuture` now captures the
  minting pass's pair and settles there first, then into the current
  pass when re-pointed. Value and rejection share one settle path
  (rejection stays an error VALUE, D11 — now tested).
- **The forward-chaining cascade is iterative**: recursion depth was
  bounded by dependency-chain length (stack risk on long chains);
  the loop preserves semantics exactly — termination is structural.
- **CE-R8 move 1 — the D32 soundness hole closed**: `refined.__construct`
  adopts the tri-state. Constructing through a value-inspecting
  invariant whose predicate reads a still-pending field RESIDUALIZES
  construction (pre-F1 it silently tagged the value as if the
  invariant held); re-fire happens through a check-only residual over
  the BUILT value (re-running the parent constructor would re-mint
  futures per cascade pass), with copy-on-write RESOLVED-SLOT
  SUBSTITUTION so the re-fired predicate — and the finally tagged
  instance — see real values, not stale symbols. A failing invariant
  over a future errors before the value exists; a passing one
  constructs with resolved slots. `collectSymbolRefs` walks data-
  structure bindings (a pending future in a field IS a dependency).
- **B-087 memo landed, suspect refuted**: `exhTypeLookup` is memoized
  (correct, and a div-inference prerequisite) but A/B measures ~2% on
  the 65s demo — the backlog's hotspot hypothesis was wrong; B-087
  stays open with the finding recorded.

Five new async tests (cross-pass, rejection-as-value, write-once,
failing/passing guarded construction).

## 2026-08 — B-097 V4: evidence hardening + forgery E live (S3 arc complete)

The visibility arc's release chunk — verification and record, no new
policy:

- **Forgery E is LIVE — the last skeleton retires; the D21 roster
  (A–F) is fully live.** The battery loads a holder module through the
  production loader (writer capability module-private, only the usage
  surface exported) and proves the ocap discipline is
  language-enforced: the unexported writer is refused through dot
  access (module mediator), flat `use`-injection (export-set filter),
  and the wire (D42 partition — resolves to nothing, mints nothing),
  while the exported surface exercises the capability normally. The
  roster test is STRENGTHENED: no skeletons may remain.
- **Evidence capsule hardening (V-R2)** asserted in the boundary
  battery: D24 capability shape (PrimitiveFunction closure, no data
  plane), print-redacted (`<primitive:evidence>`), answers only
  `holds(name)`; and non-fabrication — user-built look-alike closures
  grant nothing because kernel mediation reads the evaluator-supplied
  context, never a passed capsule.
- **D41 confluence (stages 3–4) gets its harness**: folded (static
  receiver) and late (residual completed at call time) mediation agree
  — on denial (same "private to" refusal) and on access (same value).
- **Docs sync**: structures.md §6/§13 execution stamps + Appendix C
  row E flipped; type-system.md §3 rewritten (the "no private
  keywords" era is over — combinator surface documented); modules.md
  encapsulation half updated; language-reference gains the private
  example; decisions register D41/D42/D43 marked EXECUTED.

`docs/plans/visibility.md` closes: all four chunks landed (V1
substrate, V2 pipeline, V3 flip, V4 hardening). Riders live with their
owners (keyword syntax B-043, readonly semantics B-046, sync/async
B-047, internal/protected reserved per V-R3, downcast refusal on the
C3.2 deferred list). Perf floor untouched (warn-only, no drift).

## 2026-08 — Methodology pin bumped to v1.2.0 (+ register cleanup)

Compliance target migrated 1.1.0 → 1.2.0 (Binding block +
Classification — landed via PR #19's migration pass; both v1.2.0
amendments ship migration-note: none, so the pin bump was the whole
migration). This entry is the follow-up cleanup: the CHANGELOG record
(the v1.1.0 bump's precedent) and the Audit-log backfill — the
post-bump form audit (0 violations / 0 warnings, clearing the
2026-08-21 Article 8 lag warning) was recorded only in the migration
commit's message; `docs/audits.md` now carries its register entry.

## 2026-08 — B-097 V3: private members (the flip)

The S3 arc's policy chunk: D43 declared modifiers exist and the kernel
mediator enforces them. Everything below is inert for types that
declare no private members (one host-flag read on the hot path):

- **`private(...)` combinator** in `Type.define`/`Interface.define`
  specs (V-R5): `{secret: private(Int), helper: private(fn)}` marks
  the declaration; the attribute rides the member DESCRIPTOR (the
  `getter` precedent). `readonly(...)` is registered as RESERVED
  vocabulary — recorded on the descriptor, inert until B-046. Keyword
  syntax stays parked on B-043 and will lower to these attributes.
- **Kernel mediation** (`assertMemberReachable`, D41 stage 3): a
  private member resolves only for contexts holding the type's member
  privilege. Evidence is possession realized on the C2 chain: dispatch
  PLANTS a kernel privilege layer over the call-site scope when it
  evaluates the type's own member bodies (methods, getters, operators,
  the declared `construct`), so the type's own code reaches its
  privates and nothing else does — denial says `'x' is private to 'T'`
  (names-public, per V-R5). Pure; folds at PE time (V-R8). The gate
  covers dot/bracket/interpolation, BOTH operator bridges
  (PRIM_TO_METHOD and `typed_*`), and the meta path.
- **Private symbols are type-local** (V-R3): a `private(...)`
  declaration never draws — it cannot override a drawn member (a
  base-name collision with a drawn member is a define-time error),
  drawing a foreign private is a denial, and bundle privates never
  propagate into drawing types.
- **Bespoke readers close per policy** (V-R6): destructuring a private
  field outside its scope is an ERROR naming privacy (inside a member
  body it works — privilege held); `formatValue` and the auto
  `toString` omit private fields with an honest `…` marker;
  structural/declared conformance counts only externally-reachable
  members (an actual-side private satisfies nothing; an expected-side
  private requires nothing).
- **Reflection per V-R7**: enumeration surfaces and flags stay free
  and caller-independent (`memberDescriptorsOf` counts unchanged;
  descriptor `name`/`private` pairs list for everyone); the ACCESSOR
  is gated — `ctx_bindings` withholds private (name, value) pairs on
  instances and the `value` (implementation) pair on private members'
  descriptors without possession evidence.

Conscious deltas 4–7 landed as pre-declared (all latent — no existing
test or demo used privates; delta 4's module-refusal substring set did
not need extending since module denials are unchanged). Lowering shape
untouched. New tests: field/method/operator denials + internal access,
destructuring error + privileged destructure, printer honesty,
conformance filtering, draw denial, shadow error, reflection gates,
readonly inertness.

## 2026-08 — B-097 V2: pipeline unification (mediation seam in place)

The D41 pipeline's plumbing lands with no policy change — everything
still public; V3 flips the switch:

- **One dispatch ladder** (`dispatchThroughType`): the typed
  descriptor+protocol path and the untyped/meta-type path (previously
  a drifting shadow copy with NO availability gate) now share one
  implementation. Conscious delta 2 (ratified): the meta path gains
  the same C3.2 availability refusals as the typed path.
- **The availability gate is extracted** to `assertMemberAvailable`
  (types-std) and now also guards **operator dispatch** — the formerly
  deferred C3.2 item: `a + b` through PRIM_TO_METHOD checks the
  occurrence bound exactly as `a.add` would (conscious delta 3).
- **`fallbackMember` is 3-ary**: hooks receive the V-R2 EVIDENCE
  CAPSULE — a kernel-minted opaque closure (D24 capability shape,
  print-redacted, non-enumerable) answering only `holds(name)` against
  the access-site scope chain. Kernel hooks ignore it today; V3's
  possession tests consume it.
- **The hook runs through the evaluator** (`applyPrimitive`), so an
  effectful fallbackMember's tags propagate into inference —
  previously silently discarded (called raw with dropped ctx). The
  three `undefined as any` ctx drops (getter call, hook invocation,
  meta getter) are repaired.
- **`typeMethod`'s raw-binding fallthrough is narrowed** to registered
  meta-protocol slots: a stray non-slot binding on a type Context is
  no longer name-reachable through dispatch.

Lowering shape unchanged — totality's HOF matcher and the source
renderer are unaffected by construction. New tests: capsule
possession answers, effect-tag survival, stray-binding refusal.

## 2026-08 — B-097 V1: visibility substrate (S3 arc opens; plan ratified)

The S3 mediated-member arc opened: `docs/plans/visibility.md` ratified
(V-R1–V-R8 + the forgery-E criterion, all as recommended — one kernel
pipeline with `fallbackMember` as the sole user hook, opaque evidence
capsule, private/public tiers, open-module policy, `private(...)`
combinator surface, bespoke-reader closure, names-free/accessors-gated
reflection, per-mediator effect tags). V1 lands the substrate:

- **Export-ness is a Binding property** (V-R4, D42, D39 addendum
  executed): `Binding.visibility` on the scope binding; `export NAME =
  …` / `export NAME(…) => …` mark the binding at build time
  (tree-builder → buildProgram → eval scope). The value-plane
  `exported` component is RETIRED — the `export` primitive is an inert
  passthrough (the `*_attach` defense precedent), nothing in the
  language writes the component, and the `y = x` aliasing wart is dead
  (conscious delta 1, ratified: the component-mechanism test reworked
  to its binding-attribute collapse-equivalent; conditions preserved).
- **Module loader** derives ONE export set from binding visibility;
  the open-module policy is explicit in code: no exports declared =
  open module (all public — the nine no-export libs unchanged), any
  export closes the module. Flat `use`-injection and the D42 wire
  partition already consume that same set.
- Slot registry row updated (D39 addendum executed; channel
  registration retained solely as the boundary battery's writer-idiom
  example). New tests: binding-level marking, alias non-export, typed
  export-fn marking.

## 2026-08 — B-096: deployed-version verification (T-tooling)

`[stage: live]` becomes auditable instead of attested. `deploy.sh` now
stamps `website/version.json` at deploy time (commit / branch /
deployedAt / dirty; gitignored — generated per deploy, uploaded by the
existing S3 sync) and warns on non-main or dirty deploys. New
`npm run check-deployed` (`scripts/check-deployed.ts`, out-of-rootDir)
fetches the stamp from the live site and compares to origin/main:
current / stale-by-N-commits / mismatch (unknown commit, dirty deploy)
/ unverifiable, with matching exit codes (0/1/2). Only a clean 404
reads as "predates the stamp" — proxy 403s and 5xx report as
unverifiable, not unstamped. Pure verdict logic (`assessDeployment`,
`parseStamp`) exported and unit-tested (7 tests, new `check-deployed`
suite section, no network in the suite); the CLI needs egress to the
site, so it runs on the owner's machine. First stamp publishes with
the owner's next deploy. Closes the chunk-1 gate flag; feeds the
Article 11 tooling picture.
## 2026-08 — Methodology pin bumped to v1.1.0

Compliance target migrated 1.0.0 → 1.1.0 (Binding block + Classification).
The release's two amendments (amendment & release process; Audit-log
register) both ship migration-note: none — the delta is
methodology-repo process machinery; no project-facing duty is minted.
Taken up the one optional hook: `docs/audits.md` seeded with the B-095
chunk-4 form-audit entry, making the Article 9 delta-ratio trigger
recordable here.

## 2026-08 — B-095: methodology adoption (majodali/methodology v1.0.0) — arc complete

Allegro is classified and structurally compliant under the pinned
methodology. Four chunks, each owner-gated; chunk 3 ran as five
per-move-reviewed PRs (#6–#10) on W-006 single-use branches.

- **Chunk 1 — Classification + Binding**: `docs/classification.md`
  (C2 / S0 / language-tool-platform / static-site, pinned 1.0.0,
  Workflow `in-dev → merged → live` + stage-reference convention) and
  the CLAUDE.md Binding block. Gate rulings: C2 confirmed; B-091
  `[stage: live]`; the drafted DEV-1 deviation withdrawn — W-006
  adopted in full; B-096 (deployed-version verification) registered.
- **Chunk 2 — Decision register (K-004)**: `docs/decisions.md` indexes
  the corpus (D1–D47, E-R, U-R, R-R, chunk + standing rulings) under
  original IDs; D48+ continues there. Side-finding: two stale
  ruling-status passages refreshed to match their ratification logs.
- **Chunk 3 — Authority relocation (K-001/K-002/K-007)**: plans tree →
  `docs/plans/` with K-007 statuses; memory audited (five inbound
  citations retargeted, 13 dead stubs deleted, A6 banner); every
  bootstrap-only fact promoted (v1-era history → this file; new
  `core-types.md`, `extension/modules.md`, `implementation-map.md`,
  `language-reference.md`; type-system + grammar-formalism sections);
  CLAUDE.md 676 → 135-line pointer bootstrap; Backlog →
  `docs/backlog.md` with root tombstone. All four Article-7 transition
  designations resolved.
- **Chunk 4 — Close-out**: PR template (practice D2) at
  `.github/pull_request_template.md`; transition section emptied;
  form-audit self-check against the rule corpus recorded in the plan;
  coordination drafts (portfolio register row, practices §5 census
  corrections) prepared for the methodology repo; risk register NOT
  seeded (K-005: no register before pressure — proposed, owner's
  call). Plan closed → this entry.

Suite green throughout (1149/1149 at every landing).

## 2026-08 — B-092 U4: rung-2 release packaging (B-092 closes — rung 2 landed)

The seriousness proof ships: demos/rung2 (3 suite-validated scenes
with break-it blocks + captured transcripts — the refinement halt, the
gate refusal, the full domain-vocabulary verify ledger), a landing-page
"A provable DSL — units of measure" section with a live sandbox and
the ledger transcript, and a Walkthrough 5 sandbox preset (both
copies).

Release-infrastructure fix: the web pages resolve `use NAME` through
inline Allegro.registerLibrary sources — index.html carried FIVE
hand-pasted drifting copies and the sandbox pages carried NONE (the
B-091 walkthrough presets using `use contracts`/`use effects` would
have failed on the deployed sandbox). New `scripts/sync-web-libs.ts`
generates the registry region in all three pages from the DISK libs
(pow, match_expr, invariants, contracts, effects, units) at marked
anchors, with byte-identical decode verification and a `--check` mode.
37-example site sweep clean against the same sources the pages now
serve.

Claims re-grade: release-track D4 flagship-DSL row → delivered;
messaging.md gains the units claim with receipts; plans manifest
units-dsl.md → landed. Residue routed: B-081 (refinement-failure
domain detail), B-089 (record-domain law sampling — flips the DSL's
pending laws to sampled with zero DSL changes). 1149/1149 green.

## 2026-08 — B-092 U3: laws + physics theorems in domain terms

Rung-2 chunk U3: Quantity draws Equatable — its refl/sym/trans law
obligations plus two declared algebraic laws (`law_mul_comm`,
`law_conv_roundtrip`) are RECORDED, all at their honest tier: pending
(record-domain quantifiers have no sample construction yet — B-089
residue — and the verdict's `?` rows are the point, per U-R3).

Physics facts discharge at the PE tier in literal syntax:
`theorem km_scale: 1 km == 1000 m`, `theorem newton_ident: 1 N ==
1 kg·m/s^2`, `verify (9.8 m/s^2).mul(2 s) == 19.6 m/s`, and F = ma
end-to-end through the refinement-typed signature. The E4 strict gate
arms over quantities: proof_trans is refused naming 'Quantity' and
both escape hatches; `Law.assume(Quantity, "trans")` opens it and the
verdict renders the weakness note + the assumption-ledger line mapping
the admitted law to the proofs resting on it — the entire ledger in
domain vocabulary.

`min`/`h` unit aliases added — found when the kernel refused
`theorem min_scale: 90 minute == 1.5 h` (unbound `h` → residual → eq
false → "proposition is false"): the build-halting theorem caught a
lib bug during demo authoring, which is the loop working as designed.

tests/units-laws.alg suite-registered + 4 TS tests (obligations
recorded, gate refusal, admitted ledger with backers, PE-tier scale
fact). 1146/1146 green. U4 (rung-2 release packaging) next.

## 2026-08 — B-092 U2: quantity literal grammar + two grammar-kernel refinements

Rung-2 chunk U2: `3 m`, `9.8 m/s^2`, `1.5 km`, `2 kg·m/s^2` parse as
quantity literals via a `grammar { }` block in lib/units.alg —
number-anchored (U-R2: only a numeric literal followed by a same-line
unit expression; computed values use the ordinary algebra), with unit
products (`·`/`*`), one `/`, and integer `^` exponents. Matched unit
idents resolve in the consumer's scope (`use units` provides them).

Two kernel refinements the chunk forced, both general (recorded in
docs/design/extension/grammar.md §4):
- **Explicit-ws override in user EBNF**: auto-interleaved `ws_any`
  matches raw newlines, which would glue `x = 3` onto the next line's
  identifier. An explicit ws production between two items (`hws`/`ws`/
  `ws_req`/`ws_any`) now suppresses the auto-wrap — adjacency-sensitive
  rules get horizontal-only whitespace.
- **expr_form splices at the FRONT of expr_atom**: the engine's alt is
  PEG-committed ordered choice, so number-led forms were dead code at
  the old before-ident splice position (the shorter `number` match
  committed first). Keyword-led forms (match) unaffected.

tests/units-sugar.alg suite-registered: literals, composition with the
algebra/refinements, the marquee domain error in literal syntax, and a
non-interference battery (cross-line non-glue, keywords after numbers,
calls/arrays/parens). 1141/1141 green. U3 (laws + theorems) next.

## 2026-08 — B-092 U1: units DSL core algebra + user-type operator dispatch

Rung-2 chunk U1 (plan `docs/plans/units-dsl.md`, U-R1–U-R5
maintainer-ratified): `lib/units.alg` — pure Allegro, zero host code.
Dimensions are structural 7-vectors (abelian group by exponent
arithmetic, E1 structural equality); one Quantity record; named
dimensions (Length, Velocity, Force, …) are REFINEMENTS over it, so
dimensional soundness is refinement discharge — the same machinery as
PositiveInt. Wrong-dimension arguments HALT at the call site through
checkArgType; same-expression mismatches are domain-vocabulary error
values ("cannot add m and s: length vs time"). Conversions, normalized
comparison, derived units (N/J/W/Pa composed via unit algebra),
mechanics SI set.

Kernel fix surfaced by the chunk: the evaluator's PRIM_TO_METHOD
operator-dispatch path handled only HOST-PRIMITIVE methods, so
user-defined record types' method impls (ComposedFunctions from
Type.define specs) fell through to raw bits ops — `q1 + q2` crashed
with `bits_add: expected Bits`. The path now dispatches
ComposedFunction members too (self-first, full values), giving every
user-defined type operator overloading — a substrate win the rung
exists to force.

tests/units-core.alg (suite-registered, F = m·a end-to-end) + 3 TS
tests (call-site halt, domain-error message, dimension group facts).
1140/1140 green. U2 (literal grammar sugar) next.

## 2026-08 — B-094 chunk 2: migration reality + `explain` (source channel complete)

The planned lazy→eager migration of the proof entry points was
re-scoped on a finding worth the record (structures.md §3.1 amended):
the combinators had ALREADY gone eager at C4.3c, and
`proof_by_eval`/`proof_check` are lazy for a load-bearing property —
they are NON-VALUE INTERPRETERS. A proposition that evaluates to a
residual or error must become a failed proof; the eager path's Rule-1
residual guard and error-virality would intercept before the impl and
silently weaken failure semantics. That is genuine control-flow
laziness, so the lazy-for-AST-access workaround class D47 targets is
empty in the kernel — D47's payoff is prospective, for NEW
meta-functions. A regression test pins the halt-not-residualize
behavior.

The reference consumer lands: **`explain(expr)`** → `"x * 3 = 12"` —
an ordinary eager primitive with `sourceAware` registration (one
line), no grammar production, no laziness, observe-tagged, with
infix-faithful rendering (compound operands parenthesize). This is
the exact pattern the rung-2 DSL uses for errors in domain terms.
3 new tests; 1136/1136 green. B-094 closes; residue (inert quote
carrier for user-level AST values, Structure-binding attachment
identity audit, attachment on completion-replacement) recorded on the
backlog entry and folded into rung-2 planning where the DSL's needs
decide priority.

## 2026-08 — B-094 chunk 1: the source channel — ASTs as channel payload (D47 ratified)

Maintainer-ratified D47 (structures.md §3.1): meta-functions receive an
operand's originating AST through the `source` channel instead of via
dedicated grammar productions or lazy registration.

- **Source-aware registration**: `makePrimitive(..., sourceAware)` —
  the data-plane analogue of `lazy`. At call sites of a source-aware
  primitive the evaluator attaches each argument's unevaluated
  Expression AST to the evaluated value (kernel origination, the only
  attachment authority). Zero cost at every other call site.
- **Binding-level attachment** (the (b) complement): resolved
  top-level bindings whose data is not a Structure carry their RHS
  AST — `x = 2 + 2` answers `source of x` → `"2 + 2"`, with lexical
  fidelity (`z = x + 1` renders `x + 1`). Structures (types, records,
  proofs) deferred pending an identity audit; residuals skipped
  (forward chaining replaces them).
- **Read surface**: `source of x` lowers to `source_get` — eager,
  OBSERVE-tagged (the certificate_peek precedent: source reads
  distinguish extensionally equal values), returning rendered TEXT via
  a new canonical `renderExprSource` (infix-aware). A raw Expression
  as a user value would read as a residual to the completion machinery
  — the inert quote carrier is deferred until user meta-functions
  land. `component_get` answers none for the key (no effect
  laundering); absent channel → none.
- **Integrity**: `source` joins the integrity-channel set — `mv_set`
  origination is refused (forged provenance would let a doctored
  channel display a different claim than the one checked). Registry
  rule flipped from the pre-D47 `positional` sketch to `drop`
  (derived values must not inherit fabricated provenance). Equality
  ignores the channel (E1).

7-test battery (binding render, lexical fidelity, none-on-absent,
drop, source-aware call site, observe inference, forgery refusal +
laundering block). Boundary lint clean (isMetaSlotKey, no new dunder
literals). 1133/1133 green. Chunk 2 (proof primitives migrate
lazy→eager source-aware) next.

## 2026-08 — B-091 slices 1–2: rung-1 release package + D2 assumption-ledger roll-up (Track R)

The first release-track content derivation (plan:
`docs/plans/release-track.md`, B-090 ratified) plus the one
functional item the rung-1 story needed, and a soundness fix it
surfaced.

- **Messaging skeleton** (`docs/messaging.md`): canonical source for
  all public copy — the three moves, the rung-1 story, claims with
  runnable receipts (delivered/demoable only), an explicit
  what-we-do-not-claim section, voice rules.
- **Rung-1 demo package** (`demos/rung1/`): four runnable scenes
  (discharge, counterexamples, effects refusal, laws + admitted tier)
  each with a commented break-it block and captured real transcripts;
  `05-prover-loop.md` walks obligations → propose → prove → verify
  with real CLI output. All four registered in the `fileTest` battery
  so the public demos are suite-validated.
- **Website refresh** (`website/index.html`): hero + three-moves intro
  on the skeleton; new Laws section (live sandbox + verify-ledger
  transcript) and Prover Loop section (real CLI transcripts + honest
  bench framing); refinement examples migrated `&&`→`&`. Sandbox
  walkthrough presets (4) added to `website/sandbox.html` +
  `web/sandbox.html`; every sandbox source verified against the
  interpreter. Deploy remains the maintainer's manual step.
- **D2 assumption-ledger roll-up**: proofs now carry a TRANSITIVE
  law-backing set (`__lawBackings`, js-property host plane — the
  `__effectSet` pattern) unioned through `proof_refl`/`sym`/`trans`/
  `cong` and preserved by `proof_check`'s relabel, so nested chains no
  longer lose inner backings (a `proof_sym(proof_trans(…admitted…))`
  theorem now renders its weakness note). The single E-R6 fields stay
  as the OWN-rule backing (`p.lawTier` dispatch unchanged). Verdict:
  `TheoremResult.restsOn` (additive optional; pcp/1 unchanged),
  multi-entry weakness notes, and a new `assumption ledger` block —
  every admitted/sampled assumption in force mapped to the proofs
  resting on it, pending-obligation count, explicit `clean` line.
  `allegro inspect` renders per-proof `rests on:` lines (weak loud,
  proven quiet).
- **Soundness fix (pre-existing)**: `buildProgram`'s stmt walk did not
  dispatch `theorem_decl`/`verify_stmt` directly; fragment-merged
  grammars (any `use`-header file) surface stmt alternatives without
  the base "stmt" wrapper tag, so the walk recursed past the theorem
  and built its proposition as a bare expression — **a false theorem
  in a `use`-header file was silently dropped instead of halting the
  build**, and `allegro verify` saw 0 theorems in such files. Fixed in
  the dispatch set; 3 regression tests (kept+discharged, false-theorem
  halt, false-verify halt).
- **Public docs**: `docs/getting-started.md` (outsider path: install →
  first verified program → break it → inspect/verify → prover loop →
  honest status). `docs/proving-in-allegro.md` (the PCP LLM worker's
  system primer) gains the missing E3/E4 section — tiers, `Law.witness`
  / `Law.assume`, the strict-gate refusal + failure-mode row — so a
  prover hitting the gate knows both legal outs.

Tests: 1122 → 1125 (5 D2 roll-up + 3 regression, minus prior count
overlap); suite green. Demo transcripts re-captured for the new ledger
block.

## 2026-08 — E4: admitted tier + proof_trans strict gate + proof tier recording (B-027, Tranche C — arc complete)

The final chunk of the equality-and-laws arc: assumption becomes a
first-class, verdict-visible tier, and the first law-dependent context
starts REFUSING unproven laws.

- **Admitted tier (D34)**: `Law.assume(T, "name")` marks a law ASSUMED
  — flips a pending/sampled obligation to status `admitted`, or
  REGISTERS an admitted entry when the type never instantiated the law
  (a custom equality that never drew Equatable can still be admitted
  transitive — exactly what unblocks the gate). Proven beats admitted:
  assuming a discharged obligation is a no-op. `Coercion.assume(From,
  To, obligation)` is the same tier for the §7 edge obligations.
  Admitted entries are excluded from the pendingOnly H2 export
  (resolved for gating) but render loudly in the Verdict
  (`1 ADMITTED (assumed, not proof)` + per-entry `!` lines).
- **The first strict gate (§6 delta 6)**: `proof_trans` now demands
  the chained equality's transitivity be proven, sampled, or admitted.
  Kernel equalities (structural default / built-in scalar eq) are
  auto-proven by the parametric certificate — existing programs stay
  green (pinned). A custom equality with no discharged/sampled/
  admitted `trans` law returns a failed Proof whose counterexample
  names both escape hatches (`Law.witness(...)` / `Law.assume(...)`).
  The gate list is the §6-style pre-approved queue — follow-on gates
  (e.g. `Ordered` totality for sorts) land per-entry, not wholesale.
- **E-R6 proof tier recording**: equality proofs record which equality
  they used and which law tier backed the rule — `equality`,
  `lawName`, `lawTier` as plain instance-data bindings (the C6.3
  pattern; declared as Proof-kind fields so `p.lawTier` dispatches).
  `proof_refl`/`proof_sym` record without gating; `proof_check`'s
  relabel carries the backing through to the theorem binding.
  `TheoremResult` gains `lawBacking`; `formatVerdict` renders a chain
  resting on admitted/sampled backing as verdict-visibly weaker
  (`✓ t — by auto-PE [resting on admitted 'trans' of 'CA']`); proven
  backing (kernel/enumerated/witnessed) renders nothing (extends D8).
- **Ordered → BACKLOG (B-089)**: the plan's condition for sketching
  instance #2 was "IF the mechanism needs a second consumer to
  validate generality" — Equatable + user interface laws + refinement
  laws already exercise the mechanism, so `Ordered`/`Monoid`/
  `Semiring` move to the backlog as consumers, with the rest of the
  arc's registered residue.

Note: sampled-tier `trans` backing is currently unreachable (custom
equalities live on record types, whose domains aren't sampleable yet)
— the code path is kept for when record-instance sampling lands
(B-089). 9 new battery tests. 1113/1113 green. B-027 closes.

## 2026-08 — E3: law members + obligation instantiation + discharge tiers (B-027, Tranche C)

The law mechanism lands (structures.md §8, D38): interfaces and type
specs can carry LAW MEMBERS — named theorem templates quantified over
the implementing type — whose obligations flow through the existing
PCP machinery with D34 discharge tiers. Equality is instance #1:
`Equatable` ships in the standard env with `law_refl`/`law_sym`/
`law_trans` running through the SAME `protocolEqualsBool` chokepoint
`==` uses.

- **Surface (E-R3)**: `law_`-prefixed spec entries with a
  `for_all(...)` proposition — `Interface.define({eq: Function,
  law_refl: for_all(a => a.eq(a))})`. `for_all(fn)` is an eager
  primitive marking the body via a host-side WeakMap (no new `__*`
  slot, no new grammar — it's an ordinary call). Works on
  `Interface.define`, `Type.define` (laws about own members), and
  `Refinement.define` specs. Law descriptors (`LawType`) are ordinary
  members drawn like any other — law inheritance is symbol identity
  for free.
- **Instantiation (draw time)**: an interface DECLARES (schema only,
  nothing runs); a concrete type drawing a law-bearing bundle
  instantiates one obligation per law, quantifier specialized to the
  implementing type. Refinement-spec laws instantiate against the
  refined type WITHOUT minting descriptors — a refinement shares its
  parent's member set by object identity (that sharing IS shape
  transparency, D37), so its laws live at the obligation layer.
- **Discharge tiers (E-R4/D34)**, attempted at instantiation:
  `kernel` — the law carries the parametric certificate
  (`KERNEL_EQUALS_CERTIFICATE`) AND the type's equality resolution is
  kernel-supplied (no custom `eq`, or a built-in scalar eq);
  `enumerated` — finite quantifier domain (Bool) fully enumerated;
  `sampled` — F7-style bounded sampling over Int/interval domains
  SURVIVED (recorded as its own status — survival is not proof); a
  COUNTEREXAMPLE HALTS definition with concrete inputs (`law 'sub'
  fails for 'T': counterexample at (0, 1)`); `witnessed` —
  `Law.witness(T, "name", proof)` attaches a discharged Proof term
  post-hoc (`Coercion.witness(From, To, obligation, proof)` is the
  same path for E2's §7 edges); `pending` — exported through H2.
- **Retroactive kernel conformance**: the built-in scalars draw
  `Equatable` — each scalar's `eq` implementation is multi-bound under
  Equatable's member symbol, so `42 instanceof Equatable` is true and
  refl/sym/trans discharge at tier kernel via the parametric
  certificate (§8 amortization: types with the kernel structural
  default inherit the same certificate free; a custom `eq` bears
  fresh obligations — pending until enumerable/sampled/witnessed).
- **E-R5 purity gate**: `eq` implementations and coercion fns must
  infer an EMPTY effect set — including `observe` (`certificate_peek`
  inside equals is exactly the D37 violation). Mechanical: reads the
  effects component / precompile stash, with an on-demand
  `precompileFunction` fallback injected from primitives.ts (types-std
  can't import the evaluator). Violation = definition-time
  `AllegroError` naming the labels.
- **Verdict + H2 routing**: `Verdict` gains `lawObligations` +
  `coercionObligations` (status + tier); `extractObligations` exports
  pending law/coercion obligations as PCP tasks
  (`E3Ob.law_refl`-style names). Both views are SCOPED to the
  compilation unit — the registries are process-global, so pcp.ts
  filters to types reachable as bound values on the eval scope chain
  (kernel scalars always in view; another module's types never leak
  into a file's Verdict). Pending laws do NOT flip `verified` — E3
  records tiers; E4 turns on the first strict gate.
- **Precompile suspension**: the runtime's precompile pass evaluates
  every binding once to detect function shapes, minting throwaway
  type objects. Law instantiation + the purity gate suspend during
  that pass (`setLawInstantiationSuspended`) so definition-time
  semantics fire exactly once, at the real evaluation.

Deviations recorded in plan §6b: witnessed tier verifies the term IS a
discharged Proof but defers structural proposition-matching for
quantified propositions (E4/H-arc); `distinct` copies law descriptors
under fresh symbols without instantiating obligations (newtype laws
deferred); record-domain quantifiers aren't sampleable yet → pending
(honest — the H2 export owns them). Two invariant re-pins: Int's
member keys now live in Int's OR Equatable's scope; `distinct`'s
same-surface check compares base-name sets (the parent's `eq` is
multi-bound). 19 new battery tests. 1104/1104 green.

## 2026-08 — E2: declared coercions + least common type (B-027, Tranche C)

§7 step 2 lands in the E2 seam: when the two operands' equality shapes
differ, `protocolEqualsBool` now resolves the LEAST COMMON TYPE over a
declared-coercion graph, coerces BOTH operands in, and compares at the
target — symmetric by construction, hence commutative. No common type
→ not-equal (step 3 unchanged); common types with no unique least →
`AllegroError` demanding an explicit declaration (E-R2 ambiguity rule).

- **Registry + resolution** (`src/types-std.ts`): edges keyed by
  equality-shape identity; `coercionReach` BFS computes reachability
  with composed edge paths (first-found shortest path wins —
  deterministic; the coherence obligation is what makes path choice
  semantically irrelevant); the least candidate is the one from which
  every other common candidate is reachable. Transitive composition
  works: with `UserId→Int` declared and the kernel `Int→Float` edge,
  `UserId(42) == 42.0` meets at Float through the composed path.
- **Surface**: `Coercion.declare(From, To, fn)` — E-R2's recommended
  standalone form. `Coercion` is a module-like typed Object bound by
  the standard extension (dot access rides Object's `__getMember`, no
  new dispatch machinery). Rejects vacuous pairs (shared equality
  shape — e.g. a refinement and its base) and non-function third args.
- **Kernel Int→Float edge** ships registered at module init with both
  §7 obligations DISCHARGED at tier `"kernel"`; `1 == 1.0` flips true
  (§6 delta 4, was false via the raw-bits accident). `true == 1`
  stays false — no Bool coercion is declared, per the delta-7
  recommendation.
- **Obligations**: every user declaration instantiates
  equality-preservation + pairwise-coherence records PENDING
  (`coercionObligationRecords()` exposes them for tests and E3's tier
  machinery; PCP routing arrives with E3).
- **Distinct opt-back-in** (§6 delta 3 closure): `UserId(42) == 42`
  is false after E1; declaring `Coercion.declare(UserId, Int, u =>
  Int(u))` makes it true again — the designed two-step.
- **Composition through containers**: kernel structural equals
  recurses through the protocol, so same-shape containers coerce
  their components (`{x: 1} == {x: 1.0}` is true). Differently
  parameterized generic concretes (`Array[Int]` vs `Array[Float]`)
  remain distinct shapes with no edge — false, pinned as the boundary.

8 new battery tests (flip + commutativity, container composition,
generic-shape boundary, distinct opt-back-in both orders, coherence
triangle, ambiguity diamond error, pending/discharged obligation
records, vacuous+malformed declare rejection); E1's cross-shape pin
updated for the flip. 1085/1085 green.

## 2026-08 — E1: kernel structural equals + shape resolution (B-027, Tranche C)

First chunk of the equality-protocol arc (`equality-and-laws.md`,
E-R1–E-R6 maintainer-ratified 2026-08). `==` / `!=` now resolve
through the §7 EQUALITY PROTOCOL whenever both operands are typed —
one chokepoint (`protocolEquals` in `src/types-std.ts`) shared by the
evaluator's `bits_eq`/`bits_neq` dispatch and the `typed_eq`/`typed_neq`
path; it declines (null) for untyped operands so base-mode Allegretto
semantics keep.

- **Equality shape** (`equalityShape`, `src/slots.ts`): walks the FULL
  `__refines` chain to the representation root — past preserve-lifted
  and method-layer refinements too, unlike dispatch's `typeShape`.
  Refinements are knowledge and never separate equal values (D37):
  `PositiveInt(5) == 5` holds even when PositiveInt lifts operators.
  `distinct` types mint no refines edge, so §7 step 3 makes
  `UserId(42) == 42` **false** (was true — the distinct leak, §6
  delta 3).
- **Kernel structural equals**: same shape + no custom `eq` member →
  element-wise (dense region) + field-wise (non-meta bindings)
  recursion through the protocol, so custom `equals` on component
  types compose. `[1,2] == [1,2]` and `{x:1} == {x:1}` were HOST
  CRASHES (the old reference-eq stubs returned untyped ints the
  dispatch fallback mistyped as Array/Object, crashing formatValue) —
  now structural, typed Bool (§6 deltas 1–2). Record instances
  compare structurally; a spec-supplied `eq` method overrides the
  kernel and dispatches (both PrimitiveFunction and ComposedFunction
  descriptors).
- **Type values compare by identity** (types/kinds/interfaces/
  generics — anything holding a member set or construct authority):
  they are minted once/memoized, so identity IS their equality;
  structural comparison over their mostly-meta bindings would
  false-positive `Int == Float`.
- **`!=` is derived** — the negation of protocol equality; the pair
  is coherent by construction. `[1,2] != [1,2]` threw before (no neq
  member → raw `bits_neq` on a Structure).
- **Discovered delta (recorded as plan §6 delta 7)**: `true == 1` was
  `true` via raw-bits comparison; Bool and Int are distinct shapes, so
  it is now **false** — flagged to maintainer at landing.
- **Known limit**: UNTYPED source functions (`f(x) => x` with no
  annotations) carry no type channel, so `f == f` still falls to base
  `bits_eq` and errors (controlled AllegroError, not a crash). Typed
  functions compare by identity. Revisit if E3's Equatable needs it.
- `KERNEL_EQUALS_CERTIFICATE` exported as the E3 discharge-tier anchor
  (the kernel equals is lawful parametrically — refl/sym/trans by
  structural induction given lawful component equalities; pinned
  empirically by a bounded property-check battery).

E2 seam marked in `protocolEqualsBool` (least-common-type coercion
lookup between steps 1 and 3). 18 new battery tests (structural grid,
refinement/preserve peel, distinct non-equality, cross-shape scalars,
error virality, identity tiers, 11×11 no-throw kind-pair sweep,
refl/sym/trans empirical shadow); 1077/1077 green.

## 2026-08 — C7.2: kind-tower residue (Tranche B — D39 checklist to zero)

Closes the last D39 slot-disposition rows. Three sub-parts; three
rulings recorded in the structures plan §4, maintainer-ratified at
landing: R2 symbol-fresh distinct and R3 reserved `construct` spec key
ratified as proposed; R1 AMENDED — GenericType's missing construct
authority is a DEFERRED PUBLIC SURFACE, not integrity-required kernel
privacy (unlike Proof, nothing breaks if users mint generics; exposure
waits on surface design — per-generic gensym'd member scopes + a spec
form — and the refactor is additive). Follow-up polish in the same
tranche: `params` is a typed `Array[String]` instance field
(`Array.params` → `[T]`, `Function.params` → `[ParamTypes,
ReturnType]`) — bootstrap generics upgraded in place once ArrayType
exists.

- **C7.2a — GenericType through the kind recipe.** The GenericType kind
  (Effect pattern): draws Type's kind-member symbols (so `Array
  instanceof Type` holds by conformance and `type of Array` answers
  `GenericType`), declares the `params` instance field (`Array.params`
  dispatches). Generic types stamp shape = GenericType; `isGenericType`
  is a SHAPE check — the `__isGeneric` presence flag is DELETED. The
  applier collapses into the generic's `construct` slot (D45
  one-surface): `__constructor` slot + accessors deleted;
  `getConstruct` drops the alias fallback (call-as-function behavior
  unchanged — it already reached the applier through that fallback).
  `__params` → the plain `params` declared binding. Applied concretes
  stay shape Type; `__args`/`__generic` remain host-read instance data
  (registry rows note the consciously deferred member surface — ruling
  R1 avoids leaking `.args` into every applied-generic value via
  typeMethod's direct-binding fallback).
- **C7.2b — distinct + construct kind specs** (the C6.1b deferral).
  `Base.distinct()` re-derives as a SYMBOL-FRESH mint: parent member
  descriptors re-declared under a gensym'd scope (same impls, new
  symbol identity) — newtype non-conformance now falls out of C5.2
  symbol-identity membership BY CONSTRUCTION; the shared-member-set
  guard in `shapeAwareSubtypeof` no longer carries distinct (it remains
  for `structuralWrap`, which genuinely shares the member object). The
  post-hoc `Type.constructor` meta-method is REMOVED (it mutated a
  built type against D22); construction authority is declared at mint
  time via the reserved `construct` spec key —
  `Type.define({x: Int, construct: (a, b) => …})` (Refinement.define's
  reserved-key precedent). A construct-only spec mints a record type,
  not a bundle.
- **C7.2c — effect vars → declared structure.** The `__effectvar:NAME`
  marker strings inside effect-label sets and the `__effectVarParams`
  side table (which had NO functional reader since the F1-F3 walker
  deletion — only clone-preservation sites) dissolve into
  `Param.effectVar: string` — a structured reference to the
  Effect-kinded `__genericParams` entry by name. PE's Param-call branch
  surfaces the variable's BARE name in inferred sets (an `effects e`
  declaration matches directly; `checkEffectsDeclarations`' marker
  normalisation loop is deleted); concrete call sites resolve by
  ordinary PE substitution as before. Surface C call-site enforcement
  drops its marker-sniffing skip (`effectBound` is now always
  concrete). `EFFECT_VAR_MARKER`/`isEffectVarLabel`/`effectVarLabel`
  deleted from slots.ts; five `__effectVarParams` clone-preservation
  sites removed across evaluator/runtime.

D39 registry: `__isGeneric` row deleted; `__params`, `__constructor`,
`__effectvar:`, `__effectVarParams` rows executed; `__args`/`__generic`
annotated as deferred-surface instance data. New tests: GenericType
shape/conformance, distinct symbol-freshness + bidirectional
non-conformance + dispatch, construct spec key (custom authority,
type tagging, meta-method removal), effectVar declared structure.
1057/1057 green (was 1052 pre-chunk).

## 2026-08 — Tranche A docs closeout (B-002, B-031, B-003, B-004)

Post-M1 documentation debt cleared before chunk C7.2; no code-behavior
changes (one comment updated in `src/slots.ts`).

- **B-002 — decision log archived.** The D39 slot-disposition executed
  state, B8 primitive-audit table, and B10 forgery-scenario log are now
  Appendices A–C of `docs/design/allegretto/structures.md`;
  `structured-values-unification.md` (decision log D1–D46, complete —
  every decision executed or pinned to a named backlog owner) moved to
  `docs/plans/archive/` with a triage-record row. Decision numbers
  remain citable. Path references updated (plans manifest,
  structures-implementation plan, BACKLOG, slots.ts header comment).
  BACKLOG head re-sequenced to the maintainer-ratified tranche plan
  (A: docs closeout; B: C7.2 kind residue; C: B-027 equality-first).
- **B-031 — proving primer verified against the v2 kernel.**
  `docs/proving-in-allegro.md` surface is current (refinements via `&`,
  no fluent API, no MultiValue/NominalType); a smoke file of the
  primer's own examples (F1 PE-discharge, F2 `proof_refines`, F3
  combinators + `by`, F5 `prove_for_all_bool`) discharges end-to-end.
  `bench/` re-baselined: reference/auto-PE/gate baselines healthy.
- **B-003 — grammar-formalism sync.** `docs/grammar-formalism.md` gains
  the shipped Phase 6/7 semantics: §6.2 base-chain compatibility
  (`E_INCOMPATIBLE_GRAMMARS`, prefix rule, no transitive re-export),
  the `use` activation surface (superseding the `use_grammar`
  spelling), and a new §7.5 inventory of shipped diagnostic codes
  (analyzer structural checks + `use`-time cross-fragment validation,
  with the `W_ALT_OVERLAP` opt-in caveat).
- **B-004 — effects nits closed.** Silent-capture rationale for
  explicit `[e: Effect]` recorded in `docs/design/standard/effects.md`
  §2 (bare `f: e` would capture an in-scope binding; shipped
  auto-promotion is deliberately `opaque`, stricter than the plan's
  fresh-variable equivalence). The archived P9 `applyComposed`
  compile-time-tracing hypothesis is filed as resolved — validated by
  construction by PE-driven inference (Slice 2 F1–F3).

## 2026-08 — C7.1: The MultiValue kind retires (D15 executed; D46; B-088) — the original thesis complete

The chunk the whole journey pointed at: MultiValue and Context are
gone as kinds; what remains is Structure + Scope over one substrate.

- **The carrier** (D15): a typed scalar / typed function / residual-
  with-components is a TRANSPARENT STRUCTURE — empty data plane +
  `primary` — answering the one structure kind. Host-side discriminant
  is primary presence (`isCarrier`); `MultiValueType` survives as the
  carrier's static type. `evaluate` re-evaluates carrier primaries
  through the C4.3a merge policies; `isResolved` follows the primary;
  `makeMultiValue` stays the one chokepoint (records derive, carriers
  re-wrap their inner data — W1 —, leaves take the carrier).
- **`ValueKind.MultiValue` deleted**; the compiler-driven audit
  re-routed ~120 sites across 14 files. Two hazard classes the audit
  could NOT see, caught by the suite: four pre-existing duplicate
  `case Context` clauses silently shadowing the new carrier cases (JS
  allows duplicate switch cases), and three stealth STRING-LITERAL
  kind comparisons (`v.kind === "MultiValue"`) in tree-builder's
  isPrimitiveCall, resolvePrimitives, and markTailCallsInValue.
- **`ValueKind.Context` → `ValueKind.Structure`** (D25's name
  retirement completed; 201 sites); `ContextValue` aliases
  `StructureValue` transitionally.
- **`NominalType` retired** (~50 sites → `Type`): after D44 there is
  no nominal checking left for the name to name.
- **W1/W5 restated**: carriers never nest; a carrier's data plane is
  EMPTY. cacheKeyOne keys carriers by their data (the empty-bindings
  collision pinned out). CLAUDE.md's "Seven Value Kinds" reframed as
  representations + computation forms with the D46 definitional
  ladder; `kind` demoted to host discriminant.

basics.alg byte-identical. 1052/1052 green.

## 2026-08 — C6.3: Proof re-derived, kernel-private authority; slot sweep (structures Phase 6, B-026; M1 exit criterion)

Phase 6's validation criterion met: Effect AND Proof rebuilt through
the kind recipe with zero hand-rolled residue in their kind structure.

- **Proof is a kind by construction**: draws Type's kind-member symbols
  (`Proof subtypeof Type` by membership) and declares its instances'
  fields — the D39 Proof table EXECUTED: `proposition` / `reason` /
  `counterexample` / `lhs` / `rhs` are plain instance-data bindings
  (typed Strings where textual) declared as Field members on the kind,
  so `t.proposition` dispatches. The five `__*` proof rows leave the
  registry; the physical renames happened inside the slots accessors
  (consumers untouched).
- **Constructor authority is KERNEL-PRIVATE** (D40 R2 / D45): Proof
  holds NO `construct`. `Proof.define(...)` refuses ("holds no
  constructor authority"); `Proof(...)` residualises inertly (ordinary
  PE — no shape stamp, no discharged channel, `instanceof Proof`
  false); drawing Proof as a bundle mints a non-conforming lookalike
  (kind-API symbols are meta-filtered from draws) whose instances never
  hold the discharged channel. The only mint is `makeProof` holding the
  module-private discharged writer — holding a kind's construct IS
  holding its mint, and not exporting it IS unforgeability: an ordinary
  capability instance, not a special arrangement.
- **Forgery battery re-run**: forge-a-proof attempted through every
  kind surface (define, call-as-function, bundle-draw, object literal)
  — all dead; the C1.4 construction gates stand.
- **Slot sweep** (D39): `__invariantsList` row executed (no writer
  since C6.1b); `__effect_kind` already retired at C6.2; the
  Method/Field descriptor taxonomy's refines edges removed and
  `MemberType` DELETED (the D44 audit's last taxonomy item);
  `SLOT_KEYS` trimmed to match. Registered residue, each pinned to its
  owner's future re-derivation: `__isGeneric` (GenericType),
  `__effectvar:` / `__effectVarParams` (function-type generic-param
  structure).
- Battery additions: Proof-in-the-tower matrix, the four forge surfaces,
  and a sweep test pinning the executed dispositions.

1051/1051 green. Decisions presented to the maintainer at this
landing: MultiValue-kind retirement; NominalType alias disposition.

## 2026-08 — C6.2: Effect re-derived through the kind recipe (structures Phase 6, B-025)

D40 executed: the first external validation of the kind tower — Effect
rebuilt with zero hand-rolled residue in its kind structure.

- **Effect is a KIND by construction**: it draws Type's kind-member
  symbols, so `Effect subtypeof Type` holds by membership and
  `isKind(Effect)` is true with no whitelist — `Effect.define("net")` /
  `Effect("net")` work through the same construct-authority machinery
  as every other kind.
- **An instance IS its label set** (the D39 `__effectBound` note's
  collapse): `pure` = {} (bottom), `Effect("io")` = {io}, `opaque` =
  top. Instances stamp `__type = Effect`, carry `kind`/`labels` as
  declared data fields, and are MEMOIZED by label set — label-set
  identity is physical identity (`Effect("io") === Effect("io")`; both
  operand orders of a conjunction are one Context), so D37 equality
  falls out of identity.
- **Members live once, on the kind** (§6 delta 7): `io.union(time)`
  dispatches through io's shape exactly as `42.toString()` dispatches
  through Int. buildEffect's per-instance member copying is DELETED;
  so is the `__refines = Effect` chain hack (the D44 audit's "three
  effect-lattice sites scheduled to die" are dead).
- **Anonymous conjunctions land** (D40 R3 — the deferred debt closed):
  `io & time` mints an anonymous Effect instance carrying the union
  label set; typed_amp's opaque coercion is gone. Lattice ops are
  label-set ops — subset = inclusion, union/intersect = join/meet with
  pure/opaque as bottom/top.
- **§6 deltas 6 (pre-approved) landed**: `pure subtypeof Effect` →
  FALSE (an instance does not CONFORM to its kind; `pure instanceof
  Effect` is the check). `pure subtypeof opaque` stays false — the
  C6.1a effect-kind guard is re-derived on the principle that instances
  of an order-carrying kind relate by the KIND'S ORDER
  (`subset_of`/`implies`), never by conformance.
- **D39 Effect checklist**: `__effect_kind` slot RETIRED (→ the `kind`
  field declared on Effect); `__effectBound` derived-at-mint from the
  label set; `__effectLabels` registered as the host-side carrier.
  Remaining for C6.3's sweep: `__effectvar:` markers /
  `__effectVarParams`.
- **formatValue**: type values (values whose meta is a kind) render by
  name — `print(io & time)` → "io & time"; kinds declaring instance
  fields no longer push their instances into the record rendering.

Battery: Effect-in-the-tower matrix, conjunction mint + memo identity
both operand orders, order-vs-conformance split, no-copies/no-chain
pins. 1049/1049 green.

## 2026-08 — C6.1b: The kind tower — Refinement, Interface, construct authority, fluent API removed (structures Phase 6, B-024 part 2)

D45's kind tower: kinds are just types, one construction surface at
every meta-level.

- **Refinement** — a SUB-KIND of Type: draws Type's kind-members
  verbatim (conformance by symbol membership) and declares the instance
  data every refined type carries (`refines`, `constraints`). Refined
  types answer `__type = Refinement`; `type of (Int & _ > 0)` IS the
  Refinement kind.
- **Interface** — a REFINEMENT of Type, built through the refinement
  mint itself: member-transparent over Type's kind API, restricted by
  the declaration-only predicate (an instance of Interface holds no
  value-constructor authority). Interfaces answer `__type = Interface`.
- **The half-lotus matrix** (ratified, now a boundary battery):
  `Type : Type` ✓, `Refinement : Type` ✓, `Interface : Refinement :
  Type` ✓, `Refinement : Interface` ✗ — the last cell answers through
  C3.3's predicate re-check seeing Refinement's constructor authority.
- **Constructor authority (D45 R2)**: `construct` is the per-kind
  minting member; call-as-function invokes it at every level —
  `Type({v: Int})` mints a record type, `Refinement(Int, p => p > 0)`
  is the mint `&` sugars, `Interface(spec, ...bundles)` mints
  declarations. `define` is a pure NAMED FACTORY: validates the
  dispatch target is a kind, delegates to its construct.
- **The fluent API is REMOVED** (decisive, no sugar):
  - `where`/`invariant` → the `&` mint. Chained `&` (left-assoc) gives
    per-clause layers with domain-rendered counterexamples
    (`refinement check failed: expected ≥ 1 (got 0)` replaces
    `invariant 1 failed`); record predicates reach fields through `_`
    (`Type.define({lo, hi}) & _.lo <= _.hi`). `buildInvariantedType`
    deleted; `__invariantsList` has no writer (slot swept in C6.3).
  - `interface` → `Interface.define(spec, ...bundles)`;
    `buildInterfaceType` generalized from single parent to drawn
    bundles.
  - `mixin` → method-valued `define` spec entries (`{x: Int, mag:
    (self) => ...}`); function VALUES are methods, function TYPES
    (`toString: Function`) stay fields; a same-name method OVERRIDES
    the drawn member (C5.2b declaration-override supersedes mixin's
    refuse-same-name — flagged for ratification). Reusable mixins are
    BUNDLES: a methods-only spec mints a pure member set (no
    auto-generated construct/toString — which also keeps bundles
    diamond-safe), drawn like any bundle and conferring declared
    conformance. Methods on refined scalars go through the Refinement
    spec's non-reserved entries. `buildMixinType` deleted; its core
    survives as `buildMethodLayer`.
  - `preserveOps` → the Refinement spec's `preserve` option
    (`Refinement.define({refines, where, preserve: ["add"] | "all",
    ...methods})`).
- **Supporting**: `&`'s left-operand gate is kind-conformance
  (`isTypeMeta`) so chained refinements stay types; the C3.3 subtypeof
  guard generalized (ANY predicate-carrying expected demands
  identity/chain — membership cannot discharge a predicate);
  introspection's `__invariantsList` rendering removed; `Refinement` /
  `Interface` bound in the standard extension.
- **Deferred with design sketches**: `distinct` as a Distinct kind
  (shared member set, fresh identity) and `constructor`'s spec —
  recorded in structures.md §9; C6.2's Effect re-derivation may inform
  both.

Follow-up (maintainer rulings, same chunk): (1) override-on-draw
ratified WITH order-insensitivity — bundle order in a define call is
NOT significant: a spec declaration binds ALL keys of a multi-bound
drawn target, and two bundles providing different descriptors for one
symbol error at define time in either order ("bundle order is not
significant; resolve by declaring '<member>' in the spec" — the spec
declaration is the explicit resolution and owns its keys).
(2) Refinement spec shape ratified as-is. (3) Kind-hood: no reified
`Kind` (D7), and no convention either — a kind is exactly a type
holding Type's kind-member symbols, so `K subtypeof Type` is the kind
test from Allegro; `isKind` becomes that conformance predicate
(replacing the whitelist). Battery: order-swap symmetry, both-ways
conflict, spec resolution, kind test.

Landed in two commits (kind tower + construct authority ecc83fa; fluent
removal + migration ca725ea) plus the rulings follow-up. 1048/1048
green (1049 with the order battery).

## 2026-08 — C6.1a: Unified conformance, `__refines`, and `Type.define` (structures Phase 6, B-024 part 1)

The D44/D45 implementation slice: inheritance dissolves; one
construction surface.

- **One conformance check** (`shapeAwareSubtypeof`): identity → loose
  base-name path (anonymous expected) → `__refines` chain → symbol-
  identity membership over `__members`. `nominalSubtypeof` (the name
  walk) is DELETED — there is no declared is-a edge outside refinement.
  Two guards preserve ruled pre-C6.2/C6.3 semantics: effect types stay
  chain-only until Effect is re-derived through the kind recipe, and
  predicate-carrying shapes keep C3.3's construction-through-chain
  `instanceof` (`5 instanceof PI` stays false untagged).
- **Name-stable per-type member scopes**: built-ins declare members in
  their own scopes (`<type#Int>::add`), so near-identical built-ins
  never conform accidentally (`3.14 instanceof Int` → false). Bound
  user types stabilize their construction-time counter scope onto the
  declaration site (`<type#<main>::Point>`) at auto-naming
  (`stabilizeTypeMemberScope`) — fixpoint re-evaluation of a
  declaration converges instead of minting fresh symbols per pass.
- **`__extends` → `__refines`**: the physical edge is the refinement
  relation (D44). Writers narrowed to refinement layers only —
  `buildRecordType` / `buildInterfaceType` mint NO edge (composition
  draws member symbols; conformance is membership, not ancestry).
  Remaining writers: `buildRefinedType` (legitimate), the descriptor
  taxonomy (dies C6.3), `buildEffect` (dies C6.2).
- **`Type.define(spec, ...bundles)` replaces `extend`** (D45,
  decisive — no sugar): self is the KIND, the spec declares fields,
  bundles are drawn member sets. `X.extend(spec)` migrated to
  `Type.define(spec, X)` across ~42 sites (tests/*.alg, lib/math.alg,
  test.ts, boundary-tests, web sandboxes, docs). Non-kind dispatch
  (`Int.define(…)`) errors with the migration form. Multi-bundle
  interface diamonds resolve per-member via draw-from; two concrete
  bundles with distinct same-named symbols (every record's own
  `toString`) error explicitly at define time — D44's no-silent-
  linearization rule, surfaced.
- **Boundary contract asserted**: define's three forms (fresh, drawn,
  interface diamond) + no-refines-edge invariant; non-kind guidance;
  explicit concrete conflict; `extend` gone; per-type scope keys; the
  stabilized-scope declaration-site invariant.

Landed in three commits (unified conformance f8e6af9; rename 9d70ca1;
define + migration). 1048/1048 green.

## 2026-08 — C5.2c: The declared-conformance split (structures Phase 5, B-023 part 3; B-023 complete)

The ratified conscious delta lands (D30; migration pre-approved at the
C5.2 briefing, sequenced flip-last per ruling R3).

- **Interface conformance is DECLARED**: the check is symbol-identity
  membership — every member symbol the interface declares must BE a
  member symbol of the actual type. A type conforms by DRAWING the
  interface's symbols (`Point = HasXY.extend({x, y})` binds them);
  spelling the same member names is no longer enough. `42 instanceof
  Printable` is now false: Int spells a `toString` but never declared
  Printable's symbol.
- **The loose path stays**: `~T` structural wraps and anonymous inline
  types match by base-name projection — the explicit duck-typing
  surface, aimed at data values. `structuralWrap` now erases the
  `__interface` marker along with the name, so `~Printable` projects an
  interface into the loose world (`v: ~Printable` accepts 42).
- **Migration per the pre-approval**: `tests/interfaces.alg` rewritten
  to document the split (accidental → false; declared via
  extend-the-interface; `~T` duck-typing); `tests/typed-types.alg`'s
  accidental assertion flipped with a comment; the two test.ts
  accidental-conformance tests reframed as declared/loose pairs;
  CLAUDE.md's interface + nominal-vs-structural sections and syntax
  examples updated.
- **Boundary contract asserted** (the plan's C5.2 matrix): a same-named
  member from an undeclared context does NOT satisfy an interface
  check; `~T` still matches it; the wrap provably erases the marker.
- **Harness fix surfaced by the flip**: the legacy grammar2 end-to-end
  harness (`evalStandard2` in test.ts) discarded evaluation results, so
  every reference re-ran construction expressions — re-running
  `Type.interface(...)` mints a fresh member scope, making
  symbol-identity conformance spuriously fail against a second
  construction of the "same" interface. It now writes evaluated values
  back through the eval ctx, mirroring evalSource's loop (the real
  pipeline was never affected).
- Residue (recorded per ruling R3): retroactive conformance of built-in
  types to user-defined interfaces needs partial type declarations —
  until that surface exists, `~T` is the duck-typing path for core
  types.

1 new boundary test (the declared-vs-loose matrix); 1046/1046 green;
tsc at the 4-error rootDir baseline. B-023 and the C5.2 chunk are
complete.

## 2026-08 — C5.2b: Draw-from binding (structures Phase 5, B-023 part 2)

D30's draw-from lands: member declarations resolve their SYMBOL at
construction time instead of blindly minting names.

- **`drawMemberKey(drawnContexts, baseName, localScope)`** — the
  resolution: a base name matching exactly one drawn (parent/base)
  member BINDS that symbol, so overrides keep member identity (Dog
  re-declaring Animal's `name` stores under Animal's key; a record's
  `toString` binds the parent's toString symbol; a preserveOps lift
  binds the parent op's symbol — asserted by the battery); zero matches
  mint a TYPE-LOCAL symbol in the type's own member scope; several
  distinct targets error per §5 (a descriptor multi-bound to several
  symbols dedupes to ONE target and stays legal).
- **Per-type member scopes** (`<type:N>`, per-construction counter —
  the user-visible name arrives after construction via auto-naming, so
  scopes cannot key on it; name-stable scopes integrate with module
  FQNs in a later chunk; nothing compares type-local symbols across
  evaluations yet, documented in symbols.ts).
- **Lookup generalizes**: `typeMethod`/`typeMemberDescriptor` do a
  kernel-scope fast path (the hot built-in dispatch case) then a
  base-name projection scan; multiple DISTINCT targets under one base
  name is the §5 ambiguity error at the access surface — the diamond
  machinery is live and tested even though no surface syntax can
  produce a diamond yet.
- **`structuralSubtypeof` compares by explicit base-name projection** —
  behavior-preserving under per-type scopes; this is the marked C5.2c
  flip site (declared conformance moves to symbol identity, leaving
  this function as the loose `~T`/anonymous path).
- Mixin's conflict check is projection-based (multi-bind-aware);
  mixin methods mint type-local symbols (new members by definition).
  preserveOps' unfiltered member copy is fixed — Type's meta-method
  names no longer ride into instance member sets (the latent wart the
  re-keying made visible).

3 new boundary tests (draw/override identity + local-scope
distinctness; preserveOps symbol-drawing + wart fix; multi-bind
one-target resolution + distinct-target ambiguity error); 1044/1044
green; tsc at the 4-error rootDir baseline.

## 2026-08 — C5.2a: Symbol-keyed member storage (structures Phase 5, B-023 part 1)

The C5.2 briefing's rulings R1–R6 were ratified (recorded in the plan §6
and structures.md §5) and the first sub-chunk lands: member sets are
SYMBOL-KEYED, observable-zero by construction.

- **Storage**: member descriptors live under the member symbol's FQN
  string (`<kernel>::add`, …) — interning makes string-key identity
  symbol identity, so the host map stays `Map<string, Binding>`. Every
  member registers in the kernel scope (ruling R5), so each base name
  projects to exactly one symbol and no ambiguity is possible yet;
  C5.2b generalizes to drawn/type-local scopes via `projectBaseName`.
- **One write chokepoint** (`addMember`) covers every origination site
  (record fields, interface declarations, preserveOps lifts, mixin
  methods, Type's ten meta-methods, Effect's lattice methods,
  buildType). Inheritance copy loops carry FQN keys verbatim; the
  name-based logic projects: meta-method exclusion filters and
  formatValue's instance reads via `fqnBaseName`, the mixin conflict
  check and preserveOps' parent-op lookup via `kernelMemberFqn`.
  `typeMethod`/`typeMemberDescriptor` keep their name-based signatures —
  projection happens inside. New `memberDescriptorsOf(type)` gives
  tests/tooling a baseName→descriptor view so nothing reaches through
  raw bindings anymore.
- **Ruling R1 enforced**: typeShape's member-transparency-by-identity is
  untouched — refinement/distinct layers still share the parent's
  member-set object, and the two former IMPLICIT sharers
  (buildInvariantedType, structuralWrap — blanket copy loops) now share
  explicitly via `setMembers(child, parentMembers)`.
- **Pre-fix**: `makeTypedBinOp` now dispatches through
  `typeShape(leftType)`, matching the evaluator's PRIM_TO_METHOD path —
  the two agreed before only via the sharing invariant.
- **Ruling R4 applied**: the symbols.ts ambiguity message no longer
  promises the deferred `x[ns.name]` qualification syntax.
- Unions stay outside member storage (ruling R6, re-derived at C6);
  instance field storage stays string-keyed and pattern matching stays
  on the loose base-name path (ruling R2 non-goals).

2 new boundary tests (FQN-keyed storage + projection roundtrip; sharing
invariant across refined/invariant/wrap layers); 8 test.ts
representation-reaching sites migrated to the projection view
(assertions unchanged); 1041/1041 green; tsc at the 4-error baseline.

## 2026-08 — C5.1: FQN symbols — the identity substrate (structures Phase 5, B-022)

Phase 5 opens with the symbol identity substrate (`src/symbols.ts`),
implementing structures.md §5 with the D42 wire rule designed in from
day one.

- **Identity = FQN, enforced by interning.** `registerScopeSymbol(scope,
  base)` returns THE symbol for `scope::base` — the same object across
  re-evaluation, module reload, and fresh loader instances (the intern
  table outlives them). `SymbolValue` gains an optional `fqn`; the base
  name stays the convenience projection (printing, lexical resolution).
  Parser-minted symbols (`makeSymbol`) remain TRANSIENT references with
  no identity beyond their occurrence — §5 explicitly allows scope
  binding keys to stay strings, so the hot resolution path is untouched.
- **Registration is automatic at the defining scope.** `evalSource`
  gains a `moduleFqn` parameter (default `<main>`) and registers every
  top-level binding name under it; `ModuleLoader` passes the resolved
  module file path (§5's default scope FQN).
- **D42 export partition.** Registration and exporting are separate acts
  on separate maps. `markExported` (called by the module loader for the
  module's public interface) populates the export registry;
  `symbolFromWire(fqn)` answers ONLY from it — a private
  (registered-but-not-exported) or unknown FQN resolves to null, and a
  failed rebind mints nothing (asserted by an intern-count check).
  `symbolToWire` is the FQN; serializing a transient symbol is an error.
- **The §5 governing rule as one resolver.** `projectBaseName(candidates,
  base, qualifier?)` — zero targets → none; one distinct target → match
  (a member multi-bound to several symbols dedupes to ONE target, §8);
  multiple distinct targets → explicit qualification required, else an
  ambiguity error naming every candidate FQN. The battery runs the same
  matrix through three surface framings (import resolution, member
  binding, dot access) and asserts identical outcomes — C5.2 adopts the
  resolver at the latter two surfaces when members become symbol-keyed.

5 new boundary tests + 1 module-loader integration test (registration +
export partition + reload identity end-to-end); 1039/1039 green; tsc at
the 4-error rootDir baseline. Deferred to C5.2: symbol-keyed members,
`x[ns.name]` qualification syntax, draw-from binding.

## 2026-08 — C4.3c: Transparency at the eager boundary — primaryOf retired (structures Phase 4, B-021 part 3; B-021 complete)

The last C4.3 sub-chunk lands scalar transparency (R4) and closes B-021.

- **The eager boundary no longer strips.** `applyPrimitive` passes eager
  impls the FULL values — channels intact; impls read data through the
  accessors (`dataOf`/`asBits`/`asCtx`). The C1.2/C1.3 accessor
  migration made this a zero-change flip: no production impl read args
  raw, so the suite was green on the first run. The propagation table
  alone governs channels (D28).
- **`channelAware` registration mode DELETED** — it is now everyone's
  default. The seven registrations (proof_refl/sym/trans/cong,
  prove_for_all_bool, prove_induction, certificate_peek) became plain
  eager primitives; the `PrimitiveFunctionValue.channelAware` field and
  `makePrimitive`'s fifth parameter are gone. The D3 lazy/eager
  arg-shape asymmetry with it: `lazy` is purely an evaluation-control
  choice (receive arg ASTs + evalFn) — the "register lazy to dodge
  stripping" idiom is dead.
- **`primaryOf` RETIRED as a name.** `dataOf` is the one data-plane
  accessor — defined in types.ts (identity for everything except a
  transparent scalar structure), re-exported through slots.ts. The
  remaining ~380 references (test suite + one import) renamed
  mechanically; no `primaryOf` identifier survives in code.
- Typed scalars keep the `ValueKind.MultiValue` tag per ruling R6 — the
  tag now simply means "transparent scalar structure"; its retirement is
  expected with the C6 kind recipe. The evaluator's MV re-evaluation
  merge stays as the table-driven merge policy (it is the R3 rule, not a
  nesting hack). Physical plane separation inside structure.ts (primary
  as a channel-map entry) remains an internal-layout follow-on.
- **Tier-0 touch-up flagged for maintainer ratification** (not bundled,
  per plan §8): PROCESS.md's evaluator-invariants bullet "Eager
  primitives receive `primaryOf`'d args … must be registered lazy" now
  states a false invariant and needs its propose-and-ratify replacement.

2 new boundary tests (an eager impl observes its args' channel plane;
proof combinators are plain eager and still see Proof channels);
1033/1033 green; tsc at the 4-error rootDir baseline.

## 2026-08 — C4.3b: MV-over-Context flattened — records answer Context (structures Phase 4, B-021 part 2)

The MultiValue-over-Context wrapper is gone: channels attach DIRECTLY to
record/type structures, so a typed object is one structure with both a
slot plane and a channel plane (D15/D17 — the first half of the
transparency cutover; scalars follow at C4.3c).

- **One chokepoint**: `makeMultiValue` with a Context primary flattens
  through the new `structure.ts deriveWithChannels` — a copy-on-write
  derive sharing the source's data planes by reference (immutable, D22)
  with the given channel map attached. The given map is AUTHORITATIVE
  (writers pre-clone via the now-total `cloneComponents`, then
  set/delete — merging in the derive would make channel deletion, e.g.
  `clearOccurrenceBound`, inexpressible). Every wrapper site (withType,
  withEffects, withPredicates, channel writers, mv_set, export) flows
  through it, so MV-over-Context is UNCONSTRUCTIBLE — asserted by the
  extended W1 invariant.
- **Records/arrays/modules/proofs answer `ValueKind.Context`** with
  `dataOf` as identity. The dense region (C4.2) coexists with the
  channel plane on the same structure.
- **Type bindings ARE the internal singletons**: `wrapType` is identity
  — `Int` is IntType itself. A bare type Context already answers its
  meta-type through the `__type` binding-plane fallback, so `type of
  Int`, `Int instanceof Type`, and meta-method dispatch read the same
  storage internal code uses, and identity short-circuits
  (`actualType === expectedType`, member-set sharing, memoization) hold
  by construction.
- **`getType` is total** (reads `channelReadRaw(v, "type")` for any
  value). One consequence: bare Contexts carrying `__type` now route
  through type_dispatch's TYPED path instead of the untyped meta-dispatch
  fallback — the typed path's `typeMethod` fallback learned to self-bind
  ComposedFunction methods so the two paths agree on the returned shape.
  One legacy-exact carve-out: `unifyTypes` keeps its MV-only actual-type
  participation (a bare type Context's meta-type is not what name
  unification compares; the call-site checkArgType does the real check).
- **Channel accessors are universal**: `channelReadRaw`,
  `componentsView`, `cloneComponents`, `channelList` answer any
  Structure (lazy — plain contexts and scopes pay one undefined check).
  ~20 MV kind guards widened across evaluator (dispatch gate, viral
  scans, residual typing), primitives (formatValue, mv_get/mv_set/
  mv_components, `Y of x`, eval_if error guard, type_dispatch viral
  branch, makeTypedBinOp), modules (export detection), totality
  (when-subject type resolution), refinements/effects readers
  (predicatesOf/domainOf/occurrenceBoundOf/effectsOf), and
  `applyBoundaryBound` (the C3.2 availability gate applies to flattened
  records).
- **Hazard A resolved**: the six `__construct` re-tag sites
  (refined/invarianted/distinct/preserveOps/mixin/custom-constructor)
  switched to `withTypeReplacing` — they are construction points
  re-tagging a parent-constructed instance, and `withType`'s
  shape-immutability guard is now LIVE for Contexts (it was dead before
  because a Context input's channels lived on the discarded wrapper).
- **R5 reframe (pre-approved)**: W5 restated — the DATA planes are
  role-exclusive (Context never carries `primary`; MV never carries
  slots), the CHANNEL plane is universal. W1 extended: an MV primary can
  never be a Context. W3 covers Context-role component keys + recurses
  into their values. One internals-shaped test updated (record instance
  kind: MultiValue → Context — the chunk's stated outcome).
- Scope guard: `deriveWithChannels` rejects evaluation scopes (channels
  never attach to scopes — C2.1 plane rejection).

6 new boundary tests (records/arrays answer Context + print correctly;
type-binding identity; `type of` uniformity; unconstructibility + data
plane sharing; channels survive withPredicates); 1031/1031 green; tsc at
the 4-error rootDir baseline.

## 2026-08 — C4.3a: Merge-policy activation — error virality + effects union (structures Phase 4, B-021 part 1)

The first C4.3 sub-chunk activates the principled propagation rules that
C1.5 recorded but deferred (maintainer rulings R1–R3, ratified 2026-08 at
the C4.3 briefing; recorded in the implementation plan §6).

- **R1 — error virality rides every residual hop.** The legacy behavior
  lost the error channel after the first residual hop: `applyPrimitive`'s
  unresolved-args early return ran BEFORE the viral scan, so
  `(error "boom" + 5) * 2` produced a bare residual with the channel
  dropped. The viral scan now runs first. Two further drop sites fixed
  with the same rule: the unresolved-application residual path in
  `evaluateExpr` (an error-carrying callee or argument propagates — this
  is how `r.toString()` on an error-carrying residual now works) and
  `type_dispatch`'s unresolved-object residual (the dispatch residual
  carries the object's viral channels; RESOLVED error values still
  dispatch normally, so Error's own members stay callable).
- **R2 — error-in-if propagates.** `eval_if` checks the evaluated
  condition for an error channel before branching: `if (error "boom")
  then 1 else 2` now propagates the error instead of silently taking the
  else branch on the error value's meaningless primary.
- **R3 — effects union on MultiValue re-evaluation.** The
  flatten-on-re-evaluation path in `evaluate` now merges union-rule
  channels via the registry-installed channel merge (effects observed
  before re-evaluation are facts, not stale guesses); all other channels
  keep inner-shadows-outer (fresh type info replaces stale).
- **Differential fixtures updated** (pre-approved test-condition changes
  per the briefing): `err-viral-chain`, `err-in-if-cond`,
  `err-through-method` now pin the principled `fmt=error(boom) |
  err=boom` behavior. The C1.5 "recorded warts" comments in slots.ts and
  boundary-tests.ts updated to match.
- **Scaling-test robustness fix** (measurement methodology, not a
  behavior condition): the C4.2 O(1) index-access test compared one
  timed round of cache-resident (200-element) vs cache-missing
  (200k-element) access with a 5× threshold — the honest cache-miss
  ratio is 2–8× depending on heap state, so the test straddled its own
  threshold (confirmed by A/B: baseline and patched trees both produce
  ratios across the band in isolation). Now min-of-3 rounds per side
  with a 20× threshold — far above cache noise, far below the ~1000×
  an O(n) scan would show.
- Rulings R4–R6 recorded for the following sub-chunks: strip-semantics
  retirement and the non-nesting reframe land at C4.3c; the
  `ValueKind.MultiValue` host tag stays through C4.3 but is not expected
  to survive beyond C6 (retirement is an expected outcome of the C6
  kind-recipe work — exact chunk decided at the C6.1 briefing).

2 new boundary tests (deep-chain virality; effects-union flatten);
1025/1025 green; tsc at the 4-error rootDir baseline.

## 2026-07 — C4.2: Arrays as numeric structures — the dense region (structures Phase 4, B-020)

D18 lands physically: array contexts store their elements in the
Structure's DENSE REGION — a plain JS array — with no per-element Binding
objects, no decimal string keys, and no `__length` binding. The slot
count IS `dense.length` (cached as Bits on first read).

- **Single chokepoint, sole storage**: recon confirmed every
  numeric-keyed context flows through `makeRawArrayCtx` (user arrays,
  generic params/args, function param-type lists) and that NOTHING
  mutates an array context after construction — so the dense region is
  the only storage, not a mirror. `makeDenseArrayCtx` is the new
  types.ts factory shim.
- **Compatibility by lazy view**: `bindings`/`bindingList` on the
  Structure class are now accessor-backed; a dense structure materializes
  the legacy map/list view (elements under string keys + `__length`) on
  first access and caches it — sound because arrays are immutable (D22).
  Hot paths never touch it: ~10 element-access sites migrated to the new
  slots.ts accessors (`indexGet` / dense-aware `getSlotCount` /
  `elementsOf`), and every slot PROBE (`hasShapeSlot`, `getName`, … — the
  auto-naming pass probes every binding value) answers dense structures
  without materializing, since they can only ever hold numeric keys +
  `__length`. The boundary test asserts a full bracket/length/map/reduce
  pipeline runs with the view still unmaterialized.
- **W6 dense-view-coherence** joins the walker: whenever a view exists it
  must agree with the dense region (the region is authoritative).
- **Boundary tests**: O(1) index access verified by a scaling test (50k
  reads on 200 vs 200,000 elements, length-independent); array/object
  duality (the string-key protocol answers from the materialized view,
  dense stays authoritative after); existing arrays.alg / collections /
  HOF tests as the differential oracle — all pass untouched. A/B
  benchmark: mixed array+recursion workload ~3% faster than pre-C4.2.

1023/1023 green.

## 2026-07 — C4.1: Structure kind — one host representation behind the factories (structures Phase 4, B-019)

The representation swap begins. Every MultiValue and every Context is now
an instance of ONE host class — `Structure` (`src/structure.ts`) — with
`makeMultiValue`/`makeContext` as the promised constructor shims. The
public field surface is unchanged (the 1000-test suite is the oracle);
the object layout is now a single declared hidden class covering both
roles plus the scope fields, which the A/B benchmark shows is ~7% FASTER
than the per-shape object literals it replaced (the I1 hidden-class
motivation, paying out at step one).

- **Role fixed at construction** — `kind` is a plain field; the
  evaluator's hot switch is untouched. Channel plane = `components`
  (MultiValue role), slot plane = `bindings`/`bindingList` (Context
  role); physical separation and the direct shape-ref field land inside
  structure.ts with C4.3/C5 where the interception points exist.
- **Six bypass sites converted** to the factories (encodePredicates /
  encodeDomain / encodeEffects stashes, the evaluator's placeholder
  domain ctx, the channel-writer wrap in slots.ts, proven.ts's
  spread-clone). slots.ts + structure.ts are the two sanctioned
  representation modules in the lint baseline.
- **Invariant battery grows**: W4 structure-kind (every corpus
  MultiValue/Context is a Structure instance — a stray literal anywhere
  fails the walk), W5 role-transparency (D17: MultiValue role carries no
  slot plane, Context role no primary), plus three C4.1 tests — factory
  construction across roles (typed literal, object, refined type, eval
  scope), hostile data keys named after channels living on the slot
  plane without touching the channel plane, and the D22 future-cell
  carve-out (in-place monotonic resolution).
- **Immutable bit (D22)**: declared state — born-immutable default with
  the standing carve-outs (scopes as mutable evaluator state, future
  cells, grandfathered construction-phase population) documented and
  asserted; freeze-enforcement tightens at C4.3.

1020/1020 green; perf floor clean.

## 2026-07 — C3.3: Observation effect — instanceof is a pure re-check; certificate_peek is effectful (structures Phase 3 complete, B-017)

D36's third leg: **re-checking is pure; observation is effectful.**

- **`instanceof` on a member-transparent refinement is now a PURE
  PREDICATE RE-CHECK** from data — recursive base check down the
  refinement chain, then each layer's predicate (the identity/domain fast
  paths are sound over immutable data). This fixes a real congruence
  violation: previously `PositiveInt(5) instanceof PositiveInt` → true
  but `5 instanceof PositiveInt` → false — a certificate peek disguised
  as a type check, letting two shape-and-data-equal values answer
  differently. Now both answer true (and `-3` answers false, by
  re-check). Nested refinements re-check the whole chain
  (`150 instanceof SmallPos` → false). **Shape-minting refined types
  (preserveOps) stay nominal** — instanceof on a SHAPE is a shape
  question, per the C3.1 typeShape boundary (`8 instanceof PI` remains
  false; construction is the way in). No existing test asserted the old
  peek semantics; the flip is the chunk's mandated behavior change.
- **`certificate_peek(v, T)`** — the provenance question ("was v
  CONSTRUCTED as T?") — is a new primitive, eager but channel-aware (the
  certificate rides the value's channels), tagged with the **"observe"**
  effect label. It distinguishes §7-equal values — exactly what a pure
  function must not do — so the effect calculus prices it: a function
  using it infers `observe` and cannot claim `effects pure`; F3a
  compile-time deferral applies automatically. The walk covers refinement
  certificate layers only (shape questions belong to instanceof).
- **Congruence + equality groundwork** (for the D37 equality plan):
  boundary tests assert pure-op interchangeability over §7-equal pairs
  (arithmetic, toString, ==, instanceof) and that equality ignores
  knowledge (`PositiveInt(5) == 5`).

Demo `tests/observation-demo.alg`; 3 new boundary tests; sandbox example
extended. **Phase 3 (shape/knowledge split) is complete over the current
representation** — physical knowledge-channel storage moves at C4.
1017/1017 green.

## 2026-07 — D41–D43: S3 access control settled — mediated member protocol, evidence is possession, extensible modifiers (B-016a session)

The B-016a design session concluded; outcome ratified by the maintainer
and recorded as three decision-log entries + the structures.md §6
pipeline block and §13 rewrite.

- **D41 — mediated member protocol.** Member access is ONE PE act with
  four stages: project (text → symbol, §5 base-name rules — only the
  base resolver does name resolution) → availability (knowledge, D36) →
  mediate (the shape's `getMember(symbol, instance, context)` maps the
  resolved symbol to an accessor per the member's declared modifiers) →
  dispatch (the accessor runs against the shape). PE folds the pipeline
  when inputs are static — compiler-generated call sites specialize to
  the raw accessor. Today's `type_dispatch` descriptor path becomes the
  default mediator (C6); module types' export-enforcing `__getMember` is
  the protocol's existing production instance. The no-implicit-fallback
  refusal and the confluence invariant extend to mediation.
- **D42 — evidence is possession.** No principal-identity lookup: the
  context argument is evaluator-supplied and contexts are reachability
  capsules (you cannot extend a scope you cannot reach). Default
  evidence is symbol reachability (private = the member symbol stays in
  the defining scope); denial is an availability outcome, static when
  scope + knowledge are static. Wire rule: deserialized foreign-FQN
  symbols rebind only against exported registries. D24 capability
  closures stay as the stronger tier for authority-bearing operations.
  Reachability ∧ availability compose by conjunction (holding
  `Dog::tricks` doesn't help on an Animal-bounded occurrence).
- **D43 — modifiers as extensible member attributes.** private /
  protected / readonly / custom modifiers are Standard-layer attributes
  of member declarations, defined per kind (D40 recipe input), never
  redefinable globally. Static-evidence mediation is pure and folds at
  compile time; non-pure mediation (runtime identity, tracing) is
  ALLOWED but fully covered by the effect calculus — the modifier
  declares its label and enclosing functions can't claim `effects pure`.
  Expected distribution: the vast majority of resolvers are pure
  possession checks. Surface defaults (public-by-default, names-public
  in errors) recorded as proposed, decided at the surface-syntax chunk.

Implementation rides C5 (symbols — C5.1 carries the wire-rule note) and
C6 (default mediator + modifier vocabulary). C3.3 is unblocked. Docs
only — no code change.

## 2026-07 — Availability: terminology + PE-sole-resolver semantics ratified (design delta to §6; S3 reframed)

Maintainer discussion sharpened what C3.2's gate IS. Recorded in
structures.md §6 as the **Availability** block:

- **Availability is a resolution outcome, not a property** — `a.m` is a
  base-name projection (§5); which symbol `m` is, or whether it is a
  string data key at all, is decided by the occurrence's effective
  knowledge, never by the text. Four outcomes: member symbol / string key
  under an open structure's own policy / unavailable (closed type, no
  declaration — the C3.2 refusal; multiple matches → §5 qualification
  error) / undetermined → residual (D11).
- **PE is the sole resolver.** No name table, no second checker — the
  determination is what PE does with a member access under current
  knowledge, firing whenever its inputs land (precompile, module load, or
  after a future resolves). **Confluence invariant** (falsifiable): for
  fixed eventual knowledge, early and late resolution agree. Dispatch is
  stage two of the same act (symbol → implementation, by shape).
- **S3 reframed** (structures.md §13 + the decision doc's S3 item):
  access-control enforcement is NOT "dispatch reads slot attributes" — it
  is PE evaluating the access with the call-site context as principal, in
  the same act. Open questions (principal identity, capability-accessors
  vs declared attributes, static vs residualising denial, authorization
  under knowledge, reflection surfaces vs the C3.3 observation effect)
  recorded there; design session filed as B-016a, sequenced before C3.3.
- **Terminology**: "visibility" is reserved for S3; C3.2's concept is
  availability. Error message renamed (`'tricks' is not available through
  annotation 'Animal'`), comments and demo updated. Doc + rename only —
  no semantic change. 1013/1013 green.

## 2026-07 — C3.2: Annotations as knowledge bounds + narrowing (structures Phase 3, B-016)

Type annotations become what D36 says they are: KNOWLEDGE UPPER-BOUNDS —
member-hiding abstraction boundaries. A Dog crossing `a: Animal` keeps
its shape (dispatch, equality, `when` matching all unchanged) but the
occurrence may only touch Animal's members until narrowed. First
user-visible behavior change of the structures arc, mandated by the
ratified design.

- **Boundary crossing**: `applyComposed` (call-site params) and
  `type_check` (return annotations, binding annotations) stamp an
  occurrence `bound` component (drop-propagation — bounds constrain the
  occurrence, never derived results) when the declared type is WIDER than
  the value's shape, and clear any inherited bound on own-shape crossings
  ("the new occurrence's starting knowledge"). Only named nominal
  concrete types participate — Any, function types, Effect annotations,
  interfaces, unions, and generics are pass-throughs.
- **Visibility gate**: `type_dispatch` refuses members absent from the
  bound's declared surface with a teaching error (`'tricks' is not
  visible through annotation 'Animal' — narrow with \`when … is Dog\`»);
  visible members dispatch through the SHAPE as before (Liskov). Open
  types are exempt: the base Object type (dynamic fields by design) and
  fallback-only types with no declared members (module objects — their
  `__getMember` is already the visibility policy).
- **Narrowing**: a matched `when … is T` type pattern (bare or
  destructuring) lifts the bound within the arm, both subject forms:
  Symbol subjects get an O(1) scope shadow layer (C2.1 machinery — arm
  exit is discard, the else arm keeps the outer view); substituted-param
  subjects get a clone-on-write identity replacement of the subject value
  inside the arm (substitution clones former param positions per call, so
  the walk never touches shared ASTs).
- **The meet never widens**: intrinsic knowledge (refinement
  certificates, predicates) survives passage through looser annotations —
  `PositiveInt(5)` through `x: Int` keeps its certificate; `knowledgeOf`
  gains the `occurrenceBound` carrier and `knowledgeDomain` meets all
  three sources.
- **Delta 5 activated, additive-only**: introspection gains a
  `bound: Animal (annotation)` line on bounded values; every existing
  output is byte-identical. Website sandbox gains a "Knowledge Bounds"
  example.
- **Deferred, recorded in §6's status note**: operator-dispatch
  visibility gating, knowledge-gated downcast refusal at call sites
  (runtime-sound today), record undeclared-field openness.

Demo `tests/knowledge-bounds-demo.alg`; 4 new boundary tests (two-sided
visibility/dispatch matrix, both narrowing forms + arm-locality, boundary
reset, intrinsic survival). 1013/1013 green.

## 2026-07 — C3.1: Shape/knowledge split — two channels, dispatch on shape (structures Phase 3, B-015)

The old `type` channel conflated the declared shape with what's known
about a value (D36). C3.1 splits the READ paths over the current storage;
the physical representation moves at C4.

- **The shape boundary, mechanically**: `typeShape(t)` walks `__extends`
  past member-transparent refinement layers. The transparency test is
  object identity — `buildRefinedType` shares the parent's `__members` by
  reference, so a predicate-carrying layer whose member set === its
  parent's is knowledge; a layer that mints its own member set
  (`preserveOps` lifted operators, `mixin`, `extend`) IS a shape and its
  overrides dispatch (Liskov). Walking a transparent layer can never
  change which member runs — the split defines where shape ends and
  knowledge begins without touching behavior.
- **Two channel reads**: `channelReadRaw(v, "shape")` now returns the
  computed dispatch shape (identity for every non-refined type, so the
  existing meta-type readers are unaffected); `type` stays the raw stored
  view (bound included). New `knowledge` channel (computed) registered;
  `knowledgeOf(v)` returns the unified intrinsic carrier — refinement
  bound (the construction certificate) + predicate set — with
  `knowledgeDomain` (meet of bound domain and predicate domain) and
  `meetKnowledge` (one lattice; the occurrence carrier in the scope facts
  plane merges through the same `mergePredicateSets`).
- **Dispatch reads shape**: `type_dispatch_impl` and the evaluator's
  `PRIM_TO_METHOD` operator dispatch resolve members through
  `typeShape(storedType)`. Observable behavior identical (transparent
  layers share the member object; error messages keep the stored type's
  name); the dispatch/knowledge independence is now structural rather
  than incidental.
- **Shape is fixed at construction**: `withType` — the type channel's
  origination chokepoint — refuses re-stamping a value with a
  DIFFERENT-shaped type. Same-shape re-stamps (refinement certificate
  tagging, preserveOps result re-tagging) remain legal. The guard flushed
  out one real construction path: `typeLiterals` provisionally guesses
  every 64-bit literal as Int, and the `typed_*` wrappers correct the
  guess (an 8-character string literal arrives Int-guessed) — those are
  construction points, now explicit via `withTypeReplacing`.
- **Boundary tests** (6 new): stored-vs-shape reads on refined values
  (shape identity with the base Int object), preserveOps-type-is-a-shape
  (+ lifted op still re-tags), writer refusal on cross-shape re-stamp with
  knowledge re-bounds passing, dispatch under attached knowledge
  (narrowing never changes the member; refined values run the shape's
  methods), certificates riding across a typed function boundary, and the
  knowledge-lattice meet ([≥1] ∧ [≤99] = [1,99]).

§6 delta 5 (introspection output format change) was NOT needed and is not
activated — introspection still renders the stored type; the format
question goes to the C3.2 briefing where annotations make knowledge
user-visible. 1008/1008 green.

## 2026-07 — C2.3b: Resolution unification — future cells + root layering (structures Phase 2 complete, B-013 part 2)

An unresolved binding is now a **future cell**, and there is exactly one
of it per name: the `Binding` object itself carries the reactive state
(`value` — undefined while pending, `incompleteDeps`, `isComplete`), and
the `DependencyRegistry` tracks the SAME objects the eval scope's source
layer holds. The former `ReactiveBinding.currentValue` mirror and its
dual-write dance (propagateCompletions updating registry + ctx separately)
are gone; `applyPhase` resolves cells in place, which also fixes a
pre-existing wart where it left stale `value: undefined` binding objects
in `bindingList` while replacing the map entry.

- **Root layering**: `buildEvalCtx` builds a real scope chain — primitives
  ← extensions ← base ← source — and returns the source layer (`scopeNew`/
  O(1) layers from C2.1). The own map of the returned ctx holds exactly
  the source-level bindings, which simplified every "filter out the
  primitives" consumer (module extraction, introspect, PCP verdict walk)
  into correct-by-construction reads. The REPL base is flattened into a
  fresh layer per pass (`scopeAllBindings` + copies) so completions in a
  later pass can never mutate an earlier pass's ctx — byte-compatible with
  the old flat copy, including carrying unresolved REPL bindings forward
  as pending cells.
- **Absent vs unresolved, distinguishable**: a declared-but-unprovided
  `import foo` now installs a pending cell on the source layer (tracked by
  the registry); a never-declared name has no binding on any layer. The
  evaluator's observable behavior is unchanged (both residualise), but the
  reflective `ctx_resolve` now surfaces the distinction per design §4/D11:
  absent → Error-typed value, pending → residual Symbol — the old throw
  path is retired (the §4-mandated delta deferred from C2.3a).
- **Consumer migration**: `resolveSymbols` + `buildEvalCtx` flatten base
  chains; `proven.ts` type lookup and the three `__futureManager` reads
  became chain-aware (`scopeLookup` / `scopeHostRead` + `HOST_KEYS` —
  fixing a latent miss where `print`/`delay`/`fetch` under a
  unification-enriched child ctx couldn't see the manager);
  `markTailCallsInContext` needed no change (it consumes the parser's
  file context, not the eval scope). `Binding.isUse` deleted along with
  all ~60 literal sites (C2.3a's parked cleanup).
- **Boundary tests** (6 new): own-layer/chain-reach split, ctx↔registry
  object identity for named/future/bare bindings, pending-cell vs absent
  (including both `ctx_resolve` outcomes), applyPhase in-place resolution
  + forward-chained dependents, extension-satisfied imports get no cell,
  REPL pass mutation-isolation. Two C1.1/C2.1-era tests adjusted
  internals-shaped only (`bindings.get("Int")` → `scopeLookup`) since Int
  now lives on the extensions layer; one reactive test's hand-built
  registry record reworked to the unified cell shape (assertions kept).

Phase 2 (scope split) is complete. 1002/1002 green.

## 2026-07 — C2.3a: `ctx_use` + `isUse` retirement (structures Phase 2, B-013 part 1)

Recon for C2.3 found the `ctx_use` surface already dead: the primitive
has zero consumers anywhere (src, lib, tests), and the `isUse` flag it
minted was write-only cargo — one passive forward in buildEvalCtx, zero
semantic readers. Deleted the primitive and its registration; the
`Binding.isUse` field is optional with a retirement note (full deletion
with C2.3b's future-cell unification, which cleans the literal sites).
C2.3b working spec (future cells, root layering, flat-view consumer
migration, absent-vs-unresolved tests) recorded in the plan chunk log.

## 2026-07 — C2.2: Facts plane via scopeAssume (structures Phase 2, B-012)

The Phase-C predicate-narrowing machinery moves onto the scope chain as
immutable fact layers.

- **`scopeAssume(parent, facts)`**: pushes a child layer carrying ONLY
  the new facts — no copying of parent facts (the old
  `augmentScopePredicates` copied every inherited entry per branch).
  Branch exit is discarding the child; parents are never mutated.
- **`scopeFactsFor`** merges fact sets across the whole chain, rootmost
  first — reproducing the former copy-parent-then-merge read semantics
  byte-identically (per §6 delta 4: observable behavior unchanged,
  internals-shaped change only). The C2.1 nearest-layer-wins read was
  superseded by this merge — with single-layer storage they were
  equivalent; with real layers, merging is the faithful semantics.
- **`scopeOwnFacts`** is the sanctioned write path for assert/requires
  mid-scope accumulation — the scope's own layer state, never a parent.
- **Chain-aware entailment**: the four static-discharge binding lookups
  in assert/requires previously read the own-layer map only — under
  layering they now chain-walk (without this, static discharge would
  silently degrade to runtime checks inside branches).
- **Opacity lint**: direct `.scopePredicates` access outside `scope.ts`
  fails the suite — fact payloads are opaque to everything but the facts
  API (the plan's "base ops never inspect them" boundary).
- Boundary tests: sibling-branch isolation, parent-untouched-after-
  branch, nested-layer chain merge, own-layer accumulation isolation.

## 2026-07 — C2.1: Scope protocol + parent chain (structures Phase 2, B-011)

Phase 2 opens: scopes (evaluation) and structures (data) become distinct
planes with real layering.

- **`src/scope.ts`**: `scopeNew`/`scopeExtend`/`scopeLookup`/
  `scopeBindings` over the current ContextValue, plus chain-aware reads
  for the compile-mode flag and Phase-C scope predicates. `parent`/
  `isScope` are host-plane fields on ContextValue — never value slots.
- **Chain-walking Symbol lookup** in the evaluator (nearest layer wins;
  degrades to today's flat lookup on legacy contexts — zero behavior
  change, full suite as oracle).
- **The unification flatten-copy is gone**: call-site type-variable
  enrichment (`enrichedCtx`) previously copied every inherited binding —
  hundreds per call — to add a few type variables; it now layers an O(1)
  child scope. Structurally verified by boundary test (10k-binding
  parent → child owns exactly its own entries; 2000-layer chain lookup;
  shadowing semantics).
- **Plane rejection both ways**: `scopeExtend` refuses shape-carrying
  data Contexts; `type_dispatch` refuses evaluation scopes
  (`assertNotScope`) — the "no type-dispatch on scopes" boundary test.
- **Scoping deferral (recorded)**: the root evaluation context
  (buildEvalCtx's primitives → extensions → base → source flattening)
  stays flat until C2.3, whose resolution unification owns exactly the
  consumers that iterate that flat view (REPL persistence, module
  extraction, forward chaining). The root is marked `isScope` now.

## 2026-07 — C1.5b: `*_attach` collapse — body-form metadata off the AST (B-010 part 2; Phase 1 complete)

The five metadata wrappers (`partial_attach`, `decreases_attach`,
`effects_attach`, `param_effects_attach`, `proven_attach`) are now a
parse-time encoding only. A new `collapseBodyMetadata` pass in
`evalSource` — after symbol resolution (so metric/predicate ASTs carry
resolved Params), before tail-call marking (which now sees real bodies) —
peels the wrapper chain off every reachable function body, descending
through `type_check` layers, and stashes the metadata as host-internal
function properties (registered in SLOT_REGISTRY; preserved across
subst/remapParams clones via `PRESERVED_FN_META_KEYS`).

- Analyzers read properties instead of walking AST shapes: totality
  (`isFunctionPartial`, the decreases-metric site), proven, effects
  (`unwrapEffectsAttach` reimplemented over the property, same name),
  introspection, and `typed_function_impl`'s param-effects stamping.
- The peeler family is deleted (`findAttachWrapper`,
  `unwrapPartialAttach`, `unwrapDecreasesAttach`, `unwrapProvenAttach`,
  `_WRAPPER_NAMES`). The wrapper primitives stay registered as inert
  passthroughs — defense for any uncollapsed path.
- Six peeler-shaped unit tests reworked into collapse-equivalents, per
  the §6 item-3 ruling (test-condition changes pre-discussed).
- `type_check` and `requires`/`ensures` untouched (runtime checks, per
  ruling).

With C1.5b, **Phase 1 (accessor layer + channel plane) is complete**:
registry, accessors, hard-fail lint, capability-gated origination,
propagation table, and body-form metadata all live behind the boundary.

## 2026-07 — C1.5a: Propagation table + channel-aware mode (structures Phase 1, B-010 part 1)

First conscious-delta chunk, first half. The three §6 deltas were
discussed and ruled with the maintainer before work started (rulings
recorded in the plan §6): observable-zero at C1.5 with principled-rule
divergences deferred to C4.3; flip the strip-dodging proof primitives to
a new eager-but-channel-aware mode; `*_attach` collapse scoped to the
five metadata wrappers.

- **Differential safety net first**: 11 byte-for-byte fixtures of channel
  propagation recorded BEFORE any evaluator change — including two legacy
  warts preserved deliberately (chained-residual error loss;
  error-in-if-condition silently taking the else branch). Asserted every
  suite run; revisited at C4.3.
- **Propagation table**: generic `viralScan` driven by the channel
  registry replaces both hand-rolled error loops — a newly registered
  viral channel now propagates with zero evaluator changes. Union merges
  are installable per channel (`installChannelMerge`; effects installs
  its own encoding-aware merge). `assertPropagationTableLinkage` fails
  startup if the registry ever drifts from what the evaluator implements
  (shape/knowledge stay bespoke — that is what `computed` means; effects
  grandfathered on its dedicated path until C4.3; discharged is `drop`).
- **Channel-aware registration mode** (third mode on `makePrimitive`):
  eager evaluation, but args arrive as full values with channels intact.
  Six strip-dodging proof primitives flipped
  (refl/sym/trans/cong, prove_for_all_bool, prove_induction). **Briefing
  correction**: `proof_check` stays lazy — it reads the *unevaluated*
  proposition AST (`eqExprSides`), making it genuinely lazy, not a
  strip-dodge (the ruling said 7; the code says 6).
- **Forgery C live** (5 of 6 scenarios now real attack tests): the
  authority channel is excluded from both propagation executors,
  fabricating rules are rejected at registration for integrity channels,
  and combining a real proof with other values through operations never
  yields a discharged result.

C1.5b (the five-wrapper `*_attach` collapse onto function-value channels)
follows as its own landable unit.

## 2026-07 — C1.4: Channel writers — origination capabilities (structures Phase 1, B-009)

The channel plane gets its capability model (D21–D24), and the forgery
suite goes live.

- **Headline finding: forgery scenario A was a real hole.** Before this
  chunk, the Allegro object literal `{__discharged: 1, __proposition:
  "forged"}` produced a Context structurally indistinguishable from a
  discharged proof — `proofCtx`'s structural check accepted it. Closed by
  construction-path gates: object literals and `mv_set` refuse integrity-
  channel keys with a clear D21–D24 error.
- **Channel registry** (`src/slots.ts`): all 9 built-in channels
  registered with their propagation rules (shape computed, error viral,
  effects union, knowledge computed, discharged drop+integrity, …) —
  recorded now, consulted by C1.5's propagation table. Registration is
  one-shot and returns the write capability as a closure (D24);
  integrity channels reject fabricating rules (viral/union) at
  registration (D23).
- **Kernel-private discharged writer**: acquired via
  `kernelChannelWriter("discharged")` at exactly the two origination
  sites — primitives.ts (failed proofs) and types-std.ts (`makeProof`).
  A new lint pattern restricts acquisition to those two modules; the raw
  stampers are no longer exported. The writer is never bound into any
  Allegro extension.
- **Allegro surface**: `channel_register(name, rule) → writer`,
  `channel_read(value, name)` / `channel_list(value)` (authority-free,
  D23), `channel_attenuate(writer, predicate)` (delegable attenuation,
  D24 — brand-checked, so a hand-rolled lambda is refused). Registration
  is epoch-sealed: the evaluator's fixpoint loop re-evaluates top-level
  bindings within a pass, so same-pass identical re-registration returns
  the held writer; a later program's re-registration throws (capability
  held).
- **Forgery suite v1**: A, B, D, F are live attack tests (object-literal
  forge, proposition swap under discharge, free-read/gated-write,
  writer counterfeit + cross-program re-mint). C unlocks at C1.5, E at
  S3. The hard-fail lint proved itself mid-chunk by catching a drive-by
  dunder literal in this chunk's own new code.
- **Scoping decision** (recorded for review): non-integrity channels keep
  their existing single-function origination chokepoints (withType,
  error creation, withEffects, withPredicates); full writer indirection
  for them lands with C1.5's propagation table, where those functions
  collapse into writer + table entries.

## 2026-07 — C1.3: Accessor migration complete + lint hard-fail (structures Phase 1, B-008)

The enforcement moment for the base/extension boundary. All 12 remaining
files migrated (~360 sites: 222 mechanical `primaryOf` → `dataOf` renames
plus ~100 individually-reviewed literal/component sites across
primitives, totality, refinements, introspect, runtime, proofs, effects,
pcp, proven, modules, and the two grammar2 files). Every production file
is now at ZERO forbidden-access occurrences except the sanctioned
`src/slots.ts`, and the baseline's `hardFail` flag is flipped: **direct
slot access outside the accessor layer is a suite failure from this
commit on** (negative-tested — a single injected occurrence trips it).

Accessor layer additions: presence checks (`hasName`, `hasShapeSlot`,
`hasDischarged`); set-only proof stampers (`stampProposition`,
`stampDischarged`, `stampProofReason`, `stampProofCounterexample`,
`stampEqOperands`) that mirror the proof kernel's map-only origination
idiom exactly — these are the chokepoints C1.4 wraps with the
discharged-channel writer capability; `renameInPlace` preserving the
auto-naming pass's deliberate mutate-map-entry-only semantics.

tsc clean under the sanctioned invocation; 986/986 green — zero behavior
change. Phase 1 remaining: C1.4 (channel writers + forgery suite v1),
C1.5 (propagation table — first conscious-delta chunk).

## 2026-07 — Suite-cost pass + CI (B-005, pulled forward)

Response to the maintainer's verification-cost concern. Profile findings
(from the new per-test timing): 542s wall clock — 156s of it the boundary
registry corpus walk *re-evaluating* .alg files the file tests had already
evaluated, and ~200s in the totality-analyzer tests (pre-existing,
tracked separately).

- **Registry walk piggyback**: `runAlgFile` now walks each file's values
  for registry completeness at evaluation time (memory traversal, ~ms);
  the boundary section consumes the collected results instead of
  re-evaluating the corpus. Coverage *improved* — all ~45 file tests are
  walked now, including the `use`/`import` ones the standalone corpus
  skipped. Standalone `runRegistryCompletenessCorpus` retained for
  harness-independent use.
- **Two-tier verification**: `ALLEGRO_TEST_FILTER=<regex>` runs only
  matching tests for dev iteration (measured: 8s vs ~9min). Filtered runs
  print a `DEV RUN` banner and suspend the suite floor — they are
  explicitly not a landing gate. Landings still use the full suite, one
  run per landed group, in the background.
- **Timing in every summary**: wall clock, per-section times, 15 slowest
  tests — suite-cost regressions are now visible on every run.
- **tsc debt paid**: the TS2300 duplicate-import block in test.ts and the
  TS2304 missing `ExpressionValue` import in primitives.ts are fixed. The
  only remaining diagnostics are the 4 sanctioned TS6059s from the
  documented bench/pcp/scripts out-of-rootDir convention.
- **CI (B-005)**: `scripts/typecheck.sh` — the sanctioned invocation —
  fails on any diagnostic except that TS6059 family (negative-tested with
  an injected type error). `.github/workflows/ci.yml` runs typecheck +
  the full suite on every push/PR; `npm run typecheck` added.

Known remaining hotspot, deliberately untouched here (production-code
change → own chunk): the totality-analyzer tests (~200s — an 84s single
.alg file among them) look pathological and deserve investigation.

## 2026-07 — C1.2: Accessor migration, core files (structures Phase 1, B-007)

`evaluator.ts` and `types-std.ts` — the two files that define how state is
accessed — now go entirely through the accessor layer. Zero lint
violations in both; the ratchet drops 738 → 500 total occurrences.

- **Write side added to `slots.ts`**: `setName` … `setSlotCount`,
  `writeShape`/`writeDischarged` channel-plane shims (C1.4 gates
  origination with capabilities on top of these), removal helpers
  (`removeConstruct` collapses the delete + bindingList-splice triple),
  `SLOT_KEYS` constants for residual key-filter idioms (copy loops,
  bindingList lookups), `isMetaSlotKey`, `getInterfaceMarker`,
  `isGenericTypeSlot`, `getGenericConstructor`/`setGenericConstructor`
  (GenericType's `__constructor` is semantically distinct from a concrete
  type's `__construct` — kept as separate accessors).
- **`dataOf`** — the accessor-layer name for today's `primaryOf`. All ~60
  core-file call sites renamed; the C1.5/C4.3 semantics change
  (strip-vs-preserve retirement, then transparency cutover) now happens in
  exactly one place. `cloneComponents`/`componentsView` cover the
  component-carry idioms; effect-var label helpers absorb the
  `"__effectvar:"` marker literals.
- **Migration**: ~250 sites total (92 regular shapes mechanically, the
  rest individually reviewed — binding-object reads, generic-type
  readers, delete triples, error-component peeks, property-style
  `__effectBound`/`__abstractDomain` accesses). `types.ts` was already
  clean. One incidental cleanup: buildGenericType had a duplicate
  bindingList push in its mark-as-generic block; collapsed into the shim.

tsc at the pre-existing baseline; 986/986 green — zero behavior change,
full suite as the oracle.

## 2026-07 — D39 addendum: three slot dispositions ratified (follow-up to C1.1)

Detailed maintainer review of the three slots C1.1 flagged as absent from
D39's table; all three rulings recorded in `structures.md` (D39 addendum)
and `src/slots.ts`:

- **`__effectBound`** → member on the Effect instance for now; dissolves
  into the instance's canonical label-set representation when Effect
  re-derives through the kind recipe (C6.2) — the bound is derivable
  (pure → ∅, named → {name}), so it won't survive as standing storage.
- **`exported`** → scope-binding visibility metadata (S3, base concept of
  the Scope protocol), NOT a value channel: export-ness belongs to the
  binding, and the current value-plane marker has an aliasing wart
  (`y = x` silently exports `y`). Stopgap dissolves at the Phase 2 scope
  split / module rework.
- **`arity`** → deleted. It was write-only — set in
  `wrapAsUntypedFunction`, read nowhere in the repo. The write and the
  unused parameter are removed; registry entry retained as audit record.

986/986 green.

## 2026-07 — C1.1: Slot & channel registry + typed accessors (structures Phase 1, B-006)

New `src/slots.ts` — the D39 disposition table as code, and the seam the
Phase 4 representation swap will happen under.

- **Registry**: 56 registrations covering every `__*` slot and MultiValue
  component in production code (inventoried by grep, cross-checked against
  D39). Each entry: current name, physical storage (context-binding /
  js-property / mv-component / binding-name-prefix / label-marker), owning
  kind, disposition (member / channel / base-concept / host-internal /
  delete), and post-migration target. Exact + prefix matching
  (`__future_`, `__grammar`, `__anon_`, …).
- **Typed accessors** (read side): `getName`, `getMembers`, `getParent`,
  `getConstruct`, `getPredicate`, proof/effect/generic field readers,
  `asContext` (MultiValue peel), and channel-plane reads
  (`channelReadRaw`, `channelList`) that treat `__type`/`__discharged` as
  the shape/discharged channels they will become. No call-site migration
  yet (that's C1.2/C1.3).
- **W3 registry-completeness invariant** in the harness walker: any `__*`
  Context-binding key or MultiValue component key not covered by the
  registry is a violation — the D39 "no new `__*` slot" rule enforced
  mechanically. Negative-tested (forged `__bogusSlot` + bogus component
  both fire). Corpus walk: all 27 self-contained tests/*.alg files
  evaluated and walked — zero unregistered keys on first pass.
- **Lint hardening**: scan now includes untracked files (a new module full
  of violations was previously invisible until committed). `src/slots.ts`
  is the first `allowedFiles` entry — exempt from the ratchet as the
  sanctioned home (its 74 dunder literals + 3 components accesses are
  recorded transparently in the baseline).
- **Three dispositions proposed, not in D39's table** (flagged for
  maintainer review): `__effectBound` → Effect.bound (member, by analogy
  to the refinement predicate/domain pair); `exported` component →
  visibility/exports channel (module system); `arity` component →
  Function member.

986/986 green (2 new tests). Zero production-code behavior change.

## 2026-07 — C0.1: Boundary-test harness + baseline (structures Phase 0, B-001)

First chunk of the structures-unification implementation plan. New
`src/boundary-tests.ts` wired into the suite, four instruments:

- **Boundary lint** — counts forbidden direct-access patterns
  (`.components`, `__*` string literals, `bindings.get("__…")`,
  `primaryOf` outside its definition site) across production sources
  (excludes generated `parser.ts`, `test.ts`, and the harness itself)
  against a committed baseline (`src/boundary-baseline.json`: 14 files,
  661 occurrences). Ratchet semantics: an increase fails the suite
  (negative-tested); a decrease prints a tighten note; regenerate with
  `npx tsx src/boundary-tests.ts --write-baseline`. A `hardFail` flag +
  `allowedFiles` allowlist are in place for C1.3's flip to zero-tolerance.
- **Invariant property checks** — deterministic (mulberry32, fixed seed)
  generator builds 40 small well-typed-by-construction programs, evaluates
  them through the public `evalSource` surface, and walks every result +
  binding asserting W1 (a MultiValue's primary is never a MultiValue) and
  W2 (a resolved `type` component's primary is a Context). Invariant set
  grows per phase (transparency, key-sort partition, immutability).
- **Forgery-suite skeleton** — D21's scenarios A–F as named, visible,
  skipped entries with their blocking mechanism and unlock chunk recorded
  (A/B/D/F → C1.4, C → C1.5, E → S3 enforcement).
- **Baseline snapshot** — basics.alg print-output equivalence under the
  standard type system; a suite-count floor (979, enforced in test.ts's
  summary as a mass-disablement tripwire); a coarse perf floor over three
  fixed workloads (basics, 50k TCO recursion, map/filter/reduce chain),
  **warn-only at 2×** — the hard regression threshold is flagged as a
  pending maintainer decision per plan §5.

Plan status flipped to **active** (maintainer approved Phase 0). No
production-code changes; zero behavior change. 984/984 green (979 + 5
harness tests).

## 2026-07 — Layer model, docs reorg, backlog rebuild

- `docs/design/layers.md`: the architectural spine — L0 Allegretto / L1
  extension substrate / L2 Standard / L3 Vivace with strict one-way
  dependencies; capability tracks (build, tooling, host, backend, perf,
  bootstrap, ecosystem); milestone register M1–M10 with
  validated/aspirational tags. Maintainer rulings: parser is L1 (concrete
  syntax is an extension), module system split (loading L1 / typed objects
  L2), provability is an independent L2 capability, build pipeline is a
  track.
- `docs/design/` reorganized into layer subfolders (allegretto/,
  extension/, standard/, vivace/, platform/), each README a **boundary
  contract**. `grammar-formalism.md` and `proving-in-allegro.md` stay at
  `docs/` (Tier-0 + runtime references). Reference sweep across Tiers 1–3;
  one Tier-0 path touch-up (PROCESS §6 registry pointer) landed as a
  dedicated flagged commit (36197b8) and was maintainer-ratified 2026-07.
- Doc-reference lint (`scripts/doc-ref-lint.ts`) added and wired into the
  test suite — PROCESS §10 debt; caught and fixed 20+ dangling references
  (stale `memory/…` paths, archived-plan paths in CLAUDE.md/bench/primer).
- `docs/backlog.md` rebuilt: single list, stable IDs (B-001…B-086), sequenced
  head mirroring the structures implementation plan with revalidation
  items interleaved, banded tail by layer/track. V1 completed-items ledger
  converted to `V1-INVENTORY.md` (migration matrix: keep / revalidate /
  rework / drop / TBD per feature). Full v1 landing narratives remain in
  git history (pre-rebuild `docs/backlog.md`).
- Earlier in 2026-07 (same arc): v1-era plans archived with triage record
  (`docs/plans/archive/README.md`); revalidation register established
  (now folded into the backlog as `[reval]` items); shipped
  grammar-extension decisions recovered into
  `docs/design/extension/grammar.md` §4; `structures.md` drafted from the
  D1–D40 design log; `structures-implementation.md` plan drafted
  (boundary-test-first).

## 2026-06 — Documentation governance (Tier-0 docs)

- Created `docs/VISION.md` and `docs/PROCESS.md` (Tier 0); `docs/design/`
  (type-system, effects, pattern-matching, grammar) promoted from
  `.claude/memory/` files and plan docs; promoted memory files shrunk to
  pointers; `docs/plans/README.md` manifest added.
- Maintainer rulings recorded: descriptive plan-doc names supersede
  evocative codenames; `__` meta-property prefixes are accreted artifacts
  (redesign pending — `docs/design/standard/type-system.md` §4); parser alt-order
  significance is accreted, not intended (`docs/design/extension/grammar.md` §2);
  [impl, proof] pairs are participant-neutral, not AI-specific
  (`docs/VISION.md` §2).
- Recovered untracked deferred items: when-branch predicate refinement,
  brace/offside dual modes (to be filed in BACKLOG during the refactor).

## v1 era (pre-2026-07) — the per-phase record, migrated from CLAUDE.md

Migrated verbatim 2026-08 (B-095 chunk 3), completing this file's
original stub promise. Ordering as it accreted in CLAUDE.md: a short
oldest-first bullet run, then detailed entries roughly newest-first
(provability arc H → A, effects D1 slices, totality E, contracts C).
The v1 feature-disposition verdicts live in `V1-INVENTORY.md`.

- ✅ Symbol resolution / lexical scoping (compile-time, not runtime)
- ✅ eval_if Rule 2 (partial eval both branches)
- ✅ Tail call optimization (O(1) stack for tail-recursive functions)
- ✅ Parser reimplementation (hybrid Pratt + recursive descent)
- ✅ Keyword support (export, true/false properly disambiguated)
- ✅ Dynamic lexer config (extensions add operators/keywords)
- ✅ Pattern matching (when/is/then with resolve-first semantics, type/structural destructuring)
- ✅ MultiValue component access (Y of x syntax)
- ✅ Error propagation (error values as MultiValue components, automatic propagation)
- ✅ None type (singleton `none` keyword, returned for absent components)
- ✅ `instanceof` and `subtypeof` infix operators
- ✅ Type constructors via `__construct` (Int, Float, String, Bool)
- ✅ Fluent type API: `extend`, `where`, `distinct`, `constructor` methods on Type/NominalType
- ✅ Meta-type dispatch for type-level methods (e.g., `Int.where(...)`)
- ✅ Auto-naming: types bound to symbols get named automatically
- ✅ Guard clauses (`and` keyword in patterns)
- ✅ Nested destructuring (colon introduces sub-pattern, recursive matching)
- ✅ Member descriptors (`__members`): unified Method/Field types, structural checking via member comparison, meta-type methods in `__members`
- ✅ Interfaces: `Interface.define({...})` — structural type matching, no `implements` keyword needed
- ✅ Types as typed values: `Int instanceof NominalType`, `type of Int` → NominalType, all type bindings wrapped as MultiValues
- ✅ Array map/filter/reduce as Allegro ComposedFunctions (recursive AST construction, not imperative TypeScript loops)
- ✅ Refinement types: `Type & _ > 0` syntax, predicate checking at construction/annotation/call sites, `preserveOps` operator lifting for refinement preservation through operators (`&&` was the original operator; migrated to `&` in Slice 2 Stage 0 to free `&&` for purely logical AND)
- ✅ Mixins: `.mixin({method: fn, ...})` adds method implementations to types, ComposedFunction method dispatch with self binding
- ✅ Runtime grammar extension Phase 1: module-scoped `register_infix`/`register_prefix`/`register_postfix`/`register_expr_prefix` primitives; `use_grammar NAME` top-of-file header activated a module's `GrammarFragment` before parsing (superseded by Phase 6)
- ✅ Runtime grammar extension Phase 6: `grammar { infix/prefix/postfix/expr_prefix … }` block syntax with named precedence (`prec(pow)`, `at(X)`, `above(X)`, `below(Y)`, combined forms), operator-symbol lookup (`at("*")`), anonymous levels, and data-driven stratified-stack level insertion. `use X` pre-scanner (replaces `use_grammar`; accepts `use NAME` and `use import NAME`, extensible to full expressions later). Conflict detection: `E_OPERATOR_CONFLICT`, `E_KEYWORD_CONFLICT`, `E_PRECEDENCE_CYCLE` surface at `use` time with aggregated messages.
- ✅ Runtime grammar extension Phase 6b: EBNF mini-grammar for rule bodies (`"lit"`, `/regex/`, ident refs, `s:rule` labels, `a*`/`a+`/`a?` postfix, `a ** sep` sep-rep, `(a | b)` groups). Multi-token `expr_form parts => template` (e.g. `match x with p => e | …`) and `stmt_form parts => template` for statement-level forms. User sub-rules via `rule NAME = body => template` (new production) and `rule NAME += body => template` (append alternative). Template params are positional matching the order of EBNF labels; `substituteParams` injects the matched sub-ASTs at parse time. Demo: `lib/match_expr.alg` implements a `match … with …` expression in 3 lines.
- ✅ Runtime grammar extension Phase 7: `new grammar { … }` for fresh grammars (baseChain=[empty]) and `grammar extends X { … }` for composition; `use grammar { … }` hosting-file literal grammars (no separate module needed); `use NAME.MEMBER` selects one Grammar binding from a multi-grammar module. Analyzer gains `W_PRODUCTION_REPLACED` (silent shadowing of base productions) and `E_INCOMPATIBLE_GRAMMARS` (fragment base-chain mismatches) checks. Hygienic template substitution: free Symbols in grammar templates resolve against the module's evalCtx at definition time, so consumer rebindings can't hijack the extension. Selector-based rule surgery: `rule foo -= alt_name` removes a named alternative, `rule foo[alt_name] = body => template` replaces one. Deferred to Phase 8 (needs parser/evaluator reentry): per-scope activation (`use X in { block }`), single-pass `use X` with arbitrary mid-parse expressions, parse-time builder lambdas.
- ✅ Provability arc — Phase A (introspection surface): `src/introspect.ts` walks an evaluated Value tree and produces a `ValueSummary` (kind, typeName, resolved status, node count, depth, external symbols referenced, primitives called, short description) and a `ModuleSummary` with a `SafetyGrade` classification (`proven-safe` | `partial` | `has-warnings` | `has-errors`). New CLI subcommand `allegro inspect <file>` emits the rendered summary. Web sandbox gets an Inspect button on every demo that shows the same summary with a coloured grade badge. This is Layer 0 of the "code is the wrong reviewable artifact" arc (see `docs/plans/archive/crystal-proving-curry.md`).
- ✅ Provability arc — Phase B (refinements as a proof substrate): `src/refinements.ts` adds an `AbstractDomain` representation (interval, equality, inequality, opaque) alongside the existing runtime predicate. `domainFromPredicate` recognises common shapes (`_ > k`, `_ >= k`, `_ < k`, `_ <= k`, `_ == k`, `_ != k`, conjunctions via `&&`) and lattice operations (`intersectDomains`, `joinDomains`, `impliesDomain`) reason at compile time. `propagateAdd` / `propagateSub` / `propagateMul` derive output domains for arithmetic on refined operands. The evaluator's `applyPrimitive` propagates a domain onto results when at least one operand carries one — pure-literal arithmetic stays uninstrumented so untyped Allegretto and unrefined Standard code see no behaviour change. Subtyping check: `type_check_impl` and `checkRefinementPredicate` now try abstract-domain implication BEFORE the runtime predicate, so a value with domain `≥ 4` passed to a function expecting `_ > 0` discharges the refinement statically. Counterexamples: a failing refinement check now reports both the violated constraint and the actual value (`refinement check failed: expected ≥ 1 (got -5)`). Pilot: `lib/math.alg` adds `PositiveInt`, `NonNeg`, and a `double_pos(x: PositiveInt): PositiveInt` whose return-type check is discharged purely by domain implication. Demos: `tests/refinement-propagation-demo.alg`, `tests/refinement-subtype-demo.alg`, `tests/math-pilot-demo.alg`.
- ✅ Provability arc — Phase C Chunks 1+2 (predicate sets + branch refinement + `assert`): `src/refinements.ts` `PredicateSet` carries a list of `Predicate` (shape + source attribution: `refinement-type` / `type-invariant` / `assert` / `branch-then` / `branch-else` / `match-case` / `requires` / `ensures` / `propagation` / `literal`) on each binding's MultiValue. `applyPrimitive` propagates predicate sets through arithmetic. `eval_if` derives branch predicates via `deriveBranchPredicates` (recognises `x op k` / `k op x` / conjunctions; both `bits_*` and `typed_*` comparison shapes), pushes them onto a scope-local `scopePredicates: Map<string, PredicateSet>` carried on `ContextValue`, and pops on branch exit. `assert P` is a stmt_form (in `lib/invariants.alg`) lowering to `assert_stmt(P)`: tries static discharge from accumulated predicates; on success or runtime-pass updates the scope-local predicates so the rest of the scope inherits the proven facts; on failure throws `AllegroError` with a counterexample message (build safety in — no silent error values). The introspection summary renders single predicates compactly and multi-predicate sets with per-source attribution.
- ✅ Provability arc — Phase C Chunk 4 (`Type.invariant`): `src/types-std.ts` adds `Type.invariant(self => P)` (and `NominalType.invariant`) that returns a new type with `__invariantsList: Value[]` and a wrapped `__construct` checking each invariant on creation. Multi-clause chaining (`Int.invariant(self > 0).invariant(self < 100)`) reports per-clause failures (`invariant 1 failed`, `invariant 2 failed`). Multi-field record invariants reference fields via `self.field` (`Range = Type.define({lo, hi}).invariant(self => self.lo <= self.hi)`). `extend` carries `__invariantsList` forward so derived types inherit. Pilot: `lib/math.alg` `Range`. Introspection: types with invariants render `[N invariants]`; `safetyGradeForSummary` flags Error-typed bindings as `has-errors`. Demos: `tests/invariant-demo.alg`, `tests/predicate-set-demo.alg`.
- ✅ Provability arc — Phase D1 (effect types): function bodies declare the categories of side effects they can produce via an `effects` body-form clause; the analyzer infers the actual set from the primitives transitively called and verifies the declaration is a superset (under-promising halts compilation).
  ```
  use effects
  square(x) =>
    effects pure
    x * x
  greet(name) =>
    effects io
    print("Hello, " + name)
  ```
  Effect labels are EXTENSIBLE, not a fixed enum. `src/types.ts` `PrimitiveFunctionValue` gains an optional `effects: string[]`; `makePrimitive(name, fn, lazy?, effects?)` accepts the labels. Core declares no labels; the standard library tags `print` with `io`, `fetch` with `net`, `delay` with `time`. Domain-specific extensions register their own labels (`build-io`, `funds-mutation`) by attaching them to their primitives. `src/effects.ts` provides `EffectSet` (plain `Set<string>`), set ops (`effectUnion`, `effectSubset`, `effectDifference`), bottom-up inference (`inferFunctionEffects` walks ComposedFunction bodies, recurses into transitively called functions with cycle detection), and the `effects_attach` wrapper unwrap helpers. Surface syntax via `lib/effects.alg` grammar (stmt_form `effects` parsing comma-separated identifiers); the block-expression preprocessor recognises `effects_decl_marker(labels)` markers, extracts them, and wraps the body's result with `effects_attach(result, labels)` (a runtime passthrough that's metadata for the analyzer). `evalSource` runs `checkEffectsDeclarations` after `precompileFunctions`; mismatches throw an `Error` listing every binding's declared/inferred/missing sets. Introspection: `ValueSummary.inferredEffects` and `.declaredEffects` populate for any function value; the renderer surfaces three formats — `effects: pure (inferred)`, `effects: io (declared, verified)`, `effects: io (declared) ⊇ pure (inferred) ✓`. Pilot: `lib/math.alg` adds `effects pure` to `sqrt`, `pow`, `abs`, `double_pos`. Demo: `tests/effects-demo.alg`. Phase D2 will refine flat labels into parametric capabilities (`net[example.com:443]`) and per-module capability budgets — D1 is the substrate.
- ✅ Provability arc — Phase D1 sub-chunk 1.1 (Effect meta-type substrate): `src/types-std.ts` adds the `Effect` meta-type (`__type = Type`, lattice members in `__members`) and the two core absolutes — `pureEffect` (lattice bottom, kind `"pure"`) and `opaqueEffect` (lattice top, kind `"opaque"`) — built via `buildEffect(name, kind?)` which sets `__extends = Effect` and copies the lattice methods into the new type's `__members`. TS lattice helpers `effectSubsetOf`, `effectImplies`, `effectIntersect`, `effectUnion` operate on Context values; subset/implies walk the `__extends` chain by identity; intersect/union return `pureEffect` (no overlap) or `opaqueEffect` (sound over-approximation pending Slice 2's anonymous conjunctions). Standard extension binds `Effect`, `pure`, `opaque` so Allegro source sees them as values. `pure subtypeof Effect` and `opaque subtypeof Effect` discharge through the existing nominal subtype check via `__extends`; sibling subtypes (`pure subtypeof opaque`) correctly return false. Anonymous conjunction creation (`io & time`) and `&` operator surface deferred to Slice 2.
- ✅ Provability arc — Phase D1 sub-chunk 1.2 (effects in PredicateSet): `src/refinements.ts` `AbstractDomain` gains an `EffectsDomain` variant (`{ kind: "effects", labels: Set<string> }`) carrying the chunk-1 flat-label representation. Lattice ops generalised: `intersectDomains` does set intersection on effect-effect, opaque on mixed-kind; `joinDomains` does set union; `impliesDomain` returns `b.labels ⊆ a.labels` (wider implies narrower) for effect-effect, false on mixed-kind. `PredicateSet` gains `effectiveEffects()` (unions all effects-source predicates) alongside the existing `effectiveDomain()` (which now skips effects predicates). `PredicateSource` adds `"effects-declared"` and `"effects-inferred"`. `src/effects.ts` adds `effectPredicatesForFunction(fn): PredicateSet` and `effectPredicatesForValue(v)` — derive a uniform predicate-set view from the chunk-1 storage (`effects_attach` body wrap + `inferFunctionEffects` walker), one predicate per source. Underlying chunk-1 storage unchanged; this layer is on-demand derivation. Storage migration (replacing `effects_attach` with direct predicate attachment on the function MultiValue) deferred to Slice 2 where it interacts with HOF param-effect bounds. All chunk-1 tests pass under their existing API; 13 new tests verify the EffectsDomain machinery and helper extraction.
- ✅ Tail-call forwarding through typed-return wrappers (`type_check` / `ensures_check`): pre-existing latent bug. When a typed function has a tail-position recursive call (e.g. `countdown(n: Int): Int => if n == 0 then 0 else countdown(n - 1)`), the body's shape is `type_check(eval_if(…), Int)`. The inner recursive call is marked `_tailPosition` (markTailCallsInValue eagerly marks every ComposedFunction body's top expression — including eval_if's 0-param thunks). At runtime the TailCall sentinel propagates up through eval_if's return into `type_check_impl`'s `evalFn(args[0])` call, but type_check tried to read `.kind` on the sentinel and produced an unresolved residual instead of looping back to applyComposed's tco_loop. Fix: `isTailCall` is now exported from `src/evaluator.ts`; `type_check_impl` and `ensures_check_impl` detect TailCalls and forward them unchanged. Soundness preserved — the intermediate type / ensures check is skipped on TailCalls but the eventual base-case value still passes through the same wrapper (the return type is fixed; intermediate recursive results are already typed). Performance preserved — TCO works through typed returns, verified with 100k-deep recursion. The transparent passthroughs (`effects_attach` / `partial_attach` / `decreases_attach` / `param_effects_attach` / `seq`) were already correct since they `return evalFn(args[0], ctx)` directly. 2 new regression tests; 828/828 green.
- ✅ Provability arc — Phase H4a (PCP LLM worker — `allegro prove`): closes the central thesis bet end-to-end. **`allegro prove <file> [--max-attempts N] [--model MODEL] [--output FILE.alg] [--json]`** takes an Allegro source file, extracts pending obligations, asks Claude to propose proof terms via `@anthropic-ai/sdk` (now a dependency), splices each into the source's theorem declaration, verifies via the kernel in `softFail` mode, iterates on failure up to `--max-attempts` (default 5). On success, records authorship as `{prover: <model-id>, attemptsUsed: N, role: "primary"}` using H1's Authorship schema. Layered architecture in `pcp/llm-worker.ts`: **pure helpers** (no SDK / no API key — tested in isolation): `extractCodeBlocks` parses ` ```allegro` fenced blocks (with fallback to any fenced); `spliceProof(source, theoremName, term)` regex-based single-line splice that appends `by <term>` to a bare theorem or replaces an existing `by` clause; `buildIterationMessage(...)` constructs the user message including proposition (fenced), lemmas, prior-failure reason + counterexample, hints with suggestedConstruct, strategies-already-tried list; `classifyStrategy(term)` regex-tags the term with which combinators/tactics appear (`proof_trans`, `tactics.chain`, `prove_for_all_bool`, etc.) so the next attempt's strategiesTried is populated. **Anthropic client shim** lazily imports the SDK so tests for pure helpers don't pull it in; missing `ANTHROPIC_API_KEY` reports a clear error pointing at `allegro propose` (the human-interactive worker) as a fallback rather than hanging. **Orchestrator** `runLlmWorker(opts)` ties them together: enumerate pending obligations, per-obligation loop with attempt cap, build message → send → extract block → splice → verify → record. Prompt caching via `cache_control: {type: "ephemeral"}` on the system primer (participant-neutral doc at `docs/proving-in-allegro.md` — same text humans read in the F-arc primer). PriorAttempt records track candidate text + strategiesUsed for H3 hint generation across rounds. Out of scope for H4a-minimum: solving `proven` body-form clauses (need impl changes, not just proof terms), multi-strategy parallel exploration (H6), token budgets (H7). Output: human summary by default (✓/✗ per obligation + final proof terms + attempt counts); `--output FILE.alg` writes the proved source; `--json` emits a machine-readable result. Exit 0 if all discharged, 1 if any pending. 13 new tests cover the pure helpers + 3 mock-client async tests exercising the full orchestrator + 1 CLI smoke (missing-key path); 971/971 green. Plan in `docs/plans/archive/phase-h-plan.md`. H5 (proof catalog), H6 (multi-strategy), H7 (effort budgets + reproducibility) remain.
- ✅ Provability arc — Phase H benchmark suite (`bench/`): the falsifiable validation the phase-H plan pairs with H4 ("without this we don't *know* the thesis is validated"). A 10-obligation graded corpus under `bench/corpus/*.alg` (solved form — each verifies as-is) measured across baselines through the SAME kernel `allegro verify` / `prove` use. Per entry the harness (`bench/harness.ts`, `runBenchmark(opts) → BenchReport`) derives three forms and verifies each in `softFail` mode via `evalSource` + `buildVerdict`: **reference** (file as-is — corpus validity), **auto-PE** (goal's `by` term stripped by `stripProof`, a mirror of `spliceProof` — the kernel's free coverage), **gate** (`by` term replaced by `WRONG_SENTINEL_TERM = proof_refl(987654321)` — `proof_check` must reject a term proving a different fact, turning the goal pending), and optionally **LLM** (the gated/pending form written to a temp file and handed to `runLlmWorker` — convergence + attempts; needs `ANTHROPIC_API_KEY`, degrades gracefully without). Loading uses `createTypeSystem()` only — the corpus relies on standard-env proof primitives (`proof_refl`/`proof_sym`/`proof_trans`/`proof_cong`/`proof_refines`/`prove_for_all_bool`), no `import tactics`, so no module resolver is needed. `bench/manifest.ts` carries per-entry metadata (`id`, `category`, `goalTheorem` = `goal`, `referenceProof` — null for the two auto-PE-only entries). Categories mirror the plan: refl-trivial (t01-03), combinator sym/trans/cong/rewrite (t04-08), type-bound `proof_refines`/`prove_for_all_bool` (t09-10, Proof-valued props with no `by` slot). `bench/run.ts` (`npm run bench`) renders a table or `--json`; flags `--llm` / `--model` / `--max-attempts` / `--only`; exit 0 iff the corpus is healthy (every reference discharges + every gate holds) — LLM convergence never gates exit (a prover failing is a measurement, not a corpus fault). **Headline finding the benchmark surfaces**: PE-as-discharge is total over closed propositions — auto-PE discharges 10/10 with no prover at all; the prover's measurable work is therefore not "discharge the proposition" but "supply a `by` term the soundness gate accepts" (the 8 gated obligations), which is exactly the `allegro prove` loop's surface. `bench/` sits outside `tsconfig`'s `rootDir: ./src` (same convention as `pcp/`) — run via `tsx`, validated by the test suite rather than `tsc`. Deterministic baselines pinned by 4 tests in `src/test.ts` (`runBenchmarkTests`: corpus shape, `stripProof`, all-baselines-pass, a mock-client LLM run converging on t01/t05/t08). `bench/README.md` documents the design + the headline finding. 978/978 green.
- ✅ Lib loader pipeline unification (nested-`use` pre-scan + delegation to `evalSource`): libs and top-level files now go through the SAME entry point. The `use NAME` / `use import NAME` / `use NAME.MEMBER` pre-scan logic was extracted from `src/index.ts` into a shared `src/use-scanner.ts` (`scanUses` + helpers); both the top-level file runner and `ModuleLoader.loadModule` consume it. Inside `loadModule`: after reading a lib's source, scan the header → recursively load each referenced module through `this.loadModule` (so transitive `use` chains resolve through the same path resolver and cache) → strip the header → hand the body to `evalSource` with `typed=true` and the union of std + dep + nested-use extensions. `evalSource` already collects grammar fragments from extension bindings via `asGrammarValue`, so the body parses with the extended grammar; it also already runs `typeLiterals`, `precompileFunctions`, `checkEffectsDeclarations`, `checkExhaustiveness`, `checkTermination`, the proof-finding eval loop, and `checkProvenClauses`. The lib loader removes its own parallel parse + resolve + eval loop entirely (~80 LOC down). Source-binding extraction now reads from `evalCtx.bindings`, filtering out primitives + extension-supplied names + `__bare_*`/`__future_*` markers. Net behaviour: a buggy lib (false `proven` clause, undeclared effect, non-exhaustive `when/is/then` on a finite type) halts compilation with the same diagnostic it would in user code — no silent broken bindings. The `proven`, `assert`, `requires`/`ensures`, `effects`, `decreases`, `partial` body-forms now all work inside lib files. `use grammar { … }` literal blocks inside libs are explicitly rejected with a clear error (deferred — needs a bootstrap `evalSource` recursion, not needed for the planning lib). 3 new module-loader regression tests (resolves through loader, reports failed `proven`, rejects literal `use grammar`); 974/974 green. This unblocks `lib/planning.alg` (and any future body-form-using lib) from being the next chunk.
- ✅ Provability arc — Phase H4b (PCP human-interactive worker — `allegro propose`): the first reference worker exercising the H1+H2+H3 substrate. Pragmatic shape: rather than scratch files in a directory (per the plan), ship a single subcommand that emits a Markdown TODO of pending obligations + hints — the developer reads it, edits the source in their own editor, re-runs `allegro verify` to iterate. **`allegro propose <file> [--output FILE.md] [--all]`** loads the file (`softFail` mode), builds a Verdict (so hints are generated), enumerates obligations, joins them with hints + failure context per theorem, and emits via `formatTodo`. Default scope: pending-only; `--all` includes discharged theorems too. Output: stdout (default) or written to a `.md` file when `--output PATH` supplied. New helper `formatTodo({filename, totalObligations, sections})` in `src/pcp.ts` produces the Markdown: file-level summary ("**2 pending** of 5 obligation(s)"), per-theorem `##` sections with the proposition in a fenced `allegro` code block, `**Function:**`/`**Last failure:**`/`**Hints:**`/`**Lemmas in scope:**` annotations, prior-attempts count, suggested constructs rendered as italic-code asides (`*(try \`proof_trans\`)*`), lemma list truncated at 8 with `+N more`, and a footer reminding to run `allegro verify`. Zero new external dependencies — H4b proves the protocol is genuinely participant-neutral. Authorship recording for user-proved theorems (`verify --author`) deferred to H4b.1 — it touches authorship semantics that overlap with H7's effort budgets, and shipping it together makes a coherent unit. 5 new unit tests + 2 CLI smoke tests via `spawnSync`; 957/957 green. Plan in `docs/plans/archive/phase-h-plan.md`.
- ✅ Provability arc — Phase H3 (PCP iteration hints): gives the verification loop **memory and direction**. `Verdict` gains an `iterationHints` field; `PriorAttempt` gains a `strategiesUsed` round-tripped field. New `generateHints(theorems, report, obligation?)` produces transparent, limited compiler-side suggestions from common failure patterns: PE-residual failure → "try a combinator (refl/sym/trans/cong) or `prove_for_all_bool` for finite-domain quantification" with `suggestedConstruct: "proof_trans"`; `proposition is false` → "revise the theorem or the function"; `proof_trans middle terms differ` → "RHS of p1 must value-match LHS of p2 — consider `tactics.chain`" with `suggestedConstruct: "tactics.chain"`; wrong proof term ("different equality") → "match the propositions exactly"; F7 `proven-failed` with `at <param> = <value>` counterexample → names the violating input concretely; F7 `proven-skipped` shapes (multi-param, no type annotation) → restructure suggestions. **Global lemma reminder** — when an obligation supplies lemmas, one `theoremName: "<global>"` suggestion lists the top 5 with a "consider `proof_trans`/`tactics.chain`" nudge. **strategiesTried** aggregates + dedupes across all `priorAttempts.strategiesUsed`, sorted — workers consult it to skip already-attempted approaches. `buildVerdict` gains an optional `obligation` parameter that threads lemma context + prior attempts into hint generation. The CLI's `allegro verify --obligation O.json` now feeds the obligation through so hints reflect the full prior-attempt history. `formatVerdict` renders a `hints:` block with per-theorem `[name]` lines + a flat `already tried:` summary. Sample evolution (newly-passing vs. still-failing across attempts) deferred to H3.1 — needs parsed counterexample shapes. 9 new unit tests; 952/952 green. Plan in `docs/plans/archive/phase-h-plan.md`.
- ✅ Provability arc — Phase H2 (PCP `verify` / `obligations` CLI): wires the H1 schemas into two new `allegro` subcommands so any external tool (IDE, LLM agent, human-interactive worker) can run the verification loop from the command line. **`allegro verify <file> [--obligation O.json] [--json]`** — loads the file (mirrors `inspect`'s grammar/module pipeline), evaluates with the new `softFail` mode (proof failures push notifications without throwing), builds a Verdict via `buildVerdict`, optionally cross-checks against an obligation file (`checkObligationSatisfied` matches names + propositionHash to prevent trivial-pass attacks where the candidate proves `1==1` instead of the actual obligation), and emits as plain text (default) or JSON. Exit code: 0 if verified, 1 if not. **`allegro obligations <file> [--pending] [--json]`** — emits one Obligation per theorem (or only pending ones with `--pending`). JSON mode produces newline-delimited objects for easy streaming. **`softFail` parameter** added to `evalSource` as a 7th optional arg (default false — kernel halts on failure as before; CLI commands set true to inspect failures structurally). New helpers in `src/pcp.ts`: `buildVerdict(evalCtx, report)` walks bindings for Proof values + pulls totality/effects/proof-failure notifications; `extractObligations(evalCtx, report, opts)` enumerates theorems with lemma-list context (auto-includes other discharged theorems as available citations, self-excluded); `checkObligationSatisfied(obligation, verdict)` performs the hash-match check. Anonymous `verify` failures surface as `<verify>` theorems via the proof-failure notification path (anonymous successes pass silently — consistent with the existing kernel). 11 new unit tests + 2 CLI smoke tests via `spawnSync`; 943/943 green. Plan in `docs/plans/archive/phase-h-plan.md`. H3 (iteration hints) and H4 (LLM + human-interactive workers) build on the verify/obligations surface.
- ✅ Provability arc — Phase H1 (Proof Collaboration Protocol — schemas): the participant-neutral protocol for closing the loop between a PROVER (LLM, human, SMT, hybrid) and the Allegro verification kernel. `src/pcp.ts` defines three canonical JSON schemas at version `"pcp/1"`: **Obligation** (theorem statement + function signature + context + prior attempts), **Verdict** (per-theorem pass/fail with counterexamples + totality findings + effect mismatches), **Authorship** (ordered list of provers — `{prover, proverVersion?, attemptsUsed?, effortBudgetUsed?, role?}` — supports multi-prover proofs like LLM-proposed + human-reviewed from day one). JSON is canonical; `formatObligation`/`formatVerdict`/`formatAuthorship` provide basic plain-text renderers for direct CLI use (IDEs/external tools consume JSON). `hashProposition` (djb2, whitespace-canonicalised) gives stable theorem-identity across attempts. Builders: `makeObligation`, `makeAuthorship`, `AUTO_PE_AUTHORSHIP()` for kernel-discharged proofs. Round-trip stability validated (byte-identical re-serialisation); validators reject wrong version + missing fields + malformed status. 14 new unit tests; 931/931 green; plan in `docs/plans/archive/phase-h-plan.md`. H1 is the substrate; H2 (verify/obligations CLI), H3 (iteration hints), H4 (LLM + human workers), H5 (catalog), H6 (multi-strategy), H7 (effort budgets + reproducibility) build on it.
- ✅ Provability arc — Phase G (provable stdlib pilot): `lib/provable.alg` — the first library that walks the talk of the provability arc. Ships utility functions (`abs`, `sign`, `square`, `min2`, `max2`, `negate`) WITH 23 named theorems about their correctness, all checked at module load time. Discharge strategies mixed by appropriateness: F1 PE-as-discharge for concrete-input facts (`abs(0) == 0`, `square(0 - 4) == 16`); F3 combinators for reflexive equalities (`abs_idem_13`, `square_refl by proof_refl(square(3))`); F5 universal-Bool quantification for the involution law (`prove_for_all_bool(b => negate(negate(b)) == b)`). Structural constraints navigated: the lib loader uses plain `runtimeEval` (no nested `use` pre-scan), so the lib can't use the `proven` body-form clause — but `theorem`/`verify` are base-grammar and proof PRIMITIVES (`proof_refl` / `prove_for_all_bool` / etc.) are in the standard env, no import needed. The lib loads via the modules.alg pattern (`extensionToContext` over its non-prim/non-type bindings, exposed as `import provable`). Downstream consumers can state their own theorems about the lib's functions (`theorem t: provable.abs(0 - 100) == 100`) — they discharge via PE on the imported function values. 5 new unit tests + demo (`tests/provable-demo.alg`); 918/918 green. Phase G demonstrates that the F-arc handles real lib code under real load — no panics, no slowdowns, no soundness compromises. The next pilot would extend `lib/math.alg` itself with theorems once the lib loader gains nested-`use` pre-scanning (~10-line change deferred until needed).
- ✅ Provability arc — Phase F7 (`proven` clause on function declarations — [impl, proof] pair surface): the user-visible contract that AI agents target in Phase H. `proven <prop>` body-form clause attaches a theorem to the function being defined; the compiler verifies it at definition time by BOUNDED SAMPLING (Stage F7 minimum, K=4): invoke the function at sample inputs of the param's type, evaluate the predicate, require all true. Failure halts compilation with a concrete counterexample input ("build safety in"). Surface: `lib/proven.alg` adds a `proven cond:expr` stmt_form lowering to `proven_decl_marker(cond)`; `buildBlockExpr` (`src/grammar2/tree-builder.ts`) extracts the marker (multiple `proven` clauses accumulate as independent theorems) and wraps the body with `proven_attach(body, pred1, …, predN)`. Runtime passthrough; the analyzer (`checkProvenClauses` in `src/proven.ts`) peels it. Sampling: `pickSamples(typeCtx)` reads the param type's `__name` + `__abstractDomain` — `Bool` enumerates `[true, false]`; refined `Int` with interval domain (lo, hi) samples `[lo, lo+1, lo+2, lo+3]` clamped to hi (so `NonNeg` → `[0,1,2,3]`, `PositiveInt` → `[1,2,3,4]`); plain `Int` samples `[0, 1, 5, -3]`. Samples wrapped as typed `MultiValue(Bits, type=Int)` so the function's call-site type_check accepts them. Substitution: `substParams` walks the predicate AST replacing Param values whose owner is the function's cfn with the sample; reuses the standard evaluator on the substituted predicate. **Key infrastructure fix**: `isPrimitiveCall` in tree-builder now peels MultiValue-wrapped fn references (the lib's `proven_decl_marker` resolves to a typed UntypedFunction MultiValue when the grammar template evaluates in a typed env) — without this, none of the body-form markers from lib modules would be extracted. `unwrapProvenAttach` lives in `src/totality.ts` alongside the other body-form peelers (added to `_WRAPPER_NAMES` so all peelers can walk through it). Multi-param or non-sampleable types emit a `proven-skipped` info notification, not an error — degenerate but documented. `proven-failed` notifications halt with the same throw shape as effects-mismatch / proof-failure. 8 new unit tests + demo (`tests/proofs-proven-demo.alg`); 912/912 green. With F7 the F-arc is feature-complete for AI collaboration; F6 (Lean export) remains as the long-term trust-chain piece.
- ✅ Provability arc — Phase F5 (universal quantification + bounded induction): two new proof constructors in `src/primitives.ts`, both lazy + composing with F1-F4. **`prove_for_all_bool(predicate)`** discharges `∀b: Bool, predicate(b)` by enumerating the two-value domain: evaluate `predicate(true)` and `predicate(false)` via `evalFn(makeExpr(pred, [fromBool(true|false)]))`; if both fold to `Bits(1)` return a discharged Proof, else a failed Proof naming the missing case(s). **`prove_induction(predicate, base_proof, step_fn)`** discharges `∀n: NonNeg, predicate(n)` by **bounded sample verification** (Stage F5 minimum, documented as such): verify `base_proof` is discharged + `predicate(0)` folds true; for `n = 0..K-1` (K=4) invoke `step_fn(n, ih)` threading the previous step's result as the induction hypothesis, requiring each return to be a discharged Proof AND `predicate(n+1)` to fold true. Full symbolic induction over an unbounded n is a follow-on (would likely need symbolic-n reasoning beyond PE-as-discharge). The induction-step contract is `(n, ih_proof) => proof_of_P(n+1)`; the user owns step correctness across all n. Counterexamples on failure name the specific n + reason: `predicate(1) does not hold` / `step proof failed at n=2` / `base case is not a discharged proof`. Both primitives registered lazy so Proof arguments (the base_proof; the step_fn's outputs) flow through as full MultiValues, not `primaryOf`'d. `lib/tactics.alg` adds two pure-Allegro re-exports (`by_cases_bool`, `by_induction`) for readability. Composition: `theorem t: prove_for_all_bool(...)` works via the F2 `proof_by_eval` passthrough; `verify prove_induction(...)` likewise. 10 new unit tests + demo (`tests/proofs-induction-demo.alg`); 903/903 green. F6 (Lean export) and F7 (`proven` clause — [impl, proof] surface for Phase H) remain.
- ✅ Provability arc — Phase F4 (tactic library — pure Allegro): `lib/tactics.alg` composes the F1–F3 proof primitives into a small library of reusable proof strategies. No new host primitives — F4 is the demonstration that the combinator core is expressive enough to build reusable proof strategies *in the language itself*. Exports: `same(x)` (refl), `flip(p)` (sym), `under(f, p)` (cong), `step(p1, p2)` (binary trans, readable), `chain(ps)` (fold trans over an Array of equality proofs — `[a==b, b==c, c==d] ⊢ a==d`, implemented as `ps.slice(1, ps.length).reduce((acc, p) => proof_trans(acc, p), ps[0])`), `rewrite(eqAB, f, eqFAC)` (substitute a by b inside f, given f(a)==c ⊢ f(b)==c, implemented as `proof_trans(proof_cong(f, proof_sym(eqAB)), eqFAC)`). Tactics flow Proof values through Allegro Params; combinators were already lazy so the full MultiValue (with `__eq_lhs`/`__eq_rhs` + type) reaches them unchanged. The module is loaded via the modules.alg pattern: read source → `evalSource` → collect bindings → `extensionToContext` → `fileTest([{ name: "tactics", bindings: { tactics: ctx } }])`. Failed tactic outputs (e.g. `tactics.chain([e1, e2])` where e1's RHS ≠ e2's LHS) surface through `checkProofs` with the inner reason propagated through `proof_check`. 7 new unit tests + demo (`tests/proofs-tactics-demo.alg`); 891/891 green. F5 (universal quantification + inductive proofs) next.
- ✅ Provability arc — Phase F3 (proof combinators + `theorem … by <proofterm>`): equality proofs gain structure — a discharged proof of `L == R` now carries `__eq_lhs` / `__eq_rhs` (evaluated operands), stashed by an extended `proof_by_eval` when the proposition is structurally `Expression(bits_eq|typed_eq, [L,R])`. Four combinator primitives in `src/primitives.ts`: `proof_refl(x)` (x == x), `proof_sym(p)` (a==b ⊢ b==a), `proof_trans(p1,p2)` (a==b, b==c ⊢ a==c, requires `proofValEqual(p1.rhs, p2.lhs)`), `proof_cong(f,p)` (a==b ⊢ f(a)==f(b), applies f to both sides via `evalFn(makeExpr(f,[side]))`). The `theorem NAME: P by <proofterm>` grammar slot (base-grammar `theorem_decl` gained `opt(seq([ws_req, lit("by"), ws_req, expr]))` — `by` not `=>` to avoid the `a == (b => term)` lambda ambiguity; `by` non-reserved). `proof_check(propSrc, propExpr, proofExpr)` (lazy) enforces SOUNDNESS: the proof term must establish exactly the stated proposition — for equality props it value-matches the proof's `__eq_lhs/__eq_rhs` against the proposition's evaluated sides (so `theorem bad: 1 == 2 by proof_refl(5)` is rejected: "proof term establishes a different equality"); a failed `by` term propagates its inner reason/counterexample ("`by` proof failed: transitivity middle terms differ"); non-equality props fall back to eval-consistency, also accepting a proposition that itself evaluates to a discharged Proof (F2 composition). **Critical fix**: eager primitives receive `primaryOf`'d args (line 358 of evaluator.ts), which strips a Proof MultiValue's `type` component AND structured operands — so all proof combinators + `proof_check` are registered LAZY (they get full MultiValues via their own `evalFn`). Proof recognition is now structural (`proofCtx(v)` checks for the `__discharged` binding) rather than type-component-based, robust to any residual stripping. `theorem_decl` tree-builder rewritten to key off the `:` / `by` delimiters (the earlier forward-`c.find(EXPRESSION_TAGS)` grabbed the theorem-name `ident` — itself an expression tag — as the "proposition", causing `proof_by_eval(src, Symbol(self))` infinite recursion; F1/F2 masked it with `.reverse()`). Named theorems are ordinary referenceable bindings, so combinators nest (`proof_trans(e1, proof_trans(e2, e3))`) and a bare `bad = proof_trans(proof_refl(1), proof_refl(2))` is still surfaced by `checkProofs`. 11 new unit tests + demo (`tests/proofs-combinators-demo.alg`); 883/883 green. F4 (Allegro-side tactic library) next.
- ✅ Provability arc — Phase F2 (proof by refinement-domain entailment): `proof_refines(value, refinedType)` — the second proof constructor (F1 = `proof_by_eval`). Discharges through the SAME abstract-domain lattice as Phase B/C refinement checks (`impliesDomain`) — no parallel proof infrastructure, satisfying the thesis's falsifiable constraint (`docs/VISION.md` §2). Mechanism (`proof_refines_impl` in `src/primitives.ts`, eager): read the refined type's expected domain (`__abstractDomain` set by `buildRefinedType`, or `domainFromPredicate(__predicate)`); read the value's actual domain via the newly-exported `domainOrFromValue` (predicate set → propagated domain → bare-literal `eq(k)`); `impliesDomain(actual, expected)` → discharged Proof, else failed Proof. Counterexamples reuse Phase B's `counterexampleFor` (e.g. `-3 satisfies the value's domain (== -3) but violates \`PositiveInt\` (≥ 1)`). The refined type's own `__name` is rendered (not its meta-type); negative literals render as signed ints (fixed a `bitsToString`-on-int garble). Composition: `proof_by_eval` now passes Proof values through unchanged (an `_isProof(result)` check before the Bits-fold), so `theorem t: proof_refines(5, PositiveInt)` and `verify proof_refines(…)` work — a discharged inner Proof flows out, a failed one propagates its reason. Predicate-set entailment composes: `x = SmallPos(50)` (domain `[1,99]`) discharges `proof_refines(x, NonNeg)` since `[1,99] ⊆ [0,∞)`. Base types with no refinement domain (`proof_refines(5, Int)`) are rejected with guidance to use `proof_by_eval`. `proof_refines` registered eager (both operands are ordinary values, unlike `proof_by_eval`'s lazy proposition). 8 new unit tests + demo (`tests/proofs-refines-demo.alg`); 872/872 green. F3 (proof combinators refl/sym/trans/cong + `=> proofterm` slot) next.
- ✅ Provability arc — Phase F1 (proof terms as first-class values — substrate): proofs become first-class Values discharged by partial evaluation, per the thesis (`docs/VISION.md` §2: PE-as-discharge primary). New `Proof` meta-type in `src/types-std.ts` (`__type = Type`, mirrors the `Effect` meta-type) bound into the standard extension. `makeProof(propSrc)` builds a discharged witness (Context with `__proposition`, `__discharged = 1`); failed proofs are the same shape with `__discharged = 0` plus `__reason` / `__counterexample`. New lazy primitive `proof_by_eval(propSrc, propExpr)` (in `src/primitives.ts`): evaluates the proposition; folds to `true` → discharged Proof; `false` → failed Proof (counterexample `\`P\` evaluates to false`); unresolved → failed Proof (`could not be discharged by evaluation` — F1's contract is provable-BY-EVALUATION, so a residual is a failure of *this* strategy; F2/F3 add others). Surface syntax is **base-grammar** (not an opt-in lib extension — provability is Allegro's defining feature): two new `stmt` alternatives in `src/grammar2/base-grammar.ts` tried before binding/fn_decl/expr — `theorem NAME: <prop>` (a named, referenceable Proof binding) and `verify <prop>` (anonymous one-shot). Neither is a reserved word; `theorem = 42` / `verify = 7` still parse as ordinary bindings via backtracking (same approach as the `grammar` atom). `src/grammar2/tree-builder.ts buildStmt` handles both tags: the proposition's source text is captured via `textOf` (label only, never re-parsed — used for counterexamples / future Lean export) and passed as `proof_by_eval`'s first arg, the proposition AST as the second (lazy, so `proof_by_eval` controls PE). `src/proofs.ts` adds `checkProofs` / `isFailedProof` / `isDischargedProof` / `describeFailedProof` / `formatProofFinding`; the `evalSource` evaluation loop collects failed proofs (named theorem bindings + anonymous verify bare-exprs both evaluate to a Proof) and, post-loop, pushes `proof-failure` error-severity notifications and throws — a failed proof is unsound by construction, same "build safety in" treatment as a failed effects declaration. PE-as-discharge in action: `verify f(2) == 3` discharges because PE evaluates `f(2)` → 3 → `3 == 3` → true, no runtime check survives. Named theorems are ordinary referenceable bindings (combinators that consume them arrive in F3); F1 doesn't yet support the `=> <proofterm>` slot (deferred to F3 where combinators exist). 12 new unit tests + demo (`tests/proofs-demo.alg`); 863/863 green. F2 (refinement-domain discharge via `impliesDomain`) and F3 (proof combinators refl/sym/trans/cong) build on this substrate.
- ✅ Provability arc — Phase E Stage 6 (counterexample rendering): totality notifications now carry an optional `counterexample` field — a concrete trace or sample input illustrating the failure shape. Storage: `Notification.counterexample?: string` (in `src/runtime.ts`); each kind populates it where it can produce a witness. Shapes per kind: (1) **Exhaustiveness over Bool** — `\`f(false)\` is unmatched` (or `true`); `analyzeChain` returns `{ message, missingLiteral? }` so the emission site can build the witness using the binding's name. (2) **Self-recursion no decrease** — `bad(n) → bad(n) [same input passes back]`. (3) **Mutual recursion** — `a(n) → b(n) → a(n) [cycle, no decrease]`, built from the SCC's outgoing edges (caller + every distinct callee in the cycle). (4) **HOF non-decrease** — `recursive_map(arr) calls arr.map(recursive_map) — receiver is not smaller, recursion loops`, using the receiver param's name. (5) **Failing `decreases` clause** — `\`decreases n\` does not decrease on bad(…) → bad(…) at call site`, with the metric rendered (bare Param → name; `typed_array` → `[a, b]`). Helpers: `renderTerminationCounterexample(bindingName, cycleCalls, cfn, scc)` and `renderMetricCounterexample(bindingName, metric, cycleCalls)`. Propagation: `checkExhaustiveness` / `checkTermination` return `{ counterexample? }` on each finding; `runtime.ts` copies it onto the `Notification`. Rendering: `BindingSummary` gets `totalityNotices?: Notification[]`; `summarizeModule` pre-groups totality notifications by `binding` (a single Map walk over `report.notifications`); `renderModuleSummary` surfaces a `totality:` block per binding with each message and indented `counterexample:` line. The introspection `allegro inspect` CLI and web sandbox Inspect button now show concrete witnesses, not just message text. Programmatic consumers read `note.counterexample` directly. 7 new unit tests covering each shape + rendered-summary visibility; 851/851 green; phase E complete (all six stages 0-6 landed).
- ✅ Provability arc — Phase E Stage 5 (HOF-mediated recursion through stdlib `map`/`filter`/`reduce`): the call-graph + cycle-detection machinery from Stages 2-4 sees only `Expression(Symbol(name), …)` direct calls, so a function passed as a callback (e.g. `arr.map(self)`) was invisible to the analyzer. Stage 5 adds a second edge kind: when the body contains `Expression(Expression(type_dispatch, [receiver, Bits("map"|"filter"|"reduce")]), [cb, …])` and any callback is a `Symbol(name)` where `name ∈ cycle`, that's an HOF cycle edge. New `CallSite` discriminated union (`{kind: "direct", …} | {kind: "hof", method, receiver, …}`) flows through `findCallsToCycle` and the verification loop. Verification differs by edge kind: direct calls run `whyNotDecreasing` against the callee's param types (Stages 2-4 path); HOF edges run `whyHofCallNotDecreasing` which checks that the receiver is structurally smaller than a caller parameter. Stage 5 minimum recognises one structural-decrease shape: `param.field` access (i.e. `Expression(type_dispatch, [Param(p), Bits(field)])`) — the field value is a sub-component of the record, so iterating it terminates by structural induction. Bare-Param receivers (`arr.map(self)` on the function's own array param) fail the check and fire. `decreases` clauses skip the HOF check (the metric is the user's contract; we still verify direct calls' positional decrease against the metric, ignoring HOF edges). `partial` opt-out skips everything. New helpers: `matchStdlibHof(e)` recognises the dispatch wrapper; `isHofReceiverStructurallySmaller(recv)` is the param.field test; `whyHofCallNotDecreasing(site)` produces the explanatory message. `collectCalleeNames` was updated in parallel so HOF callbacks contribute to the call graph (otherwise the SCC computation wouldn't see the indirect edge). Composes with Stages 2-4: mutual recursion through HOFs (`a→b via map, b→a via map`) is detected as a size-2 SCC with both edges being HOF kinds; the per-binding message includes the mutual-cycle suffix. Stage 5 minimum doesn't yet verify the field's static type is an Array (the structural-induction argument requires it; non-array fields might violate finiteness in pathological cases). Also doesn't handle `arr.slice(…).map(self)` (receiver is a computed sub-array, not a direct field access) — those fall through to the not-structurally-smaller path. 8 new unit tests + demo (`tests/totality-hof-demo.alg`); 844/844 green. Stage 6 (counterexample rendering) pending.
- ✅ Provability arc — Phase E Stage 4 (mutual recursion via SCC): `checkTermination` in `src/totality.ts` now groups bindings into strongly-connected components of the call graph (Tarjan's algorithm) and treats every cycle uniformly. Self-recursion (SCC size 1 with self-edge) keeps Stage 2's wording; mutual recursion (SCC size ≥ 2) adds a `(mutual recursion cycle: a ↔ b)` suffix and prefixes each cycle-edge reason with `call to \`callee\`:`. Each cycle call is verified against the CALLEE's `paramTypeAsts` — so `a(n: NonNeg): Int => if n == 0 then 0 else b(n - 1)` proves termination through `b`'s NonNeg bound, not `a`'s. Edges to non-cycle members are ignored (the helper `id` alongside an `a↔b` cycle stays silent). New helpers: `collectCalleeNames` walks an Expression DAG collecting Symbol-referenced callee names; `findCallsToCycle` collects every `Expression(Symbol(name), …)` where `name ∈ cycle` in one pass (replaces the self-only `findRecursiveCalls`); `tarjanSCCs` computes the SCC map, skipping graph entries that aren't bindings (top-level value references that happen to share a name with no function). `partial` opt-out is checked per-binding inside the cycle — a partial member of an SCC doesn't auto-discharge the whole cycle; mutual partners still need to prove their own decrease (or be marked partial themselves). The `decreases` clause path uses the caller's own paramTypeAsts (same as Stage 3) since the metric is user-attested. Bindings are materialised once up-front (`bindingList`) because the SCC build needs the full set before the per-binding analysis loop. 6 new unit tests + demo (`tests/totality-mutual-demo.alg`); 834/834 green. Stages 5-6 pending: higher-order propagation through stdlib HOFs, counterexample rendering.
- ✅ Provability arc — Phase E Stage 3 (`decreases <metric>` body-form): new `stmt_form` in `lib/totality.alg` lowers `decreases <expr>` to `decreases_decl_marker(expr)`; the block preprocessor extracts the marker and wraps the function body with `decreases_attach(body, metric)`. `unwrapDecreasesAttach` peels via a shared `findAttachWrapper` helper that handles any combination of `type_check` / `partial_attach` / `decreases_attach` / `effects_attach` / `param_effects_attach` decorators on the head — `unwrapPartialAttach` now uses the same helper so `partial` + `decreases` (or any combination) coexist without order dependence. Analyzer semantics: `decreases` is a user commitment. Stage 3 verifies recognised shapes — (1) bare `Param`: positional decrease via `recognizeParamMinusK`, NO type-bound check (the explicit clause IS the commitment, looser than Stage 2's policy which requires `: NonNeg`); (2) `typed_array(p1, p2, …)` (i.e. array-literal `decreases [a, b]`): lexicographic decrease via `findLexDecreasePosition` — earlier components must pass through unchanged, then some component strictly decreases. Anything else: silent (trust the user). When `decreases` is present, Stage 2's auto-detection is skipped entirely. `partial` opt-out overrides everything. Stage 3 minimum doesn't yet handle `arr.length`, `expr.field`, or general expression metrics — those are recognised as unverified user commitments. 9 new unit tests + demo (`tests/totality-decreases-demo.alg`); 826/826 green.
- ✅ Provability arc — Phase E Stage 2 (structural termination check): `checkTermination` in `src/totality.ts` walks every function binding's body, collects `Expression(Symbol(fnName), …)` recursive calls, and tries to find a position `i` whose arg is `bits_sub(Param(pos=i), Bits k)` with `k > 0` where the param's type's `__abstractDomain` has `lo >= 0` (interval) or `value >= 0` (equal). When found, the call is provably decreasing on a well-founded order. Confidence policy: emit `totality-nontermination` (severity `info` default) only when (a) recursion exists AND no parameter decreases, OR (b) decrease detected but the param's static type is unbounded below — message names the param and suggests `NonNeg` / similar. Silent on non-recursive functions and on untyped recursion (existing Allegro code stays clean). Symbol-typed annotations (`n: NonNeg` where `NonNeg = Int & _ >= 0` is a top-level binding) resolve via a `totalityCompileCtx` mirroring `precompileFunctions`' setup (primitives + extensions + source bindings), so user-defined refinement types evaluate on demand and yield Contexts carrying `__abstractDomain`. `lib/totality.alg`'s `partial` opt-out skips the termination check too. Stage 2 minimum recognises the `param - K` arithmetic pattern only; Stage 3 adds user-supplied `decreases` metrics for non-structural recursion, Stage 4 handles mutual recursion via call-graph analysis with lexicographic measures, Stage 5 propagates totality through stdlib HOFs. 7 new unit tests + demo (`tests/totality-termination-demo.alg`); 817/817 green.
- ✅ Provability arc — Phase E Stage 0+1 (totality substrate + exhaustiveness for `when/is/then`): `partial` body-form (via `lib/totality.alg`) opts a function out of the totality analyzer; lowers to a `partial_attach(body)` wrapper that `isFunctionPartial` / `unwrapPartialAttach` in `src/totality.ts` peel. Three notification kinds reserved (`totality-exhaustiveness`, `totality-nontermination`, `totality-needs-annotation`), all default to `info` so adoption is non-breaking. Stage 1: `checkExhaustiveness` walks every function binding's `eval_when` chains; for each chain without an explicit `else` or wildcard / bind-to-name catch-all, resolves the subject's static type (Param via the typed_function signature's paramType ASTs + Symbol lookup against extensions) and emits a notification when the type is finite-domain Bool with missing literals (e.g. `is true` without `is false`), or uncountable (Int/Float/String) with no fallback. Confidence policy: stay silent when the subject type can't be determined — false positives erode trust. Prerequisite fix: `eval_when` now returns a residual when its subject is unresolved (Rule 2 analogue) — previously fell through to `when_no_match` which threw, producing spurious precompile errors that masked the totality issue. 9 new unit tests + 2 demos (`tests/totality-partial-demo.alg`, `tests/totality-exhaustiveness-demo.alg`); 809/809 green. Stages 2-6 pending: structural termination, `decreases` body-form, mutual recursion, higher-order propagation, counterexample rendering.
- ✅ Provability arc — Phase D1 Slice 2 F1-F3 cleanup (walker removal + notification migration + universalize precompile): the walker is now deleted — `inferFunctionEffects`, `walkValueEffects`, `effectsOfFunctionArg`, `effectsOfWithFallback`, `effectPredicatesForFunction`, `effectPredicatesForValue` (~290 LOC) all removed from `src/effects.ts`. Effects flow purely through PE: `applyPrimitive` propagation (F1), Param-call residual effects reading `Param.effectBound` (F2), and compile-time deferral of effectful primitives (F3a) cover every shape the walker handled. To get there cleanly: (1) `precompileFunctions` driver now precompiles untyped top-level functions and bare ComposedFunction bindings too (passes empty paramTypes → bare-Param placeholders; effect inference works, return-type inference is weaker without typed args); (2) `effectsOf` reads `__inferredEffects` from ComposedFunction primaries as a fallback to the MultiValue component, so bare ComposedFunctions surface their stashed effects through the same canonical accessor; (3) `precompileFunction` consumes TailCalls in its own loop — untyped tail-recursive bodies like `forwarder(g, y) => apply(g, y)` previously returned an unconsumed TailCall sentinel and dropped the inferred effects. `CompilationReport` migration: `errors[]` collapsed into `notifications[]` where each entry carries a stable `kind` tag and `severity: "error" | "warning" | "info"`; helpers `notificationsBySeverity` / `reportErrors` / `reportHasErrors` filter by tier. Push sites tag with `effects-mismatch` / `return-type-mismatch` / `precompile-eval` / `precompile-type-error` (error) and `effects-opaque-from-stdlib-hof` (info). Per-project severity remap by `kind` is the next step; substrate is ready. `Param.predicates` slot stays reserved for future refinement bounds (F2 moved effect bounds to `Param.effectBound`). Stage C3's auto-promotion test reframed: PE now resolves inline lambdas precisely on BOTH annotated and auto-promoted sides — the explicit `[e: Effect]` declaration still matters when the cb is a forwarded param (the case PE alone can't resolve). 9 files touched, 254 added / 420 removed; 793/793 green; demos pass.
- ✅ Provability arc — Phase D1 Slice 2 Stage F3b (stdlib HOF migration): with F1 PE-driven effects + F2 polymorphic Param-call propagation + F3a compile-time deferral all in place, the Slice-1.3 `opaque` placeholders on Array.map/filter/reduce + the walker's `type_dispatch(obj, "map" | "filter" | "reduce")` heuristic become unnecessary. Both removed. `arr.map(io_cb)` now propagates the cb's io effect to the caller's inferred set instead of conservatively marking opaque. Mechanism: `arr.map(cb)` evaluates the bound primitive (no effects tag now), which delegates to the Allegro-built `mapAllegro` whose body's `fn(arr[i])` is a Param-call. PE's F2c Param-call branch reads `Param.effectBound` (or, for unannotated Params, defaults to opaque) — but mapAllegro's `fn` Param has no annotation, so it'd be opaque without one more piece. The new piece (F3b): `typed_function_impl` precompiles inline typed lambdas on first evaluation via a precompile-on-evaluate hook, so the cb's body PE'd effects component populates and the `applyPrimitive` arg-effects loop sees `{io}`. A `_precompileInProgress` WeakSet guards against infinite recursion on self-referential bodies (`factorial(n) => factorial(n-1)`). Pre-existing tests that explicitly verified the opaque-tag behavior (`Phase D1.3: function calling Array.map gets opaque in inferred set`, `Phase D1.3: opaque-from-stdlib-hof emits a notification`) updated to verify the new precise propagation. 6 new tests + end-to-end demo (`tests/hof-effect-propagation-demo.alg`); 793/793 green; basics.alg unchanged.
- ✅ Provability arc — Phase D1 Slice 2 Stage F3a (compile-time deferral of effectful primitives): when PE evaluates a primitive's args inside a function body being precompiled (`ctx.__compileMode = true`) and the primitive carries a non-empty `.effects` tag, `applyPrimitive` returns a residual `makeExpr(fn, evalArgs)` instead of executing the impl. The residual still carries the effects component so the inferred set surfaces upward via PE; the side effect fires when the function is invoked at runtime where ctx isn't compile-mode. Fixes a long-standing latent issue where `print("trace")` inside a function body fired during precompile (precompile evaluates the body for type/effect inference; lazy primitives like print bypassed any deferral check). `precompileFunction` sets/restores `__compileMode` on its ctx around the body evaluation; `applyComposed`'s `enrichedCtx` and `augmentScopePredicates` propagate the flag through ctx-creation points so deferral applies in transitively-called function bodies and inside if-branches during precompile. Both eager and lazy primitive paths in `applyPrimitive` honor the flag — the lazy path was the actual culprit since print/fetch/delay are all lazy. Pure primitives still fold eagerly (deferral keys off `.effects` length); only effectful ones defer. Top-level bare expressions execute as before (they're not under precompile, so no flag is set). Declaration check still works because effects propagate through the residual via the effects component. 6 new tests covering capture-stdout verification of compile-time non-firing, runtime fire-on-call, top-level immediate fire, pure-primitive folding, deferred-residual effects component, and declaration-check still firing under deferral.
- ✅ Provability arc — Phase D1 Slice 2 Stage F2 (consumer migration to effects component + Param.effectBound + PE polymorphic propagation): Param storage migrates from `predicates: PredicateSet` (carrying effect bounds as effects-bound predicates) to a dedicated `effectBound: EffectSet` slot — refinement bounds stay reserved on `predicates` for future use, effects describe computations and live separately. `typed_function_impl` now writes effect bounds (Stage A `f: pure`, Stage C2 `__effectvar:NAME` markers, Stage D `param_effects` peel-and-stamp) directly to `Param.effectBound`. The walker (`walkValueEffects`) and PE Param-call handling read from `effectBound` directly. `subst`/`remapParams` clones preserve `effectBound` across substitution. PE Param-call propagation: when `evaluateExpr` reaches a residual `Expression(fn=unresolvedParam, args)` (typical inside polymorphic function bodies after precompile placeholder substitution), the residual carries the param's `effectBound` labels via the effects component — without this, polymorphic forwarders like `apply[e](g: e, x): Int => g(x)` would lose their effect-variable markers and `caller(x): Int => apply(printer, x)` would not infer io. Unannotated function-typed Params default to `opaque` in this path, matching the walker's conservative semantics. `precompileFunction` now copies `effectBound` onto the placeholder Params it creates so the substituted body reads the right metadata. Consumer migration: `checkEffectsDeclarations` reads `cFn.__inferredEffects` (PE-stashed) before falling back to the walker; introspection (`summarizeValue`) does the same. `checkArgType` (Stage A bound) and `type_check_impl` read effects via `effectsOfWithFallback(arg)` — direct component first, walker fallback for legacy untyped functions. The Stage D Surface C call-site enforcement skips Stage C2 marker bounds (labels starting with `__effectvar:`) since those are placeholders the walker resolves at call sites, not concrete bounds. Walker stays alive as the legacy fallback path; F3 will add compile-time deferral and remove the parallel infrastructure.
- ✅ Provability arc — Phase D1 Slice 2 Stage F1 (effects-as-component substrate, PE-driven): effects move from a parallel walker pass into a first-class MultiValue component named `"effects"`, alongside `type` and `error`. `src/effects.ts` adds `EFFECTS_COMPONENT_KEY`, `withEffects(v, eff)`, `effectsOf(v): EffectSet | null`, and `unionEffectSets(...)`; storage mirrors `withPredicates` (Context with JS-side `__effectSet`). `applyPrimitive` in `src/evaluator.ts` propagates effects via PE: eager primitives union the primitive's static `.effects` tags + each evaluated arg's `effects` component + the result's own component (set when method dispatch attaches it directly); lazy primitives accumulate via a tracking `evalFn` wrapper so `seq`, `eval_if` (Rule 2 unions both branches naturally), `effects_attach`, `type_check` all flow without per-primitive bookkeeping. Function values get their inferred effect set stamped at precompile time: `precompileFunction` now returns `inferredEffects: EffectSet | null` and stashes the body-result's effects on `cFn.__inferredEffects`; `typed_function_impl` reads the stash and attaches the `effects` component to the returned MultiValue, so `effectsOf(fn)` returns the PE-derived set directly. The existing predicate-set / walker machinery stays alive in parallel during the F1→F2 migration; consumers (`checkEffectsDeclarations`, introspection) still use the walker today and migrate in the next slice. Pure-literal arithmetic stays uninstrumented (no effects component appears unless something fires). Architectural payoff: effects describe COMPUTATIONS (function values, deferred residuals) — refinements describe DATA — the component split makes the distinction structural, prevents the lattice cross-contamination from earlier inversions (1.2 / Stage A), and sets up compile-time deferral as a one-component-lookup decision in F3. Two design memos to consult before F2: (1) the orthogonality argument — types and effects share infrastructure today but have no productive reasoning interplay; (2) effects naturally live on function values, not on data values.
- ✅ Provability arc — Phase D1 Slice 2 Stage E (function-type-expression syntax): `(A) => B` is now parseable in any type-expression position. Lowers to `type_function(paramType1, …, paramTypeN, returnType)`, which evaluates to a concrete `Function[ParamTypes, ReturnType]` identical to what `makeFunctionType` produces in TypeScript. Multi-param `(A, B) => C`, zero-param `() => A`, and curried `(A) => (B) => C` (right-recursive on return type) all work. Composes with generics: `Array[(Int) => Int]` is an array of `Int → Int` functions. Grammar lives in `type_expr_atom` (tried before `type_generic` so the `(` opener is unambiguous); lambda parsing only fires in expression position so there's no clash. Tree-builder finds nested `type_function` branches via the existing `findTypeExpr` helper (extended to recognise the new tag) and lowers them via `buildTypeExpr`. New `type_function` primitive evaluates each arg, takes the last as the return type, and builds the FunctionType. Type compatibility falls out of the existing FunctionType machinery — type_check, unification, and call-site enforcement work unchanged. Limit: `instanceof (Int) => Int` doesn't work since `instanceof`'s right side parses as an expression, where `(Int) => Int` is read as a lambda; use `instanceof Function[…]` for that case once generic args resolve cleanly. Stage E does NOT yet improve Array.map/filter/reduce effect propagation (still tagged `opaque` per Slice 1.3); that's the follow-on slice that uses this syntax to express polymorphic stdlib HOF types.
- ✅ Provability arc — Phase D1 Slice 2 Stage D (Surface C `param_effects` body-form): the effect-bound declaration alternative to Surface A's param-type slot. Useful when the param has a non-trivial type and you don't want to fold the effect into the type expression. `lib/effects.alg` adds a stmt_form `param_effects n:ident ":" e:ident` (paired with the existing `effects` clause; multi-param via repeated declarations). Block-expr preprocessor (`src/grammar2/tree-builder.ts buildBlockExpr`) extracts `param_effects_decl_marker(paramRef, effSym)` calls and wraps the body's result with `param_effects_attach(body, paramRef1, effSym1, …)` (lazy passthrough at runtime, metadata for the analyzer). `typed_function_impl` peels one `type_check` layer (matching `unwrapEffectsAttach`'s peel from C3) then peels `param_effects_attach`, evaluates each effect Symbol against the call ctx so `pure`/`io`/etc. resolve via extensions, and stamps the matching Param's predicates from the Effect type's `__effectBound` — by-name match against `cFn.params[i]._name` survives `remapParams` clones since names are preserved. Call-site enforcement: `evaluator.applyComposed` checks Param.predicates as a fallback when the param-type slot lacks `__effectBound`, running the same `impliesDomain` discharge with attribution `(from param_effects)` in error messages so users can tell which surface produced the bound. Walker propagation works automatically — the existing Stage B `Expression(Param(p), …)` branch reads `p.predicates.effectiveEffects()` regardless of which surface stamped it. Surface A and C can coexist on the same param (both stamp; C runs last so it wins on identical declarations; conflict detection is future polish). Demo: `tests/effects-surface-c-demo.alg`.
- ✅ Provability arc — Phase D1 Slice 2 Stage C3 (multi-variable polymorphism + effect-conjunction at value level + declaration-check repair): multi-variable cases (`apply2[e1: Effect, e2: Effect](g1: e1, g2: e2, …)`) and idempotence (`twice[e: Effect](f: e, x): f(f(x))`) fall out of Stage C2's walker for free — per-marker positional resolution and Set-based dedup handle them without new code. Effect-conjunction at the value level: `typed_amp_impl` detects Effect-extending operands (via `__extends` chain identity check `isEffectExtending`), evaluates the right-side thunk, and dispatches to `effectUnion` (lattice join: `pure & pure = pure`, `io & opaque = opaque`, anonymous compounds coerce to `opaque` until anonymous-conjunction representation lands). Two declaration-check repairs surfaced while validating: (1) `asFunction` in `src/effects.ts` peels unevaluated `typed_function(ComposedFunction(…), …)` Expressions so `checkEffectsDeclarations` reaches typed function bodies pre-evaluation — previously the check silently skipped any function with a return-type annotation; (2) `unwrapEffectsAttach` peels one layer of `type_check(…, returnType)` (the wrapper `maybeTyped` adds for typed-return functions). `__effectvar:NAME` markers in the inferred set are normalised to bare names against the declared set so polymorphic `effects e` declarations verify at definition time without false-positive mismatch. Auto-promotion: an unannotated function-typed param produces `opaque` honestly (no silent zero) — the explicit `[e: Effect]` declaration is what enables precise propagation, validating the falsifiable hypothesis that explicit declaration is the contract surface, not the auto-promoted form.
- ✅ Provability arc — Phase D1 Slice 2 Stage C2 (effect-variable unification at call sites): when a paramType is a Symbol matching an Effect-kinded entry in the function's `__genericParams`, `typed_function_impl` stamps the Param's predicates with a variable marker (`{labels: ["__effectvar:NAME"]}`) and records `__effectVarParams: Map<string, number[]>` on the ComposedFunction. The walker (`walkValueEffects`) detects ComposedFunction calls whose callee carries `__effectVarParams`, and at each call site replaces variable-marker labels in the recursed inferred set with the actual effects of the corresponding arg via `effectsOfFunctionArg`. Cross-binding Symbol references (e.g. `forwarder` calling `apply`) resolve through an optional `EffectsLookup` callback (`(name) => evalCtx.bindings.get(name)?.value`) threaded through `inferFunctionEffects` / `walkValueEffects` / `effectsOfFunctionArg`. `effectsOfFunctionArg` also peers into `typed_function(fn, …)` call expressions so inline annotated lambdas (`(y: Int): Int => y * 2`) resolve precisely. Critical correctness fix: `typeLiterals`, `resolveSymbols`, `subst`, and `remapParams` now preserve `__genericParams` and `__effectVarParams` across ComposedFunction clones — without this, the metadata was being stripped during pre-evaluation passes and polymorphic resolution silently fell back to opaque. Result: `apply((y) => y * 2, 7)` infers pure; `apply((y) => print(y), 7)` infers `io`; forwarding an unbounded param infers opaque (conservative); forwarding a `f: pure` param infers pure precisely.
- ✅ Provability arc — Phase D1 Slice 2 Stage C1 (generic param list grammar): function declarations now accept an optional `[generic_decl]` between the function name and the parameter parens — `id[T](x: T): T => x`, `apply[e: Effect](g: e, x: Int): Int => g(x)`, `pair[T, U](x: T, y: U): T => x`. Each generic param is `id` (kind defaults to `Type`) or `id : type_expr` (explicit kind). Grammar (`base-grammar.ts`) adds `generic_param`, `generic_param_list`, `generic_decl` productions and threads `opt(generic_decl)` into `fn_decl` and `export_fn_decl`. Tree-builder (`tree-builder.ts`) collects the params via `collectGenericParams` and stamps the underlying `ComposedFunction` with a `__genericParams: { name, kind? }[]` array — survives `typed_function` envelope wrapping since the ComposedFunction identity persists. Behaviour change is minimal: existing auto-promotion (unannotated identifiers in type positions = type variables) continues to work as before; the explicit declaration is documentation today and the substrate Stage C2 consumes for effect-variable unification dispatch. The `f[T]` parsing ambiguity at expression position is moot — declaration position has the unambiguous `name [generic_decl] (` shape.
- ✅ Provability arc — Phase D1 Slice 2 Stage B (HOF inference walker): when the static walker encounters `Expression(Param(p), …)` (a function-typed parameter being called), it pulls `p.predicates.effectiveEffects()` and adds those labels to the inferred set. With no bound declared, the param is treated as `opaque` — honest about the unknown rather than silently zero-effect. `typed_function_impl` stamps `Param.predicates` from each paramType's `__effectBound` at definition time, so `f: pure` flows from annotation through to walker visibility. New `PredicateSource` value `"effects-bound"` distinguishes param annotations from `"effects-declared"` (function-body clause) and `"effects-inferred"` (computed). The 1.3 `type_dispatch(obj, "map" | …)` heuristic stays — it handles a different case (stdlib HOFs called on dynamic receivers) and gets cleaner only when stdlib HOFs land in `lib/collections.alg` with full polymorphic types (Stage E). Alias tracking (`g = f; arr.map(g)`) falls out of normal predicate propagation — no new code. Functions with `effects pure` declarations on unbounded param calls emit the existing `effects-opaque-from-stdlib-hof` notification; with `f: pure` bounds the inferred set is precise and no notification fires.
- ✅ Provability arc — Phase D1 Slice 2 Stage A (effect bounds via `type_check`): `f: pure` and binding annotations `x: pure = …` now discharge through the same `type_check_impl` / `checkArgType` path numeric refinements use — no parallel infrastructure. `buildEffect` attaches an `__effectBound: EffectsDomain` to each Effect-extending type at construction (`pure` → `{labels: ∅}`; `opaque` → no bound, universal pass; named effects → `{labels: {name}}`). The discharge pulls the arg's effect predicate set via `effectPredicatesForFunction` (the on-demand derivation from D1.2), takes its `effectiveEffects()`, and runs `impliesDomain(actual, bound)` — predicate-implication semantics: actual ⊆ bound. The 1.2 inversion in `impliesDomain` for effects (which had used capability semantics, opposite of numerics) is fixed; the user-facing `effectImplies` in `types-std.ts` keeps capability semantics as the value-side `Effect.implies` operator. `ParamValue` gains an optional `predicates: PredicateSet` field — initialised to undefined at `makeParam`, carried through `subst()`'s `remapParams` clone — so the HOF walker (Stage B) can read param-level effect bounds directly without a side-table on `ComposedFunctionValue`.
- ✅ Provability arc — Phase D1 Slice 2 Stage 0 (`&` for type/effect conjunction): added `&` as a distinct infix operator at a new precedence level (`amp`, between `or` and `and`) so refinements and effect conjunctions read on a separate axis from logical AND. `typed_amp_impl` handles the type-side cases (refinement creation now; type intersection and effect conjunction in later stages). `typed_and_impl` simplified to purely logical AND. All existing refinement uses (`Int && _ > 0`) migrated to `&` (`Int & _ > 0`) across `lib/math.alg`, `lib/contracts.alg` (comment), and the `tests/refinements.alg` / `tests/contracts-demo.alg` / `tests/refinement-propagation-demo.alg` / `tests/refinement-subtype-demo.alg` / `tests/predicate-set-demo.alg` / `tests/math-pilot-demo.alg` / `tests/invariant-demo.alg` files plus inline test-suite assertions. Compound predicates (`Int & _ > 0 && _ < 100`) now build a *single* refinement with a compound predicate body — `domainFromPredicate` recognises the conjunction as one interval `[1, 99]`, more precise than the previous chained-refinement form's per-clause domain.
- ✅ Provability arc — Phase D1 sub-chunk 1.3 (Notification category + opaque marking on stdlib HOFs): `CompilationReport` gains a `notifications: Notification[]` collection (`Notification = { kind, message, binding? }`) for informational diagnostics that don't halt compilation. `buildType` / `buildGenericType` accept `methodEffects: Record<string, string[]>`; `Array.map` / `Array.filter` / `Array.reduce` are tagged `effects: ["opaque"]` so callers' inferred sets reflect the soundness limit until Slice 2's effect polymorphism resolves precisely. Bound primitives produced by `type_dispatch` propagate the underlying primitive's effects (previously stripped). Static walker in `src/effects.ts` recognises `type_dispatch(obj, "map" | "filter" | "reduce")` patterns and adds `opaque` (necessary because the static walk can't follow runtime dot-dispatch through `type_dispatch`). `checkEffectsDeclarations` filters `opaque` out of mismatch computation so `effects pure` functions calling stdlib HOFs don't halt; `opaqueEffectNotices` emits a separate `effects-opaque-from-stdlib-hof` notification for visibility. Per-project notification severity (notification → error/warning/ignore) tracked separately on the backlog.
- ✅ Provability arc — Phase C Chunk 3 (`requires` / `ensures` body-form contracts): function bodies can declare contracts at the head:
  ```
  divide(a, b) =>
    requires b != 0
    ensures _ != 0 || a == 0
    a / b
  ```
  Surface syntax via `use contracts` activates `lib/contracts.alg` grammar (stmt_forms `requires`, `ensures` lowering to `requires_stmt(P)` / `ensures_decl(P)` markers). The block-expression tree-builder (`src/grammar2/tree-builder.ts buildBlockExpr`) preprocesses contract markers at parse time: `requires_stmt(P)` calls are hoisted to the front of the body so preconditions check before any body statement runs; `ensures_decl(P)` calls are extracted, their predicate is compiled via `buildFn(["_"], P)` into a one-param lambda, and the body's result expression is wrapped with `ensures_check(result, lambda)`. `seq` primitive sequences the requires checks, body statements, and ensures-wrapped result so side effects fire in source order. `requires_stmt` mirrors `assert_stmt` but tags discharged predicates with `source: "requires"` and reports failures as "precondition failed". `ensures_check` runs the lambda against the result; on success attaches the predicate domain to the result's set with `source: "ensures"` so callers see the post-condition; on failure throws `AllegroError("postcondition failed")`. Static discharge via predicate-set entailment short-circuits both runtime checks. Introspection: `ValueSummary` gains `requires` / `ensures` / `promotionSuggestions` arrays; the rendered summary lists each contract; in-body asserts that reference only function parameters get flagged as candidates for promotion to `requires`. Pilot: `lib/math.alg` adds `divide`. Demo: `tests/contracts-demo.alg`. Phases D–J build on this: effect types, totality, proofs, provable stdlib, AI collaboration protocol, codegen, review UX.
