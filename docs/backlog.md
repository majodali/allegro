# Allegro — Backlog

> Tier 2. **One list, implementation order.** Layer/track tags and
> milestones (M1–M10) are defined in `docs/book/layers.md`; boundary
> contracts live in each layer's `docs/book/<layer>/README.md`. Items
> carry stable IDs (`B-###`) — reference them from commits, plans, and
> CHANGELOG entries; IDs never change meaning even when the list reorders.
> The **head** is sequenced; the **tail** is banded by layer/track in
> spine order and not yet sequenced. Completed work moves to
> `docs/CHANGELOG.md` — it does not accumulate here. The v1 feature set
> awaiting disposition through the rewrite lives in `V1-INVENTORY.md`.
>
> **Row shape (P-006, from the v1.4.0 migration 2026-09-01)**: an entry
> carries *what*, *when/status*, and a *pointer*; reasoning belongs in the
> linked plan or design doc, not here. Entries written before that date do
> not follow it — the editorial pass is **B-129**, and until it runs this
> register mixes both shapes.
>
> **Revalidation-register items** (tagged `[reval]`) carry v1 design whose
> only record is an archived plan (`docs/plans/archive/README.md` has
> the triage record). Working one means: read the archived source,
> revalidate against `docs/book/allegretto/structures.md` and the code,
> then incorporate into the named target doc or discard with a note here.

## Sequenced head

Implementation chunks reference `docs/plans/structures-implementation.md`
(status: **complete** — Phases 0–7 landed; M1 exited 2026-08).

**Current tranche sequence (maintainer-ratified 2026-08):**
- **Tranche A — M1 closeout (docs):** B-002 (appendices + archive the
  decision log), B-031 (primer verification + bench re-baseline),
  B-003, B-004.
- **Tranche B — kind-tower residue (chunk C7.2):** LANDED 2026-08 —
  GenericType through the recipe (`__isGeneric` retired, `params`
  declared, applier collapsed into `construct`); symbol-fresh `distinct`
  + reserved `construct` spec key (post-hoc `constructor` meta-method
  removed); `Param.effectVar` declared structure (`__effectvar:` markers
  + `__effectVarParams` side table deleted). D39 residue zero; rulings
  R1–R3 (plan §4) maintainer-ratified 2026-08 (R1 amended: deferred
  public surface, not kernel privacy). See CHANGELOG.
- **Tranche C — COMPLETE 2026-08.** B-027 equality + lawful interfaces
  closed (plan `equality-and-laws.md` closed; E-R1–E-R6 ratified and
  indexed in the decision register; chunks E1–E4 landed; residue →
  B-089). S3 visibility (D41–D43 — B-097) COMPLETE 2026-08 (plan
  `visibility.md` closed; all four chunks landed, forgery E live).
  B-028 completion effects COMPLETE 2026-08 (plan
  `completion-effects.md` closed; F1–F4 landed, D16/D31–D34 executed).
  B-018 totality reval COMPLETE 2026-08 (`totality.md` landed; T-R1–T-R6
  ratified; follow-ons routed to B-099 and B-087). M4 reval docs ride
  between chunks — B-014 contracts reval COMPLETE 2026-08
  (`contracts.md` landed; CT-R1–CT-R6 ratified; follow-ons routed to
  B-057, B-099 and B-101). **B-029 (PCP) remains** in the reval line.
- **Track R — public release (started 2026-08, runs alongside
  functional tranches):** positioning plan `release-track.md`
  (differentiator map + claims register + demo ladder); VISION §1a/§5
  amendment (three moves, substrate/surfaces, claims discipline —
  Tier-0, pending ratification). Items B-090–B-093 below. The ladder's
  higher rungs feed functional sequencing (constraint/units substrate,
  solution finding) rather than competing with it.
- **Parked consciously:** B-098 (predicate propagation onto residuals,
  awaiting use cases; renumbered from a duplicate B-087 at the 2026-08
  groom), full
  `ContextValue`→`StructureValue` reference migration (opportunistic),
  perf hard threshold (maintainer decision, any time).

### Parallel lanes (maintainer-ratified 2026-08)

Work proceeds in **lanes** that may run in separate sessions
concurrently. Lane membership is decided by the files an item edits, not by
its layer tag: two items share a lane when they edit the same files.
The grouping below comes from co-change measurement over the last 40
`src/`+`lib/` commits (CHANGELOG 2026-08), not from the layer spine.

| Lane | Contents | Concurrency |
|---|---|---|
| **A — reval docs** | ~~B-014 contracts~~ (COMPLETE 2026-08); **stream A, the book chapters writable now** (plan `docs/plans/book-chapters-now.md`, 2026-10-30, **closed 2026-11-02**: five chapters, Part III complete in IR; ~~B-170 (the book, Part II and III chapters writable now)~~ closed with it); the book pass moved to lane R on 2026-11-07; then B-029 PCP; B-030/B-051 sweeps last | Runs anytime. Edits `docs/book/**` chapters; touches no `src/`. Human-gated |
| **R — the book pass** (added 2026-11-07, B-186 (a lane for the monotonic pass); **stream R, the book pass**, plan `docs/plans/book-pass.md`, filed 2026-11-03, active since PR #154 merged the same day, in lane A until 2026-11-07) | B-174 (the book's existing chapters retrofitted to IR) — the book pass's item, with B-183 to B-186 as its spare ids and B-182 (unit tidy-ups from the book pass) as its hand-off item to the tidy-up stream (lanes D and K, and P or C by file), which the same review session runs since 2026-11-06 (the plan's amendment M3) | **Runs alongside every lane.** Its globs cover the book, its working files and the code (`src/**`, `lib/**`, `tests/**`, `demos/**`); the plan's `boundary` narrows it per chapter to the chapter's documents and the files its decisions change. A chapter's code change in a file an active implementation stream holds, or in code that stream's work rests on, is ruled by the maintainer case by case (the plan's R32 (M3 reconciled with the monotonic pass)). Human-gated; run by its own review session (the plan's §8) |
| **B — suite split** | ~~Break up `src/test.ts` (12,281 lines, in 88% of source commits)~~ **DONE 2026-08** — `src/test/`, 21 modules behind a thin index | **Lane C is open** |
| **C — capability tracks** | T-tooling (B-064/065/067, B-102, B-103), T-host (B-070/071), T-backend (B-072) | **Opens after B.** Mostly new files over stable public surfaces |
| **D — L2 semantics** (**stream D, the partial-evaluation rules**, plan `docs/plans/pe-rules.md`, filed 2026-11-03, ratified at the merge of PR #147, **closed 2026-11-03**) | ~~B-172 (the partial-evaluation rules as implemented against the spine)~~ closed 2026-11-03 by stream D, both rules implemented as stated, with its spare ids ~~B-178 and B-179~~ closed unused; then B-089, B-100, B-099, B-101, B-046, B-047, B-050, and the rest of the Standard band; the later reviews B-180 (recursion handling under partial evaluation) and B-181 (the hard-coded precompile and compile-time phases), filed by the stream. **Stream D, the pilot's findings**, plan `docs/plans/pilot-findings.md`, proposed 2026-11-06, ratified 2026-11-07 at the merge of PR #168, **closed 2026-11-09** at PR #180 with every clause of its outcome met: ~~B-185 (a sampled induction proof reported as discharged)~~ at PR #173, and its reserves ~~B-154~~ at PR #179, ~~B-156~~ at PR #175 and ~~B-183~~ at PR #172 (in lane P); filed B-190 (name capture) for lane D, a plan of its own later, and the carry-overs B-191 (a trailing block comment breaks the dedent) for lane P, B-192 (the backing union of an induction and a `by` proof) and B-193 (`by` read as a unit inside a proposition). **Stream D, the planning loop** (~~B-187 (the planning loop, the next validating demo)~~, plan `docs/plans/planning-loop.md`, drafted 2026-11-06, ratified 2026-11-07 at PR #167, **closed 2026-11-13** with the loop delivered and the two further models carried to lane Q, L1 merged at PR #177, L2 at PR #182, L3 at PR #184, L4 at PR #186, L5 at PR #188, the keyed run's transcript at PR #189, L6 dropped, L7 at PR #192; reserves B-188 (a recursive binding or a library-named list stalls the precompile or the load) and B-189 (a self-applied function exhausts the JS stack), filed at L5; asks to widen lane D's globs by `pcp/**`, `demos/rung4/**` and `docs/plans/release-track.md`, the plan's ruling on the lane), after the pilot's findings | **Internally serial, permanently** — these converge on `types-std.ts` / `primitives.ts` / `evaluator.ts`. One item at a time; concurrent streams in lane D need disjoint boundaries, as R1 (tidy-ups beside stream D) of the book pass's plan `docs/plans/book-pass.md` has it (ruled at the merge of PR #177, 2026-11-09) |
| **S — the pre-stream arc** (added 2026-10-30; **all five chunks landed 2026-10-30**) | ~~B-165, B-166, B-162, B-163, B-164~~ — plan `docs/plans/parallel-streams.md`, closed; the lane stays for process and lane-manifest edits | **Ran alone**: it edited the shared status documents and the process records. Human-gated: not a merge-on-green stream. Streams may now start in any lane; the rules are "Merge policy per stream", "Status documents under streams" and "The lane table as data" below |
| **K — kernel hygiene** (added 2026-10-30, B-167 (lane K for kernel hygiene)) | The M1 residue, the L0 band that is ratchet and audit work: B-104 (retire the dunder convention), B-110, B-113, B-114, B-118, B-119, B-123, B-124, B-126, B-128 b onward, B-132, B-135/B-137 (the host-plane declaration), B-143, B-147. Each stream plan in K reserves the items it takes; none blocks a rung | **Runs alongside A, C, P and S.** The L0 unit files (`src/structure.ts`, `src/slot-accessors.ts`, `src/metadata.ts`, `src/symbols.ts`, `src/scope.ts`), the boundary battery and its baseline, `scripts/analyze/`, the Allegretto chapters and `docs/book/units.md`. Overlaps D in the evaluator, the primitives and the type files — taken only when D is not in them (the P rule), and a coordinating service refuses the overlap at dispatch. B-104 is the wide one: its stream plan's `boundary` widens per chunk and its PRs need D idle. Globs in `scripts/analyze/lanes.json`, declared from this band, refined when a stream plan opens |
| **P — performance stream** (added 2026-10-27; B-157 closed 2026-10-29; **stream P, the recursion cutoff restored**, plan `docs/plans/recursive-precompile.md`, filed 2026-10-30, **closed 2026-11-01**) | The follow-ons of B-157 (the performance stream): ~~B-159 (precompile and termination analysis of recursive definitions)~~ closed 2026-11-01 by stream P, the gate's work down about 95%, with ~~B-087 (totality-analyzer performance)~~ closed as superseded; B-160 (Bits decoded to strings per member lookup), B-161 (the CLI's module loading); each needs its own one-chunk plan with an oracle before it runs; ~~B-183 (a trailing comment breaks a contract body's parse)~~ closed 2026-11-07 by the one-chunk human-gated plan `docs/plans/trailing-comment-dedent.md`, chunk PF1 of the pilot-findings stream run in this lane, the plan closing at its PR's merge | **Runs alongside A, C and D.** `src/grammar2/` and `bench/` are disjoint from lane D's monoliths; items in `src/runtime.ts`, `src/evaluator.ts` or `src/totality.ts` are taken only when lane D is not in those files. Oracle: deterministic counts (`npm run lint:load`; `ALLEGRO_EVAL_STATS=1` for evaluation), every `// expect:` pin unchanged, outputs identical over the corpus. The first autonomous lane: ten chunks merged on green (R3, 2026-10-28), implementation delegated per chunk, every diff read before its merge, two stops for a ruling (P6, P10) |
| **Q — the rebuild's acceptance side** (added 2026-11-13 with the rebuild program, plan `docs/plans/rebuild.md`; **stream Q, the acceptance stream**, plan `docs/plans/rebuild-acceptance.md`, run by the orchestrating session) | B-196 (the rebuild's acceptance side): the acceptance corpus, the bootstrap, the comparison harness, the launcher, the capabilities, the phases, the tools and the models, all in the new tree `next/`; reserves B-197 (evidence against a ruled decision), which is the hand-off item to the review session, B-198 (first out-of-scope finding of the acceptance stream) and B-199 (second out-of-scope finding of the acceptance stream) | Merge on green where a chunk's row says so. Disjoint from lane R by path; the two share `next/decisions.json`, each its own rows |
| **T — the trace observer** (added 2026-12-09 with the plan `docs/plans/trace-observer.md`, active since PR #489 merged that day; **stream T, the trace observer**) | B-223 (a trace observer and debugger for the new kernel): a web page that shows any evaluation on the new kernel against its source, from a recording first and a live run later | Human-gated. `next/trace/**` and `docs/records/trace-observer/**`, disjoint from lanes R and Q by path; it reads the kernel's interface file and edits no file of either. What it needs of the kernel it asks of lane R in a pull request's "For the other stream" part |

**The freeze (2026-11-13).** The maintainer ruled that the code is
rebuilt in a new tree, `next/`, beside the present one
(`docs/plans/rebuild.md`). Lanes A, C, D, K and P hold only present
code, and no stream opens in them: the present tree changes only where
the bootstrap or the comparison with the new kernel needs it, by a PR
the maintainer merges. Lane R builds the kernel and the standard
language in `next/`; lane Q builds what tests and uses them. Every open
item below is classed under the freeze by chunk G2 of that plan.

**What lane B unlocks:** C and D may then run *as lanes in parallel
with each other* (C touches new/track files, D the L2 monoliths — a
disjoint set once the suite is no longer shared). It does NOT make D
internally parallel; that coupling is architectural, and no tooling
change removes it.

**Lane B landed 2026-08** (CHANGELOG "The suite splits"). The suite is
`src/test/`: one module per area behind an index that registers nothing.
A lane-D session working `effects.ts` and a lane-C session adding a
tooling test now edit different files. Two follow-ons were filed rather
than absorbed: **B-103** (a registration-count check in CI) and **B-102**
(retire the dead `src/test.ts` entry in `SCAN_EXCLUDE`). *(Lane B filed the
first as B-101, colliding with lane A's B-101 — the two lanes minted the
same id concurrently. Lane A keeps it: its number is cited by ratified
CT-R3/CT-R5 rulings in `docs/decisions.md`, so it is the one that cannot
move. Renumbered here 2026-08.)*

**Gate policy per lane** — A, B and C run on **pre-ratified chunk
sequences**: the maintainer approves the chunk list once at the start of
an arc, and the lane lands them in order without stopping between each.
**Lane D keeps the per-chunk gate** (PROCESS §3): land, summarize, stop.
Everything else in the landing checklist is unchanged for every lane.

**Merge policy per stream (2026-10-30).** A *stream* is a lane in
motion: a sequence of sessions working one lane under one stream plan
(`docs/plans/parallel-streams.md` §1 defines both terms). A stream
whose plan declares merge-on-green, and that the maintainer has so
ratified, merges its own PRs on a green gate after reading the diff;
every other PR waits for the maintainer. The policy and its four
conditions are deviation D-2 (merge-on-green streams) in
`docs/classification.md`. Lane P ran
under it first (ruling R3 of `docs/plans/fast-library-load.md`).

**Status documents under streams (B-162 (conflict-free status
documents), 2026-10-30).** The three shared status documents have one
insertion point per stream, so two streams never edit the same lines:

- `docs/CHANGELOG.md` has a section per stream, `## Stream <lane> —
  <name>`, created in the same PR as the stream plan; a stream's entries
  go under its own heading, newest first. Work outside a stream goes
  under `## Unstreamed`. The preamble there states the rule.
- In this backlog a stream edits only its own items (the bullets whose
  ids its plan's `reserves` names, plus the item it delivers) and its
  own row of the lane table. Filing an item outside its reserved ids is
  a stop: it needs a maintainer decision and a reserved id.
- In `docs/plans/README.md` a stream edits only its own plan's row; a
  new row is appended at the end of the table.
- Every branch is brought up to date with `origin/main` (merge or
  rebase; the branch is single-use, W-006) before its PR merges, and the
  gate re-runs when the update touched files outside `docs/`. A merge
  that pairs one stream's lowered ratchet baseline with another's new
  count is the case this prevents. B-164 (ratchet baselines under
  concurrent merges) adds the baseline rule: a ratchet baseline
  (`scripts/analyze/plane-baseline.json`,
  `scripts/analyze/units-baseline.json`, `bench/load-baseline.json`,
  `src/boundary-baseline.json`) lowers only in its own commit at the top
  of the branch, made after the branch is up to date with `origin/main`
  and the lint re-run on that tree — never in the commit that earns the
  lowering. `CLAUDE.md`'s invariant list carries the rule. The owner's
  branch-protection setting (a branch up to date with main before
  merge) makes the stale-base case impossible rather than merely
  forbidden; it is recorded in `docs/classification.md` once flipped.

Creating a stream's section and row can conflict once, when two streams
start in the same hour; the second rebases. Later the coordinating
service appends the changelog entry at merge from the PR's "What
changed" part, and streams stop editing the changelog at all.

> This gate policy conforms to
> [W-001 (two delivery modes, human-gated)](https://github.com/majodali/methodology/blob/main/docs/rules/working-agreement.md#w-001--two-delivery-modes-human-gated)
> as released in methodology v1.5.0, with allegro as the amendment's
> evidencing instance. It was **deviation D-1** from 2026-09-01 until
> 2026-09-05, when PROCESS §3 took on the released rule's remaining two
> stop conditions. **A sequence stops on all four**: a failed check, a
> scope change, a chunk needing a maintainer decision, and a chunk whose
> landing summary carries **asks** — anything requested of the maintainer.
> Asks are never rolled up across chunks. Only the maintainer
> pre-ratifies; an agent never does. See PROCESS §3 for the statement that
> binds; B-131 is closed.

**Before starting in any lane** (PROCESS §7): check open PRs for
overlapping work. Sessions run in separate containers with separate
clones and cannot see each other's uncommitted work, so a collision
surfaces only at merge — the lane boundaries above are the mechanism
that prevents it.

**The lane table as data (B-163 (the lane manifest and its check),
2026-10-30).** `scripts/analyze/lanes.json` carries each lane's files as
globs and the shared status documents; `npm run lint:lanes` runs on every
pull request and refuses a PR whose changed files fall outside the lane
its backlog id declares through a stream plan's header (the plan's
`boundary` narrows the lane). A PR whose id no stream plan reserves is
unstreamed: reported, not checked. Two lanes may list the same file, as P
and D do for the evaluator and the totality analyzer; the check sees one
PR's lane, and overlap between active streams is the coordinating
service's check at dispatch. Edits to the manifest are lane S's or a
maintainer decision; the suite holds the manifest consistent with this
table and the stream plans.

- [x] **B-001** · L0 · Boundary-test harness + baseline (chunk C0.1):
  accessor lint w/ ratchet, invariant property checks, forgery-suite
  skeleton, perf floor — plan §Phase 0. Landed 2026-07
  (`src/boundary-tests.ts` + `src/boundary-baseline.json`); perf hard
  threshold still a pending maintainer decision (warn-only at 2×)
- [x] **B-002** · L0 · docs: inline the D39 slot-disposition, B8 primitive
  audit, and B10 forgery tables into `docs/book/allegretto/structures.md`
  as appendices; then archive `structured-values-unification.md`. Landed
  2026-08 — Appendices A–C added; decision log moved to
  `docs/plans/archive/structured-values-unification.md` (triage row in
  `archive/README.md`)
- [x] **B-003** · L1 · `[reval]` docs: sync shipped extension error codes +
  base-chain semantics into `docs/book/grammar-formalism.md` §6–7 (decisions:
  `docs/book/extension/grammar.md` §4; source:
  `docs/plans/archive/dappled-cascading-cantor.md`). Landed 2026-08:
  §6.2 base-chain compatibility, §6.2 `use` activation surface, new §7.5
  shipped-diagnostic-codes inventory
- [x] **B-004** · L2 · `[reval]` docs: effects nits — silent-capture
  rationale for explicit `[e: Effect]` into
  `docs/book/standard/effects.md` §2; `applyComposed` tracing hypothesis
  (archive: polyphonic-tracing-plotkin P9) filed or dropped. Landed
  2026-08: rationale added to §2 Declaration surfaces (incl. shipped
  opaque-auto-promotion deviation from the plan); P9 recorded in §6 as
  resolved — validated by construction by PE-driven inference (Slice 2
  F1–F3), no separate research piece remains
- [x] **B-005** · T-tooling · CI: typecheck + full suite on push. Landed
  2026-07 (pulled forward per maintainer, suite-cost discussion): the
  TS2300 duplicate imports and TS2304 `ExpressionValue` errors are FIXED;
  `scripts/typecheck.sh` is the sanctioned invocation (fails on
  everything except the documented TS6059 bench/pcp/scripts rootDir
  convention; negative-tested); `.github/workflows/ci.yml` runs
  typecheck + `npx tsx src/test.ts` on push/PR. Same landing: suite-cost
  pass — registry corpus walk piggybacks on the .alg file tests
  (156s → ~0), per-test/per-section timing in every summary,
  `ALLEGRO_TEST_FILTER` dev tier (8s targeted runs; floor suspended,
  DEV RUN banner)
- [x] **B-006** · L0 · Slot & channel registry + typed accessors (C1.1).
  Landed 2026-07: `src/slots.ts` (D39 table as code, 56 registrations),
  W3 registry-completeness invariant + corpus walk, accessor smoke tests.
  Three slots not in D39's table were reviewed with the maintainer and
  ratified 2026-07 (D39 addendum in structures.md): `__effectBound` →
  member dissolving at C6.2; `exported` → scope-binding visibility (S3,
  Phase 2); `arity` → deleted (write-only, removed from
  wrapAsUntypedFunction)
- [x] **B-007** · L0 · Accessor migration, core files (C1.2). Landed
  2026-07: evaluator.ts + types-std.ts fully migrated (~250 sites,
  both files at zero lint violations; ratchet 738 → 500), write-side
  accessor shims + SLOT_KEYS constants added to slots.ts; types.ts was
  already clean. 986/986 green — zero behavior change
- [x] **B-008** · L0 · Accessor migration, rest + lint hard-fail (C1.3).
  Landed 2026-07: all 12 remaining files migrated (~360 sites — 222
  mechanical `dataOf` renames + ~100 reviewed individually); every
  production file at ZERO violations except sanctioned `src/slots.ts`;
  `hardFail: true` — direct slot access outside the accessor layer now
  fails the suite (negative-tested). The base/extension boundary is
  mechanically enforced from here on
- [x] **B-009** · L0 · Channel writers — origination capabilities +
  forgery suite v1 (C1.4). Landed 2026-07: one-shot channel registry
  (epoch-sealed), kernel-private discharged writer at the two origination
  sites, construction-path gates (object literal, mv_set),
  `channel_register`/`channel_read`/`channel_list`/`channel_attenuate`
  primitives, forgery A/B/D/F live (A was a REAL hole — object-literal
  `{__discharged: 1}` forged a structurally-valid proof pre-C1.4)
- [x] **B-010** · L0 · Propagation table; `primaryOf` asymmetry +
  `*_attach` family; forgery suite v2 (C1.5) — first conscious-delta
  chunk, landed 2026-07 in two halves. C1.5a: deltas ruled + differential
  fixtures + table-driven viral scan + channel-aware mode (6 proof prims
  flipped; proof_check reclassified genuinely-lazy) + forgery C live.
  C1.5b: five-wrapper `*_attach` collapse — `collapseBodyMetadata` pass in
  evalSource stashes body-form metadata as host-internal function
  properties (clone-preserved via `PRESERVED_FN_META_KEYS`); all analyzers
  read properties; `findAttachWrapper` peeler family deleted; wrapper
  prims retained as inert passthroughs (defense). Peeler-shaped tests
  reworked to collapse-equivalents per ruling
- [x] **B-011** · L0 · Scope protocol + parent chain (C2.1). Landed
  2026-07: `src/scope.ts` (scopeNew/scopeExtend/scopeLookup/
  scopeBindings + chain-aware compile-mode and predicate reads),
  `parent`/`isScope` host-plane fields on ContextValue, chain-walking
  Symbol lookup, O(1) child layering at the unification enrichedCtx site
  (was a full flatten-copy per call), scope/structure mutual plane
  rejection (type_dispatch guard + shape-carrying-parent rejection),
  boundary tests (structural O(1), 2000-layer chains, shadowing).
  Root-eval-ctx layering (buildEvalCtx) deferred to C2.3 where its flat
  consumers (REPL, module extraction, forward chaining) get unified
- [x] **B-012** · L0 · Facts plane via `scope_assume` (C2.2). Landed
  2026-07: `scopeAssume` pushes immutable fact layers (child carries only
  new facts; parents never copied/mutated; branch exit = discard);
  `scopeFactsFor` merges across the chain rootmost-first (reproducing the
  former copy-then-merge byte-identically); `scopeOwnFacts` for assert/
  requires same-scope accumulation; entailment binding lookups made
  chain-aware; `.scopePredicates` opacity lint (scope.ts only)
- [x] **B-013** · L0 · Resolution unification; retire `ctx_use`;
  unresolved-binding-as-future-cell (C2.3). **C2.3a landed 2026-07**:
  `ctx_use` primitive deleted (zero consumers found anywhere) and
  `Binding.isUse` retired to optional. **C2.3b landed 2026-07** (Phase 2
  complete): the Binding IS the future cell (`value`/`incompleteDeps`/
  `isComplete`; registry shares the source layer's objects — no
  `currentValue` mirror, no dual writes; applyPhase resolves in place);
  buildEvalCtx builds a real scope chain (primitives ← extensions ← base
  ← source, source layer returned) with `scopeAllBindings` flatten for
  REPL persistence + resolveSymbols; unprovided imports get pending cells
  (absent vs unresolved distinguishable); `ctx_resolve` unified on
  residualising semantics (absent → error value, pending → residual —
  never a throw); `Binding.isUse` deleted with all literal sites;
  chain-aware `__futureManager`/proven-type lookups; 6 boundary tests
- [x] **B-014** · L2 · `[reval]` Contracts design revalidation —
  COMPLETE 2026-08 (`docs/book/standard/contracts.md`; CT-R1–CT-R6
  maintainer-ratified as recommended, indexed in the decision
  register). Original scope: predicate-set model, branch
  refinement, assert/requires/ensures lowering, sink-based checks,
  invariant inheritance, `assume` rejection + constructor pattern,
  refinement-vs-contract guidance (sources:
  `docs/plans/archive/lucid-discharging-lambek.md`,
  `docs/plans/archive/crystal-proving-curry.md` §Phase C; substrate:
  structures.md §4/§6) — natural slot: with Phases 2–3.
  **Doc delivered 2026-08** (`docs/book/standard/contracts.md`, lane
  A): the predicate model restated as the D36 knowledge lattice (two
  carriers, meet at the check), the lowering chain recorded as it
  shipped (marker prims → tree-builder contract preprocessor, not the
  planned let-wrapper), invariants-as-refinements replacing the deleted
  `Type.invariant` fluent API (D45) with inheritance restated over D44,
  and the mechanism-choice guidance the sources never wrote down.
  Sink-based checking split into discharge (shipped via PE) and
  relocation (not shipped); `assume` found never actually rejected —
  it is D34's admitted tier, with `assume_invariant` the one path that
  trusts silently. **CT-R1–CT-R6 ratified as recommended 2026-08** and
  indexed in `docs/decisions.md`. Follow-on implementation routed:
  CT-R1/CT-R3/CT-R6 → **B-057** (scope settled per this item);
  CT-R5 + the `assume_invariant` retirement → **B-101** (new);
  CT-R2's contract knobs → **B-099**
- [x] **B-015** · L0 · Shape/knowledge channel split; dispatch on shape
  (C3.1). Landed 2026-07: `typeShape` walk (member-transparent refinement
  layers = knowledge, identified by parent-member-set object identity;
  preserveOps/mixin/extend layers = shapes); `shape` channel reads the
  computed dispatch shape, `type` stays the raw stored view; `knowledge`
  channel + `knowledgeOf`/`knowledgeDomain`/`meetKnowledge` unified
  intrinsic carrier (bound + domains + predicates, one lattice);
  type_dispatch + evaluator operator dispatch read shape; `withType`
  refuses cross-shape re-stamps (typed_* literal wrappers are
  construction points via `withTypeReplacing`); 6 boundary tests. §6
  delta 5 (introspection format) not activated — deferred to the C3.2
  briefing
- [x] **B-016** · L0 · Annotations as knowledge bounds; narrowing; carrier
  meet (C3.2). Landed 2026-07: occurrence `bound` component stamped at
  annotation boundaries (call sites via applyComposed, returns + binding
  annotations via type_check; named nominal concrete types only;
  own-shape crossings reset), member-visibility gate in type_dispatch
  (shape dispatch preserved — Liskov; Object/module open types exempt),
  `when … is T` narrowing for Symbol subjects (scope shadow) AND
  substituted-param subjects (clone-on-write identity replace),
  knowledgeOf.occurrenceBound + three-source knowledgeDomain meet
  (intrinsic survives looser annotations). Delta 5 activated
  additive-only (`bound:` introspection line). Demo + 4 boundary tests;
  website "Knowledge Bounds" example. Deferred (recorded in structures.md
  §6): operator visibility, downcast gating, record-field openness
- [x] **B-016a** · L1 · S3 access-control design session — held 2026-07,
  outcome ratified as **D41–D43** (decision log) + structures.md §6
  pipeline / §13 rewrite. D41: mediated member protocol — one PE act,
  four stages (project → availability → mediate via
  `getMember(symbol, instance, context)` → dispatch); getMember never
  does name resolution; PE folds static mediation. D42: evidence is
  possession — evaluator-supplied reachability-capsule contexts, symbol
  reachability as the default test, wire rule (foreign FQNs rebind
  against exported registries only), D24 closures as the stronger tier.
  D43: modifiers as extensible per-kind member attributes; non-pure
  mediation allowed but effectful (effect calculus covers it); most
  resolvers are pure possession checks. Implementation rides C5
  (symbols) + C6 (default mediator, modifier vocabulary in the kind
  recipe); surface-syntax defaults (public-by-default, names-public)
  proposed, decided at the surface chunk. C3.3 unblocked
- [x] **B-017** · L0 · Observation effect; pure recheck vs certificate
  peek; congruence tests (C3.3). Landed 2026-07 (Phase 3 complete):
  instanceof on member-transparent refinements = pure predicate re-check
  (recursive chain; fixes the congruence violation where
  `5 instanceof PositiveInt` was false while the tagged twin was true);
  preserveOps shapes stay nominal (typeShape boundary);
  `certificate_peek(v, T)` new channel-aware primitive with the
  "observe" effect label (provenance question — distinguishes §7-equal
  values, priced by the effect calculus; `effects pure` + peek fails);
  congruence + equality-ignores-knowledge boundary tests (D37
  groundwork); demo + sandbox example
- [x] **B-018** · L2 · `[reval]` Totality design revalidation —
  COMPLETE 2026-08 (`docs/book/standard/totality.md`; T-R1–T-R6
  maintainer-ratified as recommended, indexed in the decision
  register). **Doc delivered 2026-08**:
  the reval of `phase-e-totality-plan.md` against the post-B-028 system
  — severity reconciliation ruled (strict binds at discharge accounting
  + contracts; info stays the migration default for UNDECLARED code;
  the flip is per-project config), exhaustiveness taxonomy (shipped
  tier + designed closed-sum/record/dead-case targets), mutual
  recursion (all-edges-decrease ratified over the archived common-lex
  requirement), totality polymorphism (subsumed by div-as-effect —
  `[t: Totality]` markers discarded), decreases obligations and
  counterexample shapes recorded as shipped. T-R1–T-R6 ratified as
  recommended; the D34 register row now points at the reconciliation,
  and the V-R / CE-R / T-R ruling families are indexed in
  `docs/decisions.md` per its own gate-pass rule. Follow-on
  implementation routed: T-R2 → **B-099** (project severity config);
  T-R6 → **B-087** (divergence-aware inlining cutoff)
- [x] **B-019** · L0 · Structure kind — representation swap behind
  accessors (C4.1). Landed 2026-07: one host class (`src/structure.ts`)
  behind makeMultiValue/makeContext (factory shims; 6 bypass sites
  converted); single declared hidden class for both roles + scope fields
  (~7% faster than the replaced literals); role fixed at construction;
  D22 immutable bit declared (scope/future-cell/construction carve-outs
  asserted; the bit itself deleted unread at B-134, 2026-09); W4 structure-kind + W5 role-transparency corpus invariants +
  3 boundary tests (roles, hostile channel-named data keys, monotonic
  cell resolution). Physical plane separation + shape-ref field follow
  inside structure.ts at C4.3/C5
- [x] **B-020** · L0 · Arrays as numeric structures w/ dense region
  (C4.2). Landed 2026-07: dense region is the SOLE element storage
  (makeRawArrayCtx → makeDenseArrayCtx; no per-element Bindings, no
  string keys, no __length binding; count = dense.length cached);
  bindings/bindingList accessor-backed with lazy legacy view (immutable
  arrays ⇒ cache-once); ~10 sites migrated to indexGet/elementsOf/
  dense-aware getSlotCount; slot probes answer dense structures without
  materializing; W6 view-coherence invariant; O(1) scaling + duality
  boundary tests; existing array suites as differential oracle; ~3%
  faster on the A/B workload
- [x] **B-021** · L0 · Transparency cutover; retire `primaryOf` + wrapper
  shims (C4.3) — second conscious-delta chunk. Briefing ratified 2026-08
  (rulings R1–R6, plan §6). **C4.3a**: merge-policy activation — error
  virality rides every residual hop (incl. unresolved application +
  type_dispatch residuals), error-in-if-cond propagates, effects union
  on MultiValue re-evaluation; three differential-fixture expectations
  updated (pre-approved). **C4.3b**: MV-over-Context flattened —
  makeMultiValue derives copy-on-write for Context primaries
  (`deriveWithChannels`, given map authoritative); typed records/arrays/
  modules/proofs answer Context with channels riding directly; type
  bindings ARE the internal singletons (wrapType identity); getType
  total; channel accessors + ~20 kind guards widened; W-invariants
  reframed per R5. **C4.3c**: transparency at the eager boundary —
  applyPrimitive no longer strips args (impls receive full values, read
  via dataOf/asBits); `channelAware` mode deleted (universal default);
  lazy is purely evaluation control; `primaryOf` name retired (dataOf is
  THE accessor). Typed scalars keep the MultiValue tag per R6 (means
  "transparent scalar structure"; retirement expected at C6). All landed
  2026-08; 1033/1033 green
- [x] **B-022** · L0 · FQN symbols: interning, registration, projection
  (C5.1). Landed 2026-08: `src/symbols.ts` substrate — FQN interning
  (same FQN = same object across reload/loader instances), D42 export
  partition (wire rebinds ONLY against exported registries; private/
  unknown FQNs resolve to nothing, mint nothing), FQN serialization,
  and the §5 ambiguity rule as one resolver (`projectBaseName`,
  multi-bind target dedupe, qualification narrowing) verified identical
  across the three surface framings. evalSource registers top-level
  bindings under the defining scope (module path / `<main>`);
  SymbolValue gains optional `fqn`; parser symbols stay transient.
  Surface adoption (member binding, dot access, `x[ns.name]` syntax)
  lands with C5.2
- [x] **B-023** · L2 · Symbol-keyed members + draw-from binding; diamond
  multi-bind; ambiguity rule (C5.2). Briefing ratified 2026-08 (rulings
  R1–R6, plan §6). **C5.2a**: member sets symbol-keyed (FQN string
  keys, kernel scope, one addMember write chokepoint, projection at the
  read chokepoints); typeShape sharing invariant intact (implicit
  sharers made explicit); makeTypedBinOp typeShape pre-fix;
  memberDescriptorsOf projection view. **C5.2b**: draw-from binding —
  drawMemberKey at construction (match→bind drawn symbol,
  none→type-local scope, distinct targets→error); overrides keep member
  identity; lookup generalizes (kernel fast path + base-name scan +
  access-surface ambiguity); preserveOps meta-copy wart fixed.
  **C5.2c**: the declared-conformance split (the ratified conscious
  delta) — interface checks are symbol-identity membership (declared by
  drawing, e.g. `HasXY.extend`), `~T`/anonymous stay base-name
  (structuralWrap erases the interface marker); interfaces.alg /
  typed-types.alg / CLAUDE.md migrated per pre-approval. All landed
  2026-08; 1046/1046 green. Residue: retroactive conformance of
  built-in types to user interfaces waits for partial type
  declarations; `x[ns.name]` qualification syntax deferred (R4)
- [x] **B-024** · L2 · define-a-kind recipe; constructor authority;
  `Type : Type` fixed point (C6.1) — C6.1a landed 2026-08: unified
  conformance (nominal walk deleted), `__extends` → `__refines` with
  writers narrowed to refinement, name-stable per-type member scopes,
  `Type.define(spec, ...bundles)` replacing `extend`. C6.1b landed
  2026-08: Refinement + Interface as kinds (half-lotus battery green),
  `construct` authority + call-as-function at every level, fluent API
  removed (`&` mint absorbs where/invariant; Interface.define;
  method-valued define entries + bundles absorb mixin; Refinement
  spec's `preserve` absorbs preserveOps). In-chunk decisions
  maintainer-ratified: override-on-draw (with the order ruling —
  bundle order not significant, explicit-conflict error resolved by
  spec declaration), Refinement spec reserved keys, kind-hood =
  conformance to Type (no reified Kind, no convention). Residue:
  `distinct` / `constructor` kind-spec designs deferred with sketches
  in structures.md §9; `__invariantsList` slot swept in C6.3
- [x] **B-025** · L2 · Effect re-derived through the recipe; anonymous
  conjunctions; `pure subtypeof Effect` flip (C6.2) — landed 2026-08:
  Effect is a kind by construction (draws Type's kind API); instances
  ARE their label sets (memoized — label-set identity is physical
  identity); member copying + refines hack deleted; `io & time` mints
  anonymous instances; `pure subtypeof Effect` false / `instanceof`
  the check; `__effect_kind` slot retired. Residue for C6.3:
  `__effectvar:` markers / `__effectVarParams` disposition
- [x] **B-026** · L2 · Proof re-derived (kernel-private authority);
  slot-disposition sweep; forgery battery re-run (C6.3) — landed
  2026-08: Proof is a kind by construction with declared instance
  fields (D39 proof rows executed; `t.proposition` dispatches);
  constructor authority kernel-private (no `construct` — makeProof +
  discharged writer is the only mint; forge battery green through
  define / call / bundle-draw / literal); `__invariantsList` swept;
  MemberType deleted. Registered residue pinned to future owners:
  `__isGeneric` (GenericType re-derivation), `__effectvar:` /
  `__effectVarParams` (function-type generic params). MultiValue-kind
  + NominalType-alias decisions presented to maintainer — **M1 exit
  criterion**
- [x] **B-088** · L0 · C7.1 — MultiValue retirement (D15 execution;
  D46). Landed 2026-08: transparent-structure carrier replaces the
  MultiValue kind (`isCarrier` by primary presence);
  `ValueKind.MultiValue` deleted (~120-site compiler-driven audit +
  the two hazard classes tsc can't see: duplicate switch cases,
  string-literal kind comparisons); `ValueKind.Context` →
  `ValueKind.Structure` (D25 completes; ContextValue transitional
  alias); NominalType retired; W1/W5 restated; CLAUDE.md seven-kinds
  reframe. The original MultiValue/Context-collapse thesis is
  COMPLETE
- [x] **B-027** · L2 · Equality protocol + lawful interfaces — plan
  `equality-and-laws.md` (chunks E1–E4); E-R1–E-R6 maintainer-ratified
  2026-08. Landed 2026-08 (all four chunks): kernel structural equals +
  shape resolution (E1); declared coercions + least common type (E2);
  law members + for_all + D34 discharge tiers + Equatable + the E-R5
  purity gate (E3); admitted tier + the proof_trans strict gate + E-R6
  proof tier recording (E4). Follow-ons registered as B-089
- [ ] **B-089** · L2 · Lawful-interface follow-ons (B-027 residue):
  `Ordered` as law-mechanism instance #2
  (antisymmetry/totality/consistency-with-equals — mechanism generality
  already validated by Equatable + user laws + refinement laws, so this
  is a consumer, not a validation gate); `Monoid`/`Semiring`
  (cross-operation distributivity); witnessed-tier structural
  proposition-matching for quantified propositions; `assume law` /
  `law NAME:` statement sugar; sampled tier for record-domain
  quantifiers (instance construction); `distinct` newtype law
  obligations; proof-plane `proofValEqual` unification with protocol
  equality; further strict gates from the §6 pre-approved queue
  (`Ordered` totality for sorts)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Equality and laws" of `docs/plans/book-pass-inventory.md`.
- [x] **B-094** · L0 · Source channel — ASTs as channel payload
  (structures.md §3.1, D47 RATIFIED 2026-08). **Chunk 1 landed
  2026-08**: sourceAware registration + evaluator call-site attachment
  + binding-level attachment (non-Structure data) + drop rule +
  integrity gating (mv_set refusal, component_get key block) +
  observe-tagged `source of` returning rendered text
  (renderExprSource) + 7-test battery. Chunk-1 rulings: text at the
  read surface (quote carrier deferred), Structure bindings deferred
  (identity audit), residuals skipped. **Chunk 2 landed 2026-08** (B-094 CLOSED):
  migration reality recorded (§3.1 amendment — proof entry points are
  lazy NON-VALUE INTERPRETERS; the lazy-for-AST class was already
  empty post-C4.3c) + `explain` reference consumer (eager sourceAware
  registration, observe-tagged) + halt-not-residualize regression.
  Residue for rung-2 planning: inert quote carrier (user-level AST
  values), Structure-binding attachment (identity audit), attachment
  on completion-replacement. Superseded scope note (original chunk-2
  sketch):
  source-aware primitive registration + evaluator attachment at
  meta-function call sites; kernel-private writer, `drop` propagation,
  observe-tagged reads, `source of x` surface; migrate
  `proof_check`/`proof_by_eval`/combinators from lazy to eager
  source-aware; boundary battery (forgery: doctored-source display
  divergence; equality ignores source; pure-code read refusal).
  Opens AST access to user-level meta-functions without grammar
  productions
- [x] **B-097** · L0/L2 · S3 visibility arc (D41–D43) — own plan
  `docs/plans/visibility.md` (closed): mediated member
  pipeline (kernel default mediator; fallbackMember 3-ary with the
  evidence capsule), scope-binding visibility attribute (the
  `exported` stopgap + `y = x` wart die), private members via
  `private(...)` descriptor attributes, bespoke-reader closure
  (destructuring/print/conformance/reflection per V-R6/V-R7),
  forgery E live. V-R1–V-R8 + forgery-E criterion RATIFIED 2026-08
  (PR #14, as recommended). **V1 (visibility substrate) landed
  2026-08**: Binding.visibility, export migration off the value plane
  (aliasing wart dead), explicit open-module policy. **V2 (pipeline
  unification) landed 2026-08**: one dispatch ladder (shadow copy
  deleted, meta path gated), operator dispatch through the shared
  availability gate, 3-ary fallbackMember with the evidence capsule,
  hook effects propagate, typeMethod fallthrough narrowed. **V3
  (private members — the flip) landed 2026-08**: `private(...)` /
  reserved `readonly(...)` combinators → descriptor attributes;
  kernel mediation with dispatch-planted privilege layers (the D42
  possession test on the C2 chain); private symbols type-local (draw
  denial, no propagation); destructuring/printer/conformance closed
  per V-R6; reflection names-free/accessor-gated per V-R7. **V4
  (evidence hardening + release) landed 2026-08 — ARC COMPLETE, plan
  closed**: forgery E live (last D21 skeleton retired — unexported
  writer refused through dot access, flat injection, and the wire;
  the ocap discipline is language-enforced), capsule
  redaction/non-fabrication in the boundary battery, D41 stages-3–4
  confluence harness, design docs synced (structures.md,
  type-system.md §3, modules.md, language-reference), D41–D43 marked
  EXECUTED in the register. Riders with named owners: keyword syntax
  B-043, readonly B-046, sync/async B-047, internal/protected
  reserved (V-R3), downcast refusal (C3.2 deferred list). Website
  visibility example: owner decision at the arc gate
- [x] **B-028** · L0 · Completion effects & futures — COMPLETE 2026-08
  (plan `completion-effects.md` closed; CE-R1–CE-R8 ratified; F1
  substrate PR #24, F2 typed futures PR #25, F3 div flip PR #26, F4
  guarded projection + release). `div` rides the effect calculus with
  D34 tiers verdict-visible; `Future[T]` typed with both boundary
  seams; `is_resolved` under `sched` with per-source liveness axioms;
  D32 guard live end-to-end (tri-state construction, guarded
  projection with error-propagating failure arm, invariant div gate,
  arrival-order confluence via completion replacement + deferring io).
  D16/D31–D34 EXECUTED in the register; structures.md §10 stamped.
  Riders with named owners: sync/async modifiers B-047; algebraic
  effects B-048; resource budgets/`ResourceExhausted` D35 (deferred by
  its own terms); severity config + `total`-by-default flip B-018;
  `select`/cancellation/timers — mint at need; `Future` in interface
  conformance S5/B-050; precompile PE-inlining cutoff for divergent
  non-same-arg recursion (`loop(n+1)` ≈ 43s/compile measured at F4) —
  B-018's analyzer-rework bundle or mint at next totality-perf pass;
  nested-slot completion replacement (recorded §10 residue)
- [x] **B-029** · L2 · `[reval]` PCP protocol design revalidation →
  `pcp.md` in `docs/book/standard/`: schemas, multi-prover authorship,
  trivial-pass prevention, hints, catalog (H5), budgets/escalation (H7),
  benchmark methodology (source:
  `docs/plans/archive/phase-h-plan.md`; shipping shape `src/pcp.ts`)
  **CLOSED 2026-11-17, dissolved by "A proposer answers with only the missing value", with "Open obligations are listed for any proposer"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-030** · L2 · M3 sweep: disposition every remaining `TBD` in
  `V1-INVENTORY.md`; re-verify canaries (provable.alg theorems, bench
  corpus, stdlib effects tags)
  **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-031** · L2 · docs: revise `docs/book/proving-in-allegro.md` to the
  v2 surface (it is the PCP LLM worker's system primer — must track the
  shipping kernel); re-baseline `bench/`. Landed 2026-08 at the
  Tranche A closeout (primer verified current against the v2 kernel
  with an end-to-end smoke of its own examples; `bench/` re-baselined
  — see CHANGELOG "Tranche A docs closeout"); the primer was further
  audited publicly and gained the E3/E4 laws+gate section at B-091
  slice 2. This entry sat unchecked by oversight — closed at the
  2026-08 backlog groom

## Banded tail (not yet sequenced)

### L1 — extension substrate (M2)

- [x] **B-032** · Grammar extension Phase 8: per-scope `use X in { block }`,
  single-pass `use` with mid-parse expressions, parse-time builder lambdas
  (parser/evaluator reentry); fold in the never-shipped Phase 6 ideas
  (`combine`/`override`/`without`, restricted-`use` whitelist — archive:
  dappled-cascading-cantor)
  **CLOSED 2026-11-17, dissolved by "A text can change the grammar it is read in", with "A grammar change reaches to the end of its block" and "Grammars combine without regard to order"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-033** · Grammar 2 Phase 7+: indent-engine extensions, full GLL
  left recursion, precedence analyzer, remaining stratified-grammar
  migration
  **CLOSED 2026-11-17, dissolved by "Any parsing algorithm will do that meets five conditions"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-034** · Alt-order de-significance + label-directed tree-builder
  (the §2 corrections in `docs/book/extension/grammar.md`) — the parser
  design discussion track
  **CLOSED 2026-11-17, dissolved by "Any parsing algorithm will do that meets five conditions", with "Every notation stands for an expression"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-035** · Earley parser retirement in favor of `grammar2_*`
  **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-036** · Parse error recovery (`@error` productions + `@sync`)
  **CLOSED 2026-11-17, dissolved by "Parse failure reporting and recovery"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-037** · Embeddable grammars (different parser mid-file/per-module)
  **CLOSED 2026-11-17, dissolved by "A text can change the grammar it is read in", with "A grammar change reaches to the end of its block"**, by the maintainer's ruling of 2026-11-17: the parser engine does not change; the grammar it uses to parse a text may change per module or mid-file. The record `docs/records/rebuild/backlog-under-the-freeze.md` had classed it still needed by the kernel stream.
- [x] **B-038** · `modules.md` loading contract (the L1 half of the module
  split); circular-dependency policy
  **CLOSED 2026-11-17, dissolved by "The loader reaches files through a capability", with "A module is an extension that arrives as a file"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-039** · Mid-statement grammar switching (low priority)
  **CLOSED 2026-11-17, dissolved by "A text can change the grammar it is read in"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

### L2 — Standard (M3)

- [ ] **B-040** · Qualified import (`import math.round`); re-exports
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Reaching a member" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-041** · Collections: Map/Set as typed generic structures;
  persistent representations (S4)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Types as values" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-042** · Scalar type builder (`Scalar(bitLength)`) + packed Bits
  structures (S4)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Types as values" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-043** · User-defined type declaration syntax (sugar for
  extend/where/distinct/interface — deferred until API patterns settle)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "The surface language" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-044** · Error handling surface (try/catch or channel-consuming
  equivalent — design with S6 error-channel removal rules)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "The surface language" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-045** · Regular expressions (stdlib + literal syntax)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "The surface language" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-046** · Configurable mutability: linear types, transient
  mutation, transient→immutable finalization (structures.md §13)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Values" of `docs/plans/book-pass-inventory.md`.
- [x] **B-047** · Sync/async type modifiers (async-by-default + `sync`
  hint — revisit under completion effects)
  **CLOSED 2026-11-17, dissolved by "A missing value is a cell that is filled once", with "Effects on one capability keep their order"**, by the maintainer's ruling of 2026-11-17. The record `docs/records/rebuild/backlog-under-the-freeze.md` had classed it still needed by the kernel stream, before the second decision was ruled.
- [ ] **B-048** · Algebraic effects (`perform`/`handle`/`resume`; needs
  continuations — see B-072)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Effects" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-049** · Patterns as boolean expressions with unification
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Contracts" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-050** · Variance + type constraints (`where T: Comparable`) —
  absorbed conceptually by knowledge-on-type-values (S5); surface design
  remains
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Types as values" of `docs/plans/book-pass-inventory.md`.
- **See also B-180** (recursion handling under partial evaluation), filed after B-179: a review of the inline cutoff and of the unfolding of recursive calls; B-100 (soundness review of the cutoff) holds the soundness thread.

### L2 — provability capability (M4)

- [ ] **B-051** · `[reval]` Roadmap remainder revalidation: D2 parametric
  capabilities, D3 information flow, D4 behavioral budgets, D5 declared
  intent (source: `docs/plans/archive/crystal-proving-curry.md`) —
  revalidate against v2 before scheduling
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Effects" of `docs/plans/book-pass-inventory.md`.
- [x] **B-052** · F6 Lean export: proof terms → Lean, refinements →
  subtypes, verified-substrate `Allegro.lean` → `proofs.md` in
  `docs/book/standard/` (source:
  `docs/plans/archive/phase-f-plan.md` §F6)
  **CLOSED 2026-11-17, dissolved by "A decided claim can be translated into a proof an outside checker accepts"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [ ] **B-053** · Phase G expansion: provable stdlib rewrite (sort/search
  + algebraic theorems on map/filter/reduce)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Claims and proofs" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-054** · PCP H5 proof catalog (`proofs.json` per project).
  v1 implementation preserved at branch `archive/v1-references`
  (parent 0546daa, `allegro catalog`) — pre-rework, reference only
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-055** · PCP H6 multi-strategy parallel prover orchestration
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-056** · PCP H7 effort budgets, escalation, reproducibility
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-057** · Phase C polish. **Scope SETTLED at B-014 (2026-08,
  CT-R gate passed)** — `docs/book/standard/contracts.md` §10:
  (a) relocate an UNDISCHARGED `requires` check to the call site, which
  also supplies the call-site origin missing from counterexamples
  (CT-R1 — discharge itself is already call-site-sensitive via PE, so
  this is codegen + diagnostics, not semantics); (b) relational
  predicates (`a < b`) so a two-binding condition narrows rather than
  merely checking; (c) an `assumes` trust-boundary form minted against
  D34's admitted tier with mandatory ledger visibility (CT-R3);
  (d) contracts in the verdict / `obligations` / assumption ledger — an
  undischarged `requires` is a pending obligation and today reaches
  `inspect` only (CT-R6); (e) `ensures` referencing params, not just `_`
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Contracts" of `docs/plans/book-pass-inventory.md`.
- [x] **B-101** · Predicate-carrier residue cleanup (filed at B-014,
  CT-R5 — **lane D**, touches `src/refinements.ts`): retire the legacy
  single-`domain` component now that predicate sets are the carrier
  (`domainOf`/`predicatesOf` still dual-read it — this was the v1 Phase-C
  Chunk-1 task 6 that never landed); drop or give a producer to the
  `type-invariant` predicate source, reserved and writerless since
  invariants became refinements (D45/C6.1b); retire the `assume_invariant`
  primitive, which has no grammar sugar, no caller anywhere in the tree,
  and attaches a fact without recording it (CT-R3). Unblocked — CT-R3
  and CT-R5 ratified 2026-08. Rides any pass already in
  `refinements.ts`/`primitives.ts`; the physical move of predicate
  storage under the `knowledge` channel remains C4's. Note for the lane
  table: this is **lane D** work, so it queues behind the Standard
  band's serial ordering rather than riding lane A
  **CLOSED 2026-11-17, dissolved by "An assumption is always on the record"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-058** · Per-project notification-severity config (kind →
  severity remap; substrate shipped in v1) — **SUPERSEDED by B-099**
  (2026-08). Same surface, described twice: B-099 was minted during the
  B-018 close-out without checking whether the item already existed.
  B-099 keeps the work because the ratified design docs point at it
  (`totality.md` §5/§8, decision register T-R2); this row stays as the
  pointer rather than being deleted, since IDs never change meaning

### T-build (M6)

- [ ] **B-059** · Project root file (structure, phases, deps)
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Configuration" of `docs/plans/book-pass-inventory.md`.
- [x] **B-060** · CLI modes: `allegro build` / `allegro test` (run/verify/
  prove/propose/inspect/obligations exist)
  **CLOSED 2026-11-17, dissolved by "A command is a configuration"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-061** · Multi-phase build pipeline: design (per-layer
  capabilities per 2026-07 ruling) then implementation; phase-gate checks
  **CLOSED 2026-11-17, dissolved by "A phase hands its residual to the next", with "Phases are configuration"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-062** · Typed phase-resource declarations (successor to retired
  `ctx_use` — design with B-013)
  **CLOSED 2026-11-17, dissolved by "A module is a function of its capabilities, inputs and imports"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [ ] **B-063** · Tree shaking via partial evaluation
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Saved programs and export" of `docs/plans/book-pass-inventory.md`.
- **See also B-181** (the hard-coded precompile and compile-time phases), filed after B-179: the evaluator and the runtime fix two phases, where B-061 designs a configurable pipeline.

### T-tooling (M7)

- [ ] **B-064** · Execution tracing + step-through debugging
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-065** · REPL improvements (multi-line, error display, completion)
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/plans/book-pass-inventory.md`.
- **See also B-175** (the tooling chapter's findings), filed after B-172: eleven defects in the CLI and its documentation, among them the REPL's missing continuation (B-065 owns that fix).
- [ ] **B-066** · Expression-graph processing (query/transform/rewrite)
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-067** · LSP / IDE integration
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-068** · Review UX (v1 "Phase J"): semantic summary as the primary
  reviewable artifact, drill-down to code
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/plans/book-pass-inventory.md`.
- [x] **B-069** · CLAUDE.md slimming completion (history → CHANGELOG;
  session contract only). Landed 2026-08 at B-095 chunk 3: v1-era
  history migrated to CHANGELOG, CLAUDE.md reduced to the K-002
  bootstrap (commands, invariants, pointers). This entry sat
  unchecked by oversight — closed at the 2026-08 backlog groom
- [x] **B-087** · Totality-analyzer performance: the Stage 2/3 termination
  tests cost ~200s of the suite (one 84s .alg file; a single factorial
  check 42s — profile from the 2026-07 suite-cost pass). Production-code
  change — needs its own verified chunk; also the natural moment for the
  B-018 severity reconciliation if the analyzer is being reworked anyway.
  **2026-08 (B-028 F1) — suspect REFUTED by measurement**: the
  `exhTypeLookup` memo landed (correct, and a prerequisite for div
  inference) but A/B shows ~2% on the 65s decreases demo — the
  per-call-site refinement re-evaluation was NOT the hotspot. The
  remaining cost needs a real profile (likely the demos' own deep
  recursive evaluation, or analyzer work off this lookup path).
  **2026-08 — T-R6 EXECUTED and broadened** (suite-performance pass):
  the cutoff shipped, and the ratified `undischarged`-only scope proved
  too narrow — it exempted precisely the functions PROVEN total, so
  `factorial(n: NonNeg)` cost 71.1s to compile (plus a spurious
  `precompile-type-error`) while the same function over bare `Int` took
  0.1s. Termination discharge was the wrong predicate: a recursive call
  with unresolved args cannot converge regardless. Broadened to CYCLE
  MEMBERSHIP with maintainer ratification; `analyzeDivergence` now
  reports `recursiveBindings`, and the cutoff is installed BEFORE
  precompile (which is where the speculation happens — a cutoff
  installed after it changed nothing). Suite 1015s → 324s.
  **Still open here**: the remaining profile. The top costs are now the
  boundary generated-program walk (27s) and the `.alg` units/dimensions
  files (12–14s each) — no longer totality analysis, so the item's
  original premise is spent and it needs re-scoping against the new
  profile rather than more guessing.
  **CLOSED 2026-11-01, superseded by B-159** (precompile of recursive
  definitions), under ruling RR4 of `docs/plans/recursive-precompile.md`:
  the termination analysis costs under 1 ms; its "remaining cost" was
  the cutoff miss, which B-159 removed (plan §2.5)

### T-host

- [ ] **B-070** · Browser runtime packaging (core is browser-compatible)
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "The launchers we ship" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-071** · Async I/O capabilities: filesystem, networking, process,
  WebSocket, timers (env-provided, effect-labeled)
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "The launchers we ship" of `docs/plans/book-pass-inventory.md`.
- **See also B-176** (the host chapter's findings), filed after B-175: five defects in the web bundle, the sandbox and the host rules, among them a web bundle that fails to load in a browser (B-070 packages the browser runtime).

### T-backend (M8)

- [x] **B-072** · Code generation: expression graph → JS first;
  continuations decision feeds B-048/B-073 (v1 "Phase I" — revalidate
  against v2 graph shapes; Grammar 2 "Phase 9" emitter folds in here).
  v1 Phase-I substrate + plan preserved at branch
  `archive/v1-references` (parent c553710) — pre-rework, reference only.
  Sequencing rationale (maintainer, recorded 2026-06): codegen sits
  after the safety machinery deliberately, so emission can be
  aggressive without forfeiting invariant/effect information
  **CLOSED 2026-11-17, dissolved by "A target platform is a model, and export is a transformation into it"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

### T-perf

- [x] **B-073** · Continuation-based TCO (Stage 2)
  **CLOSED 2026-11-17, dissolved by "Tail calls by sentinel and loop"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-074** · Memoization as opt-in Standard feature (re-decide after
  Phase 4 representation data)
  **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-075** · Parser constants / tokenizer layer if 1–2k-line corpus
  demands (benchmark first) — the corpus exists since B-151 (the
  planning pilot): `lib/planning.alg` is 1,233 lines; taken up by
  **B-157** (the performance stream) below, where the tokenizer question
  is ruling R4
  **CLOSED 2026-11-17, dissolved by "Scannerless parsing"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-157** (the performance stream) · T-perf · L1 · **A library
  loads in well under a second.** **CLOSED 2026-10-29**: the outcome is
  met — the planning library's parse 68 s → 0.2 s on the gate's machine
  (the load 0.6 s), the solve demo 151 s → 5.2 s, the CI gate job 11 min
  → 7.6 min; no `// expect:` line changed; one semantics change
  ratified at P10 (an effect in a named binding runs once). Follow-ons
  filed: B-159 (precompile and termination analysis of recursive
  definitions), B-160 (Bits decoded to strings per member lookup),
  B-161 (the CLI's module loading); B-158 (in-place write through a
  library alias) open from the finding of P2 (a library loads once per
  run). Plan `docs/plans/fast-library-load.md`
  (active 2026-10-28; P1 (instrumentation and the corpus), P2 (a
  library loads once per run, closing B-155 (library load per module)),
  P3 (numeric memo keys), P4 (fewer and cheaper entries),
  P5 (dependency-tracked invalidation),
  P7 (the ladder without left recursion) and P10 (a binding evaluated
  once, closing B-153 (re-evaluation per reference)) landed; P8 (measure
  and the scanner) measured and not taken, P9 (cached parse artifacts)
  not taken). Measured: the planning
  library loads in 68 s, 87% of it in the grammar-2 engine and 68% of
  the parse in the memo table (key strings, lookups, invalidation,
  garbage); evaluation under a second; 1.1 ms per character, linear.
  The stream takes the engine's memo costs (numeric keys, cheaper
  entries, invalidation by generation), then loads a library once per
  run (B-155 (library load per module)), then decides on B-075's
  tokenizer and on cached parse artifacts with the numbers in hand;
  B-153 (re-evaluation per reference) is sequenced last or handed to
  the kernel-semantics stream. Oracle: deterministic engine counts
  ratcheted by `npm run lint:load`, wall clock reported by `npm run
  bench:load`, every `// expect:` pin unchanged. The first candidate
  for autonomous delivery (lane P in the lane table). **Blocked-by**:
  nothing.
  **Pointer**: `src/grammar2/engine.ts` (`memoKey`, `bucketAt`,
  `memoSet`, `clearDependents`, `invalidateAtPos`),
  `src/grammar2/base-grammar.ts` (`ladderLevels`), `src/test/alg-files.ts`
  (`libExtensions`), `docs/plans/fast-library-load.md`
  - **Progress.** P2 (a library loads once per run, 2026-10-28): one
    library cache per process in `src/modules.ts`, keyed by path and
    content and shared by the CLI's loaders and the test harness; the
    file runner finds its imports by `scanImports` instead of a second
    parse. The solve demo runs in 95.6 s, down from 180.5 s, with 5
    parses instead of 9; the gate 917 s, down from 1,056 s. Load-ratchet counts
    unchanged. B-155 closed. Next: P3 (numeric memo keys).
  - **Progress.** P3 (numeric memo keys, 2026-10-28): the memo key is one
    small integer, a rule id (non-terminals interned by name) and an
    indent-stack id from a trie of interned stacks; no string is built
    per lookup. The planning parse runs in 30 to 33 s, down from 64 to
    71 s; the gate 737.6 s, down from 902.7 s. Every load-ratchet count
    identical. `clearPos` is now the largest cost (23.7%). Next: P4
    (fewer and cheaper entries).
  - **Progress.** P4 (fewer and cheaper entries, 2026-10-28): a failed
    match attempt allocates less and hashes less. `matchRule` holds the
    position's bucket for the attempt, so a memo write is one hash
    operation; a failure no longer builds an array for the
    farthest-advance record; a terminal or sequence allocates nothing
    before it matches. The planning parse runs in 27 to 31 s, down from
    31 to 33 s; the gate unchanged within noise (789.2 s against
    774.6 s). Every
    load-ratchet count identical, memo writes included.
    Next: P5 (invalidation by generation), which also owns the bucket
    churn that is now most of `memoSet`'s cost.
  - **Progress.** P5 (dependency-tracked invalidation, 2026-10-29): a
    left-recursion growth round removes only the memo entries at the
    position that read a growing seed, directly or through another such
    entry, instead of every entry there; the soundness argument is in
    `docs/book/extension/grammar.md` §1. Planning: match attempts −68%,
    memo writes −86%, invalidation entries −83%, growth iterations
    identical; the parse runs in 3.2 to 3.5 s against 14.5 to 14.9 s in
    the same sandbox; the gate 309.4 s against 343.7 s. Parse trees
    identical over all 68 `tests/` and `demos/` files. The final memo
    size rises 4 to 10% and is now reported by `npm run lint:load`, not
    gated. Next: P6 (the decision point).
  - **Progress.** P6 (the decision point, 2026-10-29): decision
    requested of the maintainer, recorded in the plan's §7. The planning
    parse is 3.84 s on the gate's machine, from 68 s (about 18×); the
    remaining attempts are the expression precedence ladder (31%, and
    every growth iteration) and whitespace (13%). Recommended order:
    first the expression ladder without left recursion (the plan's new
    move M8 (the ladder)), then a second measurement and the scanner
    ruling R4 (the tokenizer question), then cached parse artifacts
    (move M7 (cached parse artifacts)), then B-153 (re-evaluation per
    reference).
  - **Progress.** P7 (the ladder without left recursion, 2026-10-29),
    after the maintainer ratified P7–P10 (plan §6 R5): each precedence
    level is still specified left-recursively, and `ladderLevels` runs
    it as `tighter (op tighter)*`, for user operators too; the tree
    builder's `foldLadders` restores the left-nested nodes, so built
    programs, outputs and the folded parse trees are identical over all
    68 `tests/` and `demos/` files. Planning: match attempts −98%, memo
    writes −96%, invalidation entries and growth iterations to zero; the
    parse runs in 0.13 s against 3.5 s, under the plan's 1 s target; the
    gate 313.2 s against 322.8 s. Next: P8 (measure and the
    scanner).
  - **Progress.** P8 and P9 (2026-10-29), decided by the orchestrating
    agent on the plan's text and R4 (the tokenizer question): after P7
    the planning parse is 0.2 s and whitespace 11% of its attempts, so
    the scanner layer is not built now (a recorded option) and cached
    parse artifacts are not needed. P10 (a binding evaluated once,
    2026-10-29): `ALLEGRO_EVAL_STATS=1` measures the evaluator; the
    re-evaluation was the precompile pass, which evaluated every binding
    in a context holding expressions. It now evaluates function
    definitions only, and each value binding at most once. The solve
    demo: binding evaluations 455 to 91, `evaluate` calls 13.6 M to
    10.0 M, 6.4 s to 5.2 s; `demos/rung3/02-solve.alg` 4.0 s to 2.3 s.
    Outputs identical over the 68 corpus files. B-153 closed. The
    stream's chunk sequence is complete.

### T-bootstrap (M9)

- [x] **B-076** · Self-hosted parser (standard parser re-expressed via L3
  parser generator per 2026-07 ruling)
  **CLOSED 2026-11-17, dissolved by "The platform's parser engine ships already built"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-077** · Self-hosted type system / module system
  **CLOSED 2026-11-17, dissolved by "Everything above the kernel is an extension, and there is one way to extend"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

### T-ecosystem (M10)

- [ ] **B-078** · Module versioning + compatibility; dependency
  resolution; registry
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Saved programs and export" of `docs/plans/book-pass-inventory.md`.

### Track R — public release

- [x] **B-090** · Release positioning: `release-track.md` plan (three-move
  cohesion frame, differentiator map D1–D7 with claims register, demo
  ladder rungs 1–4, derivation order) + VISION §1a/§5 amendment
  (substrate/surfaces terminology, principle 17 claims discipline —
  Tier 0, dedicated commit). R-R1–R-R5 all ratified 2026-08 (rung-2
  domain: units-of-measure physics)
- [x] **B-091** · `[stage: live]` Rung 1 release package: curated demo scripts +
  sandbox walkthroughs (theorem → break → counterexample → prove loop;
  effects refusal; laws + admitted tier), assumption-ledger roll-up
  view in `inspect`/Verdict (the D2 polish item), getting-started +
  language tour for outsiders, `proving-in-allegro.md` public audit,
  website refresh derived from the messaging skeleton, README/npm/
  versioning mechanics. Gate: every public claim at
  `delivered`/`demoable` in the register. **Slice 1 landed 2026-08**:
  messaging skeleton (`docs/messaging.md`), rung-1 demo package
  (`demos/rung1/` — suite-validated scripts + captured transcripts +
  prover-loop walkthrough), landing-page refresh (hero/three moves,
  Laws + Prover Loop sections, `&` migration; deploy pending
  maintainer). **Slice 2 landed 2026-08**: D2 assumption-ledger
  roll-up (transitive proof backing sets + Verdict ledger block +
  inspect rests-on; D2 register row → delivered); theorem-dropped-
  under-fragment-grammar soundness fix + regressions; sandbox
  walkthrough presets (both copies); `docs/book/getting-started.md`;
  `proving-in-allegro.md` E3/E4 laws+gate section. **Slice 3 (close-
  out) landed 2026-08**: README.md (repo front page from the
  skeleton), package.json metadata (0.1.0, CC0-1.0, private,
  description), web/website sandbox unified (deployed copy gets the
  async streaming runtime; only intended deltas = script path + docs
  nav link), full 36-example public sweep run — surfaced and fixed
  two expression-position generic gaps (bare `x instanceof Array`
  auto-applies Any; `Array[Int]` as an expression applies via a
  GenericType `get` member) with regressions. B-091 COMPLETE except
  the maintainer's manual deploy.sh pass
- [x] **B-092** · `[stage: merged]` Rung 2 flagship provable DSL (the seriousness proof):
  units-of-measure physics (R-R4 ratified). **Brief composed 2026-08**
  (`docs/plans/units-dsl.md`): dimensions as structural data +
  named-dimension REFINEMENTS over one Quantity record (U-R1 —
  pre-validated by entry test on the unmodified substrate),
  number-anchored literal sugar, laws at honest tiers with the
  admitted-ledger as demo content, chunks U1–U4. U-R1–U-R5 awaiting
  ratification 2026-08 (as recommended). **U1 landed 2026-08**:
  lib/units.alg + user-type operator-dispatch kernel fix +
  suite-registered demo. **U2 landed 2026-08**: quantity literal
  grammar (number-anchored, hws same-line) + two grammar-kernel
  refinements (explicit-ws interleave override; expr_form front
  splice). **U3 landed 2026-08**: Equatable draw + honest-pending
  laws + PE-tier physics theorems + the E4 gate/ledger over quantities
  in domain vocabulary. **U4 landed 2026-08 — B-092 CLOSED**:
  demos/rung2 (3 suite-validated scenes + transcripts), landing-page
  Units DSL section + sandbox preset (both copies), web lib registry
  synced from disk via scripts/sync-web-libs.ts (fixed: sandbox pages
  had NO lib registrations — B-091 presets using `use` would have
  failed on the deployed site), D4 register row → delivered,
  37-example site sweep clean. Residue routed: B-081 (refinement-
  failure domain detail), B-089 (record-domain law sampling flips the
  DSL's pending laws with zero DSL changes)
- [x] **B-093** · Rung 3 Vivace pilot packaging: when the B-079/B-080
  pilot exists, derive the public story (stakeholder-readable failures,
  solution finding over one domain model); re-grade the claims register;
  rung 4 remains internal direction until then
  - **Progress.** Slice 1 (2026-10-27, stage E1 of B-151 (the planning
    pilot)): `demos/rung3/`
    (two scenes suite-validated via `// expect:`, halt transcripts,
    README); the claims register re-graded (`docs/plans/release-track.md`
    D6: model authoring + solution finding → demoable; units as
    refinements → delivered; §8 "rung 3 landed"); `docs/messaging.md`
    rung-3 story, claim row with receipts, the not-claimed line; README
    and getting-started tour entries.
  - **Progress. Slice 2 (2026-11-06, stage E2 of B-151)**: the website
    loop. The browser load time first: `use planning` plus the landing
    sandbox's plan runs in 0.62 to 0.73 s in the web bundle loaded in a
    `node:vm` context (three runs), against the 40 s on node this item
    once recorded (B-153 (re-evaluation per reference) and B-155
    (library load per module) since fixed). `totality` and `planning` in
    `scripts/sync-web-libs.ts`'s registry; `web/allegro-web.ts` resolves
    a registered library's own `use` header through the registry; the
    landing section "A domain model the kernel checks and searches" in
    `website/index.html` (sandbox, captured halt, what the rung does not
    show) and the sandbox preset in both sandbox pages; the suite runs
    the plan in the bundle and pins it. Two blockers fixed on the way:
    B-176 (the host chapter's findings) items 1 and 2. Nothing remains
    but the owner-run deploy (`deploy.sh`), which is the maintainer's;
    the item is closed on that understanding.
- **See also B-177** (the demo ladder chapter's findings), filed after B-176: eight defects in the demos, their documentation and their pins, among them a rung 2 break-it comment that does not reproduce its transcript (B-093 packages rung 3).

### Track M — methodology (2026-08)

- [x] **B-095** · Methodology adoption (majodali/methodology v1.0.0) —
  plan `docs/plans/methodology-adoption.md` (the first resident of the
  new K-007 plan home). **Chunk 1 drafted 2026-08**:
  `docs/classification.md` (C2 / S0 / language-tool-platform /
  static-site, pinned 1.0.0, Workflow `in-dev → merged → live` +
  stage-reference convention, Article-7 transition designations on
  CLAUDE.md, docs/plans, .claude/memory, BACKLOG location, missing
  decision register) + Binding block in CLAUDE.md. **Gate passed
  2026-08**: C2 + convention + B-091 live confirmed; drafted DEV-1
  removed — W-006 adopted in full (single-use outcome-named branches
  from the next deliverable). **Chunk 2 drafted 2026-08** (branch
  `decision-register`, the first W-006 single-use branch):
  `docs/decisions.md` — K-004 register indexing D1–D47, E-R1–E-R6,
  U-R1–U-R5, R-R1–R-R5 + chunk/standing rulings under original IDs
  (no renumbering; K-004 status vocabulary; D48+ continues here);
  two stale ruling-status passages refreshed in sources during the
  sweep (structures.md C7.2, release-track §7 R-R3–5). **Chunk 2 gate
  passed 2026-08** (owner sampled for fidelity; PR #4). **Chunk 3
  landed 2026-08** in five per-move-reviewed PRs (#6–#9 + this one):
  plans tree → `docs/plans/` with K-007 statuses; memory audit
  (retargets, 13 stubs deleted, A6 banner); promotions (v1-era
  history → CHANGELOG; core-types/modules/implementation-map/
  language-reference docs); CLAUDE.md → 135-line K-002 bootstrap;
  Backlog → `docs/backlog.md` (this move). All four Article-7
  transition designations resolved. **Chunk 4 landed 2026-08 (arc
  CLOSED)**: PR template (practice D2), transition section emptied,
  form audit PASS across the applicable rule corpus (recorded in the
  plan), coordination drafts for the methodology repo (portfolio row,
  practices §5 census corrections — delivery is an owner action or a
  methodology-repo PR on request), risk register consciously NOT
  seeded (K-005). Plan closed → this entry
- [x] **B-096** · T-tooling · Deployed-version verification (owner,
  chunk-1 gate). Landed 2026-08: `deploy.sh` stamps
  `website/version.json` (commit / branch / deployedAt / dirty;
  gitignored, generated per deploy) and `npm run check-deployed`
  (`scripts/check-deployed.ts`) fetches it from the live site and
  compares to origin/main — current / stale-by-N / mismatch /
  unverifiable verdicts, only a clean 404 read as "predates the
  stamp"; pure verdict logic unit-tested (7 tests, no network in the
  suite). `[stage: live]` designations are auditable once the owner's
  NEXT deploy publishes the first stamp. Feeds Article 11 tooling
- [x] **B-165** (merge-on-green recorded as a deviation) · Track M ·
  **Merge-on-green is deviation D-2.** LANDED 2026-10-30 (chunk S1 (the
  deviation record) of `docs/plans/parallel-streams.md`): D-2 in
  `docs/classification.md`
  with its four conditions and its retirement condition; the lane
  table's merge-policy paragraph; the Tier-0 contradiction in
  `docs/book/process.md` §3 surfaced with proposed text (plan §5) for a
  dedicated PR on sign-off. **Pointer**: `docs/classification.md`
  §Deviation register; `docs/plans/parallel-streams.md` §4, §5
- [x] **B-166** (the stream-plan document type) · Track M · T-docs ·
  **A stream runs from a stream plan.** LANDED 2026-10-30 (chunk S2 (the
  stream-plan type) of `docs/plans/parallel-streams.md`): the header
  (front matter: lane,
  oracle commands, merge policy, chunk list, reserved backlog ids,
  optional boundary), the template `docs/plans/stream-plan-template.md`,
  the reader and check `scripts/stream-plan.ts` (`npm run lint:streams`,
  in the suite, probed against a known-bad header), the type named in
  `docs/documentation-census.md` §1, `docs/plans/fast-library-load.md`
  and the arc's own plan as the first instances. The header is the brief
  a coordinating service hands a session, and the reserved ids end the
  B-101 collision between lanes.
  **Pointer**: `docs/plans/parallel-streams.md` §2, §4
- [x] **B-162** (conflict-free status documents) · Track M · T-docs ·
  **Two streams land without a conflict in the status documents.**
  LANDED 2026-10-30 (chunk S3 (the status documents) of
  `docs/plans/parallel-streams.md`): the changelog sectioned per stream
  with the pre-stream entries under `## Stream S` and the record frozen;
  "Status documents under streams" above, the same rule in `CLAUDE.md`
  and the stream-plan template. As planned:
  `docs/CHANGELOG.md` restructured with a section per stream, each
  stream appending under its own heading; a stream's backlog edits
  stay inside its own items and its lane row; rebase onto main before
  every merge. Chunk S3 (the status documents). Later the coordinating
  service appends the
  changelog entry at merge from the PR's "What changed" part.
  **Blocked-by**: B-166. **Pointer**: `docs/plans/parallel-streams.md`
  §2, §3 item 1
- [x] **B-163** (the lane manifest and its check) · Track M · T-tooling
  · **A PR's diff stays inside its lane, checked.** LANDED 2026-10-30
  (chunk S4 (the lane manifest) of `docs/plans/parallel-streams.md`):
  `scripts/analyze/lanes.json` (the lane table as data, shared status
  documents exempt), `scripts/analyze/lane-lint.ts` (`npm run
  lint:lanes`: the lane from the PR title's backlog id through the
  stream plans' headers, the plan's `boundary` narrowing it; an
  unreserved id is unstreamed and reported, not checked), the CI step
  on pull requests diffing the merge commit against its first parent,
  the manifest consistency check in the suite, probed against a
  known-bad file list. As planned: the lane manifest
  `scripts/analyze/lanes.json` (file globs per lane) and
  `npm run lint:lanes`, run in CI on pull requests, with the shared
  status documents exempt; probed against a known-bad diff before it is
  trusted. Later the coordinating service reads the manifest at
  dispatch and refuses an overlapping stream. Chunk S4 (the lane
  manifest). **Blocked-by**:
  B-162. **Pointer**: `docs/plans/parallel-streams.md` §2, §3 item 2
- [x] **B-164** (ratchet baselines under concurrent merges) · Track M ·
  T-tooling · **A merge never pairs one stream's lowered baseline with
  another's new count.** LANDED 2026-10-30 (chunk S5 (the ratchet
  baselines) of `docs/plans/parallel-streams.md`, which closes the arc):
  the rule in `CLAUDE.md`'s invariant list and in "Status documents
  under streams" above; the owner's branch-protection setting still to
  record in `docs/classification.md` once flipped. As planned: the rule
  that a baseline lowers only in a
  follow-up commit after rebase, in `CLAUDE.md`'s invariant list; the
  owner's branch-protection rule that a branch is up to date with main
  before merge, recorded in `docs/classification.md` once flipped
  (flipped and recorded 2026-10-30, with B-167 (lane K for kernel
  hygiene)).
  Later a serialized merge queue makes the rule redundant. Chunk S5
  (the ratchet baselines).
  **Blocked-by**: B-163. **Pointer**: `docs/plans/parallel-streams.md`
  §2, §3 item 3
- [x] **B-167** (lane K for kernel hygiene) · Track M · L0 · **The
  kernel-hygiene band has its own lane.** LANDED 2026-10-30, unstreamed
  (lane S's rules, after the pre-stream arc closed): row K in the lane
  table above and its entry in `scripts/analyze/lanes.json`, so a
  kernel-hygiene stream and an L2-semantics stream can run
  concurrently; the overlap with D (the evaluator, the primitives, the
  type files) is taken under the P rule. Asked by the maintainer at the
  S5 gate; the band is the backlog report's "L0 Allegretto, kernel
  hygiene (M1 residue)". Also records the owner's branch-protection
  setting in `docs/classification.md`. **Pointer**: this table;
  `scripts/analyze/lanes.json`; `docs/classification.md` §Repository
  settings
- [x] **B-173** (the book writes IR first) · Track M · T-docs ·
  T-tooling · **W-009 adopted for the book's new chapters.** LANDED
  2026-10-30 (lane S, unstreamed; the prerequisite of stream A's first
  chapter): the adoption declared in `docs/classification.md` §Rules
  adopted by declaration with the owner's designations (the evaluator
  chapter normative, the four others IR-only for now, a fresh Haiku
  stranger per round, bulk ratification of as-implemented claims at
  the chapter PR); the definition site declared as the chapter anchor;
  `npm run lint:ir` (`scripts/ir-lint.ts`) running `mtool ir check`
  from a methodology-tools checkout over every `*.ir.md`, in the suite
  and in CI (which clones the tool), probed against a known-bad IR; the
  bare-identifier lint skipping `*.ir.md` and `*.review.md`. Asked by
  the maintainer 2026-10-30. **Pointer**: `docs/classification.md`;
  `scripts/ir-lint.ts`; `book-chapters-now.md` under `docs/plans/`
- [ ] **B-174** (the book's existing chapters retrofitted to IR) ·
  T-docs · **Every existing chapter gains its IR.** A stream of its own
  in lane A, after stream A (B-170 (the book, Part II and III chapters
  writable now)) closes: each existing `docs/book/` chapter gets a
  `<chapter>.ir.md` beside it under W-009 as adopted in
  `docs/classification.md`, with the owner's designation per chapter
  (normative and rendered, or IR-only): the stream's plan sets the
  default and a chapter's review takes the exception (ruling R3 (the
  designation of a chapter that has no IR) of the plan).
  Filed 2026-10-30 at the maintainer's instruction when adopting W-009
  for the five new chapters. **Blocked-by**: B-170. **Pointer**:
  `docs/classification.md` §Rules adopted by declaration. Stream plan:
  `docs/plans/book-pass.md`, active since its PR #154 merged on
  2026-11-03; the stream widens this item to a one-chapter-at-a-time
  pass with restructuring, per the maintainer's instruction of
  2026-11-03.

### L3 — Vivace (M5)

- [x] **B-079** · `[reval]` Planning DSL revalidation → `planning-dsl.md`
  in `docs/book/vivace/`: outcome-DAG model, 12 conventions, rejections,
  `SoftwareRelease` example; Shape 1/2 + pilot roster proposed into
  VISION §4 (Tier 0 — propose, don't land). Source:
  `docs/plans/archive/project-1-planning-dsl-design.md`. **LANDED
  2026-10-25**: chapter `docs/book/vivace/planning-dsl.md`; plan
  `docs/plans/planning-pilot.md` (stages A–E, rulings R1–R4, the Vision
  §4 text in its §7 for the maintainer); the pilot's build is **B-151** (the planning pilot)
- [ ] **B-151** · L3 · **The planning pilot (rung 3): build the DSL,
  library first.** Plan `docs/plans/planning-pilot.md`. Stage A
  (`lib/planning.alg`: types, wiring and graph checks, estimates and
  budgets with durations from the units DSL, failure handlers; demos
  suite-pinned), stage B (the `plan NAME:` offside-rule grammar — the
  first such fragment in `lib/`; cross-file `uses`), stage C (B-081
  renderer hook, delayed by ruling until A has run), stage D (solution
  finding, defined from A's constraints), stage E (B-093 packaging).
  Rulings R1 to R4 taken as recommended 2026-10-25. Sequenced ahead of
  B-146 (knowledge propagation), B-145 (type vocabulary), B-111 (field
  versus channel) and B-136 (scope leaves `Value`) (maintainer, 2026-10-25).
  - **Progress.** A1 (2026-10-25): `lib/planning.alg` types,
    constructors, builders, queries, renderings; `tests/planning-core-demo.alg`
    suite-pinned. Substrate finding fixed on the way: `Array.length` was
    an untyped number.
  - **Progress.** A2 (2026-10-25): wiring derivation and the four graph
    checks, applied into composites and borrowed plans; `validate` (error
    value) and `WellFormedPlan` (annotation halt);
    `tests/planning-checks-demo.alg` suite-pinned. Findings: `&&`/`||`
    wrong with a call on the right (fixed); a kernel fault on one call
    shape (**B-152**, worked around; fixed 2026-10-26).
  - **Progress.** A3 (2026-10-26): typed measures (`Effort`, `Money`
    planning-local per R1; durations from `lib/units.alg` per R2), the
    rollup with retry upper bounds, the budget check at the plan and at
    composites; `tests/planning-budget-demo.alg` suite-pinned. Finding
    fixed: a local binding of an `if`/`when` whose chosen branch was a
    call held the tail-call sentinel (`src/evaluator.ts`).
  - **Progress.** A4 (2026-10-26): failures declared on nodes
    (`with_failure`), escalation as a graph property (`escalations`,
    `unhandled_failures`), handler validity (`check_handlers`), the bound
    with handlers (`rollup_bound`) verified by the budget check;
    `tests/planning-handlers-demo.alg` suite-pinned. Stage A complete.
  - **Progress.** B1 (2026-10-26): the surface, `planning_grammar` in
    `lib/planning.alg`, the first offside-rule fragment in `lib/`;
    `tests/planning-release-demo.alg` is the chapter's worked example
    verbatim. Four engine gaps closed in the chunk (layout terminals in
    user EBNF; `binding_decl` for statement forms; matched text as a
    string literal; pre-typed template literals).
  - **Progress.** B2 (2026-10-26): cross-file `uses` through `import`;
    `tests/planning-split-demo.alg` borrows `tests/lib/build_pipeline.alg`.
    Stage B complete; the primitive version of the pilot has run end to
    end.
  - **Progress.** D1 (2026-10-26): choices with options (convention
    13), templates, `solve` by enumeration with the bound as objective,
    counterexamples naming the cheapest resolution;
    `tests/planning-solve-demo.alg` suite-pinned. Two kernel findings
    fixed: a library's `when` pattern variable captured by the calling
    file's binding of the same name; a local binding's expression shared
    across its use sites leaking a tail-call sentinel.
  - **Progress.** D2 (2026-10-27): completion from a catalog (chapter
    §2.8, convention 14): the gap is the wiring or outcome finding, the
    catalog a library value, `solve_from` completes to a depth and then
    resolves; the enumeration checks the template once;
    `tests/planning-complete-demo.alg` suite-pinned. The kernel's
    residuals weighed and not taken (chapter §7). Finding filed, not
    fixed: a library is loaded once per importing module, **B-155**
    (library load per module).
  - **Progress.** C1 (2026-10-27): the refusals explain themselves.
    `well_formed` answers an error value with the plan's name and every
    finding; the kernel carries it into the `plan` statement's halt and
    every other refinement refusal (B-081 progress above). Finding filed:
    `||` does not pass an error value through, **B-156** (short-circuit
    over an error value).
  - **Progress.** E1 (2026-10-27): packaging slice 1 — `demos/rung3/`,
    the register re-graded, the messaging story and claim, README and
    getting-started (B-093 progress above). Next: E2 (the website
    loop), then C2 or D3 as a pilot plan demands, for the maintainer to
    say
  - **Progress.** E2 (2026-11-06): packaging slice 2, the website loop —
    `planning` and `totality` in the web library registry, a library's
    own `use` resolved by the browser runtime, the landing section and
    the sandbox preset, `use planning` plus the plan in 0.62 to 0.73 s
    in the vm-loaded bundle (B-093 progress above; plan §8). The deploy
    is the maintainer's. Next: C2 or D3 as a pilot plan demands, for the
    maintainer to say
  - **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Plans as outcome graphs" of `docs/plans/book-pass-inventory.md`.
- [x] **B-153** (re-evaluation per reference) · L0 · **A top-level
  binding is re-evaluated at every reference.** Landed 2026-10-29 by
  B-157 P10 (a binding evaluated once): the re-evaluation was the
  precompile pass, which evaluated every binding in a context holding
  expressions; it now evaluates function definitions only, and each
  value binding at most once (plan `docs/plans/fast-library-load.md`
  §7). Found by B-151 D1. Five bindings each referencing the
  previous (`d`, `c = …d…`, `b = …c…`, …) evaluate `d`'s expression six
  times; a plan referenced ten times by a demo is built ten times, and
  each build runs the plan's checks. Symbol resolution substitutes the
  definition's expression, not its value, and the reactive registry does
  not hand back a resolved cell's value on later references. Cost, not
  correctness, but it compounds with the 40 s parse of `lib/planning.alg`
  (the scannerless engine at about 1 ms per character) into minutes per
  demo. **Blocked-by**: nothing. **Pointer**: `src/runtime.ts`
  (`resolveSymbols`, the dependency registry);
  `docs/plans/planning-pilot.md` §8 (D1)
- [x] **B-154** (unit-name shadowing) · L2 · LANDED 2026-11-07 at PR #179
  by chunk PF4 of `docs/plans/pilot-findings.md`:
  shipped unit names resolve in the units module first, any other unit
  name in the file (ruling R2 (b)). **A binding named like a
  unit silently rebinds the quantity literals of its file.** Found by B-151 D1: `s = solve(plan)`
  made the plan's `30s backoff` read as `30 × (solve(plan))`, and the
  recursion ran unbounded instead of failing. The units DSL resolves unit
  identifiers in the consumer's scope by design (U-R2, so a file can
  define units); the failure mode is the problem. Options: a quantity
  literal whose unit resolves to a non-`Unit` value is an error in units
  vocabulary; or unit idents resolve against the units module first.
  Reserved 2026-11-06 by the stream plan `docs/plans/pilot-findings.md`
  (draft), as its chunk PF4.
  **Blocked-by**: nothing. **Pointer**: `lib/units.alg` (`units_grammar`)
- [x] **B-155** (library load per module) · L1 · **A library is loaded
  once per module that uses it.** Landed 2026-10-28 by B-157 P2 (a
  library loads once per run): one library cache per process in
  `src/modules.ts`, keyed by path and content, read by the CLI's loaders
  and the test harness alike; the file runner no longer parses its
  program twice. Found by B-151 D2. A demo that `use`s
  the planning library loads it in about 68 s; a demo that also
  `import`s a module which itself `use`s the library pays that again
  (about 138 s for `use planning` plus `import build_pipeline`, measured
  2026-10-27), since the imported module is built in its own scope with
  the library evaluated afresh. The search a demo runs costs a fraction
  of a second; the load is what a demo spends its seconds on. Cost, not
  correctness; compounds with B-153. Options: cache a loaded library's
  module object by name for the run; or share the library's bindings
  across the importing scopes. **Blocked-by**: nothing. **Pointer**:
  `src/test/alg-files.ts` (`libExtensions`), `src/index.ts` (the file
  runner's `import`), `docs/plans/planning-pilot.md` §8 (D2)
- [x] **B-156** (short-circuit over an error value) · L2 · LANDED
  2026-11-07 at PR #175 by chunk PF3 of
  `docs/plans/pilot-findings.md`, ruling R3 (a): `&&`, `||` and `!`
  return an operand carrying an error, left operand first, so `false ||
  error "why"`, `true && e`, `e || true`, `e && false` and `!e` are the
  error and a refinement predicate written `ok || error "why"` refuses
  with its reason (`tests/logical-error-demo.alg`). As filed: **`false ||
  error "x"` yields `false`, not the error value.** Found by B-151 C1:
  a refinement predicate written `ok || error "why"` refuses without
  its explanation, so a predicate explains itself with `if … else error`
  (`lib/planning.alg`, `well_formed`). `typed_or` applies the thunk on
  the right (fixed at A2) but reads its error value as a plain falsy
  operand instead of letting the error channel propagate as every
  other operator does (viral metadata, PROCESS §6); `&&` with an error
  value on the right is the same question. The maintainer asked to
  discuss (2026-10-27) before a semantics is chosen: propagate (the
  operators join the viral rule) or keep the boolean reading and
  document it. Reserved 2026-11-06 by the stream plan
  `docs/plans/pilot-findings.md` (draft), as its chunk PF3, whose
  ruling presents both. **Blocked-by**: the discussion. **Pointer**:
  `src/primitives.ts` (`typed_or`, `typed_and`), `tests/logical.alg`
- [x] **B-158** (in-place write through a library alias) · L0 · **A
  cached library value can be written in place through a top-level
  alias.** Landed 2026-10-29 under the maintainer's ruling of that day,
  the owner-module invariant (`docs/book/extension/modules.md`, "Loaded
  once per process"): member re-keying is write-once, and the divergence
  stamp and the precompile write skip library-owned functions; the
  test `module: B-158` in `src/test/modules.ts` holds it. Found by B-157 P2 (a library loads once per run). A library's
  extension is built once per process and shared by every program that
  uses it (`docs/book/extension/modules.md`, "Loaded once per process").
  A program that binds a top-level alias of a library function or type
  (`f = lib_f`) hands the shared value to two in-place writers that are
  not idempotent: the inferred-effects write at precompile
  (`precompileFunction` (precompile), with the divergence stamp in
  `evalSource` (the program pipeline)), which overwrites the function's
  effect set; and `stabilizeTypeMemberScope` (member re-keying), which
  re-keys the type's local members onto the alias's scope. The hazard
  predates P2 within one CLI run (`units` served both the `planning`
  load and the program); P2 widened it to every program in a process,
  which reaches the suite and any long-lived host. No corpus file binds
  such an alias today. Options: make the two writes idempotent;
  copy-on-alias at symbol resolution, which touches the path of
  B-153 (re-evaluation per reference); or freeze a library's values after
  load and derive instead of writing. **Blocked-by**: a maintainer ruling
  on which option. **Pointer**: `src/evaluator.ts`
  (`precompileFunction`), `src/runtime.ts` (`evalSource`: the divergence
  stamp and the `stabilizeTypeMemberScope` call), `src/types-std.ts`
  (`stabilizeTypeMemberScope`); `docs/plans/fast-library-load.md` §7
- [x] **B-159** (precompile of recursive definitions) · T-perf · L2 ·
  **The gate's floor is the precompile and termination analysis of
  recursive function definitions.** **CLOSED 2026-11-01**: the outcome
  of the plan's §1 is met, landed as PRs #131 (R1), #133 (R2), #136
  (R3) and R4's closing PR. No recursive definition in the precompile
  corpus is expanded speculatively (`inlineExpansions` 0, gated in
  `bench/load-baseline.json`); outputs, `// expect:` pins and totality
  verdicts are unchanged; the gate's work fell from 737.8 s to 34.2 s
  at R2 and 41.5 s at R3, about 95%; the termination demo 62.7 s → 0.3 s.
  Left: RR7's follow-on in B-100 (soundness review of the cutoff); B-087
  (totality-analyzer performance) closed as superseded by this item.
  **Stream P, plan
  `docs/plans/recursive-precompile.md` (filed 2026-10-30; rulings taken and chunks R1 to R4 ratified
  the same day, RR1 as option (b)).** Measured 2026-10-30: the termination analysis costs
  under 1 ms; the cost is a cutoff miss — T-R6's inline cutoff tests
  object identity and a typed function is a derived copy since B-121
  C2, so every typed recursive definition unfolds to a stack overflow
  (plan §2.5; the gate's work fell about 95% in the experiment). Found
  at the close of B-157 (the
  performance stream): after P10 the gate's longest shard (236 s) is the
  totality battery, not the planning demos — `tests/totality-termination-demo.alg`
  takes 68 s and four Phase E tests on recursive functions (`factorial`
  over `NonNeg` and `Int`, a lexicographic metric) 15 to 34 s each,
  while every planning demo in that shard takes 0.4 to 1.7 s. The cost is
  the precompile pass's speculative inlining of a recursive definition
  under the inline cutoff and the Stage 2/3 termination analysis, which
  B-087 (totality-analyzer performance) already names from the analyzer's
  side. Measure first with `ALLEGRO_EVAL_STATS=1` (inline expansions per
  binding) and a CPU profile of the demo; then a one-chunk plan with an
  oracle (outputs identical; the suite's totality verdicts unchanged;
  the shard's wall clock falls). **Blocked-by**: nothing. **Pointer**:
  `src/evaluator.ts` (`precompileFunction`, the inline cutoff),
  `src/totality.ts`, `src/test/totality*.ts`;
  `docs/plans/fast-library-load.md` §7 (P10 and the closing entry)
- [x] **B-168** (first out-of-scope finding of the recursive-precompile
  stream) · T-perf · Reserved by stream P
  (`docs/plans/recursive-precompile.md`) for a finding outside its
  boundary. Placeholder until used; the stream rewrites this entry when
  it files the finding, and closes it unused when the stream closes.
  Closed unused at the stream's close, 2026-11-01.
- [x] **B-169** (second out-of-scope finding of the recursive-precompile
  stream) · T-perf · As B-168 (first out-of-scope finding of the
  recursive-precompile stream). Closed unused at the stream's close,
  2026-11-01.
- [x] **B-160** (Bits decoded per member lookup) · L0 · **Evaluation
  decodes Bits to JavaScript strings on every member lookup.** Found at
  the close of B-157 (the performance stream): the CPU profile of
  `tests/planning-solve-demo.alg` (7.4 s sampled) spends about 16% in
  `TextDecoder`, `bitsToString` and UTF-8 decoding — names and keys held
  as Bits are decoded again at each lookup (`memberBindingByName`,
  `dispatchThroughType`, the FQN keys). Candidates: intern a Bits value's
  decoded text on the value once (a host-plane field, registered), or
  key member lookups by the Bits value itself. Measure the share after
  B-159 before choosing. **Blocked-by**: nothing. **Pointer**:
  `src/types.ts` (`bitsToString`), `src/types-std.ts`
  (`memberBindingByName`), `src/primitives.ts` (`dispatchThroughType`)
  **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-161** (CLI startup) · T-tooling · **The CLI's TypeScript module
  loading is now the largest fixed cost of a short run.** Found at the
  close of B-157 (the performance stream): with the planning library
  loading in 0.6 s, `tsx`'s module loading (`waitForWorker`,
  `makeSyncRequest`, `compileSourceTextModule`) is about 0.15 s of a
  0.76 s run and startup alone is about 4 s of wall clock in the sandbox
  (`print(1)`). Candidates: a built `dist/` entry for the CLI (the web
  bundle already builds with esbuild), or `tsx`'s compile cache. Not a
  language or engine question; a tooling one. **Blocked-by**: nothing.
  **Pointer**: `package.json` (`start`, `build:web`), `src/index.ts`
  (the P2 entry)
  **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-152** · L0 · **Kernel fault: "`type_dispatch` has unresolved
  stub" on one shape of call.** Found by B-151 A2. Minimal pair, with
  `use planning` for the records: a function that binds
  `prods = ns.filter(n => ports_have(n.outcomes, o.type)).map(n => n.name)`
  locally and then evaluates
  `if prods.length == 0 then [] else pair(prods[0], find_node_in(ns, prods[0]).outcomes)`
  fails; the same function with `prods` computed by a named helper, or
  with `k = prods[0]` bound first, works. **LANDED 2026-10-26** (the
  bounded chunk the maintainer ruled after A3). Cause: `resolvePrimitives`
  (`src/runtime.ts`) checked its `seen` set before resolving a parser
  stub, and a stub object can sit under more than one Expression (the
  block builder substitutes a local binding's value into each use site
  and `substName` rebuilds the enclosing expressions around the new
  argument while keeping their `fn` objects), so the second parent kept
  the stub. A nine-line library-free reproducer had eight shared stubs.
  The stub is now resolved before the `seen` check; pinned in
  `tests/functions.alg`; the library's two workarounds are removed.
  Neither suspect (cloning at the binding, IC-6 memo sharing) was it.
  **Pointer**: `docs/plans/planning-pilot.md` §8
- [ ] **B-080** · Vivace DSL candidates (post-pilot roster): logic
  programming, constraint programming, data modeling, numerical methods,
  software-systems modeling, workflow/process, automatic reasoning, UI
  modeling, data/analytics; semantic-model variants (functional/
  imperative/mixed) as extensions
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Models" of `docs/plans/book-pass-inventory.md`.
- [x] **B-081** · Counterexample legibility — domain-specific failure
  rendering layer (foundational; coupled to the AI iteration loop; see
  `docs/book/vision.md` §4). v1 rendering-hook sketch (`T.onFailure`)
  preserved at branch `archive/v1-references` (parent b838a89) —
  pre-rework, reference only
  - **Progress.** The refusal sites (2026-10-27, B-151 C1): a
    refinement predicate that answers an error value explains its
    refusal, and the kernel carries the text into a binding annotation's
    halt, a parameter annotation's halt and guarded construction's error
    value (`docs/book/standard/contracts.md` §7). No registered slot, no
    renderer registry: the explanation rides the predicate. Remaining
    here: the `inspect` channel, the call-site origin (B-057), rendering
    the refused value itself; a separate explainer for predicates one
    does not own, if a model ever needs it (the plan's C2 row).
  - **CLOSED 2026-11-17, dissolved by "Every failure carries a legible counterexample", with "A predicate can explain its refusal" and "A value's origin is a description"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [ ] **B-082** · Model composition patterns (cross-domain predicates,
  arbitration, multi-domain [impl, proof] explosion risk), as described in
  Vision §4 (the Vivace hypothesis; one of the seven gaps)
  - **Next slice.** The planning-loop stream (B-187, plan
    `docs/plans/planning-loop.md`, draft 2026-11-06) stages the software
    system model composed with the planning model (row SY1) and a
    documentation model composed with both (row DC1), each admitted by a
    ruling after the loop has run.
  - **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Models" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-083** · AI iteration loop — usable failure modes (residuals the
  agent can't discharge; surfacing; time-boxing; shared artifact with
  B-081), as described in Vision §4 (one of the seven gaps)
  - **Next slice.** The planning-loop stream (B-187, plan
    `docs/plans/planning-loop.md`, draft 2026-11-06) takes the loop over
    the planning model: plan obligations from the checks, proposals
    verified by the kernel, an LLM-free path and the LLM worker,
    authorship and the ledger; first slice delivered by the
    planning-loop stream at L7, PR #192.
  - **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/plans/book-pass-inventory.md`.
- [ ] **B-084** · Constraint-set completeness — organizational process
  research (external interviews; longest critical path), as described in
  Vision §4 (one of the seven gaps)
  **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [ ] **B-085** · Bootstrap economics — Vivace value vs. domain-model
  maturity (roadmap question), as described in Vision §4 (one of the seven
  gaps)
  **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [ ] **B-086** · Escape-hatch awareness tooling ("you're cycling on this
  rule — options"); posture per `docs/book/vision.md` §5 principle 4
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/plans/book-pass-inventory.md`.
- [x] **B-098** · Predicate/domain propagation onto residuals —
  (renumbered from a duplicate "B-087" at the 2026-08 backlog groom:
  the ID was minted twice — 2026-07 for the totality-analyzer
  performance item above, 2026-08 for this one; IDs never change
  meaning, so the earlier mint keeps B-087 and this item takes the
  next free ID) —
  `propagateSetForPrimitive` runs only on the fully-resolved path, so a
  residual's own `predicates` channel isn't pre-computed from operand
  domains (deferred precision, not unsoundness: operand values inside
  the residual keep their sets; propagation fires on completion, and
  existing compile-time discharges read domains off the TYPE channel,
  which Rule 1 does propagate). Maintainer ruling 2026-08: leave as-is
  until a concrete set of use cases requires early discharge of derived
  domains on unresolved arithmetic — then look deeply (likely a one-line
  reorder in `applyPrimitive`, but validate interaction with Rule 2
  branch predicates and precompile placeholders first)
  **CLOSED 2026-11-17, dissolved by "A field's rule is a pure, bounded function"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-100** · `[reval]` T-R6 soundness review + the checking
  algorithm itself. The broadened cutoff (cycle membership rather than
  D34 tier) shipped 2026-08 on measured evidence and maintainer
  ratification, but the reasoning deserves a deeper look than a perf
  pass gave it. **Two threads:**
  (a) **Cutoff soundness.** The claim is "a recursive call with
  unresolved arguments cannot converge, so residualizing loses
  nothing." Interrogate it: is it true for PARTIALLY-applied calls
  (some args concrete, some symbolic) where unfolding a few levels
  might reach a decidable base case? For mutual cycles where the SCC is
  entered at different points? For HOF-mediated edges? Does the cutoff
  change any FOLDING result the suite does not currently pin (it kept
  1197/1197 green, which is evidence, not proof)? Also review the
  `unresolved argument` predicate itself — `isResolved` on a carrier vs
  a residual vs a pending future — and whether the cutoff should
  reside in `precompileFunction` rather than `applyComposed`.
  (b) **The checking algorithm hitting STACK OVERFLOW is a bad sign.**
  Before the cutoff, precompiling a provably-total `factorial(n:
  NonNeg)` unfolded until the JS stack died, and the error surfaced as
  a `precompile-type-error` on correct code. The cutoff removes the
  trigger but not the underlying fragility: PE has a `MAX_DEPTH` of
  10000 that recursion depth can outrun, and a host-stack failure is
  reported as a user-facing type error. Wanted: a real termination
  discipline for the analyzer/PE itself (explicit work list or depth
  budget with a HONEST diagnostic), so that no input can turn an
  engine limit into a wrong answer about the user's program. Related:
  D35's fuel/budget framing may be the right shape.
  Sources: `docs/book/standard/totality.md` §3/§7/§8,
  `src/evaluator.ts` (`setInlineCutoff`, MAX_DEPTH), `src/runtime.ts`
  (analysis-before-precompile ordering), CHANGELOG 2026-08 perf entry.
  **2026-11-01, from B-159** (precompile of recursive definitions),
  ruling RR7 of `docs/plans/recursive-precompile.md`: the checking
  algorithm can still reach a host stack overflow through any recursion
  the cutoff does not see; the cutoff's inert period for typed functions
  (2026-08-31 to 2026-11-01, plan §2.5) was an instance
  **CLOSED 2026-11-17, dissolved by "A recursive call is evaluated once for each state of knowledge", with "Evaluation stops early for two reasons only"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-099** · Project severity configuration — the T-R2 surface
  (ratified 2026-08, `docs/book/standard/totality.md` §5/§8;
  subsumes **B-058**, the v1-era statement of the same surface). ONE
  per-project config declaration (shape open — likely a manifest read
  at session start, not a body form) providing: per-notification-kind
  severity promotion (`totality-nontermination: error`,
  `totality-exhaustiveness: error` — v1 Phase-E's promotion path);
  **`total`-by-default** (every binding treated as `total` unless
  marked `partial` — D34's strict enforcement, opt-in per project, and
  the reason this item exists); blanket axiom patterns (D34's text:
  trust `lib/legacy/` as total, `fetch <url-pattern>` liveness —
  recorded admissions en masse, still ledger-visible per binding); and
  the two CE-R8 severity knobs (construction-path invariant failure,
  non-exhaustive match over a finite type — promotion is exercised
  HERE, never by code drift, per T-R3). Blocked on nothing but a
  project-config substrate: Allegro has no manifest-level configuration
  surface yet, so this item owns designing one or deciding it rides
  an existing file. Never a global default change (T-R2).
  **Rider added at B-014 (CT-R2, ratified 2026-08)**: the contract
  knobs belong to this same surface — the construction-path knob above
  is a contracts knob, and v1's global `--strict` flag (never built, and
  not to be) is superseded here rather than revived
  (`docs/book/standard/contracts.md` §6/§7)
  **CLOSED 2026-11-17, dissolved by "Nothing is a claim until someone makes it"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-103** · T-tooling · CI: assert the suite's REGISTRATION COUNT,
  not just that it passes. The lane-B split lost nine tests to a bad cut
  and every gate stayed green — typecheck clean, suite 1188/1188, `GATE:
  PASSED` — because a uniformly smaller suite is self-consistent. Two
  things caught it, both manual: diffing `registered=` against the
  previous commit, and (once raised) the suite floor. Raising `suiteFloor`
  to the suite size closed the hole for DROPS, but the floor has to be
  bumped by hand whenever the suite grows, and a floor that drifts below
  the suite is exactly the state that made it useless. Options: have the
  aggregator fail when the total differs from `suiteFloor` in EITHER
  direction (turning it into a pin with an explicit-bump workflow), or
  have CI compare `registered=` against the base commit's value. The
  second catches drops on branches without a manual bump ritual
  **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-102** · T-tooling · `SCAN_EXCLUDE` in `src/boundary-tests.ts`
  still lists `src/test.ts`, a file that no longer exists. It is inert —
  the suite modules under `src/test/` are scanned like production code and
  carry zero violations since C0 — but a stale exemption invites someone
  to reintroduce the hole it used to hold open. Delete the entry (lane B
  could not: `boundary-tests.ts` is outside its file set)
  **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-104** · L0 · **Retire the `__*` (dunder) identifier convention
  from the source entirely** — maintainer directive 2026-08. The prefix
  was a temporary collision-avoidance measure and is no longer needed;
  it is also load-bearing in a way that a naming convention should not
  be. Two halves, and they are not the same problem. **Chunk 1 landed
  2026-08 — (a), (c) and (d) are DONE; (b) is what remains and needs a
  ruling.**
  - **(a) Host-plane names — free. ✅ DONE (chunk 1).** ~21 registered `js-property` slots
    (`__abstractDomain`, `__effectLabels`, `__effectBound`,
    `__inferredEffects`, `__genericParams`, `__partial`,
    `__decreasesMetric`, `__declaredEffectsAst`, `__paramEffectPairs`,
    `__provenClauses`, `__total`, `__assumeTerminates`, `__futureManager`,
    `__tailCall`, `__grammarValue`, `__grammarHandle`,
    `__grammar_fragment`, `__channelWriterFor`, `__lawBackings`,
    `__predicateSet`, `__effectSet`) plus unregistered host expandos
    (`__localMemberScope`, `__ownerShape`, `__memberNameIndex`,
    `__hasPrivateMembers`, `__memberPrivilege`, `__declarationOnly`).
    These are JS properties on host objects — they never share a
    namespace with Allegro user names, so the prefix buys nothing.
    Mechanical rename; no semantics. **Landed**: 27 names, ~180 sites,
    zero behaviour change. `__compileMode` joined them — it was
    registered as `context-binding` but every reader and writer is a JS
    expando, so its storage class was corrected with the rename. The
    dead `__grammar` / `__parse` PREFIX registry rows were retired at
    the same time: a prefix row matching nothing is not inert, it
    pre-approves every future `__grammar*` binding and hides it from
    the W3 completeness walk
  - **(b) Binding-plane meta slots — THE PARTITION IS GONE (B-120 E5,
    2026-09); the rename is what remains.** `__name`, `__members`,
    `__refines`, `__construct`, `__getMember`, `__interface`, `__wraps`,
    `__predicate`, `__args`, `__generic`, `__discharged`, plus the synthetic
    binding-name families (`__future_N`, `__bare_N`, `__anon_N`, `__el_N`,
    `__inline_grammar_N`, `__start__`, `__error__`). These live in the SAME
    `bindings` map as user fields, and `isMetaSlotKey(key) =
    key.startsWith("__")` was the partition test between the two. **It is
    deleted.** E5 measured it across 1202 tests: the field-walk sites saw
    **748 distinct binding keys and not one `__`-prefixed key**, so every
    skip-guard was a no-op and went. The one consumer that needed the test —
    B-097 V-R1's member-dispatch narrowing — now uses `isMetaProtocolSlot`,
    declared membership in a closed set rather than a naming convention.
    `runtime.ts`'s source attachment names the two cell families directly
    (`isFutureBindingName` / `isBareBindingName`).
    - **The ruling this item demanded is no longer needed.** "Dropping the
      prefix requires REPLACING that partition, not renaming past it" was
      right, and the replacement landed. What is left is the rename itself,
      which is B-104's main item and depends on nothing here.
    - **One property is still unenforced**, and it is why the guards could go:
      nothing walks a type structure's entries as fields. That is how members
      are written, not an invariant anything checks. `src/slots.ts` states it
      with the measurement; enforcing it belongs to this item.
    - Historical: the three candidate answers below were the options when a
      ruling was still owed. Kept as the record of what was considered.

    Three candidate answers, with the recommendation first:
    1. **A fourth plane on `Structure`** — a `meta` map beside
       `components` / `bindings` / `dense`. `isMetaSlotKey` stops being a
       name test and becomes a STORAGE question, which is the property
       that should have carried the partition all along; the names then
       drop the prefix because nothing depends on it. Compatible with
       D39: a slot dispositioned `member` later graduates out of the meta
       plane into a declared member, one dispositioned `host-internal`
       stays. Cost: every read/write path through the 15 slots, and the
       W3 walk changes subject
    2. **Registry membership** — keep one map, make the test
       `slotRegistration(key) !== undefined`. Cheapest, but it makes
       `name` / `members` / `length` unusable as ordinary user field
       names, which is a language-visible regression
    3. **Interned or symbol keys** — unforgeable by construction, but the
       bindings map is string-keyed throughout (serialization, the
       bindingList, module objects), so this is the largest change
    Note the synthetic binding-name families are a SEPARATE sub-problem:
    they are real names in the user namespace, not meta slots, so the
    answer there is likely a `Binding` attribute (alongside `cell`,
    `visibility`, `isComplete`) rather than a plane
  - **(c) Enforcement gaps found while surveying. ✅ DONE (chunk 1).**
    The `dunder-string-literal` pattern (`["']__[A-Za-z0-9_]*["']`)
    matched quote-delimited literals only. Three spellings were invisible
    to it and now have patterns: synthesized template keys
    (`` `__future_${n}` `` — five sites, none previously counted),
    property access, and primitive diagnostic names
    (`"record.__construct"`). `bindings-get-dunder` now covers
    `.has`/`.set`/`.delete` as well as `.get`. All three new patterns are
    `ratchetOnly` — they count PRE-EXISTING violations for the first
    time, so hard-failing them would fail the suite on the commit that
    made them visible; they ratchet until (b) drives them to zero, then
    the flag comes off. The property-access pattern matches against
    source with string literals blanked, so a diagnostic name is not
    miscounted as a host-plane read. *(Backticks were deliberately NOT
    folded into `dunder-string-literal`: in this codebase a backticked
    `__name` is nearly always a markdown code span in a doc comment —
    prose about a slot, not a use of one. Folding them in would have
    added ~30 false positives to a hard-fail pattern.)*
  - **(d) Two raw NUL bytes in `src/slots.ts`. ✅ DONE (chunk 1).**
    `unionBackings` built its dedup key with literal NUL bytes rather
    than `\x00` escapes, which made git and `grep` treat the whole file
    as binary — so `src/slots.ts`, the one file where every slot name
    lives, was silently absent from plain-text searches, dunder searches
    included. Now escaped; the file reads as text
  - **(e) Chunk 2 — the deletions, maintainer-ratified 2026-08. ✅ DONE.**
    The audit (artifact "The Meta Slot Audit") instrumented
    `isMetaSlotKey` over the whole suite: across 1197 tests it returned
    true for exactly ONE key, `__length`, 296 times. Every other slot —
    `__name`, `__members`, `__type`, `__construct`, `__refines`,
    `__predicate`, `__getMember`, `__interface`, `__wraps`, `__union`,
    `__args`, `__generic`, `__discharged` — never once. The reason is
    structural: type Contexts hold ONLY meta (a user field named `name`
    lands in `__members` under an FQN key), instances hold ONLY user
    fields (shape moved to the component plane at C4.3b), and
    `__members` is FQN-keyed. **The `meta`-plane recommendation was
    WITHDRAWN on this evidence** — a plane would be a new pile for old
    debris. Landed in chunk 2: union types removed entirely (below,
    B-105); `__union` deleted with them; `__invariantsList` accessors
    deleted (zero readers, zero writers since C6.1b); four registry rows
    reclassified from `context-binding` to `js-property` (`__el_`,
    `__start__`, `__error__` are JS locals and element `.name`
    properties in the generated Earley parser, `__anon_` is a grammar
    precedence-LEVEL name — none has ever been a binding, and the
    `__el_`/`__anon_` PREFIX rows carried the same pre-approval hazard
    removed for `__grammar`/`__parse` in chunk 1)
  - **(f) `__length` — the audit's own recommendation, RETRACTED.** The
    audit called it deletable. It is not. Its one arbitrary writer
    (`makeUnionType`) is gone, but `materializeView` emits it as part of
    the C4.2 legacy-view compatibility contract, pinned by the W6
    dense-view-coherence invariant and by boundary tests asserting the
    view carries it and that `bindingList` has 3 elements + `__length`.
    Deleting it would have weakened existing test conditions. It stays —
    and it is therefore the ENTIRE remaining job of `isMetaSlotKey`:
    hiding one derived slot from field walks. Whatever replaces the
    partition needs to handle exactly this case and nothing else.
    ~~GATED ON B-108~~ — **DECIDED (D48(a), 2026-08): DELETED, not re-keyed.**
    Option E dissolves the dense role, and `__length`, the materialized legacy
    view and the W6 invariant go with it. So nothing replaces the partition:
    `isMetaSlotKey`'s entire remaining job disappears rather than moving.
    **This sub-item now closes inside B-120** — and with it the `__*`
    convention, since `__length` was the last key it ever fired on
  - **(g) `__interface` — RESOLVED at concept-spine S3 (`concepts.md` §36).**
    Specified, not open. The definition — an interface is a **declaration-only
    type**, and `InterfaceKind` is literally `Type` refined by *"has no
    `construct`"* — makes the answer derivable rather than asserted: the
    marker does **two jobs with one bit**. `applyBoundaryBound` reads it for
    *is this an interface?*; `shapeAwareSubtypeof` reads it for *is this in
    the loose base-name world?*; `structuralWrap` erases the marker AND the
    name together, so one erasure answers both — but the facts are
    orthogonal. `~Printable` has no construct (interfaces have none to copy),
    so it satisfies InterfaceKind's own predicate: it IS an interface and it
    is ALSO loose, as the maintainer ruled. The change: drop the marker check
    in `shapeAwareSubtypeof` (measured 0-decisive — 42 interface encounters,
    none where it changed the outcome, because the name check beside it
    already carries the loose-world meaning); read the meta-type in
    `applyBoundaryBound` (a behaviour change, and a FIX — that path has ZERO
    suite coverage, so tests land first); leave `structuralWrap` alone
    (**retracting** the meta-type re-stamp proposed before the definition
    existed — anonymity already carries the loose-world signal); delete
    `__interface`. Original finding follows.
  - **(g-orig) `__interface` — NOT the same shape as `__union`.** The audit
    grouped them as pure presence-markers and the ratification covered
    both. On implementation the two diverge: `__union` was redundant with
    a kind, but `__interface` carries a distinction the meta-type does
    NOT. `structuralWrap` deliberately ERASES the marker while COPYING
    `__type`, so `~SomeInterface` keeps meta `Interface` while leaving the
    declared-conformance world for the loose base-name world (C5.2c,
    pinned by a boundary test). Deleting the marker therefore requires
    `structuralWrap` to re-stamp the wrapper's meta-type from
    `InterfaceKind` to `Type` — a semantic change to what `~Interface`
    IS, not a redundancy removal. Deferred to its own chunk with a
    maintainer gate rather than folded into the deletions
  - **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [ ] **B-105** · L2 · **Union types — redesign or leave retired.**
  *(Note added 2026-08: whatever the redesign, it lands on the D48(a)
  entry-sequence composite, not on the map-plus-dense-region one — the
  original "if a union type is implemented as an array, why isn't it dense?"
  question dissolves with the dense role. Wait for B-120.)*
  Removed wholesale at B-104 chunk 2 (maintainer ruling: "if not used
  outside tests, remove it"). Usage at removal: **four test assertions,
  nothing else** — no `lib/`, no `tests/*.alg`, no demo, no bench, no
  entry in `language-reference.md` or `getting-started.md`. What was
  removed: the `A | B` production in `grammar2/base-grammar.ts` and its
  `grammar-ext.ts` Earley twin, the `type_union` tree-builder case and
  primitive, and `makeUnionType`. What was wrong with it, and what any
  redesign has to answer:
  - **It was array-shaped but not DENSE.** `makeUnionType` stored
    alternatives with `addBinding(union, String(i), …)` — the
    string-keyed path — and so needed an explicit `__length`. It predates
    the C4.2 dense region and was never migrated. A redesign should use
    the dense region, at which point the length member is derived and
    disappears (maintainer's question at ratification: *"if a union type
    is implemented as an array, why isn't it dense?"*)
  - **Its marker held the wrong thing.** `__union` stored `makeInt(1)`
    while the D39 registry named `Type.variants` as its target. The
    is-a-union test should be answered by a UnionType KIND (the
    `__isGeneric` ruling: the flag IS the kind), not a marker slot
  - **It was the only genuinely mixed Context in the system** — engine
    slots (`__name`, `__type`, `__length`, `__union`) beside plain names
    (`instanceof`, `subtypeof`) beside numeric element keys
  - **C6 carved it out and never came back.** The structures plan's
    ruling R6 kept `makeUnionType` outside member storage with dispatch
    via direct bindings, deferring `__union` → `Type.variants` to a
    re-derivation that never happened
  - `docs/book/grammar-formalism.md` already noted the feature's real problem
    in passing: "`Int | String` style unions, but pattern-matching
    ergonomics are awkward". Whether unions come back at all is open —
    variant types reached through `define` may be the better surface
  - **(h) Chunk 3 — `__type` to the component plane. ✅ DONE (2026-08).**
    Maintainer-ratified with the in-place-mutation constraint. Shape storage
    is now uniform: every value carries it as the `type` component, and
    `channelReadRaw` loses its binding-plane special case. The gated
    question — does this disturb shape declaration vs type knowledge? — is
    answered no: the C3.1/D36 split is a READ-time computation (`typeShape`
    walks `__refines`/`__members`/`__predicate`, all still binding-plane)
    over ONE stored value, so where that value lives is irrelevant to it.
    `writeShape` mutates `ctx.components` directly rather than routing
    through the registered channel writer, which derives a new value via
    `makeMultiValue` — type Contexts are identity-sensitive (memoized
    generics, law registries, and the `typeShape(stored) === typeShape(expected)`
    reference test in `applyBoundaryBound`). **The real hazard was not the
    read path**: `structuralWrap`, `preserveOps` and `buildMethodLayer`
    build derived types by copying bindings, and so had been inheriting the
    meta-type implicitly for free. Post-move those clones would have come out
    untyped with nothing in the types to say so; a `carryShape` helper makes
    the inheritance explicit at all three. Paths that re-stamp their own shape
    (`buildRefinedType`, `buildDistinctType`) needed nothing. Gate green at
    1197 on the first run
  - **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Types as values" of `docs/plans/book-pass-inventory.md`.

- [~] **B-107** · L0 · **Naming and declaration debt found by the concept
  spine (S1, T0–T1).** **(a)(b)(c)(e)(f) LANDED at campaign chunk C9,
  2026-08; (d) held for discussion, and delta 30's ENFORCEMENT half moved to
  B-104(f). The residue the pass measured is B-119.** Ruling-3 scope (maintainer-ratified 2026-08): the
  renames pulled forward ahead of the S5 triage, extended beyond the type
  name to the other **clear** cases — where the decision is already ratified
  and executed in the runtime and only the surface name lags. Anything whose
  right name is still an open question waits for its spine entry.
  - **(a) One concept, three names.** `Structure` (the class),
    `StructureValue` (the interface — **2** occurrences, its own declaration
    and the alias), and `ContextValue` (**701** occurrences), which exists
    only as `export type ContextValue = StructureValue`. The constructor is
    `makeContext` (**101**); `makeStructure` does not exist. D1 and D46 are
    recorded EXECUTED: the runtime unification was, the renaming was done by
    alias. Rename `ContextValue` → `StructureValue` and `makeContext` →
    `makeStructure`. **DONE C9**: alias deleted; 703 + 101 sites, plus
    `asContext`→`asStructure` (30), `makeDenseArrayCtx`→`makeDenseArray`,
    `makeRawArrayCtx`→`makeRawArray`, `makeCtxWith`→`makeStructureWith`,
    `newContextStructure`→`newRecordStructure`,
    `extensionToContext`→`extensionToStructure`, and primitives-local
    `asCtx`→`asStructureArg`. Green at 1197 on the first run
  - **(b) `MultiValueType`** (**25** uses) names the kind D46 retired; its
    own comment says it survives "so existing casts keep compiling". The
    concept is the CARRIER (`isCarrier` is already the host test), so the
    static shape should be named for it. **DONE C9**: → `CarrierStructure`,
    and `makeMultiValue` → **`withMetadata`** (68), named for what it does —
    the one metadata-attachment chokepoint — since only one of its three
    paths actually builds a carrier. Which surfaced a defect the rename was
    not looking for: **the function DECLARED a carrier return** while the
    derive path returns a non-carrier. Corrected to `StructureValue`;
    **exactly one site** — a test cast — depended on the fiction, which is
    the evidence it was never load-bearing
  - **(c) Stale file headers.** `src/types.ts` opens "Five value kinds +
    Param placeholder" — there are seven, and Param is one of them. The
    header predates both `Symbol` and the Context→Structure renaming.
    `src/structure.ts` describes **two** planes; there are four, and it says
    `__*` meta-slots "remain here until C5 re-keys them" — C5 did not, B-104
    is doing it two milestones later. **DONE C9**: both headers rewritten;
    `structure.ts` now names all four planes and points the host-plane row at
    `StructureHostFields`
  - **(d) `ParamValue.predicates`** — declared, documented "reserved",
    **no runtime reader**, and a test asserts it stays empty. A reservation
    nothing reads or writes is indistinguishable from dead code; move the
    reservation into prose and delete the field, or give it a reader.
    **A SECOND INSTANCE found at B-121 C1**: `grammar2/types.ts`'s
    `grammarMeta` (was `meta`) is declared on two grammar records, initialized
    in both constructors, and **read nowhere** — the same shape, in a
    different subsystem. Two instances make it a pattern: a reserved slot with
    no reader is indistinguishable from dead code, and the project has no rule
    about it. Worth one ruling covering both rather than two.
    **HELD at C9 — needs a ruling.** Deleting the field requires deleting the
    test that asserts it stays empty, and PROCESS §6 makes removing a test
    condition a discussion, not a judgement call. The alternative (give it a
    reader) is a feature, not a naming fix. Either way it is out of a naming
    chunk's scope
  - **(e) Binding write disciplines.** `slotWrite` writes map + list,
    `slotSet` writes the map only (deliberately — the proof-kernel
    origination idiom), `removeName` deletes from the map and leaves the
    list entry, `removeConstruct` deletes from both. The
    leave-the-list-entry behaviour is documented on `renameInPlace` and
    nowhere else. Four disciplines, one comment, no stated rule for
    choosing. Needs a rule, not necessarily a change. **DONE C9 — and
    writing the rule found its CAUSE.** `slotWrite` and `addBinding` each
    construct **two separate `Binding` objects** for one key, so the map and
    the list are **not aliases** and an in-place mutation reaches exactly one
    view. All four disciplines follow from that one fact, which was
    documented nowhere. The rule is now stated above `slotWrite`, including
    why the map-only paths are safe today (nothing enumerates a type
    structure's `bindingList` as fields — the same measurement that found
    `isMetaSlotKey` fires on one key) and that the exemption is
    circumstantial, so B-104's partition retirement must preserve it. Note
    the item's own text was approximate: there is no `slotSet`
  - **(f) Host-plane fields declared on the value interface.** `parent`,
    `isScope` and `scopePredicates` sit on `StructureValue` while their own
    comments say they are "host-plane fields, never value slots". The plane
    distinction is asserted in prose and contradicted by the declaration.
    ~~Blocked on T2 §9~~ — **unblocked**: `concepts.md` §18 declares the
    planes. Scope confirmed by the S5 triage: these three are correctly
    PLACED and wrongly DECLARED, so the fix is declaration-side only.
    Host-plane data that is wrongly *placed* is **B-118**, a different item.
    **DONE C9**: `StructureHostFields` declares the three, and
    `StructureValue extends` it — the plane is legible in the type instead of
    only in per-field comments the declaration contradicted

- [x] **B-108** · L0 · `[reval]` **RULED 2026-08 → D48.** Review the
  Allegretto composite — IC-2 / IC-3 / IC-4 together.
  - **The ruling**, in one place: **(a) IC-2 → option E**; **(b) IC-3 → the
    alternative** (metadata as a field on every kind); **(c)** construction
    takes metadata and `withMetadata` splits into four named operations;
    **(d) IC-1 DISSOLVES** — it could not be decided, because (a) and (b)
    delete the roles it would have tagged, which is the item's own "cannot be
    judged separately" premise proving itself; **SC-5 upheld.**
  - **The item's central question is answered.** "Did unifying the composites
    simplify things?" — **yes at the specification level and no at the
    implementation level**, and it could not be answered while those were
    fused. Kinds went 2 → 1 (the win); configurations went 2 → 4, and 74% of
    all structures allocated became the configuration that exists solely to
    hold one metadata field.
  - **Execution**: NOT started. → **B-120** (option E) and **B-121** (metadata
    field + lifecycle). Each is an arc, not a chunk, and gets a plan first.
  - Full measurement record and reasoning: `docs/book/concepts.md` §3
    (IC-1, IC-2, IC-3, IC-3a) and "What B-108 settled (D48)"
  - *Original item text follows, kept as the record of what was asked.* Raised by the concept spine (S2a) at
  maintainer direction; the three choices interact and cannot be judged
  separately. The question is not "is the current design wrong" — the suite
  says it works — it is **how much of the implementation is visible from the
  specification**, which is the R7 criterion nobody applied when these were
  taken.
  - **The measurement.** `Structure` declares **11** fields in **4**
    role-groups (carrier, record, dense, scope) plus 2 universal, and role is
    read by field PRESENCE at **146** sites (`.primary` 67, `.dense` 21,
    `.components` 20, `isCarrier` 14, `isScope` 13, `isDense` 6,
    `viewMaterialized` 5), through 3 constructors. Representations went
    2 → 1; configurations went 2 → 4; the variation moved from an explicit
    kind tag to implicit field presence
  - **The recorded rationale was never simplification.** `structures.md` I1
    gives the payoff as "known type ⇒ known shape ⇒ slot access compiles to
    offsets (feeds codegen)" — future codegen — and the class comment gives
    "so every structure shares a single hidden class" — present V8. Both are
    performance arguments. The unification was read as a conceptual
    simplification because requirement / specification / implementation were
    not separated; that separation now exists (concepts.md Part 0)
  - **Options carried in `concepts.md` IC-2** (renumbered at S2b; the
    kind-count half of the old IC-2 is now **SC-5**, a SPECIFICATION choice,
    and the role-configuration half is **IC-1**. Separating them is what
    makes the doubt answerable: reducing kinds 2 → 1 was a specification win
    under R1; the cost was entirely at the implementation level): A map-first (current),
    B sequence-first (LISP-style, maintainer's suggestion), C two
    representations (the original), **E one entry-sequence** — a single
    composite of optionally-keyed entries that is both map and list, under
    which the dense region becomes a representation optimisation BELOW the
    spec and `__length` + the legacy view + the W6 invariant all dissolve.
    E was not previously on the table
  - **The B question worth measuring, not assuming**: O(n) name lookup is
    only costly if lookup is a RUNTIME operation. Under R2 most scope
    resolution happens once at `resolveSymbols`. The asymptotics that rule
    out association lists in an interpreter argue far more weakly in a
    partial evaluator. Counter-pressure: channel reads ARE hot and ARE
    by-name (R3+R5), which is exactly where B goes linear
  - **IC-3 (was IC-4) has no recorded criterion at all** — "channels by wrapping" was
    never written down as a choice. The alternative (an optional channel map
    on every value) deletes the carrier concept outright: no `primary`, no
    67 presence-checks, no W1 non-nesting invariant, no `dataOf`
    indirection — at the cost of an optional field on every representation,
    including Bits
  - **Deliverable**: a ruling on the composite, and whichever of SC-5 /
    IC-1 / IC-2 / IC-3 it settles moves to a recorded choice WITH a criterion
    and a revisit trigger. Informs T2 (planes) directly. **DELIVERED** — all
    four now carry a criterion and a revisit trigger
  - **It does NOT block nothing** (corrected by the S5 triage). Option E
    dissolves `__length`, the legacy view and the W6 invariant together, so
    whether **B-104(f)** means *re-key `__length`* or *delete it* is decided
    here. **B-108 gates the retirement of the last dunder** — the
    highest-leverage unruled question in the concept-spine set, and a ruling
    rather than code, so it can be taken at any time. Campaign chunk C12
    (`docs/plans/concept-spine.md` §9.3) waits on it

- [~] **B-109** · L0 · **R6 and R12 are violated in the channel substrate.**
  **(b) and (c) LANDED 2026-08, and (a) landed for the ONE field where the gap
  was live — `type`.** Pulled ahead of B-121's C2 by maintainer ruling, because
  B-125 found the `type` capability unclaimed and exploitable today. The
  remaining ten registrations move at the concept campaign's C3.
  - **What landed.** `type` is registered by `types-std.ts` — its owning layer,
    not the base — as `{ rule: "computed", integrity: true }`, so
    `channel_register("type", …)` is now refused. `source` gained the
    `integrity: true` it was missing while sitting in the hardcoded list.
    `assertNotIntegrityKey` reads the REGISTRY, and both hardcoded sets are
    deleted
  - **A finding the fix depended on.** The old guard checked BARE FIELD NAMES,
    which conflated two planes: an object literal writes the BINDING plane and
    cannot originate a metadata field at all — `{type: "widget"}` gives the
    record a `type` slot while `type of` it still answers `Object`. So the
    bare-name check defended nothing and cost users the field names
    `discharged` and `source`, both of which were **refused outright** in a
    record literal. The guard now checks binding-plane STORAGE keys
    (`__discharged`), derived from the registry — a real origination path.
    Verified: `{type: …, source: …, discharged: …}` is accepted,
    `{__discharged: 1}` is still refused
  - **Behaviour loosened, stated rather than slipped in**: `{discharged: 1}`
    and `{source: 1}` were errors and are now ordinary records. No test pinned
    the old refusal — the two forgery tests pin the `__discharged` form — so
    nothing was weakened, but it is a user-visible change and *forgery G* now
    pins the new behaviour in both directions
  Found by the concept spine (S2b) while resolving two objections to the
  requirement set. Both turned out to be **implementation** violations rather
  than design contradictions — the mechanism is layer-ignorant, the wiring is
  not — which is the good outcome: a contradiction would need a redesign.
  - **(a) The base registers the layers' channels (R6, R11).** `src/slots.ts`
    registers **eleven L2 channel names** itself at module init: `shape`,
    `error`, `effects`, `predicates`, `domain`, `knowledge`, `bound`,
    `discharged`, `warnings`, `source`, `exported`. It also special-cases
    `shape` / `type` / `discharged` **by name** in `channelReadRaw` and
    `buildWriter`. R11's whole point is that the base owns a fixed
    *vocabulary* of propagation disciplines over an opaque payload, and the
    LAYER registers `(name, rule)`. The base knowing "some channels are
    viral" is layer-ignorant; the base knowing "the error channel is viral"
    is not
  - **The correct pattern already exists and is used exactly once**:
    `src/effects.ts` calls `installChannelMerge("effects", …)` — the layer
    supplying its own merge to a base that cannot import the encoding without
    a cycle. That is R11 working, and it is the template for the other ten
  - **(b) Integrity is enforced by name, not by capability (R12).**
    `INTEGRITY_CHANNEL_NAMES = ["discharged", "source"]` is a hardcoded set in
    `slots.ts` consulted by `assertNotIntegrityKey`. R12 says authority is the
    **capability** — registration is one-shot and returns the writer closure,
    so whoever registers first holds it — under which the base never needs to
    enumerate sensitive channels. Protection by name is precisely the form
    that cannot survive externalising registration, which is the objection
    that surfaced this
  - **(c) The two sources of truth disagree.** `source` is in
    `INTEGRITY_CHANNEL_NAMES` but is registered as
    `{ name: "source", rule: "drop" }` — **without `integrity: true`**. The
    guard and the registry hold different beliefs about the same channel.
    Harmless today (its rule is `drop` either way), but it is two mechanisms
    where there should be one
  - **Fix direction** (small, and it removes (b) and (c) together): consult
    `channelSpec(name)?.integrity` instead of the hardcoded set, and mark
    `source` integrity at registration. (a) is larger — moving eleven
    registrations out of the base — and should follow the T2 planes entry
    rather than precede it
  - **Gated on**: R6, R11 and R12 surviving ratification in their current
    form. If any is amended these findings must be re-read
  - **(a) COMPLETE 2026-08 (C3).** The base now registers **five** fields, not
    eleven, and the split was decided by running the code rather than by
    reading the layer diagram: **a field belongs to the base if the concept it
    serves survives in Allegretto**. `make_error("boom")` and `source of x`
    both work under `--base`, so `error` and `source` are Allegretto's own and
    stay. Six moved to their owners — `type`, `shape`, `discharged` →
    `types-std.ts`; `effects` → `effects.ts`; `predicates`, `domain`, `bound`
    → `refinements.ts`. Three have **no owner to move to** and stay in the
    base, wrongly, until B-111 rules on what they are: `knowledge` (a
    capability whose storage is other fields; nothing ever writes it),
    `warnings` (registered `union`, unused — B-117 intends to reach for it),
    `exported` (retired at B-097 V1 when visibility became a Binding property)
  - **Three findings from doing it**, none of which were visible from the
    plan:
    - **`discharged` could not go to `proofs.ts`.** Module init threw
      immediately: `types-std.ts` acquires the discharged writer at ITS init,
      and `proofs.ts` imports `types-std.ts`. Looking at why, `proofs.ts` only
      REPORTS (`isFailedProof`, `checkProofs`, `describeFailedProof`) — the
      origination site, `makeProof`, is in `types-std.ts`. **The proof kernel
      lives inside the type system**, which is a layering smell of B-110's
      family and was invisible until ownership had to be named
    - **Registration by module side effect is a load-order dependency.** It
      works here only because `runtime.ts` imports the owners eagerly. An
      integrity field registered too late would leave its gate unarmed rather
      than fail loudly. This is an argument for B-112(d) — registration as an
      explicit interface with an init step — rather than as a module side
      effect. Pinned meanwhile by a boundary test asserting the gate is armed
      at evaluation time
    - **The boundary lint caught the move dragging debt out of the accessor
      layer**: `discharged`'s registration carries `bindingKey: "__discharged"`,
      and a dunder string literal outside `slots.ts` is a hard-fail (B-104).
      Fixed by using `SLOT_KEYS.discharged` — the lint working exactly as
      designed on a change it had never seen

- [x] **B-110** · L0 · **The L0 evaluator implements the L2 type system.**
  Found by the concept spine (S2d) while classifying every abort in the base
  per maintainer ruling. This is the largest delta the spine has produced and
  it violates the project's OWN stated invariant — `CLAUDE.md`: *"Dependencies
  point downward only."*
  - **(a) The measurement.** Three L0 modules import from L2:
    `evaluator.ts` from `types-std.js` (twice), `refinements.js` and
    `effects.js` — **27 symbols** including `getType`, `withType`,
    `typeMethod`, `applyBoundaryBound`, `unifyTypes`, `assertMemberAvailable`,
    `typePrivilegedCtx`, `PredicateSet`, `AbstractDomain`, `impliesDomain`,
    `effectsOf`, `unionEffectSets`; `scope.ts` from `refinements.js`
    (`PredicateSet`, `mergePredicateSets`); `futures.ts` from `types-std.js`
    (`withType`, `ErrorType`, `StringType`)
  - **(b) `checkArgType` lives in `src/evaluator.ts`.** It calls `getType`,
    reads `typeContextName`, EVALUATES REFINEMENT PREDICATES, dispatches
    through an `instanceof` binding, and throws `Type error: argument N
    expected X, got Y` (6 sites; 6 more in `primitives.ts`). The evaluator
    does not merely name a layer concept — it implements type checking
  - **(c) Not a naming leak.** B-109(a) is eleven hardcoded channel names in
    the channel substrate; this is a whole subsystem living one layer too low.
    Different scale, same root cause
  - **The question it must answer, recorded rather than pre-empted**:
    type-directed dispatch IS genuinely needed during evaluation — that is R2,
    discharge happens BY evaluating — so the fix is not "delete the import".
    It is to identify the concept-free capability the evaluator actually
    needs, in the shape of `installChannelMerge` (base holds an inspectable
    symbol, layer installs the meaning), so L2 supplies the semantics
  - **ABSORBED INTO THE CONCEPT SPINE'S T2 (maintainer ruling, 2026-08).** It
    is not a separate arc: it is §18's plane-placement rule not being applied
    to one subsystem. `concepts.md` §23 now scopes it, and the plane framing
    supplies the decomposition — see below
  - **(d) One exception class for six classes of failure.** `AllegroError` is
    the only error class and NOTHING in `src/` catches it outside the suite.
    A host-invariant assertion ("has unresolved stub — check resolvePrimitives")
    and a user's argument error are indistinguishable, so a tool cannot report
    "this is an interpreter bug" separately from "your program is wrong", and
    the S2d classification had to be done by reading 117 call sites. The abort
    classes in `concepts.md` Part 0 SC-8 (specified aborts; the classification
    itself is `docs/records/concepts-analyses.md` §3) are the vocabulary; the
    mechanism should carry which one. Specification-level, and separable from (a)–(c)
  - **CLOSED 2026-11-17, dissolved by "Everything above the kernel is an extension, and there is one way to extend", with "Evaluation stops early for two reasons only"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-111** · L0 · **Field vs channel — one word and one registry for two
  concepts.** Raised by the concept spine (S2f, maintainer terminology). The
  metadata plane holds **fields**; a **channel** is the whole apparatus by
  which one capability rides values through PE — its fields, their rules,
  their writer, and the layer-side semantics. Storage vs capability.
  - **The evidence that this is a real distinction, not a rename.** Eleven
    things are registered in one registry as if alike. They are five kinds:
    seven **stored fields** (`type`, `predicates`, `domain`, `bound`,
    `effects`, `error`, `discharged`, `source`); one **projection**
    (`shape` — no storage, a computed view of `type` with refinement layers
    walked off); one **capability with no field at all** (`knowledge` —
    nothing ever stores a `knowledge` component, and its own comment says its
    storage IS `predicates`/`domain` plus the refinement layers); one
    **retired** entry (`exported`, moved to `Binding.visibility` at B-097 V1);
    one **unused** (`warnings`)
  - `knowledge` is the proof: registered exactly like `predicates`, and not
    the same kind of thing at all
  - **The change**: `registerChannel` becomes field registration, and a
    channel-level registration is introduced — *these fields, these rules,
    this semantics, this owner*. **B-109(a)** (moving registration out of the
    base to the owning layers) is the natural moment, because a layer
    registering its own capability IS a channel registration
  - Nomenclature also affects `ChannelSpec`, `ChannelWriter`,
    `channelReadRaw`, `channelSpec`, `viralChannels`, `unionChannels`,
    `installChannelMerge`, `CHANNEL_TABLE`
  - **CLOSED 2026-11-17, dissolved by "An extension registers its own fields"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-112** · L0 · **The four owed plane interfaces.** Raised by the
  concept spine (S2f); `concepts.md` §24 carries the interface table.
  **PLAN: [docs/plans/plane-interfaces.md](plans/plane-interfaces.md)**
  (ratified as a whole 2026-10-21, ruling 2 option (a); **all chunks and the exit landed, 2026-10-21 to 2026-10-24**; the done-condition's two remaining edges are B-146's, plan §9.8) — scoped to the four hooks on measurement: delta 23's
  *27 upward symbols* is **131 imported / 98 distinct**, of which only **4**
  are checkers. The plan's §6 files five other populations (type vocabulary
  ~25, knowledge propagation ~18, member dispatch ~9, diagnostics ~8,
  base→layer injection 3) to be worked AFTER rung 3, and §3 carries six
  provisional principles with a re-analysis trigger.
  Supersedes the open "what capability does the evaluator need" question in
  B-110 by naming it. A plane interface is the sanctioned route to a plane;
  reaching one any other way is a plane violation whatever it computes
  correctly, and **every T2 delta is an instance of an absent interface**.
  - **(a) Dispatch hook.** The evaluator needs type-directed dispatch during
    evaluation (R2 — discharge happens BY evaluating) and must not know what
    a type is. A channel installs *how to dispatch on my field*; the evaluator
    calls it with an opaque field value
  - **(b) Check hook.** `checkArgType` lives in `evaluator.ts` today. Same
    shape: a channel installs *how to check a value against my field*
  - **(c) Projection hook.** `shape` is a computed projection of `type`,
    hardcoded in `channelReadRaw`. Channels should install their projections
  - **(d) Channel registration** — see B-111
  - **All four have one form**: the base holds an INSPECTABLE SYMBOL, the
    layer installs the meaning. That is SC-7's argument (inspectable symbols
    are what keep R12 enforceable) generalised from propagation to every plane
    boundary. A hook that handed the base an opaque closure AND made it the
    authority would lose the property, so hooks must be capability-gated the
    way writers are
  - Today two of eight interface rows have a real mechanism (`dataOf`,
    `channelReadRaw` + the propagation table); four are conventions enforced
    by lint or by nothing; the layer→base row has one instance
    (`installChannelMerge`) and no general form
  - **Progress.** C1 (2026-10-21): `src/slots.ts` split into
    `src/slot-accessors.ts` (unit `structure`), `src/metadata.ts` (unit
    `metadata`) and `src/capability.ts` (unit `capability`);
    `installFieldMerge` takes the field's writer (P4); the scope's facts
    plane is opaque and merges through `installFactsMerge`, installed by
    `refinements.ts` with the `predicates` writer (hook (e); `units.md`
    M5 and M12 closed). `units`: 0 violations, 6 mixed files. Two
    deviations recorded in the plan §9.3 (facts are host objects, not
    Values; the uninstalled-merge error is not suite-exercised).
  - **Progress.** C2 (2026-10-22): hook (b). `checkArgType` left the
    evaluator; `type-core` and `effects` install their checks through the
    gated `installFieldCheck`, and the evaluator's `checkArg` runs every
    installed check with a free reader. Evaluator L2 imports 27 → 21; the
    rest are dispatch (C3), propagation (exit, B-146), the `type` alias
    (B-145) and **call-site unification, which no chunk or population
    names — needs a ruling** (plan §9.4).
  - **Progress.** C3 (2026-10-22): hook (a). Unification ruled onto the
    dispatch install. `PRIM_TO_METHOD`, the equality protocol, operator
    dispatch with its gates, and call-site binding (unification, checks,
    boundary bound, inferred return type) left the evaluator for
    `types-std.ts` through the gated `installDispatch`. The evaluator
    imports nothing from `types-std.ts`; its L2 imports are 7, all
    propagation (the exit, B-146). Plan §9.5.
  - **Progress.** C4 (2026-10-22): hook (c). `shape` is an installed
    projection (`installProjection`, gated on the `shape` writer);
    `metaReadRaw` names no field (own `meta`, then a registered
    `bindingKey` slot through a generic accessor, then a projection);
    `typeShape`/`equalityShape` moved from the accessor layer to
    `refinements.ts`, where the chain they walk lives. Plan §9.6.
  - **Progress.** C5 (2026-10-24): ruling 2 option (a). `installAnalysis`
    (gated on the `effects` writer, keyed `channel:question`) replaces
    `setEffectsInspector` and `setDivergenceProbe`; the purity and
    invariant gates read `effects:inferred` and `effects:diverges` by
    name and error if missing once a pass has begun. Found:
    `setInlineCutoff` in the evaluator is a fourth injection point of the
    same shape (plan §9.7).
  - **Progress.** Exit (2026-10-24): `viralOnto` and `mergeOverMeta` in
    the metadata unit; `evaluator.ts` assigned to `evaluator` alone;
    `units`: 162 edges, 57 ok, **2 violations** (evaluator → refinements,
    evaluator → effects: the effect and knowledge inference inside the
    loop, B-146), 103 unresolved, 5 mixed files. The §5.7 survey re-run:
    `kind === Structure` sites 152 → 166, the storage plane at 15 sanctioned
    accesses. **B-128 (b) and (c) are unblocked**; the two violations are
    the ratchet's (B-149) known baseline.
  - **CLOSED 2026-11-17, dissolved by "An extension is made of functions and metadata fields"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-113** · L0 · T-tooling · **TailCall forwarding is convention-only.**
  Body wrappers (`type_check`, the `*_attach` family) must forward the
  TailCall sentinel or a tail call silently degrades to an ordinary call — a
  performance cliff, not an error. Enforced today by a recurring-lesson note
  in `PROCESS.md` §6 and nothing else. Candidate boundary invariant: a wrapper
  that swallows the sentinel should fail the suite
  **CLOSED 2026-11-17, dissolved by "Tail calls by sentinel and loop", with "A body clause is a notation"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-114** · L0 · **Completion confluence is not guaranteed by
  construction.** The B-028 arc found an arrival-order bug (an instance kept a
  stale symbol when one field resolved before another) and FIXED it with
  completion replacement — but nothing establishes that arrival order cannot
  matter. This is candidate **R16** (determinism) with no specification item
  and no test that would catch a recurrence. Needs: the property stated, then
  either a construction that guarantees it or a test that samples orders
  **CLOSED 2026-11-17, dissolved by "The same program and the same information give the same result"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-115** · L2 · **Law backings ride two carriers.** Raised by the
  concept spine (S3, `concepts.md` §39). A proof's OWN rule backing is a set
  of plain data bindings (`equality`, `lawName`, `lawTier` — the E-R6
  fields, dispatched as `p.lawTier`); the TRANSITIVE backing set the
  assumption ledger aggregates is a host-plane property (`lawBackings`, via
  `stampBackings`/`backingsOf`). Two carriers for one concept, split by
  aggregation depth rather than by meaning, and nothing tells a reader which
  to use. Either unify them or state the rule. **Closes inside B-118(d)**
  (S5 triage): the host-plane half is one of four carriers on the wrong
  plane, and moving it to a metadata field with an accumulating rule is the
  unification
  **CLOSED 2026-11-17, dissolved by "Law strengths and the transitivity gate", with "Every result says how strongly it holds"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-116** · L2 · **Interface's two guarantees are enforced
  independently, and one of them fails silently.** Raised by the concept
  spine (S3b, `concepts.md` §36). An interface has two properties: **no
  construct** (tested by `InterfaceKind`'s predicate, checkable from any
  value) and **all members signature-only** (guaranteed only by
  `Interface.define`'s construction, not checkable from the value). Nothing
  ties them — a type could satisfy the kind's predicate without having been
  built by `Interface.define`.
  - **The silent failure**: `Interface.define({greet: self => "hi"})` accepts
    the lambda, records `greet` as a **signature**, and **discards the body**
    with no diagnostic (measured — the member has no `value`, only a
    `fieldType`). Either reject a body at declaration or state that it is
    read as a declaration
  - **Why the definitions collapse here**: "has no construct" reads like
    ABSTRACTNESS, and in a language with inheritance an abstract type and an
    interface are different things. Allegro has no abstract types — D44
    deleted the declared is-a edge, and abstractness is defined by what you
    can EXTEND. With nothing to extend, "cannot be instantiated" and "exists
    to be drawn from" coincide, so the predicate happens to select exactly
    the interfaces. A property of this type system, not a general truth, and
    worth stating because the type system is being rebuilt around the absence
    of `extends`
  - **CLOSED 2026-11-17, dissolved by "An interface is a type drawn from, not instantiated"**, by the maintainer's ruling of 2026-11-17: an interface refuses a method body. The decision's text does not say so yet; line 13 of B-197 (evidence against a ruled decision) asks for it. The record `docs/records/rebuild/backlog-under-the-freeze.md` had classed it still needed by the kernel stream.

- [x] **B-117** · L2 · **The verdict is assembled out-of-band rather than
  accumulated.** Raised by the concept spine (S4b, maintainer correction —
  `concepts.md` §45). S4 had claimed this as a REQUIREMENT gap (candidate
  R15: the requirement set is per-value, the verdict is program-level). That
  was wrong. **A program is a value**, and accumulating metadata across an
  expression is what channel operations already do — effects union upward,
  errors are viral, `div` is an effect and unions too. On that model the
  verdict simply IS the top-level value's accumulated metadata, and it is
  each channel's responsibility to define an accumulation that reaches it.
  R3' plus SC-7's `union` already say this; **R15 is withdrawn**.
  - **The evidence that the implementation does not work that way**:
    `buildVerdict` in `src/pcp.ts` WALKS `evalCtx.bindings` out-of-band,
    iterating top-level bindings looking for discharged proofs, rather than
    reading accumulated metadata off a value. And the `warnings` field is
    registered with rule **`union`** — precisely the accumulating discipline —
    and is **UNUSED**. The mechanism exists and nothing reaches for it
  - **This explains B-057/CT-R6.** Contracts are missing from the verdict
    BECAUSE contracts have no accumulating field. Under out-of-band assembly,
    adding them means adding a case to `buildVerdict`; under accumulation it
    means giving contracts a field with `union` propagation and they arrive
    for free. A channel that does not accumulate is simply absent from the
    verdict — a better account than "somebody forgot"
  - Interacts with **B-112** (plane interfaces): "accumulate toward the
    verdict" is arguably a fifth owed interface, or the `union` rule applied
    at whole-program scope. Sequencing question, not a separate problem
  - **A third instance, with a sharper example than the argument** (found at
    B-125, 2026-08): a program calling an **undefined function** verifies
    clean. `x = no_such_function(1)` residualises — correct under R2 — and
    `verify` reports *"Verdict (verified)"* with a clean assumption ledger,
    while `inspect` on the same program reports `unresolved refs:
    no_such_function`. The information exists and does not reach the verdict,
    which is this item's whole thesis and B-057's too
  - **CLOSED 2026-11-17, dissolved by "Every result says how strongly it holds", with "A refutation marks everything computed from it"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-118** · L0 · **Four carriers ride the host plane that belong on the
  metadata plane.** Raised by the concept-spine S5 triage: four deltas filed
  against three different owners are one fix. `concepts.md` §18's placement
  rule — *a plane is chosen by who may write the data and what evaluation
  must do to it* — was never applied to these, and each was put on the host
  plane because the host plane is where a JS property goes when nobody asks
  the question.
  - **(a) Inferred effects** (delta 41). The inferred set is a
    ComposedFunction expando while the DECLARED set is a metadata field with
    a `union` rule. Two carriers for one capability, split by provenance
  - **(b) The abstract domain** (delta 34b). Rides a host property on a type
    while the knowledge it belongs to is a metadata channel (§34, §34b)
  - **(c) ComposedFunction's analysis metadata** (delta 7) — `partial`,
    `decreasesMetric`, `genericParams` and the rest of
    `PRESERVED_FN_META_KEYS`, kept across clones by a hand-maintained list
    precisely because propagation does not reach them
  - **(d) The transitive law backing set** (delta 39) — `lawBackings` via
    `stampBackings`/`backingsOf`, while a proof's OWN backing is plain data
    bindings. This is **B-115**'s "unify them or state the rule", and moving
    the host-plane half onto a metadata field with an accumulating rule IS
    the unification, so B-115 closes here rather than separately
  - **The test that distinguishes this item from B-107(f)**: deltas 15 and 18
    are host-plane data that is correctly PLACED and wrongly DECLARED
    (`parent`, `isScope`, `scopePredicates` on the value interface) — that is
    B-107(f). These four are wrongly PLACED. Undeclared planes made the two
    indistinguishable, which is why they were filed apart
  - **Gated on B-109(a)** (registration moving to the owning layers): a layer
    registering its own channel is what gives these a field to move onto.
    Campaign chunk C7 — `docs/plans/concept-spine.md` §9.3
  - **Not a blanket rule.** The host plane is legitimate and §18 says what
    belongs there. Each of (a)–(d) must be argued individually against the
    placement rule; the finding is that none of them ever was
  - **CLOSED 2026-11-17, dissolved by "An extension registers its own fields"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-119** · L0 · **`Context` still names three different things.**
  Measured by the C9 naming pass, which deliberately stopped at the line it
  could defend. C9 renamed every DECLARED name in which "Context"/"Ctx"
  denoted the retired composite KIND — a settled decision whose surface name
  lagged. What remains is **role-qualified** and could not be renamed
  mechanically, because the roles themselves are not all settled:
  - **(a) `evalCtx` — 603 occurrences, and a public field.** It is the
    evaluation **scope**: `evalCtx = scopeNew(below)`, it has a `parent`
    chain, and `concepts.md` §15 defines Scope. So the rename (`evalScope`)
    is *settled*, but it is an API change — `evalSource`'s result field, read
    by `pcp.ts`, the CLI, the web bundle and ~100 test sites — and it was not
    in B-107's ratified scope. Recommend doing it as its own single
    mechanical commit
  - **(b) `typeCtx` / `typeContextName` / `typePrivilegedCtx` / `intCtx` /
    `proofCtx` and ~45 more.** These denote a **type Context** — a term
    `concepts.md` itself still uses, in §30's own delta. Renaming them means
    first deciding what a Structure in the type role is called, which is a
    definition question for §30 and not a naming one. **Blocked on that
    entry**, per B-107's own scope rule: *anything whose right name is still
    an open question waits for its spine entry*
  - **(c) `src/parser.ts` has its own `makeContext`** — a **parse** context,
    unrelated to either, exported as `parserMakeContext`. Left alone (the
    file is generated and `@ts-nocheck`), and recorded because it is the
    third meaning and the reason the mechanical pass had to exclude a file
  - The finding worth keeping: one word carried three distinct concepts —
    the composite kind, four value ROLES, and a parser's own bookkeeping —
    and only the first was retired. Renaming the first makes the other two
    *more* visible, not less, which is the intended outcome
  - **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-120** · L0 · **LANDED 2026-09 — the entry-sequence composite** (D48(a), IC-2 option E).
  A Structure becomes a **sequence of optionally-keyed entries** — one thing
  that is both map and list — rather than a string-keyed map plus an ordered
  list view plus a dense special case. Ruled at B-108.
  **PLAN: [docs/plans/entry-sequence-composite.md](plans/entry-sequence-composite.md)
  (closed, 2026-09) — chunks E1–E6 ALL LANDED, suite 1202/1202. `dense`,
  `materializeView`, `viewMaterialized`, `slotCountBits`, `__length`,
  `isDense`, **W6** and `isMetaSlotKey` are all deleted; `concepts.md` §16 and
  §17 are retired in place and IC-2 is marked EXECUTED. Two places execution
  corrected the ruling (plan §5.1a, §5.3) and one place it corrected itself
  (§5.4). Residue with owners: the unenforced namespace property → **B-104**,
  `Structure.positional` → **B-133**.** The plan adds five probes: data structures measure mean **2.85**
  slots (median 2, mode 2, 97.1% ≤ 8); **0** of 166 dense structures ever
  materialize the legacy view, so the W6 invariant is vacuous; **0**
  numeric-keyed non-dense structures exist, so three fallback arms are dead;
  and **2254 of 2540** record structures hold *different objects* in
  `bindings` and `bindingList` for the same slot — delta 49 quantified. The
  entry sequence also already exists unnamed: `Binding` is an optionally-keyed
  entry, and `tree-builder.ts` reads `key === null` in twelve places against a
  list the map cannot represent.
  - **What decided it** (measured, 50-file corpus through the real CLI): data
    structures average **4.6 slots**, 97% have ≤ 8 and the modal size is
    **2** — a `Map` is overhead at that size. Every large by-name lookup is
    in a **scope**, and there are **227** scope objects in the whole corpus.
    `scopeLookup` runs 10,309 times; `dataOf` runs 453,199 times. The O(n)
    objection that ruled out a sequence-first composite for years was about
    the rarer operation by a factor of 44
  - **The consequence that makes it E rather than B**: the O(1) by-name
    requirement belongs to ONE role, and that role is not data. A scope keeps
    an index; the index sits **below** the specification because a scope is
    host-plane machinery
  - **What dissolves with it**: the dense region stops being a ROLE and
    becomes a representation (which its level tag always said it was); the
    materialized legacy view goes; **`__length` goes**, and with it the W6
    dense-view-coherence invariant and the entire remaining job of
    `isMetaSlotKey`. **This closes B-104(f) and B-104(b)** — the last dunder
  - **Interacts with B-121**: together they leave **one role — record** —
    which is what SC-5 said it was buying. Neither alone gets there
  - **Open for the plan**: the entry representation itself; how the scope
    index is built and invalidated; whether positional (null-key) entries and
    the dense case are one thing or two; the migration order against the 146
    role-presence sites; whether `bindings`/`bindingList` survive as views
    during migration. **Revisit trigger on the ruling**: a measured workload
    that puts large by-name lookup on the DATA path rather than the scope
    path — that is the assumption E rests on

- [x] **B-121** · L0 · **LANDED 2026-08 — the carrier is deleted.** Metadata is
  a field on every value, supplied at construction (D48(b)(c), IC-3).
  **PLAN: `docs/plans/metadata-on-values.md` (COMPLETE) — C1–C7 landed, suite
  1202/1202, every completion count at zero: `primary`, `isCarrier`,
  `CarrierStructure`, `withMetadata`, `dataOf`.**
  - **Two corrections to the plan as ruled**, both recorded rather than
    quietly absorbed: `withMetadata` was **one** operation, not four (the
    patterns differ only in argument provenance), and **`concepts.md` §11's
    delta is left OPEN** — the data plane now has no reader at all, which runs
    against B-128 and should be re-opened by that work rather than inherited
    from a deletion chunk that was not weighing enforcement
  - **What the migration cost, which is its most reusable output**: removing a
    representation broke **eleven sites no author knew depended on it**, every
    failure SILENT — a check stopped firing rather than throwing. → **B-127**
    (grep cannot see the questions that matter) and **B-128** (layer
    separation stated but not policed)
  - The plan adds
  four probes not in this entry: retyping `withMetadata` to return `Value`
  typechecks with **0 errors** (nothing depends on attachment producing a
  Structure); `newCarrierStructure` has exactly **2 callers, both inside
  `withMetadata`** (carriers can be eliminated atomically); the evaluator's
  carrier arm is a hand-written dispatch to the inner kind, which the new
  representation performs by construction; and **185** `kind ===/!==
  ValueKind.Structure` comparisons are the real — behavioural — risk surface. The carrier is deleted: a non-composite
  value no longer becomes something else in order to carry a field. Ruled at
  B-108; **arc, not a chunk — plan first.**
  - **What decided it**: of 240,820 value allocations, **56,123 are
    carriers** — 74% of all structures, and more than there are Bits values
    (35,060) — and **98.5% hold exactly one field** (99.4% of that is
    `type`). `dataOf` is called 453,199 times and really unwraps 182,311
    (40%). The most common act in the system is allocating an eleven-field
    `Structure` so a `Map` can hold one entry
  - *Baseline note (2026-08): **B-122 has since removed 17,169** of those, so
    the live figures are 38,954 carriers and 70.2% of structures. The ruling
    rests on the shape, which is unchanged — carriers still outnumber the
    Bits values they wrap*
  - **It is not a new mechanism.** Structures already work this way —
    `withMetadata` with a Structure primary takes `deriveWithChannels`, no
    carrier. The carrier exists only because the other six kinds have nowhere
    to put the field. The **read surface needs no change**: `channelReadRaw`,
    `componentsView` and `cloneComponents` already take a `Value`, cast, and
    read `.components`
  - **(a) Host shape. DONE at C1**: `MetadataBearing { meta?: Metadata }`
    (with `Metadata = Map<string, Value>`) extended by all seven value
    interfaces; `Structure.components` renamed `meta`. Widened by the
    vocabulary ruling to **430 identifier renames across 28 files** — the
    whole `channel*` family became `metaField*`/`meta*`, since **today every
    registry entry is a metadata field**, which also settles B-111's naming
    half and leaves that item structural
  - **(b) Why optional, and it is NOT laziness.** Allegretto defines no
    fields (R6/R11), so under `--base` a value legitimately carries nothing.
    The two populations without metadata are: every value in Allegretto mode,
    and engine intermediates that never become program values. It **cannot**
    be a required argument of `makeInt` — that would make L0 depend on a
    concept it does not have, B-110's violation in the construction path.
    Optional in the type, **always declared on the object**, per the stable-
    hidden-class convention `types.ts` already states on `makeParam`
  - **(c) Construction takes metadata.** 12 call sites literally read
    `withMetadata(makeInt(0), m)` — the value never exists without it — and
    one of them is **PE Rule 1** (`evaluator.ts:511`,
    `withMetadata(makeExpr(residualFn, evalArgs), components)`), on the path
    that allocates 101,611 Expressions. The factories already exist and are
    already an enforced chokepoint (W4); they simply do not take metadata
  - **(d) Four operations, four names.** Classifying all 45 non-test call
    sites: **create** (12), **derive** — same datum, new metadata (10),
    **map** — new datum, metadata carried (9), **stamp** (~14). The map case
    is spelled as TWO calls (`withMetadata(newP, cloneComponents(v))`) and
    omitting the second **silently drops metadata** — the same
    convention-only obligation as the TailCall sentinel (B-113). Naming it
    removes the way to get it wrong
  - **(e) The clone concerns are already solved, per kind.** Carriers wrap:
    Bits 50.5% (none), PrimitiveFunction 46.0% (host expandos — `primitives.ts`
    already clones one and re-stamps `CHANNEL_WRITER_BRAND`), ComposedFunction
    1.3% (`param.owner`, `PRESERVED_FN_META_KEYS` — the shared helper CLAUDE.md
    mandates), Expression 1.3% (`memo` — the clone must SHARE it), Param 0.8%,
    **Symbol 0.0%** — so the interning hazard (SC-4: identity = FQN) does not
    arise today. **RULED (maintainer, 2026-08): `param.owner` continues to
    represent the ORIGINAL function.** This is the behaviour-preserving
    answer and the one `remapParams` already implements; stated here rather
    than inherited, because PE's Param-call branch reads it and a clone that
    silently re-pointed it would change evaluation
  - **(f) Why copy-on-attach, stated once so it is not re-litigated.**
    Measured: 59,027 attachments, **19,817 (33.6%) targeting an object that
    has already been given metadata**. Metadata is a property of a value *in
    a position*, not of the datum. Both no-allocation designs fail on that
    one number — in-place mutation lets the second stamp overwrite the first
    everywhere the value is held, and a side table (`WeakMap<Value,
    Metadata>`) fails identically because its key is the object. D22 is the
    rule adopted *because* of this, not the reason itself
  - **(g) The legitimate in-place case, to be stated as a rule**: while a
    value is provably unshared — during construction, before it escapes. The
    carve-out already exists twice (`structure.ts`'s grandfathered builder
    idiom; `writeShape` for identity-sensitive type Contexts, ruled at B-104
    chunk 3) as an idiom rather than a rule. *Stamp in place only before the
    value escapes; after that, derive*
  - **SURVEY DONE 2026-08** (`docs/plans/metadata-on-values.md` §5.1b), which
    is what should have preceded the first C2 attempt. **182** comparison
    sites against `ValueKind.Structure`; **144** have branches that never
    touch the metadata plane and are unaffected; of the **38** that do, **23**
    test a subject that is definitionally a TYPE. **15 sites actually break.**
    The survey independently flags all three the trial-and-error attempt
    found, and explains the failures that attempt saw but had not traced —
    `formatValue` (strings printing as raw Bits), viral-field propagation
    (errors no longer viral through `==`), and the error-carrying `if`
    condition. **Most of the 15 need the guard DELETED, not replaced**: the
    metadata accessors are already total, so the kind test is a pre-C1
    necessity that is now redundant. One (`totality.ts:173`) reads
    `(v as any).primary` through an `any` cast — a plane violation the
    boundary lint cannot see, and B-104's to count
  - **C2 LANDED 2026-08**, suite **1202/1202** — in three gated steps, after a
    first attempt was backed out at the gate. `withMetadata` attaches to a
    per-kind clone; carriers stop being created; `dataOf` still compiles and
    returns `v` (C5 deletes it). Two classes the survey could not see, each
    enumerated in ONE instrumented run: **`dataOf` was stripping metadata as a
    side effect of peeling** (five re-stamp sites that mean `withTypeReplacing`),
    and **six sites asking "carries metadata?" without naming a kind** —
    `isCarrier` ×3, `carriesViralField`'s kind guard, `checkProvenClauses`'s
    peel, and the metadata merge living only in `evaluate`'s Structure case.
    Every one silently disabled a check rather than throwing: annotations
    stopped rejecting, a failing `proven` clause downgraded to a skip, and
    `effects` stopped unioning. One of the six (`unifyTypes`) was NOT a
    stand-in — it separated a value-carrying-a-type from a type Context — and
    was restated, not deleted. `docs/plans/metadata-on-values.md` §5.1c
  - **C7 LANDED 2026-08**, closing the arc. The in-place rule is stated in
    `structure.ts` beside the D22 carve-outs (*write in place only while the
    value is provably unshared; after it escapes, derive*), with `writeShape`
    citing it as the rule's second clause rather than an exception. `concepts.md`
    §10 retired in place — the numbers are stable identifiers, so renumbering
    forty entries to delete one buys nothing — and §11 rewritten. Spine delta 50
    closed; delta 51 closed AS CORRECTED. `docs/plans/metadata-on-values.md` §5.1h
  - **C5 LANDED 2026-08**, suite **1202/1202**. `dataOf` deleted with **849**
    call sites across 32 files; the retired-name lint now forbids `dataOf` as
    well as `primaryOf`. **Safe in a way C2 was not**: after C4 the body was
    `return v`, so removing a call cannot change runtime behaviour — only
    static types move, and every such move is a typecheck error rather than a
    silent one. Three classes surfaced, all caught by `tsc`: **precedence**
    (2 — removing a wrapper re-binds a following `as`), an **inference
    barrier** (4 — the declared `Value` return was breaking a control-flow
    cycle in `walkForWhen`), and one self-assignment. Two test assertions were
    disarmed BY the transform (`dataOf(p) === p` → `p === p`) and retired.
    **Open tension with B-128**: the data plane loses its named reader.
    `docs/plans/metadata-on-values.md` §5.1g
  - **C6 LANDED 2026-08**, suite **1202/1202**. The factories take metadata
    (D48(c)) and the 12 create-then-attach sites collapse, PE Rule 1 first.
    **(d)'s "four operations" is corrected to one**: derive, map and stamp are
    all `(datum, metadata) → value` and differ only in where the arguments come
    from. The 10 derive sites became stamps by deleting `dataOf`, which is the
    evidence — derive was stamp seen through the peel. `withMetadata` is renamed
    `withMeta` to join the `*Meta` family, so the completion test's
    `withMetadata` → 0 is met by RENAME rather than by decomposition.
    `carryMeta` stays as the one named pattern, on a hazard argument rather than
    a logical one. `docs/plans/metadata-on-values.md` §5.1f
  - **C4 LANDED 2026-08**, suite **1202/1202**. `primary`, `isCarrier`,
    `newCarrierStructure`, `CarrierStructure` and W1/W5 deleted; `dataOf` is
    now `return v` and waits for C5. The carrier was already unconstructed —
    the factory had no callers and a probe recorded **zero** across 1200
    tests — so every deletion was dead code. **The ruling-3 review found a
    live regression**: W2 and W3 were checked only inside the walker's carrier
    branch, so C2 killing that branch silently removed them from **564 of
    2034** metadata-bearing values, leaving W2 with no coverage at all. Both
    now key on `meta` rather than on kind (corpus inspects 3062, not 1470).
    Also recorded: deleting a field can silently disarm an assertion that
    merely mentions it — `types-battery.ts`'s `|| result.primary === undefined`
    would have become an unconditional pass. `docs/plans/metadata-on-values.md`
    §5.1e
  - **First C2 attempt, backed out at the gate, 2026-08** — see
    `docs/plans/metadata-on-values.md` §5.1a for the full record. The root
    cause is one idea repeated: throughout the evaluator, *"does this value
    carry metadata?"* is asked as *"is its kind Structure?"*, which held only
    while attaching metadata WRAPPED a scalar. Three instances found and fixed
    (each one line, each a different symptom); a second class found in seven
    hand-written ComposedFunction clones that carry `genericParams` and
    `PRESERVED_FN_META_KEYS` but not `meta`; and §6 ruling 2's premise
    corrected — the ruling stands, but `param.owner` identity is the
    SUBSTITUTION KEY, so a metadata clone needs `sameComposedFn` at the
    comparison sites or every call residualises. ~20 failures down to 14 with
    the classes narrowing, but the tail was unknown, so the chunk stopped
    rather than being pushed through. Nothing landed red
  - **Migration is strictly additive** and each step lands green: (1) add
    `meta?` to the six interfaces, rename `Structure.components` → `meta` —
    no behaviour change, nothing writes it yet, the readers already read it;
    (2) attach to a per-kind clone instead of a carrier — one function, the
    only risky step; `dataOf` still compiles and returns `v`; (3) delete
    `primary` (194 occurrences), `isCarrier` (14), `newCarrierStructure`, W1
    and its walker; (4) delete `dataOf` (902 occurrences) and its call sites
  - **Separate, and possibly bigger**: **25,842 carriers wrap
    PrimitiveFunctions** — registry singletons — each holding one `type`
    field, and 33.6% of all attachments hit an already-attached object. That
    smells like the same primitive being typed identically over and over.
    Memoizing `(datum, fields) → value` is orthogonal to this item and was
    not measured; do it as its own investigation, not inside this arc

- [x] **B-122** · L0 · **LANDED 2026-08.** `wrapAsUntypedFunction` rebuilds a
  constant, once per primitive per scope-layer build.
  - **Result, measured before and after on the same instrumentation:**
    carriers **56,123 → 38,954** across the corpus — **17,169 allocations
    removed, exactly the predicted hit count** — and total structure
    allocations 72,691 → 55,522 (**−23.6%**). Prediction and outcome agreeing
    to the unit is worth recording on its own: the memo key
    `(datum identity, field identities)` modelled the real duplication
    exactly, which is why the investigation could rule out the general memo
    with confidence rather than by taste.
  - **Implementation**: a `WeakMap<object, Value>` in `types-std.ts`,
    memoizing **only** `PrimitiveFunction` inputs, where determinism is
    *provable* rather than argued — a PrimitiveFunction has no `primary` (so
    `dataOf` is identity) and no `components` (so `cloneComponents` is
    empty), and `UntypedFunctionType` is a module-level const. Other inputs
    take the unmemoized path, because a Structure's components can still be
    populated during construction and a cache must not rest on a claim about
    every possible input.
  - **Test** (`types-battery.ts`) pins both halves: the same primitive
    answers the same wrapper object, and **two independent evaluations
    resolve `print` to the same object** — the property that makes the saving
    scale with scopes and modules rather than being per-call.
  - *Original analysis follows.* Result of the memoization investigation
  the D48 review flagged (2026-08). The investigation's answer is **do not
  build a memo** — the win is one loop-invariant, and hoisting it needs no
  cache at all.
  - **What was measured** (pre-landing). Keying every `withMetadata` call by
    `(datum identity, field names + field-value identities)` over the 50-file
    corpus: **19,070 of 59,027 attachments (32.3%) are exact repeats**. But
    they are not spread out — **17,169 of them (90%) are one kind**:
    PrimitiveFunction, at a **66.4%** repeat rate. Bits repeat only 5.8%,
    Structure 0%, Param 0%
  - **The single cause.** `wrapAsUntypedFunction(prim)` in `types-std.ts`
    does `dataOf(fn)` + `cloneComponents(fn)` + `set("type",
    UntypedFunctionType)`. For a bare registry primitive that is
    **deterministic** — same input object, same constant type, same result
    every time. It is called from **two** Layer-1 builders that each iterate
    every primitive (`runtime.ts:148`, the resolution map; `runtime.ts:743`,
    the primitive scope layer), and again per module load
  - **Single-process counts**: `tests/arrays.alg` → **354 calls over 177
    distinct primitives**; `tests/modules.alg` → **708 calls over the same
    177**. So the wrapper is rebuilt 2× per primitive per process, 4× with
    one module, and it scales with module count
  - **The fix is D48(c), not a cache.** Give the primitive its type where the
    primitive is created — once — and let both Layer-1 builders reference the
    same value. No content key, no 40k-entry table, no retention hazard.
    354 → 177 for a single file; the saving grows with modules
  - **Why sharing one wrapper object is safe**, by an argument the code
    already relies on: the untyped branch of both builders already binds the
    **same singleton** `prim` into every scope, visibility lives on the
    Binding not the value (D42/V-R4), and the wrapper is an immutable value —
    anything attaching further metadata derives a new one
  - **Why a general memo is NOT worth building.** After this hoist the
    residue is **1,901 repeats — 3.2% of attachments** (Bits 1,657,
    ComposedFunction 225, Expression 19). Capturing that would need a
    content-keyed table of ~40,000 entries holding values alive, to avoid 3%
    of allocations. The measurement argues against the general mechanism as
    clearly as it argues for the specific fix
  - **Independent of B-120/B-121** and survives both unchanged: in either
    representation the point is that the typed primitive is built once. Can
    land before them or inside B-121's construction work

- [x] **B-123** · L0 · **The metadata base surface: two unguarded paths, and
  D28's subsumption never executed.** Found by the B-121 C1 review of every
  registered primitive carrying the old `channel`/`component` vocabulary
  (maintainer request, 2026-08). The naming question turned up two soundness
  holes and five primitives that a ratified decision already said to delete.
  - **(a) `mv_set` is a user-reachable TYPE-FORGERY path.** It writes any
    non-integrity metadata field with **no writer capability** —
    `assertNotIntegrityKey` blocks only `discharged` and `source`, so `type`
    is writable by any program. Verified end to end:
    - `mv_set(5, "type", String)` succeeds; `type of` it answers `String`
    - `f(s: String) => s` **accepts** it and prints the bits of `5` as text
    - `g(n: Int) => n + 1` applied to `mv_set("hello", "type", Int)` returns
      **478560413033** — the bytes of `"hello"` plus one
    This contradicts **D23** (writes are capability-gated) and **D28**, which
    names `type` as owned by the type-system extension. Annotation checking is
    defeated from ordinary user code, and the result is garbage rather than an
    error — the opposite of "build safety in"
  - **(b) `channel_read` bypasses the D47(e) observe guard.** `component_get`
    returns `none` for the `source` field precisely so the observe effect
    cannot be laundered; `channel_read` has no such check and returns the
    source AST. Verified: `channel_read(x, "source") == none` is **false**
    while `component_get(x, "source")` is `none`. Two readers of the same
    plane, one guarded, one not — and the unguarded one has zero uses
  - **(c) D28's subsumption is unexecuted.** D28 ruled
    `mv_new`/`mv_primary`/`mv_get`/`mv_set`/`mv_components` and `component_get`
    SUBSUMED into `channel_read` / channel writers / `channel_list`. The
    `*_attach` half landed; this half did not. `mv_new` and `mv_primary`
    become meaningless under **D48(b)** (a carrier with no metadata; `dataOf`
    as identity), and `mv_get`/`mv_components` are worse-behaved duplicates —
    `mv_get` throws where `channel_read` returns `none`, `mv_components`
    returns an `id`-Expression where `channel_list` returns a typed array
  - **Usage, measured**: **none of the ten** appears in `lib/`, `tests/*.alg`,
    `demos/`, `website/`, `pcp/` or `bench/`. `component_get` is reached only
    as the lowering target of the `Y of x` syntax, so renaming it is invisible
    to users. `channel_list`, `mv_new`, `mv_primary`, `mv_get` and
    `mv_components` have **zero suite references** as well
  - **`mv_set` is both the hole and the test of the hole**: its only five
    suite references are forgery-attack tests proving the *integrity* gate
    holds. Deleting it removes the attack surface those tests exercise, so
    they need rewriting against whatever write path survives — PROCESS §6
    applies, and the tests should be reviewed individually the way B-121's
    ruling 3 treats W1/W5
  - **Public surface**: none. These names appear only in `docs/book/`,
    `docs/decisions.md` and the untracked `web/dist` bundle — not in
    `language-reference.md`, `getting-started.md`, the README or the website
  - **(d) CORRECTION, 2026-08 (B-125): deleting `mv_set` closed the
    demonstrated exploit but NOT the underlying defect.** The root cause is
    one line further down: **`type` is not registered as a metadata field at
    all.** The base registers eleven — `shape`, `error`, `effects`,
    `predicates`, `domain`, `knowledge`, `bound`, `discharged`, `warnings`,
    `source`, `exported` — and `type` is not among them, though it is *the*
    field (99.4% of all metadata) and the one the type system dispatches on.
    Consequences, verified:
    - `channel_register("type", "viral")` **succeeds**, where the same call
      for `discharged` or `source` is refused as already-registered. Under
      D23/D24 the first registrant holds the writer, so **the type field's
      write capability is unclaimed and available to any program**
    - a writer minted that way forges the read: `w("hello", Int)` then
      `type of` it answers `Int`
    - `type` is also absent from `INTEGRITY_FIELD_NAMES`
    - **The decisive evidence, found by accident.** A first attempt to pin
      this gap ran `channel_register("type", "viral")` inside the boundary
      battery. It **broke six unrelated tests** — refinement knowledge across
      a function boundary, the knowledge-bounds matrix, the conformance
      split, the kind tower, carrier transparency, and the `basics.alg`
      baseline. Registering `type` re-rules its propagation for the whole
      **process**, so one Allegro program can change how types propagate for
      everything evaluated afterwards. That is a larger defect than the
      forgeable read, and it is why the capability is worth holding
    - **Not established**: whether a single program can exploit this against
      *itself* end to end. Probes through the writer path residualised rather
      than computing a wrong answer, apparently because the whole chain stays
      unresolved rather than because of any guard. Recorded as unknown rather
      than claimed either way
    - **Pinned** by boundary test *forgery G* (B-125), which asserts through
      the registry — `metaFieldSpec("type") === undefined` — rather than by
      attempting the registration, precisely because attempting it corrupts
      the process
  - **CLOSED 2026-08 at B-109.** The type system now registers `type` with
    `integrity: true` at layer init, so `channel_register("type", …)` is
    refused and the capability is held by its owner. Both halves of the
    original finding are therefore closed: the unguarded write path (`mv_set`,
    deleted at B-125) and the unclaimed capability behind it
  - **CLOSED 2026-11-17, dissolved by "The kernel's primitives are pure and few", with "The `Y of x` component-access form"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-124** · L0 · **Guard-coverage audit: every path to a guarded
  operation must carry the guard.** Raised by B-123, where two independent
  soundness holes turned out to be **one class of defect**: a guarded
  operation reachable by a second, unguarded path. `mv_set` reached the
  metadata write without the capability check; `channel_read` reached the
  `source` field without the observe guard `component_get` enforces. Neither
  is exotic, and neither was found by testing — both were found by reading
  the surface while renaming it.
  - **Why the suite missed them, precisely.** The forgery battery enumerates
    **attacks** (`discharged`, `source`), not the **protected surface**. It
    asserts "this attack is refused", so an unprotected field nobody thought
    to attack — `type` — was never asked about. A hand-written attack list
    can only find the attacks someone imagined
  - **The fix has the shape of the existing boundary ratchet.** Both sides
    are enumerable from data the codebase already holds: the guards are few,
    and the paths reaching them are the registered primitives. So the test
    becomes a **cross-product** rather than a list — for every guarded
    operation × every path that reaches it, assert the guard fires — and a
    newly added path that is not on the reviewed list fails the suite until
    it is. That is the `boundary-baseline.json` mechanism, applied to
    capability rather than to lint patterns
  - **The guards to enumerate**: integrity-field writes (capability, D23/D24);
    `source` reads (observe effect, D47(e)); private member access
    (`scopeHoldsPrivilege`, D41–D43); proof discharge (kernel writer);
    declared effects (CE-R1); annotation and refinement checks; immutability
    (D22)
  - **Scope discipline** — this is deliberately NOT an open-ended "review the
    system for soundness". Both known holes are instances of one enumerable
    class; an unbounded review would produce a document rather than a fix.
    Other classes get their own item when evidence for them appears
  - **The honest limit, recorded so the audit is not oversold**: a suite
    refutes soundness, it never establishes it. The cross-product moves the
    claim from *"we tested the attacks we thought of"* to *"we tested every
    combination the registries admit"*, which is bounded and checkable but
    still not a proof. The project's own thesis names the end state — the
    property stated in Allegro and discharged, not tested (`docs/book/vision.md`
    §1–§2, and the Vivace formal model in `concept-spine.md` §4a)
  - **First deliverable**, before any generated test: the guard × path table
    itself, as evidence. It is the same move the concept spine made — write
    down what is actually there, and the gaps are visible without a test
    having to find them
  - **CLOSED 2026-11-17, dissolved by "Authority is an unforgeable value"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-125** · L0 · **LANDED 2026-08.** Delete `mv_set`, and rebuild the
  three tests that use it (maintainer ruling, 2026-08; B-123(a)). `mv_set` is the
  type-forgery path. Its three test call sites divide two ways, and the
  division matters because **two of them become unfalsifiable once it is
  gone** — an impossible operation cannot be tested for refusal.
  - **(a) `equality-laws.ts:750`** — *"forged source origination is refused"*.
    Uses `mv_set(5, "source", 42)` as the attacker's tool. The PROPERTY (no
    origination of `source` without the kernel writer) survives and becomes
    true **by construction**: with `mv_set` gone, the only user-reachable
    write is a registered writer, and `channel_register("source", …)` is
    refused as already-registered. Replace with the no-path assertion; the
    test's second half (`component_get(x, "source")` answers `None`) is
    independent of `mv_set` and stays untouched
  - **(b) `boundary-tests.ts:859`** — *"forgery D"*. Uses
    `mv_set({x: 1}, "discharged", 1)`. Same shape as (a): the property
    survives, the vehicle goes, the replacement is the no-path assertion.
    The first half of the test (reads are free) does not involve `mv_set`
  - **(c) `boundary-tests.ts:842`** — *"forgery B"*. This one uses `mv_set`
    **benignly**, to prove that writing metadata produces a NEW value and
    leaves the original proof untouched. That property — copy-on-attach, D22
    — is valuable, unrelated to the gate, and needs a surviving write path.
    Rewrite it against a properly minted writer
    (`w = channel_register("note", "drop")` then `w(t, 42)`), which is a
    **better** test than the original because it exercises the real surface
    rather than the legacy bypass
  - **PROCESS §6**: (a) and (b) replace an assertion with a different one, so
    they are discussed and not silently dropped. Neither weakens: an
    unreachable operation is a stronger guarantee than a refused one, and the
    replacement asserts the unreachability rather than assuming it

- [x] **B-126** · L0 · **`param.owner` is now a two-state flag wearing a
  pointer's type.** Raised by the maintainer at B-121 (2026-08), after
  `ownsParam` retired the field's identity: *this may end up misunderstood and
  misused in the future.*
  - **What it is now.** `owner: ComposedFunctionValue | null` is declared as a
    back-pointer, and its **identity is read nowhere**. The only thing read is
    whether it is `null` — the parser collects not-yet-claimed params
    (`parser-helpers.ts:86`, `primitives.ts:387`), and `subst` treats an
    unclaimed param as matchable by position alone. So the field's live job is
    a single bit — *claimed / unclaimed* — and its declared type invites a
    reader to believe the pointer means something
  - **Why it invites misuse.** The type says "this param belongs to that
    function", which is exactly the belief that made a metadata clone break
    every function call at the first C2 attempt. Seven sites still write
    `p.owner = newFn` to keep a pointer accurate that nothing consults, two of
    them mutating a SHARED params array — the thing `modules.ts:83` and
    `evaluator.ts:770` both warn is corrupting. A field whose declared meaning
    exceeds its real one produces exactly this: maintenance work for an
    invariant no reader depends on, and a wrong mental model for the next
    person
  - **Options**, in rough order of preference:
    - **(a) Replace with a claimed flag** — `claimed?: boolean`, or drop the
      field and mark unclaimed params some other way. The seven `p.owner = fn`
      writes become one boolean set, and the two shared-array mutations stop
      being hazards because a boolean does not alias
    - **(b) Ask the question at the source.** "Unclaimed" is really "not yet
      in any function's `params`", so the parser could track its own set of
      pending params rather than marking them on the value — the same move
      `ownsParam` made for the other half
    - **(c) Keep the pointer and enforce it.** Only worth it if a future
      reader genuinely needs to go param → function, which nothing does today
  - **Not urgent, and not C2's.** Nothing is wrong at runtime; the risk is a
    reader's model. Best taken after B-121 lands, when the clone sites are
    settled and the change is a small one rather than a moving target
  - **Generalised by B-135** (2026-09): this is one instance of a host-plane
    property whose declared meaning exceeds its real one. Whatever rule B-135
    states should decide this item rather than the reverse
  - **CLOSED 2026-11-17, dissolved by "Positional parameters owned by membership"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-127** · T-tooling · **LANDED 2026-09 — `scripts/analyze/`, a
  binder-aware survey tool.**
  - **What landed**: four commands over `ts.createProgram` —
    `props <name>` (every access to a field, with the receiver's STATIC
    type), `any-props` (every access whose receiver is `any`),
    `kind-tests [Kind]` (every `x.kind === ValueKind.K`, with the static type
    of `x`, flagging tests the type already guarantees), and `refs <name>`
    (references by SYMBOL identity, not spelling). `--json`, `--include=`,
    `--exclude=`. See CHANGELOG.
  - **Validated against known answers before being trusted**: `.primary` 0
    (B-121 deleted it), `isMetaProtocolSlot` 3 real sites where grep says 4
    (the fourth is a doc comment), `kind-tests Structure` 152 sites of which
    6 have a subject that is already a single type.
  - **The finding that justifies the item**: the implementation carries
    **721** property accesses on an `any` receiver over ~93 distinct
    properties. The regex census in B-137 found **159**. `any` PROPAGATES —
    `(typeCtx as any).abstractDomain` assigns to `dom`, and `dom.kind`,
    `dom.lo`, `dom.hi` are then all unchecked — so counting CASTS undercounts
    the unchecked surface **4.5×**.
  - **Two infrastructure facts found on the way**: the project had no pinned
    TypeScript (`npx tsc` fetched latest), and `npx tsc` resolves through
    `node_modules/.bin` where any package shipping a `tsc` bin shadows the
    gate's compiler. `scripts/typecheck.sh` now invokes the compiler
    explicitly.
  - **This unblocks B-128's part (a) only.** The B-127 report said "B-128 can
    now be built on this", which overstated it: B-128's (b) and (c) need
    B-112's interfaces, as B-128's own sequencing line says. Corrected
    2026-09 at the maintainer's catch.

- [x] **B-128** · L0 · T-tooling · **Layer separation is stated but not
  policed, so code relies on representation without knowing it.** Raised by
  the maintainer at B-121 C2 (2026-08) as *the biggest learning*: *we were not
  using layer interfaces and that really hurt when the code started relying on
  implementation details — even unknowingly. We need to separate layers by
  interfaces and police the separation.*
  - **This is the enforcement half of B-112**, which owes the four plane
    interfaces themselves. An interface nothing is required to go through is a
    convention, and C2 measured what conventions cost
  - **What C2 cost, and why the word *unknowingly* is the point.** Attaching
    metadata changed representation. Nothing about the *interface* changed —
    `metaReadRaw`, `dataOf`, `getType` all kept their signatures and their
    meanings. Yet **eleven sites broke**, every one of them reaching past the
    interface at a representation detail: `.primary` (a storage slot),
    `kind === ValueKind.Structure` (a representation test standing in for a
    plane question), `isCarrier` (a predicate over storage). Not one author
    intended to depend on the representation. **Every failure was silent** —
    a check stopped firing rather than throwing, so annotations stopped
    rejecting, a failing `proven` clause downgraded to a skip, and `effects`
    stopped unioning. The suite caught them only because behavioural tests
    happened to cover those paths
  - **What "police" has to mean here**, since the planes are not modules:
    - **(a) The read surface is already the interface — LANDED 2026-09**
      (`npm run lint:planes`, `scripts/analyze/plane-lint.ts`). A
      binder-aware check: `Structure.meta` and `Structure.entries` are CLOSED
      outside `src/structure.ts` and `src/slots.ts`, `.bindingList` is
      ratcheted at 22 and may only fall. Verified to FAIL on a reintroduced
      `.meta` reach before being trusted.
      - **The surface was smaller than this row assumed**, and only the
        binder could say so. `.primary` is deleted (B-121). `.meta` is
        already **0** outside the accessor layer. `.entries` is **0 on a
        Structure** — of the 21 `.entries` accesses out there, 13 are
        `Object.entries` and the rest are Maps, so a regex would have
        reported 21 violations and every one would be false. Only
        `.bindingList` is genuinely open, at 22, seventeen of them in
        `runtime.ts`.
      - **`.bindings` is deliberately not policed.** This row listed it as
        storage, which was true before B-120 E3 and is not now: it is the
        derived read-only view, the sanctioned way to read the slot plane by
        name. Policing it would forbid the interface.
      - **`kind === ValueKind.Structure` is not yet policed** — 152 sites,
        and `scripts/analyze/index.ts kind-tests` can already classify them,
        but which are plane questions in disguise needs B-112's vocabulary
        before a rule can be stated. That is the counterexample below.
    - **(b) Make the representation unreachable rather than discouraged.**
      The strongest version is that no module outside the accessor layer can
      name the storage at all — which the host language can express (private
      fields, or a branded opaque type) and which needs no lint
    - **(c) A plane question must have exactly one spelling.** C2's whole cost
      was *"does this carry metadata?"* having eight. One exported predicate,
      and the check in (a) forbids the others
  - **The one honest counterexample, worth keeping in view.** `unifyTypes`'s
    `isCarrier` was NOT reaching past an interface — it separated a value
    carrying a type from a type Context, a distinction with no accessor to
    express it. The lesson cuts both ways: some of the eleven sites reached
    for storage because **the interface had no word for what they meant**.
    Policing without supplying the missing vocabulary just moves the problem
  - **Sequencing**: B-127 **landed** and supplies the analysis; **(a) landed
    on it**. **B-128 was not "unblocked" by B-127** — that claim was made in
    the B-127 report and is wrong; only (a) was. (b) and (c) wanted B-112's
    interfaces — (b) because making the representation unreachable needs
    somewhere else to reach, and (c) because one spelling per plane question
    needs the question to have a word. **B-112 landed 2026-10-24 and (b)
    and (c) are unblocked.** C2's survey, re-run at B-112's exit (plan
    §9.8): the storage plane is a short list (`meta` at 15 sanctioned
    accesses, the lint holding 0 outside), the representation tests are
    not (`kind === Structure` 152 → 166) — (c)'s work, with the words the
    installs now supply
  - **B-135 supplies the host plane's half of (c)**: a plane question with one
    spelling needs the plane to have a stated content rule first.
    `Structure.memberPrivilege`, written and read through `as any` and
    declared nowhere, is what an unpoliced host plane looks like today
  - **CLOSED 2026-11-17, dissolved by "Each decision lives in one replaceable unit of code"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.


- [ ] **B-129** · T-docs · **Editorial pass: bring the registers to P-006
  (registers hold uniform rows).**
  - **What**: rewrite `docs/backlog.md`, `docs/decisions.md` and
    `docs/CHANGELOG.md` entries to the declared row shape — what, when,
    status, pointer — moving reasoning into linked documents.
  - **Why**: P-006 binds registers from the v1.4.0 migration
    (2026-09-01). Existing entries predate it: many run 100–250 words with
    nested parentheticals, which the methodology's 2026-08-30 documentation
    review cites as the portfolio-wide anti-pattern this rule corrects.
  - **When**: scheduled work, not a migration duty — the v1.4.0 release note
    says editorial passes run on the project's own schedule.
  - **Owner note**: the technical-writer session takes the rewrites once the
    rules have been tested in ordinary work (owner ruling, 2026-09-01).
  - **Pointer**: methodology [P-006 (registers hold uniform rows)](https://github.com/majodali/methodology/blob/main/docs/rules/prose.md#p-006--registers-hold-uniform-rows)
    and its [style guide](https://github.com/majodali/methodology/blob/main/docs/style.md).
  - **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [ ] **B-130** · T-docs · **Editorial pass: P-001–P-005 across the Tier-1
  design corpus.**
  - **What**: `docs/book/concepts.md`, `docs/book/layers.md` and the
    area docs — headers that state their contents (P-005), citations
    carrying names (P-004), bold as structure only (P-003), one idea per
    sentence (P-002), sections readable from a link (P-001).
  - **Why**: same adoption; the P- rules bind new and edited prose from
    2026-09-01 and existing documents migrate on schedule.
  - **When**: after B-129, and after the rules have been exercised.
  - **Pointer**: methodology [style guide](https://github.com/majodali/methodology/blob/main/docs/style.md)
    and [P-001–P-005 (prose \& presentation)](https://github.com/majodali/methodology/blob/main/docs/rules/prose.md).
  - **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-131** · T-docs · **CLOSED 2026-09-05 — deviation D-1 retired.**
  - **What landed**: `docs/book/process.md` §3 now states all four of the
    released W-001's stop conditions (Tier-0 PR, maintainer-approved), the
    D-1 entry is gone from
    [docs/classification.md](classification.md#deviation-register), and
    `CLAUDE.md` reads `Deviations: none`.
  - **Correction to this row as written**: it said the second half was to
    "drop the deviation note from `docs/book/process.md` §3". There was no such
    note — PROCESS carried no D-1 or W-001 reference at all. What §3 needed
    was the opposite: it *stated the sequence mode more narrowly than the
    rule*, carrying two of four stop conditions, so the fix was adding the
    failed-check and asks stops rather than deleting anything.
  - **Pointer**: methodology [W-001 (two delivery modes, human-gated)](https://github.com/majodali/methodology/blob/main/docs/rules/working-agreement.md#w-001--two-delivery-modes-human-gated).

- [x] **B-150** · T-docs · T-tooling · **The document lints join the gate.**
  LANDED 2026-10-30 (lane S, unstreamed; the oracle of the book stream):
  `npm run lint:docs:check` and the same check in `src/test/tooling.ts`
  — anchors 0, order 0, bare identifiers at or below
  `scripts/doc-lint-baseline.json` (796 at landing; lowered only by
  `--update-baseline`, which refuses to raise); each lint probed against
  a known-bad document in a temporary root. The heuristic's limits: the
  ids count stays approximate (bold and links defeat the regex), which
  is why it ratchets rather than hard-fails at zero.
  - **What**: `npm run lint:docs` (`scripts/doc-lint.ts`, D52 Phase 0)
    runs report-only. Gate the `anchors` check (deterministic: every
    anchored link resolves) in `src/test/tooling.ts` beside the doc-ref
    lint; ratchet `order` at zero forward references; commit a baseline
    for `ids` (bare first-use identifiers, about 1,140 on day one) that
    may only fall, with the heuristic's limits stated.
  - **Why**: the census showed P-004 (citations carry names) held in about
    ten of fifty documents without a check. The standards proposal §5 says
    the lints are not optional.
  - **Blocked-by**: nothing; one chunk. Probe each check with a known-bad
    link before trusting it (the B-128(a) lesson).
  - **Pointer**: [D52](decisions.md); `docs/plans/documentation-book.md`
    §4.2; `docs/plans/documentation-standards-delta.md` §5.

- [x] **B-170** (the book, Part II and III chapters writable now) ·
  T-docs · **The planned chapters whose gate has passed.** Plan
  `docs/plans/book-chapters-now.md` (stream A, lane A, human-gated;
  filed 2026-10-30; rulings R1 to R7 taken and R8 (the chapters are
  written IR first) decided the same day, under W-009 (the methodology
  corpus writes its deliverables IR first) as adopted by B-173 (the book
  writes IR first)). Five chapters,
  one per chunk, in reading order: the evaluator (unit 13), the
  evaluation pipeline (unit 33), tooling (units 34 and 35), host
  environments, and the demo ladder with the rung-3 pilot (Part III).
  Each chunk updates the reading order, the table of contents, the
  unit status row and the spine entries it absorbs. Waits, by gate:
  the kinds (the `Value` split), scope (B-136 (scope leaves `Value`)),
  futures and the base primitives (their moves), codegen (B-072 (code
  generation)), proofs (B-052 (Lean export)). **Pointer**: D52 (the
  documentation book); `docs/plans/documentation-book.md` §4, Phase 2;
  the plan's §6 rulings R1 to R7. **CLOSED 2026-11-02** with stream A:
  landed as PRs #129, #130, #132, #134, #135, #137, #138, #140, #141,
  #142, #144, #145 and the closing PR; five chapters, the evaluator
  rendered and reviewed and the other four IR-only, with the bare
  first-use ids count from 796 to 785. Left: the evaluator chapter's
  count 2 at its next edit, the rendering of the four IR-only chapters,
  B-174 (the book's existing chapters retrofitted to IR) as the lane's
  next stream, and the findings items B-171 (the pipeline chapter's two
  findings), B-172, B-175, B-176 and B-177 (the plan's §7 closing entry)
- [x] **B-171** (the pipeline chapter's two findings) · T-docs · L0 ·
  **Two facts the evaluation pipeline chapter states that no item owns.**
  Filed by chunk A2 of B-170 (the book, Part II and III chapters writable
  now) from the stream's spare id; the chapter is
  `docs/book/platform/build-pipeline.ir.md`. (1) The `pipeline` unit
  (33) owes three moves that no backlog item and no row of
  `docs/book/units.md` §7 schedules: `typeLiterals` to `core-types` (unit
  24, misalignment M3), `DependencyRegistry` to `futures` (unit 14), the
  clone helpers to `composed-function` (unit 7); lane K is the natural
  owner. (2) The precompile pass's error-severity notifications
  (`precompile-eval`, `precompile-type-error`, `return-type-mismatch`) do
  not halt compilation: `evalSource` never throws on them, and a return
  type that contradicts the declaration halts only when the function is
  called (checked: the uncalled case exits 0, the called case 1). That
  reads against the halt rule of CE-R1 (a failed annotation check halts)
  in `CLAUDE.md` and `docs/book/standard/README.md`; decide whether the
  rule or the code gives (lane D). **Pointer**: the chapter's claims C79,
  C80 and C136 to C143.
  **CLOSED 2026-11-17, dissolved by "Type annotations on parameters and returns"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-172** (the partial-evaluation rules as implemented against the
  spine) · T-docs · L0 · **The spine's §25 (partial evaluation) delta
  says both PE rules are implemented as specified; the evaluator chapter
  found otherwise.** Filed by chunk A1 of B-170 (the book, Part II and
  III chapters writable now) from the stream's spare id. Two gaps, each
  stated in `docs/book/allegretto/evaluator.md` §3 (partial evaluation
  as implemented) with evidence in its IR: (1)
  `eval_when`, `&&` and `||` in `src/primitives.ts` return a residual
  without evaluating both branches, so only `eval_if` meets PE Rule 2;
  (2) a composed function applied to an unresolved argument is unfolded
  into its body rather than residualised, so PE Rule 1 as the spine
  states it ("the application itself, as a value") governs only an eager
  primitive application and an unresolved function position. A third
  finding rides along: the switch in `evaluate` has no default arm, a
  defect against the discriminator rule (`docs/book/units.md` §3.2) that
  the `units` report's discriminator count skips and no item owns.
  Decide: correct §25's delta row (lane A, docs only) or change the code
  to meet the rules as stated (lane D or K); and whether the default-arm
  defect gets an owner or joins this item. **Pointer**:
  `docs/book/allegretto/evaluator.ir.md` claims C44, C55 to C57, C158
  and C165; chapter §2 (evaluation) and §3. Decided 2026-11-01 (the
  maintainer approved the defaults of PR #129): lane A corrects §25's
  delta row (done in the follow-up PR of ruling R9 (the definition site
  of the evalSource pipeline)); the missing default arm joins
  this item. What remains is the code question: whether the evaluator
  changes to meet the rules as stated (lane D), or the spine's rules are
  restated to the implementation (lane A). Stream plan:
  `docs/plans/pe-rules.md`, proposed 2026-11-03. Ratified 2026-11-03 at
  the merge of PR #147, all recommendations taken; the stream is active.
  Ruling RR9 (unfolding inside a speculated `when` arm) was taken as
  option C on PR #155, 2026-11-03, to be revisited, in the maintainer's
  words, "when we want to push PE for more optimizations, or if we run
  into cases where we need the full metadata evaluation".
  **LANDED 2026-11-03**, as PRs #147 (the plan), #148 (the activation),
  #149 (C1, with RR1's numbers), #150 (C2 and C5), #151 and #152 (lane
  P's baseline raises for C2's count), #155 (C3), #158 (C4) and C6's
  PR, the close. Outcome: both rules of `docs/book/concepts.md` §25 are
  implemented as stated, Rule 1 restated with unfolding as its policy
  and its two exceptions; `eval_if`, `eval_when`, `&&` and `||`
  speculate under an unresolved input and no speculation runs an
  effect; no residual holds a `TailCall` sentinel; the switch in
  `evaluate` has its inert default arm; the evaluator IR describes the
  result with every claim decided; no `// expect:` line or totality
  verdict changed, and the one count that moved was raised by lane P
  under RR8 (what may move). §25's delta row is closed and names only
  RR9's revisit, which stays open by ruling. The evaluator chapter's
  prose and its count 2 go to lane A, the book pass, under RR4 (how the
  evaluator chapter is kept true) option (a); the hand-off is the
  plan's §7 closing entry. Reserves B-178 (first out-of-scope finding of
  the PE-rules stream) and B-179 (second out-of-scope finding of the
  PE-rules stream) closed unused.
- [x] **B-175** (the tooling chapter's findings) · T-tooling · T-docs ·
  lane C (items 7 and 11 lie in lane K) · **Eleven defects in the CLI and
  its documentation that the tooling chapter's IR records and no item
  owned.** Found by chunk A3 of B-170 (the book, Part II and III chapters
  writable now), the tooling chapter `docs/book/platform/tooling.ir.md`,
  while verifying its as-implemented claims against the CLI; filed here on
  the maintainer's instruction of 2026-11-02 (PR #137). Each line names
  the defect, its file, the IR claims that state it and the evidence or
  pinned demo:
  1. `inspect` and the commands that load through `pcpLoadAndEval` load no
     module for a `use NAME.MEMBER` directive, so `inspect` and `verify`
     stop with a parse error on `tests/dotted-use-demo.alg` (position
     141), which the file runner runs to exit 0; `src/index.ts`
     (`runInspect`, `pcpLoadAndEval`; `runFile` loads it); claims C66,
     C67, C68, C69, C99; evidence E6, E10, E26.
  2. The same two paths load no inline `use grammar { … }` block, so
     `inspect` and `verify` stop with a parse error on
     `tests/inline-grammar-demo.alg` (position 80), which the file runner
     runs to exit 0; `src/index.ts`; claims C67, C68, C69, C99; evidence
     E6, E10, E26.
  3. `obligations` without `--pending` lists no failed or skipped `proven`
     clause, while `--pending` lists it and `verify` reports it failed:
     `extractObligations` skips the `proven-failed` and `proven-skipped`
     notifications when `pendingOnly === false`; `src/pcp.ts` line 1029;
     claims C114, C115; evidence E14, E29.
  4. The comment on that skip says the `proven` clauses are "already
     covered via bindings", but a `proven` clause rides a function
     binding, which the proof-binding loop skips as no proof binding, so
     the comment is wrong; `src/pcp.ts` line 1029; claim C168 (relation
     R9); evidence E14.
  5. `prove` evaluates the file with its `use` header unstripped and no
     module loaded: `evalSource` over a source opening with `use
     contracts` throws "Parse error at position 4", so with an API key set
     `prove` fails on any file whose header holds a `use` directive;
     `pcp/llm-worker.ts` lines 266–271 (`runLlmWorker`); claims C133,
     C134, C135 (relation R4); evidence E17, E28. Closed by chunk L3 of
     B-187 (the planning loop, the next validating demo), at its PR.
  6. The missing-key message of `prove` offers a `--api-key` flag that the
     CLI does not parse (`src/index.ts` lines 355–361 read
     `--max-attempts`, `--model`, `--output` and `--json` only);
     `pcp/llm-worker.ts` line 186 (`createAnthropicClient`); claim C124;
     evidence E3, E16. Closed by chunk L4 of B-187 (the planning loop,
     the next validating demo), at its PR: `prove` parses `--api-key KEY`
     and passes it to `createAnthropicClient`, the flag the message
     offers.
  7. The comment above `TRACE_DEPTH` says `ALLEGRO_TRACE_DEPTH=1` prints
     a line every 500 levels, but the value is the step itself: a value of
     1 printed 383 lines, at every second depth, before the stack
     overflowed; `src/evaluator.ts` lines 17–24; claims C143, C144
     (relations R5, C141, C142); evidence E20, E27.
  8. The REPL buffers no continuation: an entry that ends in `+`, `,` or
     `=` fails with a parse error at the line break, and a `use` or
     `import` line loads no module; `src/index.ts` lines 229–280 (`repl`);
     claims C62, C60, C61; evidence E5, E25. B-065 (REPL improvements)
     owns the fix; listed here so the chapter's findings stay in one
     place.
  9. The safety grade `has-warnings` is declared and never produced;
     `src/introspect.ts` line 108 (the `SafetyGrade` type); claim C92
     (with C90, C93); evidence E9. Decide: produce it or remove it.
  10. `docs/book/implementation-map.md` puts `src/introspect.ts` on L2 and
      `src/index.ts` on T-build, where `scripts/analyze/units.json` puts
      the `introspect` and `cli` units on the track layer; lines 35 and 40
      of the map; claims C22, C13 (relation R7); evidence E1, E36.
  11. The `units` report lists no edge from `src/index.ts` to
      `src/introspect.ts` or `src/pcp.ts`, because the CLI imports them
      dynamically (`src/index.ts` lines 427, 482, 521 and 556), so the unit
      DAG check cannot see the `cli` unit's edges to the `introspect` and
      `pcp` units; `scripts/analyze/index.ts`; claims C17, C18 (C19 rides
      along: `pcp/llm-worker.ts` has no unit); evidence E2, E3, E1.

  Re-checked 2026-11-02 on the branch: the code still shows every defect
  (items 1 and 2 by re-running the demos, items 3 to 11 by reading the
  cited lines). Each fix re-proposes the claim that
  states the defect; the chapter's reasoning role edits the IR when the
  code changes. **Pointer**: `docs/book/platform/tooling.ir.md`; the
  plan's §7 A3 bullet, `docs/plans/book-chapters-now.md`
  - **CLOSED 2026-11-17, dissolved by "A command is a configuration", with "Every program is evaluated the same way, however it arrives", "Open obligations are listed for any proposer" and "A module's summary is the weakest strength among its claims"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-176** (the host chapter's findings) · T-host · T-docs · lane C
  (item 1's guard lies in lane K; item 3's chapter statement lies in lane
  A) · **Five defects in the web bundle, the sandbox and the host rules
  that the host chapter's IR records and no item owned.** Found by chunk
  A4 of B-170 (the book, Part II and III chapters writable now), the host
  environments chapter `docs/book/platform/host.ir.md`, while verifying
  its as-implemented claims against the CLI, the web bundle and the site;
  filed here under the default of PR #142, approved at its merge on
  2026-11-02. Each line names the defect, its file and lines, the IR
  claims that state it and the evidence:
  1. The web bundle built from main fails to load in a browser: line 23 of
     `src/evaluator.ts` reads `process.env` without the `typeof process`
     guard that line 22 has (commit b25eac6, 2026-10-27), so the bundle
     throws `ReferenceError: process is not defined` in a context with no
     `process` global; the live site's stamp 95ae3a1 predates the line; no
     CI step, suite test or lint builds or loads the bundle, so the next
     owner-run `deploy.sh` would publish a broken sandbox; claims C110,
     C111, C112, C113, C114, C115, C116, C117, C118; evidence E16, E23,
     E27, E28, E29. Fix: guard line 23 as line 22 is guarded, and add a
     gate check that builds and loads the bundle in a context with no
     `process` global. Landed 2026-11-06 at PR #166: line 23 guarded as line 22 is; the suite
     builds the bundle with esbuild and loads it in a `node:vm` context
     with no `process` or `Buffer` global (`src/test/tooling.ts`).
  2. The three web pages' copy of `lib/units.alg` has drifted from the
     file since d73922c (2026-10-26): `scripts/sync-web-libs.ts --check`
     fails with "website/index.html: lib 'units' drifted from
     lib/units.alg", and the gate does not run it;
     `scripts/sync-web-libs.ts`, the three pages under `website/`;
     claims C86, C87, C119; evidence E18, E28, E29. Landed 2026-11-06 at
     PR #166: re-synced, and
     the suite runs `scripts/sync-web-libs.ts --check`; the script's
     verifier ended a literal at the first "`);", so it failed a correct
     sync of the current `lib/units.alg`, and now ends it at the first
     unescaped backtick.
  3. The browser-compatible-core rule (`TextEncoder`/`TextDecoder`, never
     `Buffer`) is stated only in `CLAUDE.md` (line 155); no chapter
     states it; the typecheck compiles `src/` against Node's declarations
     (`tsconfig.json` lines 5–6, `types: ["node"]`, no DOM library), so
     no gate check enforces it; `CLAUDE.md`, `tsconfig.json`,
     `scripts/typecheck.sh`; claims C102, C103, C104, C120, C121; evidence
     E24, E30.
  4. Under `--base` the CLI creates no future manager, so `delay` and
     `fetch` throw there ("delay: requires async runtime (no
     FutureManager available)"), while the browser sandbox runs them under
     Allegretto; `src/index.ts` lines 117–119 (the file runner) and 242
     (the REPL), against `web/allegro-web.ts` lines 140 and 201; claims
     C58, C59, C72; evidence E9, E12, E13.
  5. The browser sandbox leaves an `import NAME` statement unresolved
     with no error (`import math` then `math` returns `<symbol:math>`),
     because the web bundle holds no module loader, and it keeps its own
     copy of `scanUses` beside the one in `src/use-scanner.ts`;
     `web/allegro-web.ts` lines 25–103 (`scanUses`); claims C79, C80,
     C81; evidence E13, E15, E16.

  Re-checked 2026-11-02 on the branch: the code still shows every defect
  (item 1 by reading lines 22 and 23 of `src/evaluator.ts`, item 2 by
  re-running `scripts/sync-web-libs.ts --check`, items 3 to 5 by reading
  the cited lines; nothing that needs the network was re-run). Each fix
  re-proposes the claim that states the defect; the chapter's reasoning
  role edits the IR when the code changes. **Pointer**:
  `docs/book/platform/host.ir.md`; the plan's §7 A4 bullet,
  `docs/plans/book-chapters-now.md`
  - **CLOSED 2026-11-17, dissolved by "The browser launcher is one bundle", with "The core runs in a browser" and "A late answer or its failure fills a cell as plain data"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [ ] **B-177** (the demo ladder chapter's findings) · Track R · T-docs ·
  lane D (`src/test/`; `docs/book/` lies in lanes A and D, and `demos/`
  in no lane of `scripts/analyze/lanes.json`) · **Eight defects in the
  demos, their documentation and their pins that the demo ladder
  chapter's IR records and no item owned.** Found by chunk A5 of B-170
  (the book, Part II and III chapters writable now), the demo ladder
  chapter `docs/book/demo-ladder.ir.md`, while running every scene
  against its README and transcripts; filed here under the default of PR
  #145, approved on 2026-11-02. Each line names the defect, its file and
  lines, the IR claims that state it and the evidence:
  1. The break-it comment of `demos/rung2/03-laws.alg` (lines 19–26) does
     not reproduce `demos/rung2/transcripts/03-gate.txt`: with the
     `Law.assume` removed and `theorem bad` uncommented, the run halts
     first on "type_dispatch: 'lawTier' not found on Proof", not on the
     strict gate that the transcript records (lines 1–5); claims C119,
     C120; evidence E6, E18, E38.
  2. The rung 1 README (`demos/rung1/README.md` lines 21–22) and
     `docs/book/getting-started.md` lines 91 to 93 say that every rung 1
     scene has a break-it block with captured transcripts, but
     `demos/rung1/01-discharge.alg` has none, and scenes 1 and 5 have no
     transcript under `demos/rung1/transcripts/`; claims C121, C122,
     C123, C144; evidence E1, E2, E36, E37.
  3. Lines 8 to 9 of `demos/rung1/03-effects.alg` say that `inspect`
     prints `effects: pure (inferred)` for `square`, which `inspect`
     does not print; claims C124, C125; evidence E7, E8.
  4. The rung 1 and rung 2 transcripts begin each halt with "Error:",
     where the file runner now prints "Error in" followed by the file's
     path (`demos/rung1/transcripts/02-broken.txt` line 4,
     `03-broken.txt` line 4, `04-gate.txt` line 5,
     `demos/rung2/transcripts/01-halt.txt` line 4, `03-gate.txt` line
     4); claim C126; evidence E6, E38.
  5. The suite reads no file under a rung's `transcripts/` directory and
     nothing of `demos/rung1/05-prover-loop.md`, so the halts those files
     record are reproduced only by hand and can drift unseen
     (`src/test/proofs.ts` line 759 and `src/test/language.ts` line 689
     name the transcripts without reading them); claims C116, C117;
     evidence E30. Rung 4's transcripts are reproduced by a test since
     chunk L7 of B-187 (the planning loop, the next validating demo), in
     `src/test/pcp.ts`.
  6. `docs/book/implementation-map.md` line 114 lists `demos/rung1` and
     `demos/rung2` with no row for `demos/rung3`, and the `language.ts`
     row (line 67) does not name the rung 3 demos it registers; claim
     C143; evidence E22, E35.
  7. No backlog item owns Shape 2, in which Allegro would run a model;
     `docs/backlog.md`; claim C133; evidence E33.
  8. No chapter defines *pinned demo*; the demo ladder chapter describes
     the pins in plain words (claims C137 to C141); evidence E21, E22,
     E23.

  Re-checked 2026-11-02 on the branch: the files still show every defect
  (items 1 to 4 and 6 by re-reading the cited lines of the demos, the
  transcripts, `getting-started.md` and `implementation-map.md`; items 5,
  7 and 8 by searching `src/`, `scripts/`, `bench/`, `docs/backlog.md`
  and `docs/book/`; no scene or command was re-run). Each fix re-proposes the claim that
  states the defect; the chapter's reasoning role edits the IR when the
  code changes. **Pointer**: `docs/book/demo-ladder.ir.md`; the plan's §7
  A5 bullet, `docs/plans/book-chapters-now.md`
  - **Under the freeze (2026-11-17)**: corpus case, milestones 5 and 6 of `docs/plans/rebuild.md` §5.
- [x] **B-178** (first out-of-scope finding of the PE-rules stream) ·
  L0 · Reserved by stream D (`docs/plans/pe-rules.md`) for a finding
  outside its boundary. Placeholder until used; the stream rewrites this
  entry when it files the finding, and closes it unused when the stream
  closes. Closed unused 2026-11-03 when the stream closed.
- [x] **B-179** (second out-of-scope finding of the PE-rules stream) ·
  L0 · As B-178 (first out-of-scope finding of the PE-rules stream).
  Closed unused 2026-11-03 when the stream closed.
- [x] **B-180** (recursion handling under partial evaluation) · L0 ·
  lane D (lane P for the cutoff's performance side) · **Review how
  partial evaluation handles a recursive call; the current handling
  stands until then.** Filed on the maintainer's instruction of
  2026-11-03 at the merge of PR #147: "improvements to recursion
  handling when partially evaluating functions"; the stream plan of
  B-172 (the partial-evaluation rules as implemented against the spine)
  goes with the current handling for now and the review comes later. The
  current handling, with its pointers:
  1. A speculative recursive call (an argument unresolved, the callee in
     a recursion cycle of a typed compilation) is residualised by the
     inline cutoff of B-018 (totality design revalidation) T-R6 (the
     recursion inlining cutoff), as B-159 (precompile of recursive
     definitions) restored it. `applyComposed` in `src/evaluator.ts` tests
     the cutoff at lines 787 to 796 and returns an Expression carrying the
     callee's effects; `evalSource` installs the cutoff at
     `src/runtime.ts:1387`, for the bindings that `analyzeDivergence`
     finds in a call-graph cycle (`recursiveBindings`,
     `src/totality.ts:582`).
  2. Every other speculative recursive call is unfolded. An untyped
     compilation installs no cutoff (`src/runtime.ts:1285` clears it and
     only a typed compilation sets it), and a recursion that the
     call-graph analysis does not see as a cycle is not in the set; such
     a call unfolds until `MAX_DEPTH` (10000, `src/evaluator.ts:15`,
     checked at `:378`) or the host stack gives out.
  3. The precompile pass still evaluates each recursive definition once
     more, re-entrantly, while it binds the definition
     (`precompileDefinitionEntry`, `src/runtime.ts:620`; the closing
     entry of stream P (the recursion cutoff restored),
     `docs/plans/recursive-precompile.md` §7, "What the stream leaves").
  4. B-100 (soundness review of the cutoff) records the follow-on of
     RR7 of `docs/plans/recursive-precompile.md` (the stack overflow
     through recursion the cutoff does not see): the checking algorithm
     can still reach a host stack overflow, reported as a user-facing
     type error.
  5. RR7 of `docs/plans/pe-rules.md` (a tail call inside a speculatively
     evaluated branch) rules that such a call is applied and then
     governed by this handling, with a residual where no cutoff is
     installed; stream D takes that ruling, and this item does not
     reopen it.

  What a later stream could revisit, as questions and not decisions:
  (a) bounded unfolding: unfold a recursive call a fixed number of times
  before residualising, so that a base case reachable in a few steps is
  found; (b) structural recursion: recognise it from the decreasing
  argument that the totality analysis finds, so that the residual carries
  what the recursion establishes; (c) a residual for the whole cycle that
  keeps the body's effects and type without unfolding it; (d) whether the
  cutoff should be program-configurable, which touches B-181 (the
  hard-coded precompile and compile-time phases). **Pointer**:
  `docs/plans/pe-rules.md` §2.3 and RR7; `docs/plans/recursive-precompile.md`
  §2.5 and §7; B-100 above.
  - **CLOSED 2026-11-17, dissolved by "A recursive call is evaluated once for each state of knowledge"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [x] **B-181** (the hard-coded precompile and compile-time phases) ·
  T-build · L0 · lane C (the track) and lane D (the evaluator) · **Review
  whether the two phases that the evaluator and the runtime hard-code
  should be program-specific or configurable, as earlier decided; the
  hard-coded phases stand until then.** Filed on the maintainer's
  instruction of 2026-11-03 at the merge of PR #147: "hard-coded
  'precompile' and 'compile-time' phases, when such phases were
  previously decided to be program specific and/or configurable. We'll
  go with them for now, but review later." The facts, with their
  pointers:
  1. The code fixes two phases. The precompile pass is
     `precompileFunctions` in `src/runtime.ts` (line 680; it returns at
     once unless the compilation is typed, line 689), the stage the
     `evalSource` pipeline runs before the evaluation loop
     (`docs/book/layers.md` §2, *precompile*, line 67). Compile mode is
     the scope mark that `precompileFunction` sets for the span of one
     body (`src/evaluator.ts:1066` to `:1067`, restored at `:1108`) and
     that `scopeCompileMode` reads up the scope chain
     (`src/scope.ts:84` to `:91`); under it an effectful primitive defers
     to a residual that carries its effects (`src/evaluator.ts:574` for a
     lazy primitive, `:618` for an eager one). `inPrecompile`
     (`src/evaluator.ts:104`) is not a phase mark: it only gates the
     evaluation statistics.
  2. RR3 of `docs/plans/pe-rules.md` (speculative evaluation and
     effects), option (a), builds speculative evaluation on the
     compile-mode mark, at run time as well.
  3. The vision says otherwise of phases in general: "Each build phase is
     a partial evaluation step in which phase-specific resources become
     available" (`docs/book/vision.md`, lines 41 to 43). `docs/book/layers.md`
     makes the multi-phase pipeline a track with "PE phases +
     phase-gate semantics" at L0 (§1, lines 45 to 48, and the T-build row
     of §2, line 59). The L0 phase mechanism, `applyPhase`
     (`src/runtime.ts:1115`), completes pending cells; outside the suite
     its only caller is the future manager (`src/futures.ts:82` and
     `:84`; claims C124 and C125 of the pipeline chapter), so no pipeline
     drives it and the precompile pass does not use it.
  4. B-061 (multi-phase build pipeline) owns the pipeline's design, with
     per-layer capabilities per the 2026-07 ruling; B-062 (typed
     phase-resource declarations) owns the typed declarations. The
     pipeline chapter records the surface as undesigned (C126, "the
     multi-phase build surface is undesigned"), and the track's row in
     `docs/book/platform/README.md` (line 11) says the same.

  The review question, not decided here: whether the precompile pass and
  compile mode become two phases of the configurable pipeline, declared
  by the program or its configuration, with the deferral of effects a
  phase-gate rule; or stay fixed stages that the pipeline wraps. Two
  more: what `applyPhase` and the precompile pass share, and what the
  speculation mark of RR3 means once phases are declared. **Pointer**:
  B-061 and B-062 in the T-build section; `docs/book/layers.md` §1 and
  §2; `docs/book/platform/README.md` (T-build row);
  `docs/plans/pe-rules.md` RR3; `docs/book/platform/build-pipeline.ir.md`
  C126.
  - **CLOSED 2026-11-17, dissolved by "Phases are configuration", with "The platform ships three phases: check, run and export"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [ ] **B-182** (unit tidy-ups from the book pass) · T-docs · L0 ·
  lane D or lane K by file (lane P for `src/grammar2/`, lane C for
  `src/index.ts`, `src/introspect.ts` and `src/pcp.ts`) · **The hand-off
  item between the book pass and the tidy-up stream.** Filed 2026-11-03
  at the maintainer's instruction, with the stream plan of B-174 (the
  book's existing chapters retrofitted to IR). Each merged chapter edit
  of the book pass appends its unit tidy-ups below as numbered lines:
  the unit (from `scripts/analyze/units.json`), the file, what to change,
  and the chapter review under `docs/records/book-pass/` as the pointer.
  A tidy-up changes no behaviour: a move, a rename, a comment pointer to
  the chapter, or dead code removed. Its oracle: every `tests/*.alg` and
  `demos/**/*.alg` run with `run` and `inspect` gives identical stdout,
  stderr and exit code; every pin and verdict is unchanged; every
  ratchet only falls. Since amendment M3 (the review session runs the
  tidy-up stream) of the plan, ruled 2026-11-06, the review session
  reads this item when a chapter's edit merges and opens one tidy-up
  chunk per unit whose files no active implementation stream of the
  orchestrating session holds; the orchestrating session no longer
  reads it. Who edits it is ruling R2 (who edits B-182) of the plan;
  as recommended, the book pass appends lines and never checks one off,
  and the tidy-up stream checks a line off when its chunk merges, adding
  only the PR, and never appends one. The tidy-up stream's own plan
  names this item as its `backlog` when it opens. Lines: none yet.
  **Pointer**: `docs/plans/book-pass.md` §2.3, §2.4 and §6 (R1, R2)
- [x] **B-183** (a trailing comment breaks a contract body's parse) ·
  L1 · LANDED 2026-11-07 at PR #172, chunk TC1 of the
  one-chunk lane P plan `docs/plans/trailing-comment-dedent.md`, which
  closes with it: `DEDENT` in `src/grammar2/engine.ts` now skips a
  trailing `//` comment and any comment-only lines before it measures
  the next content's column, so a block's last line parses whatever gap
  precedes its comment; no CLI output and no parse count moved.
  Filed 2026-11-03 by the book pass (`docs/plans/book-pass.md`),
  ruling R-F1-5 of its review of the root README. A contract body
  (`requires`) whose last line ends in a trailing `//` comment, followed
  by a blank line, fails to parse: "Parse error at position 49" on the
  minimal case of `docs/records/book-pass/f1-readme.md` §7. It parses
  with no blank line, with no comment, or without `requires`. The
  README's taste example hits it as printed. Owner: lane P's grammar
  files (`src/grammar2/`) or the contracts body form in `lib/`, not
  located further. Worked by the orchestrating session; the book pass
  only filed it. Reserved 2026-11-06 by the stream plan
  `docs/plans/pilot-findings.md` (draft), which locates the fault in lane
  P's `src/grammar2/engine.ts` and proposes a one-chunk lane P plan for
  it (chunk PF1).
- [x] **B-184** (the root README's corrections) · T-docs · LANDED
  2026-11-03 at PR #160 by the orchestrating session: the five steps
  below as filed, plus the two READMEs added to the boundary of lane
  S's closed plan (`docs/plans/parallel-streams.md`), which the lane
  check applies. Filed
  2026-11-03 by the book pass, rulings R-F1-1 to R-F1-4 of its review of
  the root README (`docs/records/book-pass/f1-readme.md`). One lane-S PR,
  worked by the orchestrating session, since no lane holds `README.md`:
  (1) widen lane S's globs in `scripts/analyze/lanes.json` by `README.md`
  and `demos/rung1/README.md`, and lane A's by
  `book-pass-inventory.md` under `docs/plans/` (ruling R15 (where the decision
  inventory lives) of the plan); (2) in `README.md`, move the trailing
  comment of the taste example above `double_pos`, name `first.alg`,
  and say once that `allegro` stands for `npx tsx src/index.ts`; (3)
  "Node.js 22 or later" for "18+"; (4) "No claim is a bare yes or no:
  each resolves to a tier" for "No boolean "verified" anywhere"; (5)
  the rung-1 description as four runnable scenes and a walkthrough,
  three with a "break it" block, here and at `demos/rung1/README.md:4`
  and `:21`. The book pass's chunk P1 (the decision inventory) waits for
  step 1.
- [x] **B-185** (a sampled induction proof reported as discharged) ·
  L2 · LANDED 2026-11-07 at PR #173 by chunk PF2 of
  `docs/plans/pilot-findings.md`; the stream closed 2026-11-09 at PR
  #180, every clause of its outcome met (its §7, the closing
  entry): `verify tests/proofs-induction-demo.alg`
  reads `✓ add_zero_right — by auto-PE [resting on sampled 'induction'
  of 'NonNeg']` (and the same for `add_zero_t`), and its ledger `!
  sampled 'induction' of 'NonNeg' — backs: add_zero_right, add_zero_t`;
  a `by` theorem rests on what its term rests on. Filed 2026-11-04 by the book pass, from chunk P1's decision
  inventory (`docs/plans/book-pass-inventory.md`, Open questions).
  `prove_induction` checks the base case and four sampled steps
  (`src/primitives.ts:4330`–`4377`) and returns a proof marked
  discharged with no tier (`makeProof`, `src/types-std.ts:4681`). The
  verdict's theorem record carries a tier only for equality-law backing
  (`src/pcp.ts`), so a sampled induction is reported as discharged and
  never reaches the assumption ledger, against the decision that every
  claim states its discharge strength. Worked by the orchestrating
  session; the book pass only filed it. Stream plan:
  `docs/plans/pilot-findings.md`, proposed 2026-11-06, ratified
  2026-11-07 at PR #168. Reserved
  2026-11-03 at the review session's request, with B-186 (fourth
  out-of-scope finding of the book pass), once chunk F1 had used the
  first two.
- [x] **B-186** (a lane for the monotonic pass) · T-docs · LANDED
  2026-11-07: lane R in `scripts/analyze/lanes.json` and the lane table;
  the book pass's plan moved to it. Filed
  2026-11-06 by the book pass: the maintainer accepted, on PR #164, how
  a decision is taken (`docs/plans/book-pass.md` §2.7), with its lane
  option (a). One lane-S PR titled under B-163 (the lane manifest and
  its check), worked by the review session (ruling R32 (M3 reconciled with the monotonic pass) of the plan): a new
  lane in `scripts/analyze/lanes.json` and the lane table of this file
  whose globs cover the book's files and the code (`src/**`, `lib/**`,
  `tests/**`, `demos/**`), named for the book pass, with the rule that
  a change in a file another active stream holds is ruled by the
  maintainer case by case; and the book pass's plan header moved to that lane. Chunk
  P2 (the pilot chapter) waits for it if its decisions change code.
- [x] **B-187** (the planning loop, the next validating demo) · L3 ·
  Track R · lane D · **The AI iteration loop over the rung 3 planning
  model, as the next rung's first demo; then the software system model
  and a documentation or comprehension model composed with it, as the
  multi-model test.** Filed 2026-11-06 on the maintainer's direction of
  that day: "Next validating demo: let's start with the planning loop
  (extending the last demo), and iterate then to include the software
  system model, and then to include a documentation/comprehension model,
  so it's a comprehensive test of multi-model operation. Once that's
  demoed, we should apply it to Allegro development (less a demo and
  more an enabler/accelerator)." Measured first: the prover protocol
  sees nothing of a plan (the verdict of `demos/rung3/02-solve.alg`
  lists only the units library's laws, and its ledger rests on 0
  admitted where the plan rests on six fixture promises); a plan with
  a gap halts every CLI command, the PCP ones included; completion's
  dead end is a sentence in an error value, and the same facts are
  records in `completions`; the LLM worker cannot open a file with a
  `use` header (B-175 (the tooling chapter's findings) item 5); a turn of
  the loop costs about 36,000 evaluations once the library is loaded.
  Chunks L1 to L7 for the loop; the second and third models staged
  (rows SY1 and DC1), each admitted by a ruling once the loop has run;
  ten rulings in the plan's §6. Works the first slices of B-083 (the
  AI iteration loop) and B-082 (model composition), which stay open.
  Reserves B-188 (a recursive binding or a library-named list stalls
  the precompile or the load) and B-189 (a self-applied function
  exhausts the JS stack), filed at L5. Stream plan: `docs/plans/planning-loop.md`, drafted 2026-11-06,
  ratified 2026-11-07 at PR #167; L1 (the obligation surface) merged
  at PR #177 with its four defaults ratified; L2 (the proposal
  protocol) merged at PR #182, where the maintainer ruled on 2026-11-10 that
  `propose` and `verify` list plan obligations by default (a pin of
  L1's test replaced; the plan's §7) and ratified A4 and three terms;
  L3 (the LLM-free worker and the scripted proposer) merged at PR #184,
  stopped on L1's demo writing its catalog as a list, its default
  ratified with every ask on 2026-11-11 (the plan's §7); L4 (the LLM
  worker with a time box) merged at PR #186 on 2026-11-12, its asks
  ratified as written, its keyed run owed by the maintainer (the plan's
  §7). Ruled at L4's PR on 2026-11-11: the keyed
  run drives the maintainer's Claude subscription through Claude Code's
  scripted mode (`prove --proposer claude-code`), and public demos that
  need Claude API calls are deferred, the website's loop demo out of
  L7's scope until a route exists. L5 (the ledger: a solved plan's
  promises admitted in the assumption ledger, its well-formedness
  discharged, its bound and decisions in `inspect`) merged at PR #188,
  where B-188 and B-189 were filed; the keyed run's transcript merged at
  PR #189; L6 (legibility) dropped on L3's and L4's evidence. L7 (the
  demo and packaging: rung 4 scene 1, `demos/rung4/01-loop.alg`) merged
  at PR #192; (1) delivered; R7 taken as (a) 2026-11-12. **Closed
  2026-11-13** with (1) delivered: on the maintainer's ruling of that
  day the software system model and the documentation model are
  specified first and built on the rebuilt kernel, under B-196 (the
  rebuild's acceptance side); the amendment that planned SY1 (PR #194)
  closed unmerged, its measurements kept as the plan's §2b.
  **Pointer**: the plan's §2 (the probes) and §6 (the
  rulings)
- [ ] **B-188** (a recursive binding or a library-named list stalls the
  precompile or the load) · L0 · **Two programs that should load in
  under a second do not finish.** (1) A recursive binding beside a
  function that calls `check_plan`: a program holding only `use units`,
  `use planning`, `f(p) => check_plan(p)` and `cnt(n) => if n == 0 then
  0 else cnt(n - 1)` does not finish its precompile in 60 s, where
  either definition alone runs in under a second; the same pair in a
  library stalls the library's load. (2) A fold over a 32-element list
  the library names itself (`walk_levels.reduce((st, level) =>
  walk_step(st), start)` inside `lib/planning_loop.alg`) keeps the
  library's load from finishing in 60 s, where the same fold over a list
  passed in as a parameter loads in under a second. Where to look: the
  inline cutoff is installed only when the compilation unit has a
  recursive binding (`src/runtime.ts:1383` to `:1388`, `PrecompileCutoff`
  at `:584`, `precompileFunctions` at `:680`; `setInlineCutoff` at
  `src/evaluator.ts:40`, `precompileFunction` at `:1146`), and its sets
  hold only that unit's recursive functions, not another module's.
  Until this is addressed, the 32-level `walk_levels` bound in
  `lib/planning_loop.alg` (`:268`, passed by the caller to
  `plan_ledger`) is the workaround: the walk over a plan's ports is a
  fold over a list the caller passes, not a recursion. Filed 2026-11-12
  by the planning-loop stream (`docs/plans/planning-loop.md`) at chunk
  L5, on the maintainer's ruling of that day at PR #188. Owner: lane D
  after the loop; B-180 (recursion handling under partial evaluation) is
  the likely home of the fix.
  **Pointer**: the plan's §7, the L5 entry ("The engine finding")
  **Under the freeze (2026-11-17)**: corpus case, milestone 3 of `docs/plans/rebuild.md` §5.
- [ ] **B-189** (a self-applied function exhausts the JS stack) · L0 ·
  **A function handed to itself and called from a lambda inside its own
  body exhausts the host's stack three levels down.** Minimal case:
  `w(self, t) => t.kids.reduce((acc, m) => acc + self(self, m), 1)` over
  `leafy = {kids: []}`, `one = {kids: [leafy]}`, `two = {kids: [one]}`:
  `w(w, one)` prints 2, `w(w, two)` fails with "Maximum call stack size
  exceeded". The same walk with the function passed and called directly,
  no lambda (`wl(sw, sl, xs, i)` and `w(sw, sl, t)`), and the plain named
  recursion `cnt(t) => t.kids.reduce((acc, m) => acc + cnt(m), 1)` both
  answer. Where to look: a lambda's capture of a parameter bound to the
  enclosing function in nested applications (`substituteParams` at
  `src/evaluator.ts:1001`, `evaluate` at `:487`). Filed 2026-11-12 by the
  planning-loop stream (`docs/plans/planning-loop.md`) at chunk L5, on the
  maintainer's ruling of that day at PR #188. Owner: lane D after the
  loop; B-180 (recursion handling under partial evaluation) is the
  likely home of the fix.
  **Pointer**: the plan's §7, the L5 entry ("The engine finding")
  **Under the freeze (2026-11-17)**: corpus case, milestone 3 of `docs/plans/rebuild.md` §5.
- [ ] **B-190** (name capture) · L2 · A `use`d library's own free
  names resolve in the calling file's scope: a top-level binding of the
  consumer file changes what a name inside a library function resolves
  to when the function runs. A library's references to its own bindings
  stay Symbols ("source-to-source references stay as Symbols and resolve
  from the eval context at runtime", `src/runtime.ts:236`), and a Symbol
  resolves in the scope it is evaluated in (`scopeLookup(ctx,
  value.name)`, `src/evaluator.ts:513`), which for a library function
  called from a file is the file's scope. Probe: in a file with `use
  units`, a top-level `wrap_name(n) => "HIJACKED"` makes
  `m.mul(km.div(s)).toString()` print `m·HIJACKED`, and `dim_mul(a, b)
  => 7` makes `m.mul(s).dim` print 7. `import` is not affected. Not
  B-154 (unit-name shadowing), whose literal's unit is the consumer's
  name by U-R2 (literal syntax scope). Filed 2026-11-07 by the
  pilot-findings stream (`docs/plans/pilot-findings.md`) on the
  maintainer's ruling of that day at the merge of PR #168 (ruling R2,
  the wider finding); filed at the lane D activation chunk's PR (PF2's),
  not at PF1's as the plan's ask said, since PF1 runs in lane P under its
  own plan. Owner: lane D, a plan of its own later; the fix is in
  `src/runtime.ts` and `src/evaluator.ts`, outside the pilot-findings
  boundary. **Pointer**: `docs/plans/pilot-findings.md` §2.2
  **Under the freeze (2026-11-17)**: corpus case, milestone 6 of `docs/plans/rebuild.md` §5; "A block of bindings is one kernel primitive" says a name means the innermost block's binding.
- [ ] **B-191** (a trailing block comment breaks the dedent) · L1 ·
  After B-183 (a trailing comment breaks a contract body's parse)
  landed at PR #172, a block's last line followed by a `/* … */` block
  comment after a gap as wide as the block's indentation still fails to
  parse: `x + y   /* c */` at the end of a block indented 2 fails when
  the gap is 2 or more. `skipTrailingComments` in
  `src/grammar2/engine.ts`, which `DEDENT` calls, skips `//` comments
  and comment-only lines only, as chunk TC1 of
  `docs/plans/trailing-comment-dedent.md` was measured. Filed 2026-11-09
  by the pilot-findings stream (`docs/plans/pilot-findings.md`) at its
  close, as PR #172's ask 2 defaulted. Owner: lane P (`src/grammar2/**`).
  **Pointer**: `docs/plans/trailing-comment-dedent.md` §7
  **Under the freeze (2026-11-17)**: corpus case, milestone 8 of `docs/plans/rebuild.md` §5.
- [x] **B-192** (the backing union of an induction and a `by` proof) ·
  L2 · Two gaps left when B-185 (a sampled induction proof reported as
  discharged) landed at PR #173, chunk PF2 of
  `docs/plans/pilot-findings.md`. `prove_induction_impl`
  (`src/primitives.ts`) unions its sampled record with the base proof's
  backing set only, so a step proof resting on an admitted law is not
  carried onto the induction's proof; and `proof_check_impl` carries
  the term's set only, so a `by` whose proposition itself evaluates to
  a proof drops that proof's backings. Filed 2026-11-09 by the pilot-findings stream
  at its close, as PR #173's ask 3 defaulted. Owner: lane D.
  **Pointer**: `docs/plans/pilot-findings.md` §7, the PF2 entry
  **CLOSED 2026-11-17, dissolved by "Every result says how strongly it holds"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [ ] **B-193** (`by` read as a unit inside a proposition) · L2 · Under
  `use units`, `theorem t: 2 > 1 by chain` does not parse: the quantity
  literal of `units_grammar` in `lib/units.alg` reads `1 by` as a
  quantity with the unit `by`, and the parse fails at `chain`; `(2 > 1)
  by chain` works. `unit_atom`'s last alternative, `u:ident`, admits
  any identifier, the proof form's `by` included. Found by PF2 of
  `docs/plans/pilot-findings.md`, filed 2026-11-09 by the stream at its
  close, as PR #173's ask 4 defaulted. Owner: lane D (`lib/units.alg`).
  **Pointer**: `docs/plans/pilot-findings.md` §7, the PF2 entry
  **Under the freeze (2026-11-17)**: corpus case, milestone 6 of `docs/plans/rebuild.md` §5.
- [x] **B-194** (one vocabulary of four strengths in the planning loop) ·
  L3 · The planning loop's library, records and documents say
  "admitted" and "discharged" (`lib/planning_loop.alg`: "admitted
  promise", the states "discharged" and "unclaimed"; the ledger lines
  `src/pcp.ts` prints from them; `docs/plans/planning-loop.md`). The
  book pass ruled one vocabulary for every claim: decided, sampled,
  assumed, undecided ("Four strengths, one vocabulary" in
  `docs/plans/book-pass-inventory.md`, ruled 2026-11-12), with
  "admitted" becoming assumed and "discharged" becoming decided. The
  book pass changes the rest of the code in its phase 2; this item is
  for the stream that is still adding uses: write new wording in the
  four words, and rename the existing uses when a chunk touches them.
  Output pinned by `// expect:` lines changes with the rename, so each
  change is discussed first. Filed 2026-11-12 by the book pass, as the
  maintainer ruled on PR #193. Owner: lane D, the planning-loop stream
  (`docs/plans/planning-loop.md`).
  **Pointer**: `docs/records/book-pass/dr5-part-5-vivace.md`, "Rulings
  taken"; `docs/plans/book-pass-inventory.md`, "Four strengths, one
  vocabulary"
  **CLOSED 2026-11-17, dissolved by "Four strengths, one vocabulary"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [ ] **B-195** (the rebuild program) · Track R · lane S · **The code
  rebuilt to the 231 ruled decisions, in a tree beside the present
  one.** Filed 2026-11-13 on the maintainer's rulings of that day: both
  sessions turn to the rebuild; the review session builds the kernel,
  its interface and the standard language in `next/`, chapter by
  chapter in the inventory's order; the orchestrating session builds
  the acceptance corpus, the bootstrap, the launcher, the tools and the
  models; chunks merge on green, with the maintainer's gate on a
  contract change, on evidence against a ruled decision and on each of
  nine milestones; the present tree is frozen. Program plan:
  `docs/plans/rebuild.md` (chunks G1 and G2). G2 (the backlog under
  the freeze) at its PR: `docs/records/rebuild/backlog-under-the-freeze.md`.
  **Pointer**: the plan's §5 (the milestones) and §8 (how the two
  sessions meet)
- [ ] **B-196** (the rebuild's acceptance side) · Track R · lane Q ·
  **What the rebuilt kernel must pass, and what runs on it.** Filed
  2026-11-13 with B-195 (the rebuild program). The decision map, the
  acceptance corpus with every case classed, the scenarios, the model
  specifications of the planning and software system pilots, the first
  notation and the bootstrap emitter, the comparison harness, the
  minimal launcher, and the speed tests of milestone 3. Carries parts
  (2) and (3) of B-187 (the planning loop, the next validating demo).
  Stream plan: `docs/plans/rebuild-acceptance.md` (eight chunks).
  Q1 (the decision map) at its PR; Q2 (the corpus inventoried and
  classed), part 1, the corpus inventoried, 1,992 cases unclassed.
  **Pointer**: the plan's §5
- [ ] **B-197** (evidence against a ruled decision) · L0 · **The
  hand-off from either stream of the rebuild to the review session.** A
  stream that finds a ruled decision of the inventory contradicted by
  what the new kernel shows appends a numbered line here: the
  decision's title, what was run, what it showed. It stops the work
  that depends on the decision. The review session brings each line to
  the maintainer, records the ruling in
  `docs/plans/book-pass-inventory.md`, and checks the line off; no
  other session does. Filed 2026-11-13 by the rebuild program's plan
  (`docs/plans/rebuild.md` §8). The lines below are rulings to record
  in the inventory, not evidence to bring.
  1. "An effect consumes only values whose claims are decided" (now "A refuted value never reaches an effect"); the maintainer's ruling of 2026-11-15 in the acceptance stream's session.
     A strength (assumed, sampled, undecided) prevents no effect unless
     a policy or configuration requires it, a refuted claim never
     reaches an effect, and the result holds every undecided claim,
     shown by a tool as configured. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  2. "A proof term is a proposal"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. A refused proposal never
     refutes its claim: the claim's outcome is what evaluation gives,
     the refusal is recorded with the rule's explanation, and a policy
     "no proposal in the source is refused" exists, off by default.
     Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  3. "A typed function claims its parameter types on entry and its
     return type on exit"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. A parameter claim has the same meaning
     at every phase, a failed check is not catchable, and the policy
     "every parameter claim is decided before the run begins" is on by
     default, which a user may turn off for a script or similar
     execution. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  4. "Default equality belongs to the standard extension"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. Bool's
     equality laws are decided by enumeration, those of Int, Float and
     String are assumed and named with the platform, and a law derived
     from fields' laws carries their strength, where the decision says
     the laws are decided once for all types. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  5. "Discharge mechanisms without search"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. A standard deriver,
     the shipped proposer the build runs, takes each claim undecided
     after evaluation and samples, then derives, within configurable
     step budgets; the kernel checks each proposal and does no search,
     and found proofs are stored and checked again every build. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  6. "Bounded sampling for universal claims"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. Sampling has a
     configurable allowance, a count with a step cap each, over a fixed
     sequence of small values first, where the decision fixes four
     sampled inputs. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  7. A goal not yet a decision; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. Every law of a shipped module is
     to have reference definitions and proofs; until then a law of a
     primitive is assumed. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  8. "Open obligations are listed for any proposer"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session
     (rulings H and T). An obligation is named by its module and claim
     name, with no hash over the proposition's text, and the default
     list shows the project's own claims; the libraries' open claims
     are listed when asked for, and a proposal for a library's law goes
     into the project's proof store. Recorded in
     `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  9. "A grammar change reaches to the end of its block"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session (ruling
     Q). Two acts have two words: `import` brings a module's bindings
     only, and `use` brings the bindings and the notation, to the end of
     the block it is written in, since the text asks for it. Recorded
     in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  Lines 1 to 9 were recorded in `docs/plans/book-pass-inventory.md` on
  2026-11-16 by the review session, each in a note of that date.
  10. "Limits are step budgets"; the maintainer's ruling of 2026-11-17 in the acceptance stream's session, on the speed tests of milestone 3.
      A recursion's depth is bounded by the step budget and by memory
      only. The reference kernel's own limit, the host's stack near 400
      calls, goes; how is the kernel stream's. Recorded in
      `docs/plans/rebuild-acceptance.md` §7, the entry of chunk Q8 (the speed tests of milestone 3).
  11. "The kernel's primitives are pure and few"; the maintainer's ruling of 2026-11-17 in the acceptance stream's session. A condition is a
      truth value: the kernel's conditional refutes anything else, a
      nonzero number included, where the present tree takes it as true.
      The decision's text does not say so yet. Recorded in the same
      entry.
  Lines 10 and 11 were recorded in `docs/plans/book-pass-inventory.md`
  on 2026-11-17 by the review session, each in a note of that date.
  12. "A text can change the grammar it is read in"; the maintainer's ruling of 2026-11-17 in the acceptance stream's session, on B-037 (embeddable grammars).
      The parser engine does not change within a text. The grammar it
      uses to parse the text may change per module or mid-file. Recorded
      in `docs/plans/rebuild.md` §7, the entry of chunk G3.
  13. "An interface is a type drawn from, not instantiated"; the maintainer's ruling of 2026-11-17 in the acceptance stream's session, on B-116 (an interface's two guarantees).
      An interface refuses a method body, where the present tree
      discards it with no diagnostic. Recorded in the same entry.
  Lines 12 and 13 were recorded in `docs/plans/book-pass-inventory.md`
  on 2026-11-17 by the review session, each in a note of that date.
- [ ] **B-198** (first out-of-scope finding of the acceptance stream) ·
  L0 · Placeholder, reserved by `docs/plans/rebuild-acceptance.md`.
  Filed 2026-11-13 so the plan's header resolves under
  `npm run lint:streams`.
- [ ] **B-199** (second out-of-scope finding of the acceptance stream) ·
  L0 · Placeholder, reserved by `docs/plans/rebuild-acceptance.md`.
  Filed 2026-11-13 so the plan's header resolves under
  `npm run lint:streams`.
- [ ] **B-200** (a claim decided wrongly at the largest machine integer) ·
  L2 · Evaluating a claim with the value unknown can decide a
  statement such as `x + 1 > x` that is false at the largest machine
  integer, unless the unknown's domain knows the type's bounds. Noted
  by the adversarial review of the book pass's phase 1
  (`docs/records/book-pass/adversarial-review.md`, issue 31). To do
  when the standard language's integer type is rebuilt: a test that
  the claim is not decided, and the domain that makes it so.
- [ ] **B-201** (what a module's one-word summary says) · L2 · "A
  module's summary is the weakest strength among its claims" gives
  "assumed" for every module that uses a law of Int, Float or String,
  until those laws are proved against reference definitions. Noted by
  the adversarial review of the book pass's phase 1
  (`docs/records/book-pass/adversarial-review.md`, issue 31). To
  decide when the tools are rebuilt: whether the summary sets the
  platform's own assumptions apart from a project's.
- [x] **B-202** (threads and budgets at run time) · L0 · HELD AND RULED
  2026-11-20: a budget and a slice are two things; one task runs at a
  time and a slice never changes what happens; a refutation outranks a
  limit; `first(a, b)` for the earlier of two answers, with the other
  cancelled. Recorded in the inventory and in
  `docs/records/book-pass/adversarial-review-2.md`. Built: a refutation
  outranks a limit. The rest is built with the evaluator that keeps its
  own stack. As filed: A discussion
  to hold before the evaluator is rebuilt to keep its own stack. A
  launcher bounds one call's time at run time by a budget of steps, so
  that a page can yield and a server stay fair. Not designed: how that
  budget is filled up again, so that work a limit paused does not pause
  at once when it is gone on with; who decides which paused work goes
  on first; and whether an evaluation that uses up its budget after
  meeting a refutation returns the refutation (today looking ahead
  after a refutation is given half of the steps left, which the
  maintainer called "ok, but arbitrary"). Raised by the maintainer on
  2026-11-19 (`docs/records/book-pass/adversarial-review-2.md`,
  cluster 8, "Late answers").
- [x] **B-203** (streams, large data and asynchronous iteration) · L0 ·
  HELD AND RULED 2026-11-20: a stream is a value, `{item, rest}` with
  the rest evaluated when read; iteration is recursion, with library
  functions and no primitive; the kernel shares what an operation does
  not change; `first` cancels only what nothing else can need.
  Recorded in the inventory and in
  `docs/records/book-pass/adversarial-review-2.md`. Nothing in the
  kernel had to change for streams; sharing is built with the kernel
  that keeps its own stack. As filed:
  A discussion to hold with B-202 (threads and budgets at run time).
  A late answer fills one cell, once. Not designed: a stream of
  answers, read item by item, and what keeps its reads in order; a
  loop over late answers and how many of its turns are in flight; data
  too large to hold as one bits value or one structure, where `put`
  copies the entries it is given; and whether a structure whose
  entries are evaluated when read serves as a stream. Raised by the
  maintainer on 2026-11-19.
- [ ] **B-204** (a notation's form that reads what a form in force reads) ·
  L1 · Needed, not urgent; filed 2026-12-03 by the maintainer's ruling
  on PR #326. A notation may add a terminal or a form that reads text a
  form in force reads already: a word that is also a name; a name
  written with hyphens, which is also a subtraction. A text that meets
  both readings is refused, as reading two ways, and that is all it is
  told. Two things are wanted. To find the overlap on the grammar when
  the notation is brought in, for every terminal in force and for
  forms made of several. And a refusal that names the two forms and
  the notation that brought one of them. The analysis is the one that
  finds where a grammar can read a text two ways, which the engine's
  later speed work needs too (`docs/plans/book-pass.md` §7, the note of
  2026-12-03 on lookahead). To do after the parser plan, chunk E11.
- [ ] **B-205** (how a notation reserves a word) · L1 · Needed, not
  urgent; filed 2026-12-03 with B-204 (a notation's form that reads
  what a form in force reads). Where a notation's word has the form of
  a name, the one way to leave the text one reading is to make the
  word reserved. `change.reserve` adds a word to a set, and is refused
  unless the using text names the word after `changing`, since a
  reserved word stops a text that used it as a name from reading. Not
  designed: how a notation says which words it reserves and a text
  sees them; which set a word goes into where a grammar has several;
  and what a text is told where a name it binds has become reserved.
  `capability`, `input` and `key`, which begin a line in Allegretto and
  are no reserved words, are the same question, raised with the
  acceptance stream on PR #324.
- [x] **B-206** (a specializer that ends on the engine) · L0 · DONE
  2026-12-12: the engine specialized over Allegretto's whole grammar
  ends in 190,301 steps, gives the engine's tree for each of the 216
  texts, and takes 41 steps in a hundred fewer
  (`docs/plans/book-pass.md` §7). Filed
  2026-12-06 by the maintainer's ruling on the proposal for chunk E10
  of the book pass: "We need a separate chunk on making PE and
  specialization more sophisticated." The kernel's `specialize` gives
  a function with what is known worked out. On three grammars of a
  rule or two it saves 7 to 22 of every 100 steps of a reading. On the
  engine with Allegretto's whole grammar, the text unknown, it does
  not end: it was given 30,000,000 steps, 82 seconds, and answered
  with a failure. The engine calls itself on a text it does not know,
  and the specializer opens each call again. Wanted: a specializer
  that sees a call it is already specializing with the same known
  arguments, leaves it a call to what it is making, and makes each
  such function once; and partial evaluation brought to the same. The
  same analysis serves the speed work the engine needs
  (`docs/plans/book-pass.md` §7, the note of 2026-12-03). Its chunk is
  K16 (partial evaluation and specialization that end on real programs) of
  `docs/plans/book-pass.md` §5.
- [x] **B-207** (the walks over an expression made iterative) · L0 ·
  DONE 2026-12-12: each walk named below keeps a stack of its own or
  runs on the trampoline of `next/kernel/walk.ts`, and
  `next/kernel/deep.test.ts` and `next/ext/deep.test.ts` nest a value
  100,000 deep through each (`docs/plans/book-pass.md` §7).
  Filed 2026-12-07 by the maintainer's ruling on the host-stack part of
  chunk K16 (partial evaluation and specialization that end on real
  programs): "we should schedule moving the other walkers to being
  iterative, rather than waiting for deeper expressions." The machine
  kernel evaluates off the host's stack. The walks over an expression
  that are not evaluation still call themselves once a level, and fail
  with the answer "limit" where an expression is nested some thousands
  deep in its own arguments: in `next/kernel/core.ts`, `tie`,
  `substitute`, `supply`, `asBody`, `freeNames`, `contentOf`,
  `markAll`, `describe` and the walk that lists what a description
  mentions; in `next/ext/save.ts`, the saver. Wanted: each walks with a
  stack of its own, on both kernels, and a test nests an expression
  100,000 deep through each. The loader of
  `next/kernel/saved-program.ts` reads a flat list and needs nothing.
  The reference kernel's evaluation stays on the host's stack, by
  ruling: that is its design.
- [ ] **B-208** (specialization and partial evaluation made one) ·
  L0 · Filed 2026-12-09 by the maintainer's ruling: "Let's set a goal
  to unify `specialize` and partial evaluation." The kernel has one
  evaluator used two ways. In a run an unknown may still arrive, and
  what is left is evaluated again when it does. In `specialize` an
  unknown never arrives: what is left is final, and a loop closes on
  a copy. Wanted: one account of the two, in the book and in the
  kernel, in which a build phase that binds more names is a
  specialization of the program on what that phase knows. The
  experiments of chunk K16 (partial evaluation and specialization
  that end on real programs) of `docs/plans/book-pass.md` come first;
  what they show the specializer needs is this item's input.
  Placed 2026-12-12 at the start of milestone 4 of
  `docs/plans/rebuild.md`; the transformations the experiments ask
  for wait for the standard language (`docs/plans/book-pass.md`
  §11.2). Proposed and ruled 2026-12-04:
  `docs/records/book-pass/one-evaluation-proposal.md`, five steps,
  the first being that a claim that holds is knowledge. Step 1 is
  built. Step 2 was measured and dropped for a run; its other half
  goes into step 4. Step 3 is built in the kernel (2026-12-05). Where a
  module is built it was measured and gains nothing (§14 of the
  record), so a module is shipped as written. Step 4 was measured
  from outside the launcher (§16) and ruled 2026-12-05 to come from
  a build: B-220 (a program built to be kept). Step 5 is written
  into the decisions of `docs/plans/book-pass-inventory.md`
  (2026-12-05). The experiments were read a second time (§20,
  2026-12-05): three rules built, five of thirteen cases on par with
  code written by hand. A structure known in part and a symbol known
  followed (§21, 2026-12-05). Two further rules were tried and are
  asks, not built: a counter that stays known, and a structure carried
  into the branches of a choice (§22, 2026-12-05). What speed is
  needed before the standard language, and what waits for it, is
  proposed and ruled (§23, 2026-12-05). Why a step of the function
  made takes longer is found, and two proposals follow from it (§24,
  2026-12-05). In a run the arguments are put into a branch when it
  is chosen (§25, 2026-12-05). In a run a parameter is looked up
  where it is used, and reading takes about a quarter less time
  (`docs/records/book-pass/parameters-looked-up.md`, 2026-12-06).
  Shipping the specialized engine was tried: what it needs is in §26
  (2026-12-06), with two asks. Open
  until B-220 is built and the book's chapter on evaluation is
  written from the rebuilt tree.
- [ ] **B-209** (the reference-definitions trial) · L0 · Filed
  2026-12-12 at the maintainer's instruction: "experiment with ways
  to reduce how much I limit the rate of progress, and increase the
  work that can be done autonomously, with well-defined, measurable
  goals." The work is the ruled decision "Every pure primitive the
  platform ships has a reference definition": each of the 30 pure
  primitives of `next/prims/index.ts` defined in Allegretto on kernel
  primitives alone, agreeing with its host code. The trial is how it
  is done: the maintainer rules before and audits after, a harness
  the workers cannot change decides each chunk, a reviewer with no
  part in the work reads each pull request, and the pull requests
  merge on green. What is measured is set beside the book pass's pace
  under the gate. Plan `docs/plans/reference-definitions-trial.md`.
  *2026-12-02*: the trial ran and stopped the same day: 30 of 30
  agree, none parked, 9 pull requests, 4 hours 32 minutes. The report
  is in the plan's §7. Open until the maintainer has audited it,
  answered its four asks and given their estimate of their own time.
  Left undone by the trial, from a reviewer's observation:
  `nearest` of `next/prims/reference/int.float.alg` could be
  `rounded` of `float_arithmetic.alg`.
- [ ] **B-210** (the harness-decided trials) · L0 · Filed 2026-12-02
  at the maintainer's instruction, after the review of B-209 (the
  reference-definitions trial): four more pieces of work a harness
  decides, done without the maintainer's gate on each pull request,
  each reviewed by the maintainer before the next begins. They are
  five mends of the primitives and their harness; the specializer's
  remaining walks made iterative; the engine's reading made quicker;
  a slice of the standard language's types. Changed from the first
  trial: a reviewer is given the diff and the plan only and runs the
  oracle itself; a mend is read by another reviewer; the
  orchestrating session writes no code; usage is recorded; a smaller
  model does the work; and a higher-level reviewer reads each chunk
  against the project's goals. Plan
  `docs/plans/harness-decided-trials.md`.
- [ ] **B-211** (partial evaluation in a run's slack time) · L0 ·
  Filed 2026-12-02 by the maintainer's ruling on a branch that may
  not be taken. In a run, where a condition waits on a late answer,
  both branches could be evaluated ahead while nothing else can go
  on, and the work interrupted when an input arrives: so it needs no
  bound and does not block the run. Waits for a use case. The finer
  points are not worked out.
- [ ] **B-212** (a run that holds back its refutations) · L0 · Filed
  2026-12-02 by the same ruling. For a script, where a claim is a
  check for a severe error and there is no phase before the run: a
  configuration in which a refutation found ahead is held back until
  what it rests on is fully evaluated, or in which nothing is
  evaluated ahead. Waits for a use case.
- [ ] **B-213** (a primitive's hash covers only the helpers it
  uses) · L0 · Filed 2026-12-03 by the maintainer's ruling on trial A
  of B-210 (the harness-decided trials). Today each hash covers every
  shared helper of `next/prims/index.ts`, so a change to one helper
  changes all thirty. Due before milestone 5, where a claim records
  the primitives that decided it.
- [ ] **B-214** (the kernel names a run the host ended) · L0 · Filed
  2026-12-03 by the same ruling. Both kernels end a spent budget and
  a host range error as `limit`, and so does `attempt`; the harness
  tells them apart by the steps left. A proposal first: it changes
  the kernel's interface.
- [ ] **B-215** (step budgets for real programs) · L0 · Filed
  2026-12-03 at the maintainer's word: a better way to set a budget
  than a constant fitted to a measurement, and one that makes a
  separate test for long texts unnecessary. Not a priority yet.
  Added 2026-12-03 by a ruling on trial B: a structure that holds
  itself (`ones = [1, ones]`), handed to a primitive under a budget
  of four thousand million steps, ends the fast kernel's process out
  of memory where the answer should be `limit`.
- [ ] **B-216** (the kernel's other places that call themselves once a level) ·
  L0 · Filed 2026-12-03 by a ruling of
  `docs/plans/harness-decided-trials.md` §10 (its twelfth). Found while trial B
  was planned and left out of it, since none is a walk over the depth
  of a value as a program writes it, or none could be made to fail:
  in `next/kernel/machine.ts`, the scheduler's `revive`, `mark` and
  `behind`, which follow tasks that hold tasks, `learnt`, once for
  each `not` around a condition, and `leftOf`, through decided values
  that never nest; in `next/kernel/core.ts`, the walk inside
  `closedFor` on the way of `restore`, and the reading of a
  description in `build`. Wanted: for each, either a program that
  makes it fail and a mend, or the reason none can. `learnt` at
  4,000 levels did not end in 110 seconds: its cost is a question
  beside its depth.
  Added 2026-12-03 by the rulings on trial B: in `keyOf`, a deep
  chain over a part not yet evaluated is walked again from each
  level, and no input was found that reaches it; and `shapes` takes
  an entry for every saying for the kernel's life.
- [ ] **B-217** (one representation for an expression and its description) · L0 · Filed
  2026-12-03 by the review session at the maintainer's word on
  PR #393: the kernel holds an expression and a program holds its
  description, two structures kept in step by hand. The primitive
  that applies a function to a list is aligned with the description's
  form of an application as far as it goes. A proposal first.
- [x] **B-218** (a function made that applies an unknown where it means nothing) · L0 · DONE
  2026-12-03, in the chunk of `docs/plans/book-pass.md` that the
  ruling below asked for: a function
  written directly as an argument was never asked whether it holds an
  unknown of the body it is written in, and `specializedFor` of
  `next/kernel/machine.ts` now evaluates it first. The test holds. Filed
  2026-12-03 by the review session, found while the tests of the
  walks trial B mended were written, and there before trial B. `specialize` of
  `t => applies_inside(if byte(t, 0) == 32 then inc else dec, t, 0)`
  in `next/ext/walks.test.ts` gives a function that answers with an
  expression on the text `" xy"`, where the original answers 3. The
  function `x => g(x)` is written in a specialized instance's body
  and holds the instance's unknown `g`; it is handed to a function
  that calls itself, and what is made applies it outside that body.
  A test marked to do holds it. Ruled 2026-12-03 on PR #400: a
  chunk of its own finds the cause, next after the standard
  grammar is prepared once; mended there if the mend is small, and
  otherwise put to the proposal of
  B-208 (specialization and partial evaluation made one).
- [ ] **B-219** (describing a value that holds itself) · L0 · Filed
  2026-12-04 by the review session, found in step 1 of
  B-208 (specialization and partial evaluation made one): `describe` of
  `next/kernel/machine.ts` does not end on a known value that holds
  itself, as `Int` of the standard language does through `eq`. No test
  describes one. The walk that makes a function's body met the same
  value and is mended there (`asBody` of `next/kernel/core.ts`).
- [ ] **B-220** (a program built to be kept) · L0 · Filed 2026-12-05
  by the maintainer's ruling on step 4 of
  B-208 (specialization and partial evaluation made one): the
  function made of a program comes from a build, not from each
  launch. A build specializes the program with its modules known and
  gives a record of the function made, with the claims it decided. A
  run of a built program applies it and adds those claims to its
  own. Measured first (§16 of
  `docs/records/book-pass/one-evaluation-proposal.md`): specialized
  and run once, a corpus program takes 3 to 26 times the steps;
  the runs alone are 20% to 45% shorter. Three things are the
  launcher's: where the build is asked for, a module's imports
  handed rightly to the function made, and the two lists of claims
  added. Done when a built program is measured against the program
  as written and against one written by hand for speed, by the
  maintainer's words: "we need to keep our eyes on how specialized
  code performs against code hand-written for performance."
- [ ] **B-221** (styles of programming that change values in place) ·
  L2 · Filed 2026-12-07 by the maintainer's word on the proposal
  `docs/records/book-pass/types-and-conformance.md` (§14): "we need
  a longer term plan on how mutable programming styles will be
  supported by Allegro. Functional/immutable is the right path
  now." A setter gives a new value until then. Done when a plan
  says what a program that changes values in place is written as,
  and what it means over values that do not change.
- [ ] **B-222** (a type's name is a symbol of its module) · L2 ·
  Filed 2026-12-07 by the maintainer's word on the same proposal
  (§14). A type is named by its binding, so two modules that each
  define a `Point` have one name, and every check takes them for
  one type. A type's name becomes a symbol with its module as the
  namespace. It is needed for exports, and perhaps for every
  top-level binding of a module. Done when two types of one written
  name in two modules do not conform to each other.
- [ ] **B-223** (a trace observer and debugger for the new kernel) ·
  T-tooling · Filed 2026-12-09 at the maintainer's request, with the
  plan `docs/plans/trace-observer.md` (stream T, active since PR
  #489 merged). Chunk T1, a recorded run on a page, merged at PR
  #493; chunk T2, stepping as a debugger does, merged at PR
  #497. Chunk T3, bindings and results, merged at PR #510, built on
  lane R's PR #507. Chunk T6, the program's view, added by the
  maintainer on 2026-12-10, merged at PR #511. Chunk T7, the
  specialization view, is in the plan's §5.2, ruled on 2026-12-10; its first increment,
  the instance tree, merged at PR #516. The facts in force, built on
  lane R's PR #518, merged at PR #519. T7b, bodies as left, built on
  lane R's PR #523, merged at PR #526. Chunk T4, a live session,
  built on lane R's PR #524, is at its pull request. The specializer's trace
  (`next/ext/show-trace.ts`) explains one kind of evaluation as lines
  of text. The maintainer's words: "it needs a wrapper that helps
  explain the output in the context of the source itself, for any
  evaluation, not just specialization", and "it should be
  interactive, run in a web page, show the source being evaluated and
  the values/metadata of bindings, step through a trace - eventually
  adding debugger like features like step, run, breakpoints and
  re-evaluate." Done when chunk T5 of the plan lands.
- [x] **B-149** · T-tooling · L0 · **The unit DAG joins the gate.** LANDED
  2026-10-25: `npm run lint:units` (`scripts/analyze/index.ts units
  --check`) holds `scripts/analyze/units-baseline.json` — 2 violations
  (B-146's), 5 mixed files, discriminator 458 — in both gate paths;
  probed against a lowered baseline and a stray file before being trusted.
  - **What**: commit baselines for the `units` analyzer command
    (`scripts/analyze/index.ts units`) — permitted-edge violations and the
    discriminator count — as ratchets that may only fall, and run it once per
    gate the way `lint:planes` runs (B-128(a)). Then, as splits land, move
    the baseline down and the mixed-file list toward empty.
  - **Why**: D50 says the order is checkable, and the report measured it on
    day one: 142 import edges, 26 permitted, **1 violation** (`scope →
    refinements`, a real L0→L2 edge — `units.md` M12), 115 unresolved
    because one end is one of the **7 mixed files**; **434** direct kind
    comparisons outside the units the discriminator rule allows. Without a
    ratchet the numbers only climb.
  - **Blocked-by**: nothing. Takes one chunk; the probe lesson from
    B-128(a) applies — reintroduce a known-bad edge and watch it fail
    before trusting the check.
  - **Pointer**: [D50](decisions.md), [D51](decisions.md);
    `docs/book/units.md` §7–§8; `scripts/analyze/units.json`.

- [x] **B-143** · L0 · **D22 is declared, not enforced.**
  - **What**: build the enforcement the immutable bit was a placeholder for —
    a structure that has finished construction refuses an in-place write, and
    deep immutability is checkable rather than asserted by review.
  - **Why**: D22's text names an O(1) deep-immutability check. C4.1 landed a
    stored bit as declared state and deferred enforcement to a C4.3 that never
    ran; B-134 deleted the bit unread, which changes nothing about the gap it
    was standing in. Today the rule is held by the boundary battery, by
    `structure.ts`'s in-place rule, and by review.
  - **The hard part is not the check**: nothing marks a structure as
    finished. Construction-phase population is a standing D22 carve-out, so
    enforcement needs a notion of *escaped* before it can refuse anything —
    which is exactly what the in-place rule states in prose (*write in place
    only while the value is provably unshared*).
  - **When**: D22 says the O(1) deep check becomes load-bearing when
    mutability lands, so this is gated on the linear-types/mutability track
    rather than urgent. Filed because deleting the bit must not leave the gap
    unowned (W-005).
  - **Pointer**: [D22](decisions.md); `src/structure.ts` header (the in-place
    rule); `docs/book/allegretto/structures.md` §2.
  - **CLOSED 2026-11-17, dissolved by "Structures immutable by default; derive, never mutate"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [ ] **B-144** · T-docs · T-tooling · **"What's next" has no check, so a
  blocked item can be recommended as ready.** Raised by the maintainer,
  2026-09, after B-128 was proposed as unblocked while B-112 — named as its
  dependency in its own row — was still open.
  - **What went wrong**: the backlog is one dependency-ordered list whose
    dependencies live in PROSE, inside the rows. Reading a row tells you its
    blockers; reading the list does not. So a "what's next" recommendation is
    a memory exercise, and it failed exactly where the register already had
    the answer written down.
  - **What**: make blockers machine-readable and check them. The smallest
    version is a `Blocked-by:` field on any row that has one, plus a script
    that lists ready items — no blockers, or all blockers closed — and
    refuses to call an item ready when a blocker is open. B-127's analyzer
    is not the right tool (this is markdown, not TypeScript), but its lesson
    is: state the relation as data, then check it.
  - **Why it matters more than it looks**: the maintainer does not review
    the backlog thoroughly often, so the agent's recommendation IS the
    process. An unchecked recommendation is the one place where being
    confidently wrong costs a whole chunk.
  - **Related**: **B-129** rewrites the registers to P-006's row shape, which
    is the natural moment to add the field — doing both at once avoids
    touching every row twice.
  - **Not just tooling**: the same gap explains why the four form-audit
    violations in **B-142** sat unowned. A ready-list that nobody can query
    is a list nobody reads.
  - **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-145** · L0 · L2 · **Type vocabulary: a base primitive names a type
  it must not know.** Filed from `docs/plans/plane-interfaces.md` §6 — the
  largest of the four populations B-112 does not cover.
  - **What**: ~25 distinct symbols, including 13 type constants (`IntType`,
    `BoolType`, `ArrayType`, `AnyType`, `FunctionType`, …) and the
    constructors and accessors around them (`withType`, `makeArray`,
    `getType`, `getTypeName`). `primitives.ts` takes 54 symbols from
    `types-std` in total; this is most of them. **Plus the L1 grammar
    files** (`units.md` M13, 2026-10): `grammar2/builder.ts`,
    `grammar2/to-allegro.ts` and `grammar-ext.ts` import `makeArray`,
    `makeObject`, `withType`, `StringType`, `IntType`, `ErrorType` and
    `noneSingleton` — an L1→L2 edge the `units` report will show as a
    violation once `core-types` splits out of `types-std.ts`.
  - **Activities** (`docs/book/actors-and-activities.md` §4): **Construct
    value**, **Declare type**, and **Evaluate expression** — a primitive
    produces a result and something must say what type it is.
  - **Why it is not B-112's**: principle **P3** — a base that must DECIDE
    needs a hook, a base that must CARRY needs only a handle. Stamping *this
    result is an Int* is carrying. Extending B-112's hook mechanism to it
    would give the base a decision it does not make.
  - **Also here**: the four descriptor-shape predicates from the plan's §7.3
    (`isFieldDescriptor`, `isMethodDescriptor`, `isGetterDescriptor`,
    `isPrivateDescriptor`). They are L2's descriptor representation read in
    `primitives.ts` — **P6**, not dispatch, so hook (a) does not remove them.
  - **When**: after rung 3 (sequence ratified 2026-09). **Watch item**: if
    the rung-3 pilot needs new plane crossings — *solution finding over a
    constraint substrate* plausibly does — this stops being deferrable and
    becomes rung 3's blocker. That is the assumption the sequence rests on.
  - **Pointer**: `docs/plans/plane-interfaces.md` §6.
  - **CLOSED 2026-11-17, dissolved by "Everything above the kernel is an extension, and there is one way to extend"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-146** · L0 · L2 · **Knowledge propagation: the evaluator does
  abstract interpretation over knowledge it must not understand.**
  - **Scope note (B-112's exit, 2026-10-24).** The evaluator's two
    remaining L2 edges are this item's: `refinements` (abstract domains
    and predicates at primitive application; facts at symbol lookup) and
    `effects` (the whole effect-inference path: a primitive's static tags,
    a Param's bound and effect variable, the `opaque` label, the precompile
    stash). Effect inference is the same class as knowledge propagation
    and the larger edge; take it explicitly. Plan §9.8.
  - **What**: ~18 distinct symbols — `propagateSetForPrimitive`, `domainOf`,
    `domainFromPredicate`, `impliesDomain`, `entailsPredicate`,
    `predicatesOf`, `mergePredicateSets`, `withPredicates`,
    `deriveBranchPredicates`, `counterexampleFor`, `occurrenceBoundOf`,
    `clearOccurrenceBound`, `applyBoundaryBound`, plus the `AbstractDomain` /
    `PredicateSet` / `EffectsDomain` types.
  - **Activities**: **Evaluate expression** (PE Rule 1 propagates knowledge
    across a hop), **Check declared constraint**, **Attach/propagate
    metadata**.
  - **Why it is the one that will resist**: `propagateSetForPrimitive` is not
    a reference to L2 semantics, it is L2 semantics *executing inside L0's
    loop* — the evaluator computes a primitive's effect on a predicate set. A
    hook may not be enough, because the base is not asking a question, it is
    running the layer's interpreter.
  - **Related**: the plan's §7.1 finding — `domain` is a derived reading of
    `predicates`, not a peer of it — belongs to this cluster's design.
  - **When**: after rung 3.
  - **Pointer**: `docs/plans/plane-interfaces.md` §6.
  - **CLOSED 2026-11-17, dissolved by "A field's rule is a pure, bounded function", with "An effect is the use of a capability"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-147** · L0 · L2 · **Diagnostics: L0 renders L2 findings as text.**
  - **What**: ~8 symbols — `formatProofFinding`, `formatProvenFinding`,
    `formatMismatch`, `describeFailedProof`, plus the finding TYPES
    (`ProofFinding`, `DivObligation`, `DivergenceResult`,
    `NOTIF_TOTALITY_NEEDS_ANNOTATION`) that `runtime.ts` imports to assemble
    a `CompilationReport`.
  - **Activities**: **Report compilation** and **Emit obligations**.
  - **Why it is separable**: principle **P1** — the finding is a symbol, the
    rendering is a meaning. L0 should emit structured findings that L2
    renders, not import L2's renderers. Note the actor-model pass graded
    *Report compilation* **sound**: the interface (`CompilationReport`,
    `Notification`) already exists, and this is L0 reaching past it anyway.
  - **When**: after rung 3. Cheapest of the four, and the one whose interface
    already exists.
  - **Pointer**: `docs/plans/plane-interfaces.md` §6.
  - **CLOSED 2026-11-17, dissolved by "Everything above the kernel is an extension, and there is one way to extend"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-148** · L2 · **`setLawInstantiationSuspended` is a phase-scoped
  mutable global.**
  - **What**: a module-level `let` in `types-std.ts`, toggled true/false
    around a critical section in `runtime.ts`, read by `assertPureForEquality`
    and law instantiation. Not a hook, not an interface — a flag.
  - **Activity**: **Register law**.
  - **Why it is filed separately**: the plan's §7.2 found that the three
    base→layer injection points serve one job — deciding whether a function
    is pure and total enough to instantiate an equality law (E-R5, CE-R7).
    Two of them are real probes and are B-112's to name. This one is a
    different defect wearing the same shape, and folding it into an interface
    would dignify it.
  - **When**: with or after B-112, whichever names the probes.
  - **Pointer**: `docs/plans/plane-interfaces.md` §7.2.
  - **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [ ] **B-142** · T-docs · **Seven standing form-audit violations, none
  owned.**
  - **What**: `mtool audit form` at the declared level reports seven
    violations, unchanged by the 1.5.0 migration. Three are spurious —
    `mtool`'s deviation parser reads each field bullet of D-1's fielded
    entry as a separate deviation and flags the ones that do not name a
    rule; the defect is filed in methodology-tools. The other four are
    real: two dangling links (`docs/CHANGELOG.md:1492`,
    `docs/book/concepts.md:2300`) and two plan Status lines outside
    K-007's `draft → active → (superseded | closed)` lifecycle
    (`docs/plans/metadata-on-values.md`,
    `docs/plans/parallel-lanes-process-delta.md`).
  - **Why**: they were standing unowned, which is what W-005 (root
    causes, or tracked risks — never unowned known issues) forbids. The
    four real ones are small and local; the three spurious ones clear
    when the tool is fixed.
  - **When**: the four real ones anytime; the parser fix is upstream. The
    three spurious ones **clear on their own** — D-1 retired 2026-09-05,
    so the fielded entry the parser mis-reads no longer exists.
  - **ID note**: filed as B-133 at the 1.5.0 migration, which collided with
    the B-133 already merged for `Structure.positional`. Renumbered to
    B-142, the next free ID, because this entry had no citations and the
    other had ten.
  - **Pointer**: found at the methodology 1.5.0 migration, 2026-09-02.
  - **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-132** · L0 · **Parse-time contexts are plain literals using the
  retired `Context` kind.**
  - **What**: `parser-helpers.ts`'s own `makeStructure` returns
    `{ kind: 'Context', bindings, bindingList }` — an object literal, not a
    `Structure`, naming a kind D25 retired.
  - **Why**: found at B-120 E1 while routing every Structure writer through
    one write path. These contexts cannot use it, and the W4 boundary
    invariant would fail them if the walker ever reached one.
  - **When**: not urgent — they are parse-time and are converted before
    evaluation. Related to B-119 (`Context` names three things), and clarified
    by **B-136**: once the scope has its own type, these are visibly a third
    thing rather than an implied one.
  - **Pointer**: `docs/plans/entry-sequence-composite.md` §2.2.
  - **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-133** · L0 · **LANDED 2026-09 — `positional` is a derived cache, not
  a type indicator.**
  - **What landed**: `getSlotCount` always answers (`positionalCount`, 0 for a
    record and 0 for an empty array, which is true for both); the two callers
    that read its `undefined` as *this is not an Array* now ask a structural
    question instead — whether the value carries KEYED entries; and
    `Structure.positional` became `private _positional`, computed as
    `entries.every(e => e.key === null)` and cached, with the same status as
    `_view`. Suite 1203/1203. See CHANGELOG.
  - **The behaviour change, as filed**: an empty record and an empty array are
    the same entry sequence and are no longer distinguishable at L0. The
    generic-type cache keys them alike and `grammar2/builder.ts` reads an
    empty record as an empty array. It still rejects a record that carries
    bindings, so the diagnostic is narrowed rather than lost.
  - **Pointer**: `docs/plans/entry-sequence-composite.md` §5.5.

- [x] **B-134** · L0 · **LANDED 2026-09 — the immutable bit is deleted.**
  - **What landed**: `Structure.immutable` is gone — one write (the
    constructor, always `true`), one read (a copy in `deriveWithMeta`), zero
    branches. The constructor takes no argument. Suite 1203/1203.
  - **Why delete rather than give it a reader**: the only candidate reader is
    `deriveWithMeta`'s soundness argument for sharing the entry array, and an
    assert there is vacuous while the bit is always true. A real reader means
    refusing writes to a finished structure, and nothing marks a structure
    finished — that is **B-143**, not a field.
  - **D22's execution state corrected**, not superseded: born-immutability and
    the carve-outs are executed; the BIT never was. `docs/book/allegretto/
    structures.md`, `implementation-map.md` and the decision register all said
    the bit checked deep immutability O(1); none of them was true.
  - **Pointer**: `docs/plans/entry-sequence-composite.md` §5.5.

- [x] **B-135** · L0 · **Nothing says what may live on an L0 type's host
  plane.** Raised by the maintainer at B-120 E4 (2026-09): *we may want to
  define some tighter rules to validate host-plane properties and design
  across all L0 types.*
  - **What**: a stated rule for the host plane — what a property there may
    answer, what it may not, and a check that holds it. Then an audit of every
    L0 type against it.
  - **Why**: the plane exists on almost every representation and has no test.
    `Structure` carries seven such fields, `Binding` four (`visibility`,
    `incompleteDeps`, `isComplete`, `cell`), `ParamValue` five,
    `PrimitiveFunctionValue` three (`lazy`, `effects`, `sourceAware`),
    `ExpressionValue` one (`memo`), `SymbolValue` one (`fqn`). Without a rule
    the register drifts three ways at once, and each way already has an
    instance: a property that answers a **type** question from storage
    (B-133), a property with **no reader at all** (B-134, and
    `ParamValue.predicates`, reserved and unused at runtime), and a property
    that is simply **undeclared** — `Structure.memberPrivilege` is written and
    read through `as any` and appears in no interface.
  - **The counterexample the rule has to accommodate**: `Binding.visibility`
    is a deliberate, ruled instance of exactly this pattern (D42/V-R4 —
    visibility is a property of the binding, never of the value). The plane is
    not the problem; the absence of a test is.
  - **The code-generation stake**, which is why the maintainer raised it: a
    generator that must read a host property to know what a value means is
    modelling the interpreter's private state through a side channel outside
    both the value and its type. One derived from the representation reads
    what the specification says the value *is*.
  - **When**: after B-133 and B-134 supply two worked instances, and alongside
    B-112 (which owes the plane interfaces) and B-128 (which owes the
    policing). Generalises **B-126**, whose subject — `param.owner` is a
    two-state flag wearing a pointer's type — is the same failure on a
    different type.
  - **The plane is an order of magnitude larger than its declaration.** A
    second survey (2026-09) classified all 305 `as any` property accesses in
    `src/` against `src/types.ts`: **185 reach a field declared nowhere** —
    `genericParams` (19), `abstractDomain` (14), `inferredEffects` (9),
    `localMemberScope` (7), `_tailPosition` (6), `ownerShape` (5),
    `memberNameIndex` (5), `hasPrivateMembers` (5), `grammarValue` (5),
    `decreasesMetric` (4), `compileMode` (4), and a long tail. So the census
    comes before the rule; the seven declared fields on `Structure` are a
    reviewed subset of a much larger undeclared plane. **B-137** removes the
    casts; this item decides what may stay.
  - **CORRECTION (2026-09, from B-137's mechanical half)**: 79 of those 185
    reach a property that IS declared — in `src/slots.ts`'s SLOT_REGISTRY, as
    a `js-property` storage (`genericParams`, `abstractDomain`,
    `inferredEffects`, `grammarValue`, `compileMode`, `decreasesMetric` among
    them). Only **106** are declared in neither place. The plane already has a
    partial census; what it lacks is a TypeScript declaration, so for those 79
    the question is not *what is this property* but *why does the registry
    know and the type not*.
  - **The census half now has a plan**: `docs/plans/host-plane-declaration.md`
    chunk H0 registers the ~13 L0 host properties the SLOT_REGISTRY does not
    know (`localMemberScope`, `_tailPosition`, `hasPrivateMembers`,
    `memberNameIndex`, `ownerShape`, `predicate`, `obligationMismatch`,
    `memberPrivilege`, `total`, `assumeTerminates`, `extendsChain`,
    `verified`). That is judgment work and belongs to this item; the rule it
    serves still does not exist.
  - **Rider (2026-10-29, from B-158 (in-place write through a library
    alias))**: the generated write accessors should take a branded
    `Unshared<Value>`, which only constructors return, so the typecheck
    enforces the in-place-write rule (`src/structure.ts`) for every
    kernel writer instead of a review and a snapshot test. The
    maintainer's preferred end state, planned as this rider rather than a
    separate arc. Today the rule's cross-module form holds by two guards
    and one check (the owner-module invariant,
    `docs/book/extension/modules.md`); the census should list the
    writers those guards cover (`stabilizeTypeMemberScope`, the
    divergence stamp's `inferredEffects`, `precompileFunction`'s
    `inferredEffects`, `renameInPlace`). B-158 added no host-plane field:
    a type's stabilised state is read from the shape of its existing
    `localMemberScope`.
  - **Not in scope**: Scope's representation, now **D49** / **B-136**.
  - **Pointer**: `docs/plans/host-plane-declaration.md`;
    `docs/plans/entry-sequence-composite.md` §5.5 and §5.7.
  - **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-136** · L0 · **Scope leaves `Value` (D49).**
  - **What**: give the evaluation environment its own host representation.
    `EvalFn` and `PrimitiveFnImpl` type their ctx on it; the slot store
    arrives by composition rather than by sharing `Structure`; `parent`,
    `isScope`, `scopePredicates`, `memberPrivilege`, `compileMode` and the
    `scopeHostRead` host keys move onto it and become declared fields.
    `assertNotScope`, `deriveWithMeta`'s plane rejection and the three walker
    skip-branches (`resolveDataSlots`, `hasPendingFutureSlot`,
    `collectSymbolRefs`) are deleted — off the `Value` union they are
    unrepresentable rather than checked.
  - **Why**: D49. A scope is not a value: it has no position so metadata is
    meaningless on it, it is mutable where values are not, and no scope ever
    reaches user code as a value — there is no `scope_new` primitive and
    nothing returns a ctx as an Allegro result.
  - **When**: not started, and it wants its own plan first (D49 is ruled, not
    executed). The change is a wide, mechanical signature edit that the
    compiler enumerates, which is the shape B-120 E1 and E3 both showed works.
    Take it after **B-133**/**B-134**, whose edits to `structure.ts` it
    otherwise collides with.
  - **Related**: clarifies **B-132** — `parser-helpers.ts`'s parse-time
    contexts are neither a `Structure` nor a scope, and naming the scope type
    makes that third thing visible rather than implied. **B-119** (`Context`
    names three things) is the same subject.
  - **Pointer**: `docs/plans/entry-sequence-composite.md` §5.6;
    [D49](decisions.md).
  - **CLOSED 2026-11-17, dissolved by "The environment is not a value"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-137** · L0 · **Eliminate weak typing in the L0 host
  implementation.** Maintainer target set at B-120 E4 (2026-09): *we want to
  eliminate ALL weak typing (`as any` etc.) in the L0 host implementation.*
  - **Mechanical half LANDED 2026-09.** Implementation files (excluding the
    generated `parser.ts` and the test harness): `as any` **316 → 250**,
    `as unknown as` **22 → 13**. Suite 1202/1202. `Structure implements
    StructureValue` collapsed six double casts and let three `types.ts`
    factories drop theirs entirely; 69 more casts went because a kind guard
    was already narrowing the receiver. See CHANGELOG.
  - **What remains — RECOUNTED at B-127, and the first count was wrong.**
    The regex census reported 250 surviving `as any` and 305 property
    accesses. `scripts/analyze/index.ts any-props` reports **721** property
    accesses on an `any` receiver in the implementation files, over ~93
    distinct properties. The regex saw only the literal `(x as any).prop`
    form; it could not see that **`any` propagates** — one cast assigned to a
    local makes every access through that local unchecked too. Also
    outstanding: **225** bare `: any` annotations outside catch clauses and
    **13** `as unknown as`. No `@ts-ignore` or `@ts-expect-error` anywhere.
  - **The remainder is not mechanical**, and this is the reason it was split:
    every surviving property access reaches a field that `types.ts` does not
    declare, so removing the cast means deciding where the property belongs.
    That is **B-135**, and this item must not silently declare a hundred-odd
    host properties as a side effect of deleting casts.
  - **Two exclusions to keep**: `structure.ts`'s two `undefined as unknown as`
    constructor initializers exist so every structure shares one hidden class
    — a representation decision, not a typing lapse. And `catch (e: any)` is
    a TypeScript requirement, not weak typing of a value.
  - **Why it matters beyond tidiness**: B-127's row records that the boundary
    lint cannot see a property access through an `any` cast. Every survivor is
    a hole in the enforcement B-128 is meant to add.
  - **When**: the rest waits on B-135's rule. The route for the registered
    majority is `docs/plans/host-plane-declaration.md` (draft) — 81 of the
    survivors reach a property the SLOT_REGISTRY already knows, so generating
    the declarations removes them without a judgment call each.
  - **Pointer**: `docs/plans/host-plane-declaration.md`;
    `docs/plans/entry-sequence-composite.md` §5.7.
  - **CLOSED 2026-11-17, not done: stopped by the freeze** of `docs/plans/rebuild.md` §4, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-138** · L1 · L2 · **The ruled L1/L2 module boundary has no
  interface.**
  - **What**: `layers.md` rules the module system split — *the loading
    mechanism (extensions, dependency resolution, caching) is L1; typed module
    objects, export surfaces and encapsulation are L2*. `buildModuleObject`
    builds the typed module object, with its per-field getters and its
    export-filtered surface, and it lives in `src/modules.ts` — the L1 file.
  - **Why**: a ruled boundary that only review enforces is a convention, which
    is B-128's whole subject. The ruling is not in doubt; its expression is
    missing.
  - **When**: after the actor model is adopted or dropped — this is one of the
    four gaps that motivated the ruling, not a defect with independent
    urgency. Sequence with **B-112** (which owes the plane interfaces) since
    both are "state the boundary as a type".
  - **Pointer**: `docs/book/actors-and-activities.md` §5a.2 (Admission);
    `docs/book/layers.md` §1, *Module system (split)*.
  - **CLOSED 2026-11-17, dissolved by "A module is an extension that arrives as a file", with "Imported modules are typed objects whose type encapsulates"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-139** · L0 · L2 · **`Construct value` has two outcomes and one
  signature.**
  - **What**: CE-R8 and CT-R2 rule that a construction-path invariant failure
    yields an error **value** while a contract failure **halts** — a
    constructor has a value to produce and a statement-form contract does not.
    The split is deliberate and justified. The construction surface does not
    express it: one path throws and one returns, through a signature that says
    neither.
  - **Why**: a caller cannot tell from the interface which it will get, so the
    distinction is carried by knowing the rulings. It is also the surface
    T-R2's per-project severity knobs will have to move, and a knob over an
    unstated contract is worse than one over a stated contract.
  - **When**: not urgent — the behaviour is correct and tested. Best taken
    with **B-099** (T-R2's severity config), which is the work that will need
    the outcome to be nameable.
  - **Pointer**: `docs/book/actors-and-activities.md` §5a.2 (Evaluation);
    [CE-R8 and CT-R2](decisions.md).
  - **CLOSED 2026-11-17, dissolved by "Constructing a refined value claims its predicate"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-140** · L2 · **`Check declared constraint` is four code paths and no
  surface.**
  - **What**: annotation, refinement, contract and effect-declaration checks
    share a severity model — a failed check halts (CE-R1) — and share no
    interface. They live in three files with three shapes:
    `checkArgType` (`evaluator.ts`), `checkRefinementPredicate`
    (`primitives.ts`), `checkEffectsDeclarations` (`effects.ts`).
  - **Why**: the actor-model pass predicted this consolidation from the
    outside (one parameterized activity, by constraint kind) before looking at
    the code, and then found four unrelated shapes. A shared surface is what
    would let the severity model be stated once instead of four times.
  - **When**: after the actor model's adoption ruling. Interacts with
    **B-099**/T-R2, which configures exactly these severities.
  - **Pointer**: `docs/book/actors-and-activities.md` §4.1 and §5a.2
    (Policy).
  - **CLOSED 2026-11-17, dissolved by "Correctness and safety are one kind of claim"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [x] **B-141** · T-host · **There is no Environment interface; host swapping
  is interception.**
  - **What**: the Node CLI and the browser sandbox differ by *capturing*
    `print` output (`web/allegro-web.ts`'s `onOutput`) and by substituting
    `Extension[]`, not by supplying a different implementation of a stated
    Environment interface. The effect label names the capability (`io`, `net`,
    `time`); nothing names the provider.
  - **Why**: the effect system's whole point is that a computation declares
    what it needs from its host. The provider side of that contract is
    unstated, so `T-host`'s "env-provided capabilities" are a track heading
    rather than a surface. `futureManager` — planted as a host expando on the
    root scope and read by a chain walk — is the same gap in its acquisition
    half, and is one of B-135's registered properties.
  - **When**: with the T-host track, and not before **B-136**: the scope is
    where the capability is currently planted, so the Scope host type should
    exist first.
  - **Pointer**: `docs/book/actors-and-activities.md` §5a.2 (Environment);
    `docs/book/layers.md` §2, T-host.
  - **CLOSED 2026-11-17, dissolved by "The terminal and the browser ship output, timers and HTTP"**, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
