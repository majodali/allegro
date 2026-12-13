---
type: stream-plan
status: active
backlog: B-174
lane: R
merge: human-gated
oracle:
  - npm run lint:docs:check
  - npm run lint:ir
  - npx tsx scripts/doc-ref-lint.ts
  - npm run lint:streams
  - npm test
chunks: [P0, P1, P1b, P2, F1, DR1, DR2, DR3, DR4, DR5, DR6, K1, K2, K3, K4, K5, K6, K7, K8, K9, K10, K11, K12, K13, K14, K15, K16, K17, K18, K19, K20, K21, K22, N1, N2a, N2b, N2c, N2d, N2e, N2f, N3, E1, E2, E3, E4, E5, E6, E7, E8, E9, E10, E11, CH0, CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8, CH9, CH10, CH11, CH12, CH13, CH14, CH15, CH16, CH17, CH18, CH19, CH20, CH21, CH22, CH23, CH24, CH25, CH26, CH27, CH28, CH29, CH30, CH31, CH32, CH33]
reserves: [B-184, B-186]
boundary:
  - docs/book/**
  - docs/reading-order.json
  - docs/documentation-census.md
  - docs/records/book-pass/**
  - docs/plans/book-pass-briefs.md
  - docs/plans/book-pass.md
  - docs/plans/book-pass-inventory.md
  - next/kernel/**
  - next/prims/**
  - next/ext/**
  - next/decisions.json
  - scripts/doc-lint-baseline.json
---

# Every chapter of the book reviewed and edited IR first — the book pass

> **Status: active** — drafted 2026-11-03 by the orchestrating session
> (§8), at the maintainer's instruction of the same day. Ratified the
> same day by the merge of PR #154, which took every ruling of §6 as
> recommended. Two amendments were ruled after the merge (§6, "Rulings
> taken"). The status line and the header's `status` say the same
> thing.
>
> **Reader**: the review session (§1) that runs this stream, starting
> with no context, and the maintainer ruling on §6. Assumed known: the
> layers (`docs/book/layers.md`), the gate (`docs/book/process.md` §5),
> what a [stream](parallel-streams.md#def-stream) is, and the
> methodology's IR specification at the pinned version (its sections
> "Rendering and review", "Stranger rounds" and "Meta-review"). Not
> assumed: the conversation that produced this plan. §2 and §8 restate
> everything a session needs. Terms are defined in §1.

## 1. Outcome and terms

**Purpose (re-scoped 2026-11-03, by the rulings of §6 on the
re-scope).** The book was written by agents for agents. It works as
technical documentation, not as a book a person would read. The pass
now restructures, reviews and rewrites it, chapter by chapter, under
the organizing principles of §2.6. The aim is one book that a person
finds interesting and accessible, and that an agent finds well
structured and logical for implementation work. Designing Allegro is an
open journey, and the book invites readers along: to follow each
decision, and to try the alternatives in code organized to match.

**Outcome.** B-174 (the book's existing chapters retrofitted to IR), as
this stream widens it, is met when all of these hold:

- Every present chapter of `docs/reading-order.json` (34 of them, §2.2)
  has a merged [chapter review](#def-chapter-review) under
  `docs/records/book-pass/`, with its rulings taken.
- Every present chapter the stream may edit (§4) is edited IR first: its
  `<chapter>.ir.md` exists beside it and passes `npm run lint:ir`, with
  the designation its review took (R3) in the IR's header.
- Every move, rename, split, merge or reorder of a chapter, a section or
  a definition site has a row in `docs/book-changes.md`.
- Every term is defined before its first use in reading order, at one
  definition site with a `def-` anchor. `npm run lint:docs:check`
  reports anchors 0 and order 0, and ids at or below the baseline.
- The book follows the organizing principles of §2.6, as the preface
  states them (chunk P0 (the principles)), in the order the
  [decision inventory](#def-decision-inventory) gives
  (chunk P1 (the decision inventory)).
- Every chapter's [tidy-up](#def-tidy-up) findings are filed as numbered
  lines under B-182 (unit tidy-ups from the book pass), or the review
  states that it found none.

A reader can check the outcome from §7: one closing bullet per chunk,
and the lint lines of the closing entry.

**Terms.** Each is defined here because neither the methodology
vocabulary nor `docs/book/` defines it.

- <a id="def-chapter-review"></a>**Chapter review**: the record written
  before a chapter is edited. It states what the chapter claims against
  the code, what is wrong with its links and terms, and every
  restructuring as a ruling with a recommendation. Its form is part (a)
  of `docs/plans/book-pass-briefs.md`.
- <a id="def-review-session"></a>**Review session**: the Claude Code
  session that runs this stream, in which the maintainer discusses each
  chapter.
- <a id="def-orchestrating-session"></a>**Orchestrating session**: the
  Claude Code session that runs the implementation streams, the leading
  edge of the language toward the next validating demo (stream D (the
  partial-evaluation rules) was the first), and keeps the maintainer's
  status board. Since amendment M3 (§6) it runs no tidy-up stream.
- <a id="def-tidy-up"></a>**Tidy-up**: a change to one unit's files that
  changes no behaviour: a move, a rename, a comment pointer to the
  chapter, or dead code removed. Its oracle is in §2.3.
- <a id="def-hand-off-item"></a>**Hand-off item**: B-182 (unit tidy-ups
  from the book pass), the one backlog item through which a chapter
  review passes tidy-up findings to the tidy-up stream. Since amendment
  M3 (§6) the review session runs both, and the item is the hand-off
  between its chapter chunks and its tidy-up chunks.
- <a id="def-waiting-chunk"></a>**Waiting chunk**: a chunk whose files,
  or part of them, another active stream's boundary holds. It does not
  start, or its edit does not start, until that stream releases them
  (§2.4).
- <a id="def-decision-section"></a>**Decision section**: a section of
  the book that presents one decision, or a few tightly related ones:
  the problem, the forces, the options, the decision and its rationale,
  the consequences, the decision as implemented, and how to explore an
  alternative (§2.6, principle 2).
- <a id="def-decision-inventory"></a>**Decision inventory**: the list of
  every design and implementation decision of the project, each with a
  short name, the decisions it depends on and a significance rank. The
  book's table of contents is derived from it.
- <a id="def-swappable"></a>**Swappable or foundational**: whether
  trying another option for a decision replaces one unit behind its
  interface (swappable), or cascades through the decisions that depend
  on it (foundational).
- <a id="def-curious-programmer"></a>**Curious programmer**: the book's
  human reader. A working programmer, curious about language design,
  who has never seen the repository. The prose is written for this
  reader; the IR is written for agents.

All four were ratified by the maintainer on 2026-11-03.

**Reserved ids.** The header reserves B-183 (first out-of-scope finding
of the book pass) and B-184 (second out-of-scope finding of the book
pass). The plan's PR files both as placeholder entries in
`docs/backlog.md`, so the header resolves under `npm run lint:streams`.
B-185 (third out-of-scope finding of the book pass) and B-186 (fourth
out-of-scope finding of the book pass) were reserved the same way on
2026-11-03, at the review session's request, once chunk F1 had used the
first two. B-182 is filed by the same PR as the hand-off item, at the maintainer's
instruction of 2026-11-03. It is not in this plan's `reserves`: the
tidy-up stream's plan will name it as its `backlog`, and the lane check
(`scripts/analyze/lane-lint.ts`) routes a PR to the plan whose header
claims its title's id. R2 rules who edits it.

## 2. Two streams, two sessions

This section is self-contained. A session that reads only §2 and §8
knows how the work is split and where it must not go.

### 2.1 What the maintainer asked for

The maintainer's words, 2026-11-03: "I'd like to work through the book
one chapter at a time, that work will likely result in some
restructuring. It's unlikely to result in notable functional changes,
but links, references, order may change. The work will be iterative and
thorough. After each chapter is done, we should then complete any tidy
up on affected units." And: "How do we move the per-chapter review to a
different Claude Code session and keep the follow on development
workstream in this session?" The design below answers both. The
maintainer accepted it the same day and asked for this plan.

### 2.2 What the book holds today

Measured on `origin/main` at `58fe38a`, 2026-11-03, read-only.

| Measure | Count |
|---|---|
| Entries of `docs/reading-order.json` with a `doc` key | 45 |
| Of those, appendices (registers and records) | 8 |
| Of those, planned chapters (`doc: null`) | 3: the kinds, scope, futures and the base primitives |
| Present chapters, Parts I to III: the chunks of §5 | 34 (Part I 11, Part II 21, Part III 2) |
| Present chapters with an IR beside them | 5: the evaluator (rendered), and the pipeline, tooling, host and demo-ladder chapters (IR-only) |
| Present chapters without an IR | 29 |
| Of those, Tier 0 (`vision.md`, `process.md`) or outside `docs/book/` (the root `README.md`) | 3 |
| `npm run lint:docs:check` | anchors 0 · order 0 · ids 785 |
| Bare first-use identifiers in the 34 chapters | 146, of which 49 in `allegretto/structures.md` and 30 in `concepts.md` |

### 2.3 The two streams

1. **The book pass** (this plan). Lane R (lane A until 2026-11-07), human-gated. It delivers
   B-174, widened from "every existing chapter gains its IR" to "one
   chapter at a time, in reading order, restructuring allowed, IR
   first". The [review session](#def-review-session) runs it. In its
   chapter chunks it edits documents only, the files of §4, and never
   `src/`.
2. **Unit tidy-ups from the book pass** (the tidy-up stream). The
   review session runs it too, since amendment M3 (§6), under the
   tidy-up stream's own plan, beside the
   [orchestrating session](#def-orchestrating-session)'s implementation
   streams, which hold precedence in the files their boundaries name
   (R1). One chunk per unit, opened by a
   chapter's findings. A chunk's boundary is exactly that unit's files
   in `scripts/analyze/units.json`; a mixed file is touched only in the
   unit's own part. The lane follows the file: lane D or lane K for the
   `src/*.ts` units, lane P for the `src/grammar2/` units, lane C for
   `src/index.ts`, `src/introspect.ts` and `src/pcp.ts`. The strict
   definition of a [tidy-up](#def-tidy-up) holds: no functional change.
   Its oracle is stream P's outputs-identical procedure: every
   `tests/*.alg` and `demos/**/*.alg` run through the CLI with `run` and
   with `inspect`, stdout, stderr and exit code identical before and
   after. Every `// expect:` pin and every totality verdict is
   unchanged, and every ratchet only falls. That stream gets its own
   plan later. This plan names it, reserves the hand-off, and files the
   item it reads from.

### 2.4 The hand-off and the sequencing rules

**The hand-off.** It goes through one backlog item, B-182. Each chapter's
edit PR appends that chapter's tidy-up findings to B-182 as numbered
lines: the unit, the file, what to change, and the chapter review as the
pointer. The review session reads B-182 when a chapter's edit merges
(amendment M3, §6). It opens a tidy-up chunk for the next unit whose
files no active stream of the orchestrating session holds, and checks
the line off when the chunk merges. Under the rule
of B-162 (conflict-free status documents), neither session edits the other's
backlog items, lane row, manifest row or changelog section. B-182 is
the one shared item, under R2.

**Sequencing.** These rules keep the two sessions off each other's
files:

- **U4, the evaluator chapter, waits until stream D closes.** That is
  `docs/book/allegretto/evaluator.md`, its IR and its review record.
  Stream D's chunks C3, C4 and C6 edit the IR under its ruling RR4 (how
  the evaluator chapter is kept true). Its next prose edit runs count 2
  of the stranger rounds, which is already owed. The review waits too,
  because the text under review is still moving.
- **F11, the spine, waits for stream D's C4 to merge before its edit.**
  `docs/book/concepts.md` is in stream D's boundary, and C4 restates PE
  Rule 1 in §25. F11's review may be written before then; its record
  states that §25 is not reviewed until C4 lands.
- **Everything else is free now**: no other active stream's boundary
  holds a file of §4.
- **A waiting chunk is passed over, not blocked on.** The review session
  takes the next chunk in reading order and returns to the
  [waiting chunk](#def-waiting-chunk) when its files are released. A
  term move that involves a waiting chapter waits with it.
- **`docs/book/units.md`.** A tidy-up that moves a unit corrects that
  unit's status cell in `units.md` in the same commit (`units.md` §7).
  The review session does not edit `units.md` while such a PR is open.
- **A chunk in a file a later stream holds waits.** If a stream starts
  in lane C, K or P with a boundary that holds a chapter, that chunk
  waits as U4 does.

### 2.5 The per-chapter shape

One chunk per chapter, in two PRs, both human-gated. The procedure is
stated once above the table in §5.

### 2.6 The organizing principles

Agreed with the maintainer on 2026-11-03 (the re-scope rulings of §6). Chunk P0 writes
them as the book's preface, "How this book is organized"; until it
merges, this list is their text.

1. **Decisions in order.** Every design and implementation decision
   appears with a discussion of its options and rationale. Dependency
   order binds: a decision comes after the decisions it builds on.
   Significance breaks ties: among decisions that do not depend on each
   other, the more significant comes first. Most decisions have their
   own section. Tightly related decisions may share one.
2. **A default section shape.** A
   [decision section](#def-decision-section) has seven blocks: problem,
   forces, options, decision and rationale, consequences, as
   implemented, explore. The shape is a default, not a rule. A decision
   about the language's vision or aesthetics may need fewer blocks.
3. **Failures are rationale, not history.** An option's rationale may
   say how it fails. Evidence is an experiment written for the book and
   included in it. Nothing is drawn from the project's history, and no
   historical content enters the book.
4. **A forward-pointing tour opens the book.** It tells the big bets as
   a story and points to their full treatment. The rest of the book then
   descends in dependency order.
5. **Swappability is marked.** Each decision says whether it is
   [swappable or foundational](#def-swappable), so a reader who branches
   the code knows what an alternative costs.
6. **Open decisions are invitations.** An open decision has a
   consistent form and says how a reader can contribute an alternative.
7. **Two readers, two forms.** The IR serves agents: claims, evidence,
   pointers to the code. The prose serves the
   [curious programmer](#def-curious-programmer). It keeps every IR
   claim.
8. **Engaging, clear, succinct.** Writing the prose from the IR also
   helps break the phrasing patterns agents fall into. Many of those
   patterns reduce clarity. The review checks for them, and the briefs
   carry the list. The list starts with these, and grows as the pass
   meets others:
   - **Uninformative headings.** A document or section heading names
     the section's shape, not its content: "The problem, measured", "The
     design question this plan exists to settle". A heading uses the
     section's own terms and says what the section holds: "Deviations
     from the partial-evaluation rules".
   - **Burying the lede.** Information not presented in order of
     significance. The most significant point comes first, in the
     document, in each section and in each paragraph.
   - **Contrast framing**: "not X, but Y" where a plain statement of Y
     would do.
   - **Groups of three** added for rhythm, not content.
   - **Em-dash chains** joining clauses a reader would judge separately.
   - **Signposting**: "this section explains", "as we will see".
   - **Closing restatements** of what a paragraph or section just said.
   - **Intensifiers**: "key", "crucial", "load-bearing", "critically".
   - **Bold labels** on every line or list item.
   - **Abstract nouns** where a verb would do.
   - **Paired-clause titles**: a title of the form "A, and B" or "A,
     not B". More generally, any form repeated across titles or
     sentences (added 2026-11-11, on DR1). Existing instances among the
     decision titles are corrected in the later style pass, not now.
9. **Process detail moves out.** How the project is worked on (process,
   lanes, measurement, file maps, studies) leaves the book's narrative.
10. **A concept is defined where it is first used or decided.**
11. **No ids in the text.** The prose carries no backlog, decision or
    ruling ids. Decisions and chapters have short, clear names. Ids live
    in the IR and in the registers.
12. **The code matches the book.** A decision lives in one unit where it
    can, so a reader can branch the code and try another design.

### 2.7 The monotonic pass: how a decision is taken

> **Superseded 2026-11-13** by the rebuild program (`rebuild.md`) and §2.9. Kept as the record of how phase 2 was planned. Its rule that a ruled decision is fixed, and that evidence against one goes to the maintainer, stands: the hand-off is now B-197 (evidence against a ruled decision).

Proposed at the PR of chunk P1b (the decision types), under R28 (the monotonic pass), R29
(capability and implementation decisions) and R30 (who makes a
decision's code changes); accepted by the maintainer on PR #164,
2026-11-06 (R31 in §6). The lane of item 3 is B-186 (a lane for the
monotonic pass), landed 2026-11-07 as lane R; before it landed, §3, §4 and §8 read as written, and a
chapter whose decisions change code waits for it.

1. **One PR per chapter of the inventory's contents, in phase 2 (§2.8,
   ruling R37 (two phases)).** Its decisions, ruled in phase 1, are
   taken in inventory order. The PR opens with the chapter review (the
   decisions as they stand, against the code; the changes proposed, each
   a ruling). The maintainer rules each decision in PR comments. The PR
   then carries, per decision in order: the decision's text in the
   chapter's IR and prose, and its code and test changes. A decision
   whose code change is large gets a PR of its own, in the same order.
   A chapter is approved, and final under R28, when its PR merges.
2. **Code changes are a decision's own.** A change implements the
   decision as ruled and nothing else. A change that a later decision
   needs waits for that decision. A finding about an earlier, approved
   decision is a non-monotonicity: the pass stops, reports it, and goes
   back as R28 says.
3. **The lane.** Lane A holds no code, and the lane check
   (`scripts/analyze/lane-lint.ts`) accepts one lane per PR, narrowed by
   the plan's `boundary`. Options: (a) a new lane for this pass whose
   globs cover the book's files and the code (`src/**`, `lib/**`,
   `tests/**`, `demos/**`), with this plan's `boundary` widened per
   chapter to that chapter's documents and unit files, as B-104 (retire
   the dunder convention) widens its boundary per chunk; (b) lane A's
   globs widened to the code; (c) two PRs per decision, documents in
   lane A and code in the code's lane under a companion plan.
   Recommended: (a). (b) makes lane A overlap every lane; (c) splits a
   decision from its code, which R28 forbids. The lane is a lane-S
   change to `scripts/analyze/lanes.json` and the lane table, made by
   the orchestrating session.
4. **Coordination.** A chapter's PR touches only files no other active
   stream holds (stop condition 5 of §3). A chapter whose files another
   stream holds waits, as a waiting chunk does. The orchestrating
   session's streams in the same files wait for the chapter's PR in
   turn; the lane table states the rule.
5. **The oracle widens** with the code: `bash scripts/typecheck.sh`,
   the full suite (`npm run test:shards`), `npm run lint:planes`,
   `npm run lint:units` and `npm run lint:load`, beside the doc lints.
   Every `// expect:` pin moves only by a decision that changes it,
   named in the PR. Ratchet baselines fall only in their own commit
   (B-164 (ratchet baselines under concurrent merges)).
6. **Tidy-ups.** B-182 (unit tidy-ups from the book pass) stays for
   changes no decision needs; a decision's own code change never goes
   there.

### 2.8 The two phases

> **Superseded in part, 2026-11-13.** Phase 1 ran as described and closed on 2026-11-13. Phase 2, the chapters' IR, prose and code changes, is replaced by the kernel stream of §2.9: the code is rebuilt first, in a new tree, and the chapters are written from it afterwards.

Ruled 2026-11-10 (R37 (two phases), §6). The pass runs in two phases so
that every decision is sanity-checked before any chapter content is
written.

1. **Phase 1, the decision review.** Every decision of the inventory, in
   its order, by part: one PR per part of the contents (six PRs, a part
   split across two or three PRs where its review would run past about
   12,000 words). Each review rules every decision of its part under R34
   (recommend the right decision): the decision as stated; its type,
   label and dependencies; whether the code does it, checked against the
   code with a pointer; keep, restate, split, merge, move or remove,
   with options; and the code and test changes the ruling needs, named
   but not made. No IR and no prose. The maintainer rules each decision
   in PR comments; the ruled decision is recorded in
   `docs/plans/book-pass-inventory.md`, which becomes the ruled list.
   The brief is part (e) of `docs/plans/book-pass-briefs.md`.
2. **Phase 2, the content.** Chapter by chapter, in order: the IR, the
   prose, and the code changes the phase-1 rulings named, under §2.7. A
   chapter is final when its PR merges.
3. **What approval means under R28 (the monotonic pass).** A phase-1
   ruling settles a decision; the decision with its code becomes final
   in phase 2. A phase-2 finding that a ruled decision is wrong is the
   non-monotonic failure R28 names: the pass goes back to phase 1 for
   that decision and every decision after it that rests on it. A code
   fix that cannot wait for phase 2 goes to the maintainer as an ask,
   as a held finding does (R36 (held findings)).
4. **The code is checked, not changed, in phase 1.** The pilot's review
   found its two defects by testing the code against each decision.
   Each phase-1 review does the same, so a decision's code is known
   when it is ruled.

The pilot (P2 (the pilot chapter)) stands as a phase-2 dry run of
chapter 7; chapter 7 is reviewed again in phase 1 under R34, in its
part.

### 2.9 The kernel stream

Ruled 2026-11-13 and 2026-11-14. The rebuild program
(`rebuild.md`) makes this session the kernel stream and this file its
plan. The stream builds, under `next/`, the kernel and its interface,
the pure primitives, and the standard language and the parser engine
as extensions written in Allegro: Parts II, III and IV of the
inventory and the chapter "The kernel's interface".

**How it works.** Chapter by chapter in the inventory's order. Each
decision is taken one of three ways: its unit is carried over where
the decision is settled in the present tree, adapted where partly
built, written where open. The kernel is tested by host code calling
its interface. The present tree is not edited (`rebuild.md` §4, the
freeze).

**The adversarial review comes first where it bears.** The review of
phase 1 (`docs/records/book-pass/adversarial-review.md`) left 31
issues. An issue is ruled before the chunk that builds on the
decisions it concerns, in the order of that record's "Rulings taken".
A design to prove is proved by building it, before its chapter is
final.

**The gate.** As `rebuild.md` §3: a chunk merges on green where a
mechanical oracle decides it, no ruling is open in it and its files
are the stream's own. The maintainer's gate stays on a change to a
contract between the streams, on evidence against a ruled decision,
on a milestone, and on any chunk that opens a ruling, introduces a
term or changes this plan.

**Every pull request carries a part named "For the other stream"**
(`rebuild.md` §8).

**The chapters of the book** are written after the code they
describe exists, each from its ruled decisions and with a use case
for each decision (R46 (DR6 ruled; every part reviewed)). No chapter
is scheduled yet.

## 3. Oracle and stop conditions

**What decides a chunk.** Each command in the header, run on the branch
after it is up to date with `origin/main`:

| Command | Must report |
|---|---|
| `npm run lint:docs:check` | "gate passed": anchors 0; order 0; ids at or below `scripts/doc-lint-baseline.json` (785 at this plan's measurement). The ids check skips `*.ir.md` and `*.review.md` |
| `npm run lint:ir` | "clean" over every `*.ir.md`; the count of unratified terms it prints is recorded in §7 per chunk |
| `npx tsx scripts/doc-ref-lint.ts` | "all markdown doc references resolve" |
| `npm run lint:streams` | every stream plan's header well-formed, this plan's included |
| `npm test` | green: the suite runs the same doc, IR, stream and lane checks, and every pinned demo that a chapter quotes |
| lane check, `PR_TITLE="B-174: <title>" npx tsx scripts/analyze/lane-lint.ts --base origin/main` | lane R, 0 files outside |

**Pins that must not move.** Every `// expect:` line: the stream edits
no demo. The ids baseline may only fall. A fall is recorded in §7 and
the baseline is lowered in its own commit, after the branch is up to
date, under the B-164 (ratchet baselines under concurrent merges) rule.
The baseline file, `scripts/doc-lint-baseline.json`, is in this plan's
boundary for that commit alone (amendment M1 of §6).

**What no tool checks.** That a pinned example is a verbatim excerpt of
its source; that a review's claims about the code are true. The
maintainer reads the chapter and its review together. This is why the
stream is human-gated.

**Stop conditions.** The four of `docs/book/process.md` §3: a failed
check, a scope change, a chunk needing a decision, a chunk whose summary
carries asks. Every chunk stops at its PRs in any case. The stream adds
five:

1. **A chapter that needs a code change stops that change.** The need is
   filed: under B-182 if it is a tidy-up (§1), under B-183 to B-186 if it
   changes behaviour or lies outside every unit. The chapter then says
   what the code does today. A corrected source comment is a tidy-up.
2. **A Tier-0 edit stops.** `docs/book/vision.md` and
   `docs/book/process.md` change only with the maintainer's sign-off, in
   a dedicated PR (`docs/book/process.md` §2). R9 rules what this stream
   does with them.
3. **A term move that would create a forward reference stops** for a
   ruling. That covers a move the order lint cannot see: a definition
   site moved out of a chapter whose earlier chapters link it by a
   pointer.
4. **A chapter move that breaks a reader outside the boundary stops.**
   `pcp/llm-worker.ts` loads `docs/book/proving-in-allegro.md` by path.
   Code comments in `src/` and `scripts/` cite chapters by path. A move
   keeps a stub at the old path, as D52 (the documentation book) moves
   did, and the comment pointers go to B-182. A moved file that code
   reads by path does not move.
5. **Never edit a file inside the other stream's boundary.** This binds
   both sessions. Stream D's boundary is the header of
   `docs/plans/pe-rules.md`; the tidy-up stream's will be its plan's
   header.

## 4. File boundary

**Lane R (the book pass)**, since 2026-11-07 (lane A before), narrowed by the header's `boundary`, which a chapter's PR widens to the files its decisions change (§2.7):

- `docs/book/**`: the chapters, their IRs and their review records.
- `docs/reading-order.json`, `docs/documentation-census.md`.
- `docs/records/book-pass/**`: the chapter reviews.
- `docs/plans/book-pass-briefs.md`: the stream's working briefs.
- `docs/plans/book-pass-inventory.md`: the decision inventory, chunk
  P1 (the decision inventory).
- This plan.
- `scripts/doc-lint-baseline.json`, the ids baseline, in a lowering
  commit only (§3; amendment M1 of §6). Lane R's manifest entry holds
  it; no other file under `scripts/` is in the boundary.
- The status documents under B-162, which every lane edits: this
  stream's section of `docs/CHANGELOG.md`; in `docs/backlog.md` B-174,
  B-183 to B-186, lane R's row, and B-182 as R2 rules; this plan's row of
  `docs/plans/README.md`; rows of `docs/book-changes.md`.

Lane R's globs in `scripts/analyze/lanes.json` hold every file above,
and the code (`src/**`, `lib/**`, `tests/**`, `demos/**`) for a
chapter's decisions under §2.7. Lane A held
`docs/records/book-pass/**` and `docs/plans/book-pass-briefs.md` since
PR #153 (B-163 (the lane manifest and its check)), merged 2026-11-03 as
R8 asked.

**Outside the boundary, on purpose.** A chunk that needs one of these
stops:

- `src/**`, `lib/**`, `tests/**`, `demos/**`, `bench/**`, `scripts/**`
  (except the ids baseline, as above),
  `pcp/**`, `web/**`, `website/**`: code, demos and tools.
- The root `README.md`: no lane A glob holds it (R9).
- The Tier-0 chapters `docs/book/vision.md` and `docs/book/process.md`
  (R9).
- Until stream D closes (`docs/plans/pe-rules.md` reads `status:
  closed`): `docs/book/allegretto/evaluator.md`, `evaluator.ir.md`,
  `evaluator.review.md`, all three under `docs/book/allegretto/`. Until
  stream D's C4 merges: `docs/book/concepts.md`.
- Every other plan, `docs/decisions.md` and `docs/classification.md`,
  except through a ruling the maintainer takes.

## 5. Chunk sequence

**The re-scoped front (the re-scope rulings of §6).** Three chunks come before any
further chapter, each one PR, human-gated:

- **P0 (the principles).** The preface "How this book is organized",
  written IR first from §2.6, the first chapter of the reading order.
- **P1 (the decision inventory).** Every decision of the project, from
  `docs/decisions.md`, the plans' rulings, the spine's entries and the
  chapters, each with a short name, its dependencies, a significance
  rank and its swappability. P1 proposes the book's new table of
  contents from it, chapter names included. It must give any chapter
  the context it needs.
- **P1b (the decision types).** Each inventory entry gains its type,
  capability or implementation (R29), and every dependency is checked
  against the rule that no capability decision depends on an
  implementation decision. Cycles and mutual capability dependencies
  are resolved by restating, as R29 says. The chunk also proposes how
  R28's per-decision code changes are made.
- **P2 (the pilot chapter).** One chapter rewritten to the principles,
  `docs/book/allegretto/metadata-and-capability.md` unless P1's table of
  contents proposes another. The maintainer's reading is its test. The
  briefs of `docs/plans/book-pass-briefs.md` are revised from it: the
  review template gains the inventory's decisions and a phrasing-pattern
  check, and the stranger brief a pattern finding kind. The chunk sequence
  below and the cost per chapter are reset from P2.

F1's review stands: its findings are factual. The tables below list the
present chapters, the work the pass must cover. Their order and their
chunk ids are superseded by P1's table of contents when it merges.

**The two phases (§2.8, R37 (two phases)).** After the front, the chunks
are:

| Chunk | Phase | Covers | Deliverable |
|---|---|---|---|
| DR1 (the decision review, Part I) | 1 | Part I, The bet: chapters 1 to 3 | the part's decisions ruled; the inventory updated |
| DR2 (the decision review, Part II) | 1 | Part II, Allegretto, the kernel: chapters 4 to 12 | as DR1; likely two or three PRs |
| DR3 (the decision review, Part III) | 1 | Part III, Syntax and modules: chapters 13 to 15 | as DR1 |
| DR4 (the decision review, Part IV) | 1 | Part IV, Allegro Standard: chapters 16 to 25 | as DR1; likely two or three PRs |
| DR5 (the decision review, Part V) | 1 | Part V, Domains built on the kernel: chapters 26 to 29 | as DR1 |
| DR6 (the decision review, Part VI) | 1 | Part VI, Building and running programs: chapters 30 to 33 | as DR1 |
| K1 (the contracts) | rebuild | the kernel's interface file and the saved-program data form, first versions, under `next/kernel/` | done 2026-11-13, PR #207 |
| K2 (the reference kernel) | rebuild | values, scopes, cells, and evaluation of names, structures, calls and pure primitives, tested through the interface | milestone 1 of `rebuild.md`, and the kernel's half of milestone 2; needs the ruling on issue 15 of the adversarial review |
| K3 (identity and strength) | rebuild | the rulings on issues 8 to 12, then the second versions of both contracts, with restore and keys | the maintainer's rulings; a contract change |
| K4 (what Allegro code may do with an expression) | rebuild | one design for the review's cluster 1 with issues 14 and 23, which fixes the kernel's own primitive list | design discussion with the maintainer |
| K5 (recursion) | rebuild | recursion and the policy for opening calls, proved by building | milestone 3, with the acceptance stream; needs K4 |
| K6 (the rest, listed when K5 is in sight) | rebuild | the rest of Part II (metadata fields and their rules, refutation, the remaining evaluation issues); then Part IV as extensions in the first notation; then Part III's parser engine | further chunks are named by an amendment of this plan |
| K7 (the plan for a kernel that keeps its own stack) | rebuild | §9 of this plan | the maintainer |
| K8 (the reference kernel in parts) | rebuild | `next/kernel/kernel.ts` split into the parts both variants share and the reference evaluator, with no change in behaviour | done 2026-11-20: every test passes unchanged, and every line of the old file is in one of the three new ones |
| K9 (the machine: evaluation) | rebuild | a second variant that evaluates with a stack of its own: calls, blocks, conditionals, values evaluated when needed, claims, unknown parameters; no limit on depth; a loop in constant space. `next/kernel/create.ts` chooses the variant, and the kernel's tests run against both | done 2026-11-20: the kernel's 141 tests pass on both variants with the same step counts, and the acceptance stream's 66 programs pass on both. A computation that waits is still what is left of it as an expression; the next chunk changes that |
| K10 (the machine: waiting) | rebuild | tasks, cells that know their waiters, `also`, `then` that waits for all, claims that hold, what a refutation halts, evaluation ahead | done 2026-11-20: every test passes on both variants, and the acceptance stream's 66 programs pass on both. Seven tests say where the two differ and by which decision. A task that a limit stops is dropped until slices exist |
| K11 (budgets and slices) | rebuild | a budget for an evaluation and a slice for a call; a call's result says paused; a spent budget drops what is in flight | done 2026-11-20 on the machine: eight new tests. The contract gains `Limits.slice`, the end "paused" and `Advance.limited`; the reference ignores a slice |
| K12 (the interface made one) | rebuild | one version of the interface: `fill` takes up the waiters, `scope()` is gone | first half done 2026-11-20: one interface `Kernel` on both variants, with `evaluate` that needs no scope, `fill` that takes up what waited where `hold` is false, and a budget that is the evaluation's on the reference too. Second half done 2026-11-20, after the acceptance stream moved its launcher: the four older forms are removed, `fill` takes up what waited unless it is told to hold, `advance` takes a slice and no budget, and the interface is version 2 |
| K13 (the first of two) | rebuild | `first(a, b)` and cancelling | done 2026-11-20: a 23rd kernel primitive on both variants, eight tests. The machine cancels what lost and keeps the answer of a named value in a list of its own, `kept`; the reference keeps nothing of what lost, and the tests say so |
| K14 (sharing) | rebuild | structures and bits that share what an operation does not change | done 2026-11-20 on the machine: a list of 160,000 entries is built in 4.3 s and 800,005 steps, where steps and time grow with the size. Six tests. Found and fixed with it: every record of what an evaluation rests on was written at every depth of the stack |
| K15 (specialization, and the switch) | rebuild | a waiting task read back as an expression; `specialize`; `sample`; `create.ts` gives the machine | `specialize` and `sample` done 2026-11-21 on both variants, as the 24th and 25th kernel primitives. Reading a waiting task back as an expression is dropped by ruling: specialization did not need it, and nothing else reads one. The switch done 2026-11-21: `next/kernel/create.ts` gives the machine, and `ALLEGRO_KERNEL=reference` gives the reference, which the kernel's tests still run on |
| K16 (partial evaluation and specialization that end on real programs) | rebuild | a specializer that ends where a function calls itself with nothing more known, and reuses what it made for the same known arguments; partial evaluation brought to the same; filed 2026-12-06 by ruling, with B-206 (a specializer that ends on the engine) | a proposal first. Then: the engine specialized over Allegretto's whole grammar, which `specialize` gives up on today after 30,000,000 steps; the steps it saves, measured |
| K17 (metadata fields and their rules) | rebuild | the eight decisions of the chapter "Metadata": a value carries fields, an extension registers a field with its rule and holds the writer, the kernel asks a rule where a primitive is applied to a value that carries its field; filed 2026-12-12 as the next item of §11.1 | a proposal first, `docs/records/book-pass/k17-metadata-fields-proposal.md`, and the maintainer's ruling on it |
| K18 (the bound of capabilities as a claim) | rebuild | the decision "What code may do is bounded by the capabilities it is given, and that bound is a claim": what a function holds, read from what evaluating it ahead leaves; filed 2026-12-02 from the audit of Part II | a proposal first, `docs/records/book-pass/k18-capability-bounds-proposal.md`, and the maintainer's ruling on it |
| K19 (a value's origin) | rebuild | the decision "A value's origin is a description": the application that computed a value, kept where an evaluation is set to keep it and read under the inspection right; filed 2026-12-02 from the audit of Part II | a proposal, `docs/records/book-pass/k19-origins-proposal.md`; held by the maintainer 2026-12-02 until a case shows what a reader asks |
| K20 (a function applied to a list of arguments) | rebuild | the kernel primitive `apply(function, arguments)`, by `docs/records/book-pass/kernel-apply.md`; the interface's version 3; the name bound in Allegretto; the standard language's forms back to one function, `applied` | a program applies a function to a list; an entry is evaluated only where needed; the specializer opens the application where the function and the number of entries are known; steps for each form beside chunk N2b's |
| K21 (the parts and the order of the walks trial B mended, held by tests) | rebuild | by the rulings on trial B of 2026-12-03 (`docs/plans/harness-decided-trials.md` §8): tests of `next/kernel/` for what each mended walk reads and in what order, written from the faults the trial's workers put in; the kernel faults where `standsFor` comes round; a structure that holds itself handed to a primitive, tried; the generator's cost measured by `npm run bench:next` before the trial's first chunk and after its last; `known`'s second scan of its entries settled by that measure; whether `asData` is written with `walked`, by the same; the lessons of the three chunks in the header of `next/kernel/walk.ts` | every fault of the workers' lists is caught by a test; the measure reported |
| K22 (the cause of a function made that applies an unknown where it means nothing) | rebuild | by the ruling on PR #400 of 2026-12-03: the cause of B-218 (a function made that applies an unknown where it means nothing) found; mended here if the mend is small, and otherwise put to the proposal of B-208 (specialization and partial evaluation made one) | the test marked to do in `next/ext/walks.test.ts` holds, or the proposal carries it. Built 2026-12-03 (section 7): mended, four lines in `specializedFor` |
| N1 (a reading that begins in a notation handed to it) | rebuild | the first chunk of the standard language's notation, by `docs/records/book-pass/standard-notation-scope.md` §5: a text read as a language whoever begins the reading names, shown on a stand-in | the programs of `next/ext/standard/` write what they state, read as the stand-in language, and the same text read as Allegretto means something else |
| N2a (the nodes by which a notation's form asks about names) | rebuild | the rulings of `docs/records/book-pass/m4-types-seam.md` §8: a node that asks which names are bound, answered by the meaning rules when the scope has been read; a line that binds several names to one value held once; the reader's comparison passing over an entry that holds a function | done 2026-12-03: `next/ext/lib/meaning.alg`, `next/ext/lib/names.alg` and their test modules; no form of the standard language |
| N2b (the standard language's forms that have no pattern) | rebuild | the list of `docs/records/book-pass/m4-types-seam.md` §2 less matching, each form a call of a function of the standard module; the stand-in language replaced; the two findings of chunk N1 | each form's program writes what it states; steps beside the Allegretto equivalent |
| N2c (matching in the standard language) | rebuild | `when` and patterns, on the nodes of N2a | the patterns of the demos bind and compare as §8 of the record rules |
| N2d (the standard language's forms that add a rule) | rebuild | cut from N2b by ruling of 2026-12-03: a type written beside a value, a function with types, `instanceof`, `subtypeof`, `~T`, `F of v`, `error`, a text with parts in braces, `none` | each form's program writes what it states; steps beside the Allegretto equivalent. Built 2026-12-04 (section 7): all nine forms, by a sub-agent of the review session and reviewed by it |
| N2e (the standard language's grammar prepared once) | rebuild | chunk N1's finding: a notation handed at the start has its grammar prepared at each loading. The standard language's prepared grammar is saved as the engine's is | a text read as the standard language takes the steps of one read as Allegretto, less what its forms add. First half built 2026-12-03 (section 7): the cause was text read again, not the grammar prepared again. A loading read as the standard language went from 8.4 to 3.9 million steps. Second half built 2026-12-04 (section 7): the runner keeps a language between loadings, and a two-line standard text loads in 24,625 steps |
| N2f (the standard language shipped built) | rebuild | ruled 2026-12-04 on PR #415: the standard module's text doubled at chunk N2d (the standard language's forms that add a rule), and every first loading read it. The module ships as a record, as the engine does | a program read as the standard language is given the module `standard` with no text of it read. Built 2026-12-04 (section 7): a first loading takes 570,028 steps where it took 8.34 million |
| N3 (what a text is handed) | rebuild | by the rulings of 2026-12-04 on `docs/records/book-pass/m4-types-slice.md` §8: whoever begins a loading hands every text lines it does not write, a capability, a module, a name; a loading may hand others, or none | a text that writes none of the lines runs as if it wrote them; a line the text writes itself is the only one. First part built 2026-12-04 (section 7): the loader and the runner. Second part built 2026-12-04 (section 7): the usual configuration of the standard language hands `output`, the module, `print` and the types by name; `tests/logical.alg` runs whole as it is written |
| E1 (the plan of the engine and the loader) | rebuild | §10 of this plan | the maintainer's ruling on it |
| E2 (what the engine stands on) | rebuild | a test runner for Allegretto modules under `next/ext/`; a map and a set written in Allegretto; shipped primitives for terminals, the first of them one that measures a run of characters of a class | done 2026-11-24: the runner `next/ext/ext.test.ts`, `next/ext/lib/map.alg` and `set.alg` with their test modules, and the primitives `text.byte`, `text.span`, `text.starts`, `text.until`; a map of 10,000 entries is built and read in 4,652,564 steps, 4.75 times the steps of one of 2,500 |
| E3 (the engine: every parse) | rebuild | a grammar as a value in the seven rule forms; terminals as functions; every parse of a text, with no meaning given to the order of alternatives; the farthest point where no parse goes on; an analysis of the grammar for the characters each alternative can start with and for the rules worth remembering; the engine specialized over a grammar | done 2026-11-25: `class.alg`, `grammar.alg`, `analysis.alg`, `engine.alg` and `flat.alg` under `next/ext/lib/`, each with a test module; **the speed target is met: a module of 207 lines is read in 2,280,434 steps and about 7 seconds**; the engine specialized over a grammar is measured and gains little (§7) |
| E4 (the engine: left recursion and state) | rebuild | rules that recurse on the left; a state carried beside the position; guards and reserved words; the offside rule as terminals that read the state | done 2026-11-25: in `engine.alg`, `analysis.alg` and `grammar.alg`, and the new `next/ext/lib/offside.alg`, with their test modules; a module of 226 lines is read in 2,113,919 steps and about 7 seconds |
| E5 (the engine: what a parse gives) | rebuild | each form maps what it matched to a description, with places; precedence levels; ambiguity as a claim, and the mark `unambiguous` | done 2026-11-26: `grammar.giving` and values with places in `engine.alg`; `engine.parse` and the settled mark; `next/ext/lib/levels.alg`, new; each with tests |
| E6 (grammars changed and combined) | rebuild | the five changes to a production; combining without regard to order; the three rules of "A notation a text uses can only add", as analyses of the grammar | done 2026-11-27: `next/ext/lib/change.alg`, new, and `analysis.faults`, with tests; a conflict is refused by `changed` with no text read |
| E7 (Allegretto read by the engine) | rebuild | Allegretto's grammar as a value; the text of a module gives the description of its function, its declarations and the number of its keys | first part done 2026-11-28: `next/ext/lib/allegretto.alg` gives the tree of a text, and both readers give the same tree for all 165 texts the bootstrap reads (`next/ext/readers.ts`). Second part done 2026-11-29: `next/ext/lib/meaning.alg` gives the description, the declarations and the count of keys, and for all 172 texts the bootstrap emits the module is the bootstrap's by identity, with the same places (`next/ext/modules.ts`). Open: the speed target, missed with the whole grammar (§7); the imported modules and the shipped primitives are handed to the rules, until the loader of E9 |
| E8 (a text that changes its grammar) | rebuild | `parser.extend` as a capability; `use`; parsing and evaluation taking turns | its tests; what milestone 6 of `docs/plans/rebuild.md` needs from this stream. First part done 2026-12-01: `use m.a` read in turns with the grammar, in a block too; a notation's part reads its module whatever the text binds (`next/ext/use.test.ts`). Second part done 2026-12-04: a notation that only adds needs no `changing`, and each line after a `use` is compared with its reading in the grammar before; the parser's state has parts by name, and a notation's terminal is held to the parts it adds. Open: the right to change the grammar as a capability of the launcher |
| E9 (the loader) | rebuild | finding a text through a capability, having it parsed, making the module; imports by identity; a cycle refused | its tests; a program of several files runs from its texts. Done 2026-12-05: `next/ext/lib/loader.alg`, with the capabilities `files` and `modules` and the kernel primitive `made` (`next/ext/loader.test.ts`). Open: the acceptance stream's launcher loads through the bootstrap's driver until E11 |
| E10 (the engine shipped built) | rebuild | the engine and the loader as a saved program; the engine reads its own text. Specializing the engine over Allegretto's grammar is taken out by ruling of 2026-12-06 and is the business of K16 (partial evaluation and specialization that end on real programs) | speed measured and reported; the engine's own text read by the engine gives the engine. Done 2026-12-06: `next/ext/built.ts`, `next/ext/save.ts`, `next/ext/build.ts` (`next/ext/built.test.ts`) |
| E11 (the bootstrap retired) | rebuild | with the acceptance stream, whose plan has a chunk for it: `next/bootstrap/` is deleted | the maintainer: milestone 8 |
| CH0 (the tour) | 2 | Ten choices that define Allegro | the tour, after phase 1, from the ruled decisions and the maintainer's motivations |
| CH1 to CH33 (the chapters) | 2 | each chapter of the contents, in order | IR, prose and code changes under §2.7 |

The oracle of a phase-1 chunk is the doc lints of §3 and the lane
check; a phase-2 chunk adds the code oracle of §2.7 item 5. The
per-chapter procedure below and the F, U and T tables are superseded by
these chunks, and are kept as the record of the pass's first shape.

**The per-chapter procedure.** Each chunk is one chapter, in two PRs,
both human-gated and titled `B-174: …`.

1. **The chapter review, before any edit (PR 1).** A record at
   `docs/records/book-pass/<chapter-slug>.md`, in the template of part
   (a) of `docs/plans/book-pass-briefs.md`: reader RD-2, the four parts
   of W-008 (reports map their deliverables), about 600 to 1,200 words.
   It states what the chapter claims against the code and its unit, with
   pointers; the links and references that are wrong, forward or
   missing; the terms whose definition site should move, under the D52
   rule (a term is defined only from earlier chapters, one definition
   site per term, a `def-` anchor, a `book-changes.md` row for every
   move); the chapter's designation (R3), whether it is rendered (R4)
   and whether a count runs (R5); every restructuring option as a ruling
   with a recommendation, numbered `R-<chunk>-<n>`; and the tidy-ups
   found. The PR's asks are the rulings. The maintainer reads the
   chapter and the review together and rules by number. "Defaults"
   takes every recommendation. One commit before the merge records the
   rulings taken in the record; it is not edited after the merge.
2. **The IR (PR 2).** The reasoning role updates the chapter's IR as
   the rulings say. A chapter with no IR gets one first, written from
   the prose and the code. Claims about the code as implemented carry
   `[proposed: this IR]` with evidence; they are ratified in bulk at the
   PR's merge, and one commit flips them to decided before the merge.
3. **The prose (PR 2).** For a rendered chapter, the reasoning role
   renders or edits the prose from the IR and appends the render map.
   Then a stranger-round count runs if the review decided one (R5),
   recorded in `<chapter>.review.md` beside the chapter, with the
   count-2 briefs of parts (b) and (c) of the briefs file. An IR-only
   chapter is rendered only if the review rules so (R4).
4. **The status documents (PR 2).** `docs/book-changes.md` rows for every
   move, rename or reorder; `docs/reading-order.json` and
   `docs/book/README.md`; the census row; an entry under this stream's
   changelog section; this plan's §7 bullet. The oracle of §3.
5. **The hand-off (PR 2).** The chapter's tidy-up findings, appended as
   numbered lines under B-182. The chunk is done when PR 2 merges.

A chunk whose review finds nothing to restructure and only editorial
fixes (R7) may land steps 1 to 5 in one PR, with its asks still the
review's rulings.

The record's slug is the chunk id in lower case, a hyphen, and the
chapter's path under `docs/book/` with `/` written as `-` and the
`.md` or `.ir.md` dropped; the root `README.md` is `f1-readme`. The
"Unit(s)" column gives the entry's `units` key where it has one; the
review names the units of the others. "Ids" is the bare first-use
identifier count of §2.2.

### Part I: foundations

| Chunk | Order | Chapter | Unit(s) | Record | Deliverable | Oracle |
|---|---|---|---|---|---|---|
| F1 | I.1 | `README.md` (root, *lookahead*) | — | `f1-readme.md` | review only; edits are asks (R9) | §3, PR 1 only |
| F2 | I.2 | `getting-started.md` (*lookahead*) | — | `f2-getting-started.md` | review, then edit | §3 |
| F3 | I.3 | `language-reference.md` (*lookahead*) | — | `f3-language-reference.md` | review, then edit | §3 |
| F4 | I.4 | `vision.md` (Tier 0) | — | `f4-vision.md` | review only; edits and IR are asks (R9) | §3, PR 1 only |
| F5 | I.5 | `process.md` (Tier 0) | — | `f5-process.md` | review only; edits and IR are asks (R9) | §3, PR 1 only |
| F6 | I.6 | `architecture-vocabulary.md` (*lookahead*) | — | `f6-architecture-vocabulary.md` | review, then edit | §3 |
| F7 | I.7 | `layers.md` | — | `f7-layers.md` | review, then edit | §3 |
| F8 | I.8 | `units.md` | — | `f8-units.md` | review, then edit; not while a tidy-up PR edits it (§2.4) | §3 |
| F9 | I.9 | `implementation-map.md` | — | `f9-implementation-map.md` | review, then edit | §3 |
| F10 | I.10 | `actors-and-activities.md` (study) | — | `f10-actors-and-activities.md` | review, then edit | §3 |
| F11 | I.11 | `concepts.md` (the spine) | — | `f11-concepts.md` | review, then edit; **the edit waits for stream D's C4**, §25 reviewed after it (§2.4) | §3 |

### Part II: the units, in dependency order

| Chunk | Order | Chapter | Unit(s) | Record | Deliverable | Oracle |
|---|---|---|---|---|---|---|
| U1 | II.1 | `allegretto/README.md` | — | `u1-allegretto-readme.md` | review, then edit | §3 |
| U2 | II.2 | `allegretto/structures.md` | — | `u2-allegretto-structures.md` | review, then edit (ids 49, the largest count) | §3 |
| U3 | II.4 | `allegretto/metadata-and-capability.md` | metadata, capability | `u3-allegretto-metadata-and-capability.md` | review, then edit | §3 |
| U4 | II.6 | `allegretto/evaluator.md` (has an IR; normative) | evaluator | `u4-allegretto-evaluator.md` | **waits until stream D closes** (§2.4); review, then edit with count 2 | §3; count 2 to a readable verdict or the limit |
| U5 | II.7 | `extension/README.md` | — | `u5-extension-readme.md` | review, then edit | §3 |
| U6 | II.8 | `grammar-formalism.md` | — | `u6-grammar-formalism.md` | review, then edit | §3 |
| U7 | II.9 | `extension/grammar.md` | — | `u7-extension-grammar.md` | review, then edit | §3 |
| U8 | II.10 | `extension/modules.md` | — | `u8-extension-modules.md` | review, then edit | §3 |
| U9 | II.11 | `standard/README.md` | — | `u9-standard-readme.md` | review, then edit | §3 |
| U10 | II.12 | `standard/type-system.md` | — | `u10-standard-type-system.md` | review, then edit | §3 |
| U11 | II.13 | `standard/core-types.md` | — | `u11-standard-core-types.md` | review, then edit | §3 |
| U12 | II.14 | `standard/effects.md` | — | `u12-standard-effects.md` | review, then edit | §3 |
| U13 | II.15 | `standard/pattern-matching.md` | — | `u13-standard-pattern-matching.md` | review, then edit | §3 |
| U14 | II.16 | `standard/totality.md` | — | `u14-standard-totality.md` | review, then edit | §3 |
| U15 | II.17 | `standard/contracts.md` | — | `u15-standard-contracts.md` | review, then edit | §3 |
| U16 | II.18 | `vivace/README.md` | — | `u16-vivace-readme.md` | review, then edit | §3 |
| U17 | II.19 | `vivace/planning-dsl.md` | — | `u17-vivace-planning-dsl.md` | review, then edit | §3 |
| U18 | II.20 | `platform/README.md` | — | `u18-platform-readme.md` | review, then edit | §3 |
| U19 | II.21 | `platform/build-pipeline.ir.md` (IR-only) | pipeline | `u19-platform-build-pipeline.md` | review, then IR edit; rendering per R4 | §3 |
| U20 | II.22 | `platform/tooling.ir.md` (IR-only) | introspect, cli | `u20-platform-tooling.md` | review, then IR edit; rendering per R4 | §3 |
| U21 | II.23 | `platform/host.ir.md` (IR-only) | — | `u21-platform-host.md` | review, then IR edit; rendering per R4 | §3 |

### Part III: the thesis test

| Chunk | Order | Chapter | Unit(s) | Record | Deliverable | Oracle |
|---|---|---|---|---|---|---|
| T1 | III.1 | `proving-in-allegro.md` | — | `t1-proving-in-allegro.md` | review, then edit; the path stays, since `pcp/llm-worker.ts` loads it (§3, stop 4) | §3 |
| T2 | III.2 | `demo-ladder.ir.md` (IR-only) | — | `t2-demo-ladder.md` | review, then IR edit; rendering per R4 | §3; every quoted demo line still in a scene the suite runs |

The three planned entries (the kinds, scope, futures and the base
primitives) are not chunks: their gates have not passed. A planned
entry whose gate passes during the stream is a scope change, put to the
maintainer as an ask.

Reserves: B-183 to B-186, for findings that are not tidy-ups: a
behaviour the chapter states that the code does not have, or a defect in
a file no unit holds.

## 6. Rulings

Each ruling was put to the maintainer at this plan's PR. The merge with
"defaults" takes every recommendation.

**Rulings taken.** The maintainer merged PR #154 on 2026-11-03 with no
ruling comment. The merge took the defaults: R1 to R9 as recommended,
and the six terms of §1 ratified. The maintainer then ruled two
amendments the same day, in the review session, both as recommended:

- **M1 — The ids baseline is in the boundary.** Lane A's manifest entry
  holds `scripts/doc-lint-baseline.json`, and §3 has the stream lower
  it. The header's `boundary` did not list it, so the lane check would
  have refused the lowering commit. The header now lists it, for that
  commit only. The option not taken: the orchestrating session makes
  every lowering.
- **M2 — R8 restated as decided in effect.** PR #153 widened lane A as
  R8's option (a) asked, before the plan merged. What R8 left open is
  how the reviews are listed. Each merged review gets one appendix row
  in `docs/reading-order.json`. One index record, option (c), is the
  fallback if the rows crowd the appendix.
- **M3 — The review session runs the tidy-up stream.** Ruled by the
  maintainer on 2026-11-06, in the orchestrating session: the book pass
  will take a while and leads to no new functionality, so the
  orchestrating session moves the leading edge of the language forward
  toward the next validating demo, and the review session performs the
  tidy-ups on the book and on already implemented code. The tidy-up
  stream keeps its own plan (§2.3), lane by file, with the strict
  definition of a tidy-up and the outputs-identical oracle; the review
  session drafts that plan when B-182 first carries lines, and runs its
  chunks beside its chapter chunks. R1 holds with the roles reversed:
  a tidy-up chunk runs only in files disjoint from every active
  implementation stream's boundary, and the lane check refuses the
  overlap. R2 holds unchanged: a chapter chunk appends B-182 lines and a
  tidy-up chunk checks them off, now in one session. The orchestrating
  session no longer reads B-182 at its check-ins; §8 records the roles.

**R1 — Tidy-ups beside stream D.** Lane D is internally serial (the lane
table in `docs/backlog.md`, "Internally serial, permanently"). The
tidy-up stream would run a chunk in lane D while stream D is active.
Proposed rule: a tidy-up chunk may run concurrently with stream D only
when its files are disjoint from stream D's boundary (the header of
`docs/plans/pe-rules.md`: `src/evaluator.ts`, `src/primitives.ts`,
`src/test/evaluator.ts`, `src/test/index.ts`, `tests/**`,
`docs/book/concepts.md`, the evaluator chapter and its IR, and the plan).
Lane K's streams are ratchet work, and the same rule applies there.
Options:

- (a) A ruling of this plan, carried into the Concurrency cells of lane
  D's and lane K's rows by the tidy-up stream's plan PR. The
  orchestrating session runs both stream D and the tidy-up stream, so
  one session owns lane D's row.
- (b) A deviation in the deviation register of `docs/classification.md`,
  as D-3 (tidy-ups beside an active lane-D stream).

**Recommended: (a).** The register records departures from the pinned
methodology's rules: each entry cites the rule it overrides (D-2
(merge-on-green streams) cites W-006 (the PR waits for owner review)),
as the methodology's precedence rule asks. "Lane D is internally serial"
is the project's own lane rule, not a methodology rule, so a D-3 would
cite nothing. The disjointness condition is the same as condition 3 of
D-2, which already governs concurrent lanes.

**R2 — Who edits B-182.** Under B-162 a stream edits only its own
backlog items. Options:

- (a) B-182 is jointly owned. The book pass appends numbered lines; the
  tidy-up stream checks them off, and rewrites a line only to record its
  outcome. Neither session edits a line the other wrote, except to check
  it off. Both plans state the rule; B-182's entry states it too.
- (b) B-182 belongs to the tidy-up stream. The book pass's appends are
  the one sanctioned exception to "a stream edits only its own items".

**Recommended: (a).** It states the rule as ownership rather than an
exception, so a later session reading B-162 finds no exception to
remember. Appending and checking off touch different lines, so the two
sessions never conflict on the same text.

**R3 — The designation of a chapter that has no IR.** B-174 says the
owner's designation per chapter (normative and rendered, or IR-only) is
"taken in that stream's plan". The methodology's vocabulary says
normative text is never IR-only. The book's chapters are Tier 1
"durable design truth" (`docs/book/process.md` §1), and readers read
their prose today. Options:

- (a) Default normative-and-rendered for every chapter that has prose:
  `Normative: yes`, the reasoning role renders the prose from the IR.
  A review may propose another designation for its chapter as a ruling.
  The four IR-only chapters keep their designation unless R4 renders
  them.
- (b) Default IR-only for the Part II unit chapters, with their prose
  kept as the reading-order `doc` until a later rendering.
- (c) No default: each review proposes the designation.

**Recommended: (a).** IR-only would leave a chapter's prose with no
IR that governs it, or remove the prose readers use. A study
(`actors-and-activities.md`) or an introduction may not bind; its review
may then propose a non-normative IR, which the methodology's paraphraser
renders. B-174's text is amended at ratification to say the plan sets
the default and the review takes the exception.

**R4 — Whether the four IR-only chapters are rendered in this pass.**
The pipeline, tooling, host and demo-ladder chapters were delivered
IR-only, to be rendered "at a later stage". Options:

- (a) Decided per chapter in its review, with a recommendation.
- (b) All four rendered in this pass.
- (c) None rendered; their reviews edit the IR only.

**Recommended: (a).** The cost differs by chapter: each IR is 5,300 to
7,000 words, and a rendered chapter carries a count. The review is
where the cost and the reader's need are both in view.

**R5 — When a stranger-round count runs.** A count is several stranger
rounds per chapter, a fresh stranger instance each (the maintainer's
designation in `docs/classification.md`), plus the maintainer's reading.
Options:

- (a) Decided per chapter in its review, with a recommendation. An edit
  that is editorial only (links, references, anchors, typos, the
  methodology's *editorial change*) skips the count, and the review
  record says so. A chapter whose prose is rendered or rewritten from
  its IR gets a count.
- (b) A count for every rendered chapter.
- (c) No counts in this pass; every count deferred.

**Recommended: (a).** It spends rounds where the words change. U4's
count 2 is owed under stream A's meta-review whatever this ruling says.

**R6 — The order.** Options:

- (a) Reading order, Part I first, a waiting chunk passed over (§2.4).
- (b) Part II's unit chapters first, since the tidy-ups come from them,
  then Part I and Part III.

**Recommended: (a).** A definition-site move is easiest to check when
the chapters before it are already settled. Part I holds the
foundations that later chapters link to. Under (b), a Part I review
could move a term that Part II's edits had just linked.

**R7 — What the review session may do without a ruling.**

- Without a ruling: fix a link, a reference, an anchor or a typo; name a
  bare identifier; add a `book-changes.md` row for an unambiguous move
  the maintainer already ruled. These are listed in the review under
  *What changed*.
- With a ruling: a reorder of chapters or sections; a definition-site
  move; a split or merge of chapters; a new term; any sentence that
  states a rule, a decision or a claim about the code.

Options: (a) as above; (b) every change needs a ruling.
**Recommended: (a).** The first list changes no claim. The second is
where the maintainer's judgment is the oracle.

**R8 — Where the chapter reviews and the briefs live.** The records
convention (`docs/book/process.md` §1) puts records under
`docs/records/`, "written once; never edited after the fact", listed as
appendices in `docs/reading-order.json`. Lane A's globs do not hold
`docs/records/` or `docs/plans/book-pass-briefs.md`, so the lane check
refuses both, this plan's PR included. Options:

- (a) Keep both paths. A one-file lane-S PR widens lane A in
  `scripts/analyze/lanes.json` by `docs/records/book-pass/**` and
  `docs/plans/book-pass-briefs.md`, titled under B-163 (the lane
  manifest and its check), as lane P was widened for the pipeline
  chapter. It merges before this plan's PR. Each review is listed as an
  appendix record of `docs/reading-order.json` at its merge.
- (b) Each review beside its chapter as `<chapter>.book-pass.md` under
  `docs/book/`, inside lane A today; the briefs folded into this plan
  as an appendix.
- (c) As (a), with one index record under `docs/records/book-pass/`
  listed as the appendix instead of each review.

**Recommended: (a).** A review is a record by the convention's own
definition. Keeping reviews apart from the chapters keeps `docs/book/`
to chapters, IRs and their review records. One appendix row per review
follows the convention as written; (c) is the fallback if 34 rows crowd
the appendix.

**R9 — The three chapters this stream may not edit.** The root
`README.md` is outside lane A; `vision.md` and `process.md` are Tier 0.
Options:

- (a) Review only. Their reviews (F1, F4, F5) land as PR 1. Each edit,
  and each IR, is an ask: for the Tier-0 chapters a dedicated PR with
  the maintainer's sign-off; for `README.md` a lane-S or maintainer PR.
- (b) Skip all three.

**Recommended: (a).** Later chapters link to them, and a term moved out
of a Tier-0 chapter needs its review. An IR beside a Tier-0 chapter
would govern Tier-0 text, so it waits for the same sign-off.

**Rulings taken 2026-11-03, the re-scope.** Discussed with the
maintainer in the review session after PR #154's merge.

- **R10 — The book is written for human readers too.** The purpose of
  §1 and the principles of §2.6, agreed as discussed. The section shape
  of principle 2 is adopted as a default, expected to loosen.
- **R11 — Pause and re-scope.** No chapter review after F1 until P0, P1
  and P2 land. Taken.
- **R12 — The principles are the book's preface.** Option not taken:
  a section of this plan only. Taken.
- **R13 — Failures are rationale, not history.** Taken as principle 3.
  No amendment of `docs/book/process.md` is needed: experiments are
  written for the book, and history stays out of it.
- **R14 — The human reader.** The
  [curious programmer](#def-curious-programmer) is the prose's reader.
  The maintainer's reading is the test of human readability; a stranger
  brief in the persona's voice may catch cheaper failures first. Taken.

**Rulings taken 2026-11-03, after PR #156.** The maintainer merged
PR #156 with every recommendation accepted, F1's rulings R-F1-1 to
R-F1-8 included. Two further rulings, the same day:

- **R15 — Where the decision inventory lives.** Options: (a) a working
  file under `docs/plans/`, beside the briefs; (b) an IR in the book,
  `decision-map.ir.md` under `docs/book/`. Taken: (a),
  `docs/plans/book-pass-inventory.md`. Project working material stays
  out of the book.
- **R16 — The phrasing patterns.** The list of principle 8 in §2.6: the
  maintainer's two structural patterns first, uninformative headings and
  burying the lede, then the sentence-level candidates. The list grows
  as the pass meets others.

**Rulings taken 2026-11-03, at the merge of PR #157.** The maintainer
took every recommendation of the preface's PR:

- **R17 — The preface's asks.** The IR's asks A1 to A6 as recommended:
  the proposed claims and the four terms ratified; a chapter rewritten
  to the organization carries `"organized": true` in
  `docs/reading-order.json` and a marker in the table of contents; an
  open decision takes the seven blocks with "the question still open"
  for "decision and rationale"; the preface points to the pilot chapter
  once it exists; the sentence on how the prose is written is cut.
- **R18 — The finding kinds of the human-reader brief.** *Jargon* and
  *lost thread* ratified.
- **R19 — Claims merged for flow.** Where a reader takes two claims as
  one idea, the reasoning role merges them in the IR before rendering.
  A standing rule of part (c) of `docs/plans/book-pass-briefs.md`.
- **R20 — Spare ids.** The maintainer or the orchestrating session picks
  the stream's next two spare backlog ids; the review session does not
  number them. Open until the numbers are given.

**Rulings taken 2026-11-04, after the merge of PR #161.** The
maintainer merged PR #161 and ruled its two open asks by message:

- **R21 — The preface's last two passages.** The tour leaves the preface
  until it is written (the IR's ask A9). The aim sentence reads "The
  prose aims to be clear, brief and engaging." (A8).
- **R22 — Structure and correctness first.** The maintainer's words: "At
  this stage we are making sure the logical structure of the book holds
  and the content is correct - we'll work on making it brief, clear and
  engaging later." Reading of it, put to the maintainer at chunk P1's
  PR: a chapter's review and edit check the order of its decisions, its
  definitions and links, and its claims against the code; the IR is
  still written first. Stranger-round counts for readability, ruling R5
  (when a stranger-round count runs), are deferred to a later pass that
  works on brevity, clarity and tone. The preface's count stays closed.
- **Practice.** Rulings are given in PR comments before a merge, so the
  rulings commit lands in the same PR.

**Rulings taken 2026-11-05, on PR #163.** The maintainer answered the
PR's six asks in a comment, and added two rules:

- **R23 — The contents and the tour.** The proposed contents have the
  right shape and are working placeholders. The tour becomes a
  significant conceptual journey: the shape of Allegro (a minimal
  kernel, extension, the type philosophy, maximal domains, and Allegro
  in use: execution, tooling, pipelines), with reasoning that
  establishes the kernel's requirements and features, prefiguring the
  later chapters. It likely concludes with the ten choices or similar
  ones. "The bet" is a placeholder, incomplete; more detail comes in
  discussion. The maintainer's motivations for Allegro, given in the
  review session the same day, are recorded in
  `docs/plans/book-pass-inventory.md` for the tour.
- **R24 — The pilot.** "Metadata and the capability to write it".
- **R25 — Chapters leaving the book.** As proposed. Units and layers are
  discussed early as architectural principles, in appendices.
- **R26 — R22 (structure and correctness first) read correctly.**
- **R27 — Conflicts between sources** are settled as the pass reaches
  each decision. Two rulings now: the parser algorithm stays swappable,
  except that ordered choice must not be required; and a new decision,
  that every language extension, grammar extensions and definitions
  included, is declarative, so definition order carries no meaning.
  The shipped ordered choice is an expedient, to be replaced by GLL or a
  similar algorithm. `eval_when` and PE Rule 2 need careful review; their
  decisions may change to make them coherent.
- **R28 — The monotonic pass.** Every decision is worked through in
  order and analysed. Any may change, be removed, or gain new
  neighbours, and the resulting code and test changes are made. Once a
  decision is approved and its code changes made, every decision up to
  it, and the code stemming from them, is final and correct. A point of
  non-monotonicity is a process failure: the pass goes back, reorders
  or revises, and repeats until the list is fully ordered and monotonic.
- **R29 — Capability and implementation decisions.** Each decision is
  about language capability or about implementation. No capability
  decision may depend on an implementation decision. Capability
  decisions that necessarily depend on each other are stated as one.

**What R28 changes in this plan.** The unit of work becomes a decision,
taken in inventory order, and a decision's code changes are part of
its approval.

**Ruling taken 2026-11-05, after PR #163's merge.**

- **R30 — Who makes a decision's code changes.** Options: (a) this
  stream, per decision, its boundary widened to the decision's files;
  (b) the orchestrating session, as a chunk through a hand-off item,
  the next decision waiting for its merge; (c) one session runs both.
  Taken: (a). The mechanics are proposed in §2.7 and put to the
  maintainer at chunk P1b's PR.

**Rulings taken 2026-11-06, on PR #164.**

- **R31 — The decision types and how a decision is taken.** The ten hard
  type calls stand as the classifier made them, except three put to
  review: "Scope leaves the value universe" (capability only if read-site
  forgery requires it, else the decision is reversed); "Effects describe
  computations, refinements describe data" (one decision or two; a
  decision or an observation); "One primer for human and machine
  provers" (what the primer is). The incompleteness and future-cell
  decisions merge. §2.7 is accepted.

**Rulings taken 2026-11-07, after PR #165 (amendment M3) merged.**

- **R32 — M3 reconciled with R30 and §2.7.** The maintainer took three
  recommendations and one option of their own:
  1. The review session edits code in a chapter chunk, for its
     decisions' own changes under §2.7 once B-186 lands, and in a
     tidy-up chunk for changes that alter no behaviour. §8 and lane A's
     row say so.
  2. The review session, not the orchestrating session, makes B-186's
     lane change, as a lane-S PR titled under B-163 (the lane manifest
     and its check), as PR #153 was.
  3. When a decision's change touches files an implementation stream of
     the orchestrating session holds, or code that stream's work rests
     on, the maintainer rules case by case (option (c); the options not
     taken: the pass waits; implementation plans name the decisions
     they rely on). The review session puts each such case to the
     maintainer as an ask in the chapter's PR before making the change.
  4. A chapter's tidy-ups ride in its PR, as separate commits each
     passing the outputs-identical oracle, when its decisions touch the
     same unit; otherwise they are tidy-up chunks under B-182.

**Rulings taken 2026-11-07, at and after the merge of PR #164.**

- **R33 — The ten type calls, and PR #166.** The maintainer's merge
  comment on PR #164: "After some clarifications on the previous
  questions, I now agree with all ten decision classifications. ...
  while the classifications are correct, all decisions will be reviewed
  in turn and some may be changed." So the three types put to review
  stand as classified; the review session's findings on them stay in
  the inventory's type check, for their chapters. On PR #166 (rung 3 on
  the site), the maintainer took the three recommendations: the twelve
  claims of `docs/book/platform/host.ir.md` that PR #166 left stale are
  re-stated as current state now, in their own PR; PR #166's code is
  adopted as merged; the web host's own module loader is accepted for
  now and recorded as a finding for the chapter on modules, the
  member-load path checked there.

**Rulings taken 2026-11-07, on PR #174 (the pilot's review).**

- **R34 — Recommend the right decision.** The maintainer took every
  default of the pilot's review, R-P2-1 (b), the dry run, among them,
  and added: "some of these decisions were based on reducing code and
  documentation changes, which works for the pilot, but will not work
  for the full decision reviews going forward." From chapter 1 on, a
  review recommends the option that makes each decision right for the
  language; the size of its code or document change is a stated cost,
  never the reason. Part (a) of `docs/plans/book-pass-briefs.md` states
  the rule. The pilot's rulings stand as taken for the dry run; when
  the pass reaches chapter 7 in order, its decisions are reviewed again
  under R34.

**Rulings taken 2026-11-08, on PR #174 (the pilot's dry run).**

- **R35 — The pilot's dry run, and two standing rules.** Every default:
  the IR's claims and terms ratified; the held section stands until
  chapters 8 and 10 are written; the chapter carries no *organized*
  marker until approved in order; the demo excerpt's elision stands for
  the dry run; the serialisation sentence's removal stands; the
  review's findings are for the maintainer or the orchestrating session
  to file, or for two more spare ids. Two rules follow for the full
  pass: (1) content a review sends to a chapter that does not yet exist
  stays in a held section of the chapter it leaves, with its definition
  sites, until that chapter is written; (2) the *organized* marker means
  approved in order under R28 (the monotonic pass), never merely
  rewritten.

**Rulings taken 2026-11-10, after PR #174's merge.**

- **R36 — Held findings.** A defect a review finds in a decision the
  pass has not reached stays with the pass: it is recorded on the
  decision's inventory entry as a held finding and fixed in the chapter
  PR that takes the decision. A finding that cannot wait goes to the
  maintainer as an ask; the route for it then is a standing hand-off
  item modelled on B-182 (unit tidy-ups from the book pass), opened only
  when a finding needs it. The pilot's four code findings are held; the
  fifth, four stale entries of `docs/decisions.md`, is fixed directly,
  since that register is a shared status document.

**Rulings taken 2026-11-10, in the review session.**

- **R37 — Two phases.** The maintainer's proposal, taken with the review
  session's four recommendations: a decision-review phase over every
  decision by part, then a content phase chapter by chapter (§2.8);
  approval under R28 split as §2.8 item 3 says (option (a); the option
  not taken: phase 1 also makes the code changes); the code checked
  against each decision in phase 1; reviews of about 12,000 words, a
  part split where larger. The chunk sequence of §5 gains DR1 to DR6
  and CH0 to CH33.
- **Ratified 2026-11-10, on PR #183.** The maintainer reviewed the PR and
  ratified every change: the four corrected entries of
  `docs/decisions.md`, R36, R37 and §2.8 as written, part (e) of the
  briefs, and the terms *held finding* and *decision review*.

**Rulings taken 2026-11-11, in the review session, on DR1's method.**

- **R38 — The purpose of the decision review.** The maintainer's
  statement: implementation choices made over time have blurred and
  weakened some of Allegro's initial goals, and the review is there to
  rectify that. A decision is adjusted when it is shown unsound because
  it contradicts a prior decision. Wherever a choice was adopted counter
  to the original goals because no alternative was obvious, the review
  revisits it analytically and corrects it; it does not restate the
  goal to fit the code. Two named cases: "compile time" is not a
  necessary concept for Allegro, since partial evaluation is primary
  and build, validation and execution phases are configuration; and the
  original goals lean to a single extension mechanism for all. The
  wording of each decision is as strong and clear as it can be, and
  makes sense to a reader who does not know the project, the early
  decisions above all.
- **R39 — Partial evaluation is primary, stated consistently.** Taken
  with R38: the three claim rulings of DR1 (a refuted claim halts, a
  pending one does not, no check silently weakened) are one decision,
  partial evaluation applied to claims; and compilation as partial
  evaluation stays in Part I. Every decision that partial evaluation
  applies to (claims, compilation, types, optimisation) is worded to
  show the one approach.
- **R40 — Layers go.** Ruled 2026-11-11 with DR1: "layer" was only ever
  a way of organising code. The standard language is a configuration of
  extensions, not a tier, and the term is to be done away with before
  release. Until then L0 to L3 are vocabulary of the units appendix
  only, and no decision of the book rests on them.
- **R41 — DR1 ruled; the vision chapter.** Every ask of DR1 was ruled
  item by item in the review session on 2026-11-11, with the review
  session's own reading beside the review's; the rulings are in the
  record `docs/records/book-pass/dr1-part-1-the-bet.md` and the ruled
  decisions in the inventory. Part I is a thesis statement and 23
  decisions in two chapters. A Part I decision owns no code: every
  violation is a held finding on the decision that realises it.
  `docs/book/vision.md` (Tier 0) is not patched now; the tour and Part
  I replace it when they are written in phase 2, by a Tier-0 PR with
  the maintainer's sign-off then. The strength vocabulary is four
  words: decided, sampled, assumed, undecided.
- **R42 — DR2 ruled.** Part II was ruled item by item in the review
  session on 2026-11-11: the review session read all 74 entries against
  Part I and brought fifteen conflicts first; no review was delegated.
  The rulings are in `docs/records/book-pass/dr2-part-2-the-kernel.md`.
  The kernel as ruled: values in seven kinds, bits it does not compute
  on, pure primitives, the evaluator, metadata fields with pure bounded
  rules, authority as unforgeable values, and the record of a claim.
  An extension is functions and fields; the evaluator calls into no
  extension except to apply a field's rule. One Part I decision was
  amended with the maintainer's approval, a refinement inside phase 1,
  not a return under R28 (the monotonic pass).
- **R43 — DR3 ruled.** Part III was ruled item by item in the review
  session on 2026-11-12, by the method of R42 (DR2 ruled): fourteen
  conflicts with Parts I and II were brought first. The rulings are in
  `docs/records/book-pass/dr3-part-3-syntax-and-modules.md`. Part III
  as ruled: parsing is evaluation; a grammar is a value and a notation
  stands for an expression; no parser is privileged and the platform's
  engine ships already built; a text can change the grammar it is read
  in, with no scan ahead of the parse; grammars combine without regard
  to order; a module is an extension that arrives as a file and the
  loader is itself an extension; every program is evaluated the same
  way, however it arrives. One decision was added to Part II with the
  maintainer's approval ("What the kernel requires of an extension"),
  a refinement inside phase 1 as in R42.
- **R44 — DR4 ruled.** Part IV was ruled item by item in the review
  session on 2026-11-12, by the method of R42 (DR2 ruled): thirteen
  conflicts with Parts I to III were brought first. The rulings are in
  `docs/records/book-pass/dr4-part-4-the-standard-language.md`. Part IV
  as ruled: nothing is a claim until someone makes it, and every check
  of the standard language is a claim; an effect is the use of a
  capability; termination is a claim and leaves the effects; a private
  member is one whose key not all code holds, and access rules are
  claims about where an access was written; knowledge travels with the
  value; proof rules are functions of the standard extension; one
  vocabulary of four strengths. Two earlier rulings are promoted: a
  match that can fall through and a failed construction are
  refutations. One decision was added to Part II with the maintainer's
  agreement ("Reading an expression never yields authority").
- **R45 — DR5 ruled, with the pilots held.** Part V was ruled in the
  review session on 2026-11-12. The rulings are in
  `docs/records/book-pass/dr5-part-5-vivace.md`. The part opens with
  an introduction that is not a list of decisions: what a model and a
  meta-model are, and Vivace's purpose, narrower than Allegro's. Eight
  decisions follow: a model is a value; a transformation is a model;
  two models relate only through a declared mapping; a change to a
  model is a mapping from the old one; solving is proposing a value
  for an unknown; a solver sees its problem unevaluated; feasible is
  decided and best says how strongly it holds; a model's quality is a
  question for analysis. The maintainer set the pilots aside until the
  foundations are clear: the planning chapters' entries are held, not
  ruled, an exception to R37 (two phases), which has phase 1 rule
  every decision. They are ruled when the pilot is taken up.

- **R46 — DR6 ruled; every part reviewed.** Part VI was ruled in the
  review session on 2026-11-12 and 2026-11-13. The rulings are in
  `docs/records/book-pass/dr6-part-6-building-and-running.md`. After
  eleven conflicts were brought, the maintainer asked for an
  introduction on roles and usage, the launcher and startup in
  detail, and a chapter on trust; a brainstorm on the kernel, the
  launcher, capabilities and configuration followed, with no
  commitment until its conclusions were vetted. Part VI as ruled: a
  passive kernel with a stated interface; configuration as all the
  information that determines an execution; a launcher that does only
  what cannot be done in Allegro and sets the ceiling; primitive and
  composed functions, effectful or pure; three phases shipped; saved
  programs, restored outcomes stamped with their builder, and export
  to target platforms as models; what is trusted, and policies as
  claims over what a result rests on. Every Part VI entry carries a
  use case. The maintainer: example use cases are needed for every
  decision in the book, so each decision section written in phase 2
  carries at least one. With DR6 every part has been reviewed; the
  planning pilot's entries stay held under R45 (DR5 ruled, with the
  pilots held). Renumbering the chapters and recounting the
  inventory's breakdowns, owed when phase 1 ends, is the next chunk
  of work before the tour.

## 7. Record

- **2026-11-03 — plan drafted** by the orchestrating session, for the
  review session to take over. Read on `origin/main` at `58fe38a`; no
  code changed. The plan's PR files B-182 as the hand-off item and B-183
  and B-184 as placeholders, adds `docs/plans/book-pass-briefs.md`,
  creates the changelog section `## Stream A — the book pass`, appends
  the manifest row, names the stream in lane A's row and in B-174's
  entry. Rulings R1 to R9 await the maintainer. On ratification the
  review session records the rulings taken in §6 and flips the header to
  `status: active` in its first chunk's PR, as `docs/plans/pe-rules.md`
  did at PR #148.
- **2026-11-03 — plan ratified; F1 reviewed** (the review session).
  PR #154 merged the same day with no ruling comment, taken as the
  defaults: R1 to R9 as recommended, the six terms of §1 ratified.
  Amendments M1 and M2 ruled the same day (§6). Header `status:
  active`. F1, review only (R9): `docs/records/book-pass/f1-readme.md`,
  20 claims checked (13 hold, 6 wrong, 0 stale, 1 unverifiable), no
  term moved, no tidy-up, one out-of-scope finding for B-183 (a parse
  failure in the README's taste example), rulings R-F1-1 to R-F1-8 and
  one term (*unstreamed PR*) put to the maintainer. Lints:
  `lint:docs:check` anchors 0 · order 0 · ids 784; `lint:ir` 5 files
  clean, unratified terms 0; `doc-ref-lint` all resolve; `lint:streams`
  0 findings. One PR, as §5 allows for a review-only chunk.

- **2026-11-03 — re-scoped** (the review session). The re-scope rulings
  recorded in §6; the purpose in §1, the twelve principles in §2.6, the
  front chunks P0 to P2 in §5. Four terms added to §1 and ratified the
  same day. No chapter edited.
- **2026-11-03 — F1's rulings recorded; P0 opened** (the review
  session). PR #156 merged before its rulings commit, so the rulings
  are recorded in `docs/records/book-pass/f1-readme.md` by this PR, the
  one edit after its merge. B-183 (a trailing comment breaks a contract
  body's parse) and B-184 (the root README's corrections) filed under
  R-F1-5 and R-F1-1. **For the orchestrating session:** B-184 is a
  lane-S PR. It lands README's fixes and widens two globs: lane S by
  `README.md` and `demos/rung1/README.md`, lane A by
  `docs/plans/book-pass-inventory.md`. Chunk P1 waits for that widening.
  R15 and R16 recorded in §6; the pattern list in §2.6.
- **2026-11-03 — P0, the preface, written; count paused** (the review
  session). `docs/book/preface.ir.md` first, then `docs/book/preface.md`
  by the reasoning role: 62 claims, 4 proposed terms, about 940 words, no
  ids in the prose. A new part "Preface" heads `docs/reading-order.json`
  and `docs/book/README.md`, with no renumbering; two `book-changes.md`
  rows (the principles and three definition sites moved from this plan
  to the preface, plus *open decision*). Count 1 under brief (d) of the
  briefs, a fresh stranger instance per round: round 1, 22 findings, not
  readable; round 2, 16 findings, not readable; every fix confirmed but
  one passage held for a ruling (ask A6 of the IR), which counts against
  any round under the override. Paused for the maintainer's rulings on
  the IR's asks A1 to A6. The briefs gain §8 of the review template, the
  *pattern* kind and part (d). Lints: `lint:docs:check` anchors 0 ·
  order 0 · ids 784; `lint:ir` 6 files clean, unratified terms 4;
  `doc-ref-lint` all resolve; `lint:streams` 0 findings.
- **2026-11-03 — PR #157's rulings applied; round 3; paused again**
  (the review session). R17 to R20 recorded in §6, R19 in part (c) of
  the briefs. The preface: the IR's asks A1 to A6 applied, 0 unratified
  terms; round 3, 935 words, 10 findings (10.7 per 1,000 words, from
  23.3 and 17.5), not readable; the fixes confirmed, one passage held as
  the IR's ask A7. Stream D's chunk C4 merged (PR #158), so F11's edit
  of `docs/book/concepts.md` is no longer waiting (§2.4); the order of
  the re-scoped front holds it until P1's table of contents. P1 still
  waits for B-184's lane widening. R20 open: the stream has no spare id.
  Lints: `lint:docs:check` anchors 0 · order 0 · ids 784; `lint:ir` 6
  files clean, unratified terms 0; `doc-ref-lint` all resolve.
- **2026-11-03 — the label ruled; count 1 closed at round 5** (the
  review session). The maintainer ruled the IR's ask A7 on PR #161:
  every decision section carries the label, "aesthetic" names the
  rationale, and the label depends on what rests on the decision.
  Rounds 4 and 5: 6 then 11 findings (6.0, then 10.8 per 1,000 words).
  The count closed at round 5 on its meta-review: the curve rose, the
  tour passage drew findings in five rounds under every structure, and
  strangers contradicted each other. The maintainer's reading is the
  test (R14 (the human reader)). Asks A8 (the aim sentence) and A9 (the
  tour) open. The preface: 66 claims, 976 words. P1's research ran
  beside it: three fragments (97, 95 and 92 entries), being merged in
  the scratchpad until this PR merges.
- **2026-11-04 — P1, the decision inventory; the preface finished**
  (the review session). R21 and R22 recorded in §6. The preface: the
  tour cut, the aim sentence ruled. `docs/plans/book-pass-inventory.md`:
  256 decisions (significance 5: 10, 4: 51, 3: 100, 2: 83, 1: 12;
  foundational 100, swappable 156; settled 177, partly built 42, open
  37), merged from three fragments, ordered by dependency with
  significance breaking ties; a proposed table of contents of six parts
  and thirty-three chapters after the preface and the tour; today's
  chapters mapped; the pilot recommended as planned. B-185 (a sampled
  induction proof reported as discharged) filed. PR #161 merged before
  its last four commits; this PR carries them. Stream D closed
  (PR #162), so the evaluator chapter and the spine's §25 are no longer
  waiting (§2.4). From this PR on, each PR has its own branch, at the
  maintainer's request: the repository deletes a head branch on merge.
- **2026-11-05 — P1's rulings** (the review session). R23 to R29
  recorded in §6, from the maintainer's comment on PR #163. The
  inventory gains its rulings section, the maintainer's motivations
  mapped to the ten choices for the tour, and one decision (language
  extensions are declarative): 257 decisions. Chunk P1b (the decision
  types) added before the pilot.
- **2026-11-05 — P1b, the decision types** (the review session). R30
  recorded in §6; the monotonic pass proposed in §2.7. Every inventory
  entry typed: 256 decisions, 202 capability and 54 implementation. 21
  dependencies of a capability on an implementation decision found in
  20 entries: 19 misread (redirected to the capability they rest on, or
  reversed), 2 resolved by retyping one entry as implementation. Two
  mutually defined capability decisions merged (incompleteness and
  future cells). The three cycles of the merge re-examined. Ten types
  hard to call, put to the maintainer. The type check is recorded in
  the inventory.
- **2026-11-06 — P1b's rulings** (the review session). R31 recorded in
  §6; §2.7 accepted; B-186 (a lane for the monotonic pass) filed for the
  orchestrating session; three types put to review, the review session's
  findings recorded in the inventory's type check.
- **2026-11-07 — M3 reconciled** (the review session). R32 recorded in
  §6; §8 and lane A's row say where the review session edits code; B-186
  moved to the review session. PR #166 (rung 3 on the site) reviewed:
  its fixes leave twelve claims of `docs/book/platform/host.ir.md`
  stale, for the maintainer to rule how they are re-proposed.
- **2026-11-07 — lane R** (the review session). R33 recorded in §6.
  B-186 (a lane for the monotonic pass) landed as a lane-S PR: lane R in
  `scripts/analyze/lanes.json` and the lane table, the plan's header
  moved to it; lane A keeps its other items.
- **2026-11-07 — the host chapter's claims re-stated** (the review
  session), under R33. `docs/book/platform/host.ir.md`: C86, C110, C112
  to C116, C118 and C119 re-stated as current state; C87, C111 and C117
  (history) and relation R3 cut; C81, C83, C101 and C140, also stale
  after the site's redeploy at 52a34d2, re-stated; all proposed under the
  IR's ask A3. Verified: `sync-web-libs --check` passes, the bundle loads
  with no `process` global, the suite's four web tests pass, the live
  bundle carries the guard. Lints: `lint:ir` clean, unratified terms 0;
  `lint:docs:check` ids 784.
- **2026-11-07 — P2 opened: the pilot chapter's review** (the review
  session). `docs/records/book-pass/p2-allegretto-metadata-and-capability.md`:
  the thirteen decisions of chapter 7, one ruling each, R-P2-1 (taking
  chapter 7 before chapters 1 to 6) first. Two code defects confirmed:
  a second viral field erases the first (`viralOnto`,
  `src/metadata.ts:331`), and `channel_register` accepts any rule string.
  B-183 and B-185 left this plan's reserves, which
  `docs/plans/pilot-findings.md` now holds.
- **2026-11-07 — P2's dry run written** (the review session). R34
  recorded in §6, its rule in part (a) of the briefs. The maintainer
  took every default of the review. `docs/book/allegretto/metadata-and-capability.ir.md`
  (224 claims, 65 clusters, 25 terms of which 3 proposed) written first,
  then the chapter rewritten as eleven decision sections, the content
  bound for chapters 8 and 10 held in a final section; no code changed.
  Eight `book-changes.md` rows. Stale section-number citations of the
  chapter fixed in `architecture-vocabulary.md`, `evaluator.ir.md` and
  `build-pipeline.ir.md`. Lints: `lint:ir` 7 files clean, unratified
  terms 3; `lint:docs:check` ids 783 (one below the baseline, not
  lowered here).
- **2026-11-08 — P2's rulings applied** (the review session). R35
  recorded in §6. The IR's 205 proposed elements flipped to decided, 0
  unratified terms; the *organized* marker struck from the chapter. The
  ids baseline lowered to 783 in its own commit. The pilot is done; the
  pass starts at chapter 1 of the inventory's contents under R34
  (recommend the right decision).
- **2026-11-10 — the pilot's findings placed** (the review session). R36
  recorded in §6. The inventory gains "Findings held for their
  decisions" and four held-finding notes; `docs/decisions.md` corrected
  in four entries: three superseded by the carrier's deletion, and the
  composite ruling marked executed.
- **2026-11-10 — two phases** (the review session). R37 recorded in §6;
  §2.8 states the phases; §5 gains the phase chunks; the header's
  `chunks` lists them; part (e) of the briefs is the phase-1 brief.
- **2026-11-10 — DR1 opened: the decision review of Part I** (the review
  session). `docs/records/book-pass/dr1-part-1-the-bet.md`: the 23
  decisions of chapters 1 to 3 ruled, eight new decisions proposed from
  the maintainer's motivations, 13 held findings. Reproduced: `--base`
  loads no extension (`use` is a parse error); a return-type mismatch
  reports after the program has run and exits 0; a failed proof halts
  only after the program has run.
- **2026-11-11 — DR1 ruled** (the review session, now discussing each
  item with the maintainer). R38 to R41 recorded in §6. The inventory's
  Part I rewritten as ruled: the thesis statement "Why a new language,
  now" and 23 decisions in two chapters (10 and 13), chapter 3
  dissolved; 256 decisions in all. About twenty held findings recorded
  on the decisions of Parts II to VI that realise them, the standard
  language as privileged host code the largest. Two proposals deferred
  to their parts. Lints: `lint:docs:check` anchors 0 · order 0 · ids
  783.
- **2026-11-11 — DR2 ruled** (the review session). R42 recorded in §6.
  Part II of the inventory: 74 decisions in nine chapters became 49 in
  seven; 231 decisions in all. Lints: `lint:docs:check` anchors 0 ·
  order 0 · ids 783.
- **2026-11-12 — DR3 ruled** (the review session). R43 recorded in §6.
  Part III of the inventory: 25 decisions in three chapters became 23
  in four, and Part II gained one; 230 decisions in all. Lints:
  `lint:docs:check` anchors 0 · order 0 · ids 783.
- **2026-11-12 — DR4 ruled** (the review session). R44 recorded in §6.
  Part IV of the inventory: 83 decisions became 66 in eleven chapters;
  three moved to Part VI and Part II gained one; 217 decisions in all.
  Lints: `lint:docs:check` anchors 0 · order 0 · ids 783.
- **2026-11-12 — DR5 ruled** (the review session). R45 recorded in §6.
  Part V of the inventory: an introduction, eight decisions in three
  chapters, and the worked languages, of which planning's 15 entries
  are held; 218 decisions in all. Lints: `lint:docs:check` anchors 0 ·
  order 0 · ids 783.
- **2026-11-13 — DR6 ruled** (the review session). R46 recorded in §6.
  Part VI of the inventory: 31 decisions in four chapters became 44 in
  nine; six earlier decisions amended; 231 decisions in all, 15 held.
  Lints: `lint:docs:check` anchors 0 · order 0 · ids 783.
- **2026-11-13 — phase 1 closed** (the review session). The
  maintainer approved Part VI on PR #195 and asked for phase 1 to be
  closed out. The inventory's contents are renumbered and its counts
  recounted: 231 decisions in 38 chapters, 15 held. What phase 1
  leaves is recorded in `docs/records/book-pass/phase-1-close.md`.
  Phase 2 is not started. The maintainer: the plan will change after
  the pilot stream's review of where it stands and of this stream's
  findings; §2.7, §2.8 and §5 describe phase 2 as planned before that
  review and are to be revised with it.
- **2026-11-13 — an adversarial review of phase 1** (the review
  session, at the maintainer's request). Four independent reviewers
  read an extract of the 216 ruled decisions for consistency,
  feasibility, security and as a newcomer; the review session checked
  each finding. 45 findings reduce to 31 issues, none ruled, recorded
  in `docs/records/book-pass/adversarial-review.md` with what each
  ruling must choose. Five clusters are design work that bears on the
  plan's revision: expressions read and evaluated again against
  authority held in them; recursion; what a notation may do to a
  text; the strength words; identity across evaluations and saved
  programs.
- **2026-11-13 — the kernel stream begins; K1** (the review session).
  `docs/plans/rebuild.md` makes this session the kernel stream of the
  rebuild program and this file its plan. Its first chunk, K1, is
  delivered: the first versions of the kernel's interface and of the
  saved-program data form, under `next/kernel/`, after the maintainer
  ruled issue 25 of the adversarial review. The header's boundary
  gains the kernel stream's paths. The revision of this plan for the
  kernel stream (its chunks after K1, and what becomes of phase 2) is
  owed and is the maintainer's to gate; until then §2.7, §2.8 and the
  chapter rows of §5 describe a phase 2 that the rebuild program has
  replaced.
- **2026-11-14 — the contracts merged; the plan revised for the kernel stream**
  (the review session). The maintainer merged PR #207 with every ask
  confirmed, and approved the kernel stream's remaining chunks. §2.9
  states the stream; §5 lists its chunks; §2.7 and §2.8 are marked
  superseded and kept. Issue 15 of the adversarial review (what
  evaluating an unbound name returns) is under discussion: the
  maintainer leans to an unbound name giving a residual, so that a
  name may be used before it is defined.
- **2026-11-15 — the reference kernel, first part** (the review
  session; chunk K2 (the reference kernel)). `next/kernel/kernel.ts`
  implements the interface for values, scopes and names, cells, and
  the evaluation of names, structures and calls, with three kernel
  primitives: a conditional, a claim, and a quotation. Milestone 1 of
  `rebuild.md`: its tests evaluate expressions built through the
  interface. The kernel's half of milestone 2: the acceptance stream's
  launcher runs its saved program on this kernel and prints through
  the output capability (`npm run launch -- next/launch/fixtures/hello.json`).
  Issue 15 of the adversarial review was ruled on 2026-11-14 and is
  built in: an unbound name is a residual. Six rows of the decision
  map move to written.
- **2026-11-15 — identity and strength ruled; the second versions**
  (the review session; chunk K3 (identity and strength)). The
  maintainer signed milestone 1 at PR #214 and ruled issues 8 to 12
  of the adversarial review. `next/kernel/interface.ts` gains a second
  version beside the first: modules and their keys, what a result
  rests on, the reason for a refutation, restore. The saved-program
  form gains key slots and stored outcomes. The reference kernel
  implements both, with a content hash of its own. The first versions
  are left as they were, so the acceptance stream's code compiles
  unchanged. The inventory gains "A key is made with the module that
  holds it".
- **2026-11-15 — values and descriptions** (the review session;
  chunk K4 (what Allegro code may do with an expression)). The
  maintainer merged PR #215 and ruled five decisions for the
  adversarial review's cluster 1 with issues 14 and 23, two of them
  reversing earlier rulings: a function is opaque and describing one
  is an authority; a live expression is built only from live values;
  there are no unevaluated arguments; an evaluation can be returned as
  data; an origin is a description. The reference kernel implements
  the first four: arguments are evaluated when needed and none can be
  inspected, and `describe`, `build` and `attempt` are kernel
  primitives; quotation is gone. On PR #216 the maintainer corrected
  the session's confusion of lazy evaluation with unevaluated
  arguments, and ruled that an effect happens when its value is
  needed. The kernel's primitive list is fixed at eight
  things, of which fields and the questions about keys are not built.
  The maintainer: this design is judged by another adversarial review
  round.
- **2026-11-15 — solving ruled** (the review session). A solver's
  problem is a function of its unknowns; a kernel primitive
  specializes a function with its parameters unknown; the solver
  describes the residual and calls it with candidates; each part of a
  residual keeps the module it came from. Built in the next chunk,
  with recursion and the policy for opening calls. The inventory
  holds 237 decisions.
- **2026-11-15 — decision titles made accurate** (the review
  session), at the maintainer's request: seven retitled, two entries
  added, 239 decisions. Open: whether a structure needs its entries,
  and how the order of effects is determined. The table is in the
  record of the adversarial review, "Titles made accurate".
- **2026-11-16 — the acceptance stream's rulings recorded** (the
  review session). The nine hand-off lines are in the inventory, and
  the maintainer ruled issues 18, 20 and 26 of the adversarial
  review. Open: issues 5 and 6 by building; 7, 21, 22 and 28 for
  discussion; the first notation's requirements.
- **2026-11-16 — the order of effects ruled** (the review session).
  Sequence is a kernel primitive, built; effects on one capability
  keep their order; a structure's entries are evaluated when needed,
  not yet built. 241 decisions.
- **2026-11-16 — Allegretto ruled** (the review session). The first
  notation is Allegretto, a usable language for the bare kernel; the
  parser engine and the module loader are written in it. 243
  decisions. To design: its forms.
- **2026-11-16 — Allegretto's forms proposed** (the review session),
  after the maintainer ruled four points: an operator stands for one
  primitive function; a block is bindings and statements, which may be
  mixed; a primitive outside its domain is a refutation; the present
  parser engine reads it first. The proposal is
  `next/ext/allegretto/forms.md`. The maintainer approved it the
  same day, with `capability` as the word that declares one.
- **2026-11-16 — the kernel reads structures and works on bits** (the
  review session): the primitives on bits and structures, a primitive
  that refuses, and a symbol as data. Still owed to Allegretto: the
  block of bindings, entries evaluated when read, the shipped
  primitives.
- **2026-11-16 — the block of bindings and recursion** (the review
  session): `block` in the reference kernel; a repeated call is left
  unopened where the kernel evaluates ahead. Open: a recursion whose
  argument changes with known values, ahead. 244 decisions.
- **2026-11-16 — the shipped primitives** (the review session): 22
  pure primitives in `next/prims/index.ts`. Still owed to Allegretto:
  a structure's entries evaluated when read.
- **2026-11-16 — entries evaluated when read** (the review session).
  Built. A second interface call for a value in full merged with it
  and was removed by ruling the same day. The
  reference kernel has what Allegretto's forms ask of it. The
  launcher's records that write statements as a structure's entries
  have to move to sequence before it can merge.
- **2026-11-17 — issues 7, 22 and 28 ruled** (the review session): a
  notation a text uses can only add; a grammar change is a
  statement; an access's place is the kernel's mark, by function.
  245 decisions.
- **2026-11-17 — issues 13, 24 and 27 ruled; the first adversarial
  review closed** (the review session).
- **2026-11-17 — the second adversarial review run** (the review
  session), at the maintainer's word, on the decisions with
  Allegretto's forms and the kernel's interface. 60 findings in 14
  clusters, recorded and not yet ruled.
- **2026-11-17 — the second review's cluster 1 ruled and built** (the
  review session): a free name never gets a value. 246 decisions.
- **2026-11-17 — the second review's cluster 2 ruled and built** (the
  review session): a module's identity covers what it declares and
  imports; instantiating checks imports; only a claim with nothing
  unknown under it is restored.
- **2026-11-17 — the second review's cluster 3 ruled and built** (the
  review session): a private member is an entry keyed by a key.
- **2026-11-17 — the second review's cluster 4 ruled and built** (the
  review session): every part of an expression is marked with its
  writer. The maintainer weighed describing by a granted right alone,
  and kept per-module describing.
- **2026-11-18 — the second review's cluster 6 ruled and built** (the
  review session): an import is a call of the imported module, which
  the kernel supplies by identity; capabilities and inputs of the same
  name are handed by default; a library's statements happen when it is
  first needed.
- **2026-11-18 — the second review's cluster 5 ruled; assuming and
  "cannot tell" built** (the review session). 247 decisions.
- **2026-11-18 — the second review's cluster 7 ruled and built** (the
  review session): a limit is information; a step is bounded work.
  The seven clusters put first are ruled; seven remain.
- **2026-11-18 — the second review's cluster 11 ruled and built** (the
  review session): five primitives for building and reading data.
- **2026-11-18 — the second review's cluster 10 ruled; the block form
  of a description built** (the review session): phases are rerun and
  no residual is saved until export is designed. 248 decisions.
- **2026-11-18 — the second review's cluster 13 ruled; the list of a
  result's claims built** (the review session).
- **2026-11-18 — the second review's cluster 9 ruled; two rules of
  evaluation built** (the review session): no induction in the
  kernel; one title changed.
- **2026-11-19 — the second review's cluster 8, the order of effects,
  ruled and built** (the review session): statements do not wait;
  `also` beside `then`; late answers taken up in the order they
  arrive; a failure is plain data. 249 decisions.
- **2026-11-19 — the second review's cluster 8 closed** (the review
  session): what a refutation halts, ruled and built. Clusters 12 and
  14 remain.
- **2026-11-19 — three rulings after cluster 8, built** (the review
  session): `then` waits for all of its first; an assumption is named
  and can be withdrawn; two discussions filed.
- **2026-11-19 — the second review's cluster 12, in part** (the
  review session): three of five points ruled and built; two agreed in
  principle with questions open.
- **2026-11-20 — the second review's cluster 12 closed** (the review
  session): three rules keep "a notation only adds"; a production may
  be marked `unambiguous`; the right to change the grammar is a
  capability. Cluster 14 remains.
- **2026-11-20 — the second review's cluster 14, in part** (the review
  session): five of seven points ruled and written; symbols, and what
  a parser returns, are under discussion.
- **2026-11-20 — the second adversarial review closed** (the review
  session): cluster 14 ruled; all fourteen clusters are. 249
  decisions.
- **2026-11-20 — B-202 (threads and budgets at run time) held and
  ruled** (the review session): budget and slice, tasks, `first`. 251
  decisions.
- **2026-11-20 — the acceptance stream's emitter reviewed** (the
  review session): no divergence; two kernel faults it found are
  fixed, and four readings are written into the forms.
- **2026-11-20 — B-203 (streams, large data and asynchronous
  iteration) held and ruled** (the review session): a stream is a
  value; no primitive. 253 decisions. Both discussions set before the
  evaluator's rebuild are held.
- **2026-11-20 — the plan for a kernel that keeps its own stack**
  (the review session): §9, and nine chunks added to §5 by amendment,
  as the last row of the rebuild's chunks foresaw. Put to the
  maintainer before any code.
- **2026-11-20 — the reference kernel in parts** (the review
  session): `next/kernel/kernel.ts` split in three with no change in
  behaviour: `values.ts`, `core.ts` and the evaluator.
- **2026-11-20 — the machine: evaluation** (the review session):
  `next/kernel/machine.ts`, the second variant, chosen by the
  environment variable `ALLEGRO_KERNEL`. It keeps the calls that wait
  in a list of its own, so the host's stack no longer bounds depth. The
  kernel's tests run on both variants and count the same steps. Found
  for the acceptance stream: one test of the launcher expects a run
  with no step budget to end at the host's limit, and on this variant
  it does not end.
- **2026-11-20 — the machine: waiting** (the review session): a
  computation that needs a late answer stops where it stands and
  becomes a task, registered on the cell. `advance` takes tasks up in
  the order their answers arrive. A task whose value nothing will read
  is an orphan and is not taken up. What is held back is evaluated
  ahead once, when its holder comes to wait. Ruled on the pull request
  of the chunk before: where the configuration sets no step budget the
  launcher gives a default one.
- **2026-11-20 — budgets and slices** (the review session): on the
  machine a budget is an evaluation's and a slice is a call's. A call
  whose slice is spent returns "paused" and the next goes on with the
  paused task first. A spent budget ends the evaluation, and `advance`
  names it. Ruled on the pull request of the chunk before: after a
  refutation `advance` leaves what is in line where it is, and what is
  held back is evaluated ahead once. Corrected: the line above says
  the launcher gives a default step budget. The maintainer later ruled
  the opposite to the acceptance stream, and that ruling stands: no
  default, and a run with no budget goes on. The inventory's note is
  corrected.
- **2026-11-20 — the interface made one, first half** (the review
  session): `Kernel` and `Kernel2` are one interface. New forms are
  added beside the old, which are deprecated and go when the
  acceptance stream has moved: `evaluate` with no scope, and `fill`
  with `hold`. The reference kernel now keeps a budget for each
  evaluation, as the machine does, so a launcher gives its budget once.
- **2026-11-20 — the first of two answers** (the review session):
  the kernel primitive `first(a, b)`, on both variants. On the machine
  the task of the argument that lost is an orphan. Three rulings of the
  same day: the work of a named value that lost is not done unless
  something reads it, and its answer is kept, reported by `kept` apart
  from `waiting`; of two answers the one that arrived first wins; a
  refutation of either argument refutes `first` at once. The term
  "kept" is ratified. Fixed from the acceptance stream's report: a
  claim held by a waiting claim kept a waiting count after it was
  decided.
- **2026-11-20 — the interface made one, second half** (the review
  session): the acceptance stream moved its launcher, so the older
  forms are removed and the interface is version 2. One test of the
  kernel is removed with them: it gave `advance` a budget.
- **2026-11-20 — sharing** (the review session): on the machine a
  structure made by `put` at the end of another shares its entries, a
  part of a bits value is a view, and two joined are laid out when
  read, which is when the work is charged. The reference still copies.
  Ruled the next day: the evaluation that does the work of laying a
  value out pays for it. Inside an evaluation that is the one running.
  For a host that reads a result, it is the evaluation that made the
  value, and a read its budget does not cover fails with
  `LimitFailure`.
- **2026-11-21 — specialization and sampling** (the review session):
  the kernel primitives `specialize(f, steps)` and `sample(claim,
  cases)`, on both variants. What an evaluation leaves is made a
  function's body by writing each value evaluated when needed where it
  is used, or binding it in a block where it is used more than once.
  Fixed with it: on the machine a slice could pause work done ahead of
  what is done, and leave the kernel performing no effect. Ruled on
  its pull request: reading a waiting task back as an expression is
  dropped; a claim in a branch evaluated under an unknown condition is
  recorded as it comes out.
- **2026-11-21 — the switch** (the review session):
  `next/kernel/create.ts` gives the machine. The reference kernel
  stays, chosen by `ALLEGRO_KERNEL=reference`, and the kernel's tests
  run on both as before. This closes the nine chunks of §9.
- **2026-11-22 — places in the text, and descriptions keyed by name**
  (the review session): a part may say where it was written, a copy
  keeps it, and a claim's record gives it. A description's entries are
  found by name, and `build` passes over one it does not know. Three
  decisions are new, from the discussion of what a phase does without
  an input or a capability: "Check reaches every claim", "A phase
  leaves a capability out as not yet given or as not needed" and
  "Diagnostics are a hook the kernel offers its host". 256 decisions.
- **2026-11-23 — the wording confirmed, and two notes** (the review
  session): the maintainer confirmed the three decisions and the entry
  names of a description. Two notes record a second discussion: a
  check has three phases (specialization, the host's analysis of what
  it leaves, and tests run by ordinary evaluation), and both ways of
  leaving a capability out are kept, pending real cases. The hook is
  next.
- **2026-11-23 — the hook for diagnostics** (the review session):
  `Kernel.observe` has the kernel tell its host each branch taken, call
  opened, claim decided and effect performed, with the place of the
  part and whether it was evaluated ahead. Both variants tell the same
  things in the same order for the cases tested.
- **2026-11-23 — the kernel's part of a speculative check** (the
  review session): `Kernel.check` evaluates ahead and with both
  branches, then goes over what the evaluation left untouched and the
  body of every function it met. The launcher's check does not call it
  yet. Ruled on its pull request: a function a call opened is evaluated
  again with its parameters unknown; a branch a known condition does
  not take is not evaluated; the second phase's analyses are Allegro
  code that the launcher hands a check's result to; a refutation is
  told to a host under the name `refutation`.
- **2026-11-24 — a plan for the parser engine and the module loader**
  (the review session): §10, and eleven chunks E1 to E11 added to §5
  by amendment. No code. Ruled the same day: the algorithm; the order
  of the chunks; a place written as `at`; recovery after a failed
  parse waits; this stream runs its tests on the acceptance stream's
  reader and launcher; a speed target that E3 must meet or stop at;
  terminals may be shipped primitives.
- **2026-11-24 — chunk E2, what the engine stands on** (the review
  session). Built: the runner of Allegretto test modules
  `next/ext/ext.test.ts`; the map `next/ext/lib/map.alg` and the set
  `next/ext/lib/set.alg`, each with a test module; the shipped
  primitives `text.byte`, `text.span`, `text.starts` and `text.until`.
  Measured: a map of 10,000 entries built and read takes 4,652,564
  steps, 4.75 times the steps of one of 2,500, so the work grows with
  the size and with the depth of a key. The first measurement took 18
  seconds, about 250,000 steps a second. A profile showed three costs
  that were not evaluation: a key built from a primitive's hash at
  every call, a list of 64 numbers built for every count, and an
  object made for every read of bits by a primitive. All three are
  removed; the same run takes about 12 seconds, about 390,000 steps a
  second. What is left is spread
  over substitution into function bodies (about a fifth), the
  collector of the host (a tenth) and the integer primitives' use of
  the host's large integers (a tenth). No shared form for a map in the
  kernel is asked for (§10.7 item 2): the map's cost is the kernel's
  cost for each step, not copying. Deliberate faults: 7 of 7 in the
  map, 1 of 1 in the set, 6 of 6 in the primitives, with two more
  changes there that change no result. For the research goal: nothing
  is specialized yet, so nothing is reported as left undone. The
  reference kernel evaluates on the host's stack and ends a map of
  fifty entries as out of budget, so the tests that run a module are
  left out there and say so; the machine runs them all. Open for
  lane Q: the emitter's lists name none of the four primitives, nor
  `specialize` and `sample`, so no Allegretto text can use them yet.
- **2026-11-25 — chunk E3, the engine: every parse** (the review
  session). Built, each with a test module beside it:
  `next/ext/lib/class.alg`, a class of bytes as 256 bits;
  `grammar.alg`, the seven rule forms and the terminals `lit`, `run`,
  `many`, `one`, `until` and `end`; `analysis.alg`; `engine.alg`;
  `flat.alg`, a grammar for Allegretto written with no indented block.
  - *The engine.* What a form gives at a position is every result it
    has there. A sequence carries on from each result of an item; an
    `alt` gives the results of all its items; a `star` gives a result
    for every count. Its answer is `{trees}` or
    ``{failure: `no_parse, at}``. A tree has an entry `kind`; this
    shape lasts until E5 gives descriptions.
  - *What cannot match is not tried.* The analysis gives each item of
    an `alt`, and the item of a `star` and of an `opt`, the class of
    bytes it can begin with. The engine tests one byte. A terminal says
    what it can start with, since the analysis cannot look inside a
    function.
  - *Only what pays is remembered.* A rule is remembered where two
    items of one `alt` can both begin with it. What is remembered is a
    table with a row for each position, whose entries are worked out
    when first read and once: the kernel's own rule for an entry of a
    structure. So the engine threads no table through its functions,
    and the map of E2 is used by the analysis only.
  - *Space.* A terminal that reads a word or a sign reads the space
    after it, so what a rule begins with is never a space.
  - *Operators are read as one row*: an operand, then a sign and an
    operand any number of times. With a rule for each of the eight
    levels of binding the same module took 3,884,041 steps and 15
    seconds, and missed the target. The row is to be grouped by the
    order of binding when a tree becomes a description, in E5, which
    builds the precedence levels. The maintainer is asked to confirm.
  - *Measured.* `analysis.alg` and `class.alg` as one text, 207 lines
    and 10,189 bytes: one reading, 2,280,434 steps, 7.1 seconds alone
    and 8.2 inside the test file. Twice the text takes about twice the
    steps. The engine's tests take about 32 seconds in all.
  - *The kernel, again.* A count was read from a list of its 64 bits;
    a part of a value not of whole bytes, and a comparison of two,
    listed every bit of the whole value. Each now reads what it needs.
    The 207 lines went from 8.8 to 7.1 seconds.
  - *For the research goal: what specialization left undone.* The
    kernel's `specialize` was applied to the engine with its grammar
    given and the text unknown. Three small grammars: 341 steps to 281,
    823 to 771, 456 to 367 for a reading. The saving is a fixed number
    of steps for a reading and does not grow with the text. The cause:
    a function being opened is not opened again inside itself, and the
    engine is one function, `parse`, entered again for each form of the
    grammar. So only the first form's choice is removed, and every
    other is left as a call of the general `parse`. What would remove
    them: opening a function again where its known arguments differ,
    and keeping one specialized function for each pair of a function
    and its known arguments, so that a rule that names itself closes a
    loop. On the grammar of `flat.alg` the specialization did not
    finish in 30,000,000 steps and 67 seconds. Why is not established.
  - *Deliberate faults*: 41 made in the five modules. 31 were caught
    at first. Of the 10 that were not, 2 change no result, and one of
    them was an optimization in `flat.alg` that saved no step and is
    removed. The other 8 showed tests that were missing: an item that
    can read no byte, the farthest position across items, a remembered
    rule at the end of a text, a rule met twice by one item, a tab, a
    first line that begins with a space, and a name that begins as a
    word does. Each has a test now and is caught. In the kernel's new
    reading of bits, 5 made: 3 caught at first, and 2 after two tests
    were added to `next/kernel/kernel.test.ts`.
  - *Open for lane Q*: the reader refuses a name that begins with
    `true`, such as `trues`, and a brace inside a text; the six names
    of E2's hand-off are still not listed, so terminals read bytes with
    `bits.slice` and `bits.int`, about 39,000 calls for the 207 lines.
- **2026-11-25 — chunk E4, the engine: left recursion and state** (the
  review session). The maintainer confirmed E3's asks: operators as one
  row, a terminal that says what it can start with, and space read
  after a terminal.
  - *A rule that begins with itself.* The analysis marks it: its own
    number is among the rules its body can begin with. The engine reads
    such a rule in turns at a position. The first turn gives the rule
    nothing where it meets itself there; each turn after gives it what
    the turn before gave; a turn that adds no result ends it. This
    holds for two rules that begin with each other and for a rule that
    begins with itself after an item that can read no byte. A rule that
    reads itself and no byte between has no end of readings and is
    refused, when more turns have added results than bytes are left.
    While a rule is read in turns at a position the table is not read
    there, since what a rule gives there is not settled. Each turn
    reads the body again for every result so far, so a row of n
    operands read this way costs about n times n: 55,275 steps for 20
    operands, 191,125 for 40, 711,225 for 80. `flat.alg` reads its
    operators with a repetition and is not affected. Reading on from
    the new results of a turn alone would make it grow with n; it is
    not built.
  - *A state.* A result is `{end, state, tree}`. A state is a bits
    value, so that two can be compared: the ruling "a rule entered
    again at the same position with a changed state is refused" needs
    it. A terminal made with `stepper` gives `{read, state}`. The
    maintainer is asked to confirm that a state is bits.
  - *What is remembered, with a state.* The table has a row for a
    position, not for a position and a state. So a rule is remembered
    only where it neither reads nor changes the state, itself or
    through another rule; what the table holds is then right for every
    state, and whoever reads an entry puts its own state on the
    results. In a grammar with blocks by indentation the space after
    every word reads the state, so nothing is remembered there. Whether
    that costs is to be measured on Allegretto's whole grammar, in E7.
  - *Space and reserved words are the grammar's.* `with_space` gives a
    grammar its function for space; a terminal made `spaced` reads it
    after what it reads, and a tree keeps where the terminal itself
    ended. `with_reserved` adds words to a set by name; a terminal made
    with `unless` and a set's name reads none of them. `flat.alg` uses
    both and holds no code of its own for either.
  - *Blocks by indentation.* `offside.alg`: the state is the columns
    of the blocks being read. `newline` holds where the next line is at
    the block's column. The entry "Offside rule through stateful indent
    terminals" says at or below; here a line below the block's column
    is `dedent`'s alone, since with every reading kept a `newline` that
    held there too would read the outer block's statement as the inner
    one's. `indent` reads nothing and holds at the first thing on a
    line deeper than the block, because the space after the word
    before it has already carried on to that line. `sameline`, which
    the present tree never built, is here. A tab counts as one column;
    the entry leaves tabs open. The maintainer is asked to confirm.
  - *Measured.* `grammar.alg`, `class.alg` and `map.alg` as one text,
    226 lines and 12,069 bytes: 2,113,919 steps, 6.7 seconds.
    `analysis.alg` now holds an indented block, so it is no longer a
    text `flat.alg` reads.
  - *Tests changed by this chunk.* `analysis.test.alg`: an entry of
    `kept` is `{name, grows}` and no longer a name, so two claims read
    `.name`. The speed test reads three other modules, for the reason
    above.
  - *Deliberate faults*: 30 made in the four modules, 27 caught at
    first. The 3 missed showed missing tests: a remembered rule inside
    a rule read in turns, the state compared where a rule is met
    again, and the state after a guard. Each has a test now and is
    caught.
  - *For the research goal.* Nothing new: the three small grammars of
    E3's finding take 389 to 313, 925 to 862 and 511 to 404 steps.
- **2026-11-25 — rulings on PR #309, and turns that read on from new
  results only** (the review session). The maintainer confirmed E4's
  asks. A state is a bits value. `newline` holds only at the block's
  column, and the entry "Offside rule through stateful indent
  terminals" is reworded so. A tab counts as one column. A rule is
  remembered only where it neither reads nor changes the state, to be
  measured on Allegretto's whole grammar in E7. And on the cost of a
  rule that begins with itself: "go ahead and fix the cost of that
  scenario."
  - *Built.* In `next/ext/lib/engine.alg` a result carries a mark,
    `via`: true where it was read through a result marked new. A turn
    is given the results the turn before added, marked new, and keeps
    of what it reads only what came through them. The older results
    that read no byte are given too, unmarked, since a new result may
    follow one of them at the same position. A rule met while another
    is read in turns at the same position is read as before, each turn
    given every result so far, and the marks pass through it.
  - *Measured.* A row of n operands through `sum = sum "+" one | one`:
    17,206 steps for 20 operands, 32,169 for 40, 62,129 for 80, where
    it took 55,275, 191,125 and 711,225. The 226 lines of the speed
    test are unchanged in kind: the mark is an entry nothing reads
    outside a turn.
  - *A fault found by the earlier method.* The first version gave a
    turn the new results that read no byte twice, marked and unmarked,
    and counted three readings where there is one. A new test holds a
    grammar where the rule is met twice at one position; the same
    claims were run with every rule read the earlier way, and agree.
  - *Deliberate faults*: 12 made, 9 caught at first. Of the 3 missed,
    one is caught by the new test of growth in `next/ext/ext.test.ts`,
    and two showed missing tests: a rule that begins with itself
    inside an option, and inside a repetition. Both have tests now.
- **2026-11-26 — chunk E5, the engine: what a parse gives** (the
  review session). The maintainer confirmed the rewording of "Offside
  rule through stateful indent terminals" on PR #310.
  - *A reading gives a value.* The trees of E3, each with an entry
    `kind`, are gone, as E3's record said they would be. A terminal
    gives the text it read; a rule and an `alt` what their form gives;
    a `seq` and a `star` a structure with no keys of what their items
    give; an `opt` `[]` or one thing in a structure; a `guard` `[]`.
    The answer of `parses` is `{readings}`.
  - *A form is given a function.* `grammar.giving(form, f)`: the form
    gives `f(value, at)`. Any of the seven forms may have one, and the
    count of forms stays seven: it is an entry of a form, `gives`. A
    function is called when what it gives is read, so a reading that
    is dropped calls none. The names in a function mean what they
    meant where it was written, since it is a function; "Every
    notation stands for an expression" asks for that.
  - *Places.* `at` is `{source, start, end}`, each end `{index, line,
    column}`: the index in bytes from 0, the line and the column from
    1, the column in bytes. A place ends where what was read ends, the
    space after it not counted: a result carries `stop` beside `end`
    for that. A line is counted from the beginning of the text when a
    place is read, so a place nothing reads costs nothing and one that
    is read costs its distance from the beginning. The entry "A parser
    records where each expression came from in its text" is reworded
    to the ruling of 2026-11-22, as confirmed on PR #305.
  - *Ambiguity is a claim.* `engine.parse(p, text)` gives the one
    reading, or the failure `no_parse`. It claims the text reads one
    way; two readings refute it. `engine.parses` gives every reading
    and claims nothing.
  - *The mark `unambiguous`.* `grammar.with_settled(g, names)` marks
    rules. A marked rule is claimed to have one result at most
    wherever it is read. The entry says a marked production's reading
    must be "the only reading of the text so far"; that holds here
    where the rules around a marked rule are read one after another,
    as the lines of a module are. A marked rule must end at a definite
    place: one that ends with a repetition has a result for every
    count, and refutes its own mark. The maintainer is asked to
    confirm this reading of the mark; E8 is what uses it.
  - *Levels.* `levels.alg`: a level is `{name, signs, side, after,
    before}`, `after` naming levels it binds tighter than and `before`
    levels it binds looser than, as the present book has them.
    `row(operand, levels, sign, make)` is an ordinary form, a sequence
    with a function; the engine knows nothing of levels. Two levels
    with no order between them may both be in a grammar, and a text
    that writes their signs side by side is refused; so is a text
    where two levels each bind tighter than the other. A level whose
    signs do not group at all is not built: no ruled notation has one.
  - *Measured.* `grammar.alg`, `class.alg` and `map.alg`, now 250
    lines and 13,832 bytes: 2,389,175 steps, 7.6 seconds; 173 steps a
    byte, where E4 had 175. The measurement counts the readings and
    reads no value; E7 measures with descriptions read.
  - *Tests changed by this chunk.* The 18 claims that compared a tree
    as a text compare what the reading gives; `.trees` is `.readings`.
  - *A claim refuted inside an attempt is on the run's record.* So a
    test module that tests one has the summary `refuted`. Those tests
    are in `refuted_claims.test.alg`, which says so; the runner holds
    every other module to `decided`, and lets no module say `refuted`
    that is not named for it. The runner's condition changed: it was
    "every claim is decided" for every module.
  - *Deliberate faults*: 26 made in the five modules, 26 caught.
- **2026-11-27 — chunk E6, grammars changed and combined** (the review
  session). The maintainer confirmed E5's asks: the mark `unambiguous`
  as one result at most where a marked rule is read; a place counts
  bytes; the rewording of "A parser records where each expression came
  from in its text"; what is refused for levels; the runner's
  condition.
  - *A change.* `change.alg`: a change is a structure of operations on
    rules by name, the five of "Every production can be extended" and
    `reserve` for a set of words. `changed(g, changes)` gives a new
    grammar; the one it is given is untouched.
  - *Any order, or a conflict.* The operations of every change are
    taken together and each rule is judged by how many operations of
    each kind are on it. Two changes may append to one rule, since the
    order of the items of an `alt` has no meaning to the engine; that
    is what the held finding of 2026-11-12 on appended alternatives
    asked for. A rule added twice, changed where the grammar has none,
    replaced or wrapped twice, or replaced, wrapped or removed and
    changed besides, is a conflict. `changed` refuses the first with
    its text; `conflicts` lists all.
  - *A notation can only add.* `used(g, change, named)`, with `named`
    the rules and the words the using text names. Of the decision's
    three rules:
    - "Neither longest match nor precedence prefers between an
      alternative in force and an added one" needs no check. The
      engine tries every item and keeps every result, so an added item
      can only add a reading. A test holds it: a text that read one
      way reads two, and its first reading is still there.
    - "Nothing is added to what a rule in force tests negatively" is
      two checks: no item appended to a rule that can be reached from
      the item of a guard whose `holds` is false, through whatever
      rules; and no word reserved in a set that a terminal in force
      names.
    - "An added terminal writes only the part of the parser's state
      that its own grammar declares" is built more strictly than it is
      worded: a notation brings no terminal made with `stepper` at
      all, unless the using text names its rule. A state here is one
      bits value with no parts, so a terminal cannot be held to a part
      of it. Parts would be a change to `grammar.with_state`; no
      notation yet needs a state of its own. The maintainer is asked
      to confirm.
  - *What is wrong with a grammar.* `analysis.faults(g)`: a rule named
    that the grammar has not, the start among them; a rule nothing
    reaches; a reserved set named that the grammar has not. Preparing a
    grammar does not call it. A repetition of an item that can read no
    byte is no fault here: the engine drops a reading that reads none.
  - *Not here.* The notation of a change in a text, and where a change
    ends, are E8's.
  - *Deliberate faults*: 24 made in `change.alg`, `analysis.alg` and
    `grammar.alg`, 24 caught.
- **2026-11-27 — rulings on PR #314, and what they asked built** (the
  review session). The maintainer asked for each of E6's four asks in
  more detail. Going through them showed three places where the
  proposal was changed, and the maintainer confirmed the four as then
  put: "I confirm all asks."
  - *Ask 1, a notation and the state.* Ruled: the state gets named
    parts, each a bits value, when `use` is built in E8; a terminal
    then says which part it reads and writes, and a notation's
    terminal is held to a part its own change declares. Until then a
    notation brings no terminal that touches the state unless the text
    names its rule. The discussion proposed to let through a terminal
    that is already in the grammar in force. That is not built:
    nothing can tell that a terminal a notation holds is the one in
    force, since two functions are not compared, and a name can be
    copied. What serves instead needs no code: a notation names the
    grammar's rule, with `ref`, and a grammar gives a rule to each
    terminal it means others to use.
  - *Ask 2, operators.* Ruled: a notation may add an operator. Built:
    a row keeps what it was made from. `change.level(rule, level)`
    adds a level and `change.signs(rule, level, signs)` adds signs to
    a level the row has. `levels.making` gives a level a function of
    its own for what its signs give, so an added level says what it
    means. A level or signs added count as an item appended: two
    changes may each add a level to one row, in either order. A level
    added to a rule that is no row, signs for a level the row has not,
    and a level of a name the row has or another change adds, are
    conflicts. The operations on a rule are made in a fixed order,
    whatever order they are listed in: what replaces, then levels and
    signs, then what wraps, then what is appended.
  - *Ask 3, settling a conflict.* Ruled: the using text settles it.
    Built: `changed_by(g, changes, own)`. Where `own`, the text's own
    change, replaces or removes a rule, what the other changes do to
    that rule is set aside, and `own` is then judged with the rest. Two
    notations that both wrap `number` are used together by a text that
    replaces `number` with the form it means.
  - *Ask 4, when faults are looked for.* Ruled: split. Built:
    `analysis.errors(g)` is what no grammar means, a rule or a
    reserved set named that the grammar has not, the start among them.
    `prepared` refuses the first, and so does `changed`: a change that
    removes a rule another still names is refused with no text read,
    which E6 did not catch. A rule nothing reaches stays in `faults`
    alone, for a tool to show.
  - *Measured.* The 252 lines of the speed test take 2,426,852 steps,
    where they took 2,422,140: looking a grammar over for errors when
    it is prepared costs under 5,000 steps.
  - *Deliberate faults*: 19 made, 18 caught at first; the one missed
    showed a missing test, of words reserved in a set that has a
    replaced rule's name, which is added.
- **2026-11-28 — chunk E7, first part: the tree of a text** (the
  review session). The maintainer confirmed the reading of the rulings
  on PR #315: yes to operators added by a notation and to a conflict
  settled by the using text; and what was built for the state stands
  until E8.
  - *Two parts.* The row of E7 asks that a module's text give its
    function's description, its declarations and the number of its
    keys, the same as the bootstrap's by identity. The bootstrap does
    that in two steps: a reader, which gives a tree of what is written,
    and an emitter, which gives the tree a meaning. This part is the
    first step. The second is the emitter's 991 lines of host code
    written in Allegretto. The maintainer is asked to take them as two
    chunks.
  - *The grammar.* `allegretto.alg`: 20 rules. It is the bootstrap's
    grammar read off `src/grammar2/base-grammar.ts` and
    `next/bootstrap/allegretto-grammar.ts`, where the first item that
    matches wins, written for an engine that tries every item. Four
    places needed care, each a text the engine could read two ways:
    - a body on the line after `=>` is a block where one can be read,
      and an expression carried on otherwise: the expression's item
      has a guard that no block can be read there;
    - `x <- e` could be `x < -e`: the statement's item has a guard;
    - a function and a conditional take all that follows them, so
      `x => x + 1` is not `(x => x) + 1`: among signs they stand last,
      by `levels.row_ending`, new, or not at all;
    - a minus before a fraction written out is part of the number.
  - *The same tree.* `next/ext/readers.ts` writes each reader's tree
    as one text in one form, with every place, and compares.
    `npx tsx next/ext/readers.ts` reads every `.alg` under `next/`:
    167 texts, 165 the same, 2 refused by both, in 116,209,098 steps
    and about seven minutes. The suite compares a part of 14 texts and
    7 small ones, in about 30 seconds. The first comparison differed in
    one thing: a block's place begins at the end of the line before
    it, and with `sync` straight after the sign. `offside.indent_from`
    is for that.
  - *The engine reads itself.* `engine.alg`, `analysis.alg`,
    `grammar.alg` and `allegretto.alg` are among the 165: the engine
    reads its own text into the tree the bootstrap gives it.
  - *Where the two readers are known to differ, outside the corpus.*
    The engine reads a little more: a word or a sign reads the space
    after it, so `x` on one line and `= 1` on a deeper one is read
    where the bootstrap wants them on one line. The bootstrap parses
    `and`, `or` and `0b101` and then refuses them; the engine does not
    read them. A line that holds only a comment has no column here;
    in the bootstrap its column can end a block. A tab is one column
    here, as ruled, and up to four there.
  - *Places.* A line was counted from the beginning of the text for
    every place: the first comparison took six times the steps it
    takes now. The engine keeps the positions at which lines begin,
    made once for a text when a line is first asked for, and finds a
    line by halving.
  - *Speed, with the whole grammar.* The 252 lines of the speed test:
    3,954,627 steps and about 13 seconds, where `flat.alg` takes
    2,426,852 and 8. The target of 10 seconds is missed. The plan says
    it stops for a ruling where the target is missed; this is that
    stop. What was measured: the guard on a body costs 7 to 11 percent
    of the steps, and the functions of the forms 6 percent, so most of
    the difference is the grammar itself: nine kinds of line, each
    tried from a name, and space that reads the state at every word.
    What may help, none of it built: the four text primitives, once an
    Allegretto text can name them; one reading shared by a body's
    block and its guard; rules remembered under a state; a faster
    kernel.
  - *Deliberate faults*: 18 made in the grammar, the line table and
    the row's ending, judged by the comparison with the bootstrap and
    the grammar's own tests. 17 caught at first; the one missed, hex
    digits in small letters, has a test now.
  - *The engine's tests in under a minute* is missed too: the two test
    files take about 45 and 30 seconds.
- **2026-11-28 — the acceptance stream's findings on `Kernel.check`**
  (the review session), carried by the maintainer in a note of
  2026-11-23. The maintainer ruled on PR #316 meanwhile: speed work is
  held to what later chunks will not undo and what makes their tests
  run faster; E7 is two chunks; the three layouts the engine reads and
  the bootstrap refuses are Allegretto; the target of a minute is for
  the library modules' own tests, and the comparison of the corpus is a
  command with a budget of its own; the acceptance stream adds the six
  names to its emitter.
  - *Finding i, a fault, fixed.* Ahead of what is done, a function
    being opened was not opened again, whatever it was given, so a
    claim through a function that calls itself was left waiting and a
    false one was not found. That rule is for evaluation ahead inside
    a run, which has no budget of its own. A check has one, and must
    find what a run finds. Under a check a call now stays a call only
    under a condition the check could not decide. A program that runs
    for ever by design then uses up a check's budget, as it would a
    run's; a loop whose end rests on an effect's answer does not, since
    the answer is unknown and the call is under an undecided condition.
  - *Finding ii, a fault, fixed.* A check's count of claims waiting was
    left in the kernel. It is put back to what it was when the check
    ends.
  - *Finding iii, a fault, fixed.* A function written as an argument or
    as an entry was handed on as it was written and never met. It is
    now gone over as every function met is.
  - *Finding iv, open.* A check goes over the function it was handed
    with its parameters unknown, as it does every function. So what a
    host handed for a capability is not there the second time, and "not
    needed" reads as "not yet given". Proposed: the function at the
    head of the expression a check is handed is the one function not
    gone over again; the host has said what each of its parameters is.
    That is an exception to the ruling that an opened function is
    checked again with its parameters unknown, so it is the
    maintainer's to rule.
  - *The count of two.* A claim at a module's top level is counted
    twice under a check for the same reason, and the proposal for
    finding iv ends that. A claim inside a function that is called is
    still counted for the call and again for the function gone over
    with its parameter unknown, where it may wait though every call
    made decides it. A record cannot tell the two apart. Proposed: a
    record counts apart what was found with a function's parameters
    unknown.
  - *The three other asks.* `createKernelOf(variant)` is built, in
    `next/kernel/create.ts`. Whether a host can tell what a binding is
    without evaluating it: not today; a read of a function's count of
    parameters, for a name a block binds to a function as written, is
    proposed. Another name for the method `check`: `speculate` is
    proposed.
  - *Deliberate faults*: 5 made in each variant's fix. 4 caught in
    each; the fifth, the counts not put back after a check, changes
    nothing a test could be made to see, and the line is kept.
- **2026-11-29 — a check as an ordinary evaluation** (the review
  session). The maintainer went through the asks of PR #317 in three
  rounds and ruled.
  - *What the maintainer saw.* A check has two purposes that had been
    built as one. The first is the program as written: every path a
    run can take, with the arguments given. The second is a broader
    analysis: functions for every argument, and what nothing calls or
    reads. In Allegretto the second mostly leaves claims waiting, and
    tests decide them; in the standard language it is where most
    claims are decided. So it is a choice, down to the module and the
    function, and the kernel is not where a project's choices are.
  - *Ruled.* (1) The kernel's `evaluate` takes two things asked
    together, to perform nothing and to take both branches; (2) its
    result lists what it left untouched, and the caller evaluates what
    it chooses, which the maintainer preferred to a hook that answers
    back; (3) the choice is made in the phase; (4) the kernel has no
    default that differs by language; (5) a binding nothing reads is
    told, skipped unless chosen; (6) `check` is retired once the
    acceptance stream's launcher has moved; (7) this before the speed
    work. The proposals of PR #317 to leave out the function a check is
    handed, and to count apart what was found in general, are
    withdrawn: neither is needed.
  - *Built, on both variants.* `Limits.speculative`. `Result.untouched`:
    a function with its count of parameters and whether a call opened
    it; a binding, an argument, an entry; each with a handle to
    evaluate and its place. A function for every argument is a call of
    it with unfilled cells, which a host could already write. `check`
    is the same code, with all of it gone into.
  - *Nothing stays.* What a speculative evaluation leaves waiting is
    dropped, as for finding ii. And a module's instance: the kernel
    makes one for each set of arguments, so a run after a speculative
    evaluation of a module with the same arguments found the instance
    already evaluated and evaluated nothing. Instances made ahead are
    dropped when the evaluation ends. This held for `check` too, and is
    fixed for both.
  - *What is one function.* A function is closed anew wherever it is
    named, and copied for each call of a function it is written in. The
    list has it once, and called where any of those was: the kernel
    keeps which function as written each came from.
  - *What is not listed.* What is left of `then`, `also` and `first`
    where the first part is not yet known: it was looked at ahead
    already, and evaluating it again would count its claims twice.
  - *The four findings.* i, ii and iii are fixed in PR #317. iv and
    the count of two do not arise for a speculative evaluation: the
    function it is handed is not gone over a second time. They remain
    for `check` until it is retired.
  - *Deliberate faults*: 10 made in each variant and 2 in the shared
    part. 8 caught at first in each variant; the 2 missed showed
    missing tests, a function listed once and a binding that was read,
    which are added. Of the 2 in the shared part, one is caught now;
    the other was a line that did nothing, and is removed.
- **2026-11-29 — the speed work the maintainer asked for before E7's
  second part** (the review session). Ruled on PR #316: only what
  later chunks will not undo, and what makes their tests run faster;
  not days.
  - *How this session verifies*, which was the largest share of the
    waiting. The reference kernel is run only when a file of the
    kernel changes: it leaves out every test that runs an Allegretto
    module, so it says nothing about the engine. Deliberate faults are
    run several at a time on copies. No change to the tree.
  - *One launch for all texts.* `next/ext/readers.ts` handed the engine
    one text for each launch, and a launch spent about 85,000 steps on
    starting: a fifth of the time for 167 texts, most of them short.
    It now hands all the texts as one input; the grammar is prepared
    once. 180 texts take 105,563,911 steps, where 167 took 116,209,098.
    The suite's part takes about 15 seconds, where it took 30. The
    whole comparison still takes about seven minutes on the day
    measured: the time for a step was a tenth higher that day, and one
    kernel that holds every result spends more on memory.
  - *The kernel's host code: nothing found.* A profile of the engine
    reading with the whole grammar: putting arguments in place of
    parameters 15 percent, the host's collector 12, tying names 9, the
    record of what a result rests on 6. Four changes were tried
    together: no record of shared parts where a function's body shares
    none; no array made where no argument changes; the last record a
    collector was handed, remembered; a function's parameters bound
    with no pairs made. The time for the processor over four runs each
    way was 9.5 to 10.7 seconds before and 10.1 to 10.6 after. Nothing
    that could be measured, so all four are taken out again. What
    costs is how the kernel evaluates a call: it copies the function's
    body for each one. That is the kernel's later track, and not a
    small change.
  - *The text primitives* wait on the acceptance stream, which the
    maintainer asked to add the six names. They are the one large gain
    in sight for the engine's steps: reading a byte is its busiest
    function.
  - *Recorded with this*: the three layouts the engine reads and the
    bootstrap refuses are Allegretto; the target of a minute is for
    the library modules' own tests, about 45 seconds today, and the
    comparison of the corpus is a command with no place in the suite.
- **2026-11-29 — chunk E7, second part: what a tree means** (the
  review session). `next/ext/lib/meaning.alg`, about 420 lines of
  Allegretto, is the bootstrap emitter's rules: `module_of(tree, given)`
  gives `{description, declares, keys}`, or the findings.
  - *Compared by identity.* `next/ext/modules.ts` reads each text with
    the engine, hands the tree to the rules, has the kernel build the
    function from the description, and compares the module's identity
    with the one the bootstrap's driver gives. Every `.alg` under
    `next/`: 182 texts, 172 the same identity, 10 refused by both, none
    different; 120,236,989 steps, about nine minutes. The 172 hold the
    engine's own modules and `meaning.alg` itself.
  - *Places are compared beside it.* A place is no part of a module's
    identity, which a deliberate fault showed: rules that wrote no
    place gave every identity right. So the places of each module's
    parts are compared too, the bootstrap's counted again in bytes.
  - *What the rules are handed.* The names and hashes of the shipped
    primitives; the declarations and identity of each imported module,
    which the bootstrap's driver emits first; and the tree of the
    functions Allegretto writes for itself, read by the engine from the
    acceptance stream's text. A loader in Allegretto is E9.
  - *One form more in a description: `keyed`.* A structure's entry
    keyed by a module's key had no written form: a description's own
    keys are symbols, and Allegretto makes no structure keyed by a
    structure. Such an entry is written with no key, as a structure of
    the form `keyed` with a `key` and a `value`; `build` reads it and `describe`
    writes it, where `describe` threw for a parameter. Built ahead of
    its ruling, which the PR asks for: the comparison could not pass
    without it. The inventory's entry "A description is plain data in a
    fixed set of forms" still says thirteen forms until it is ruled.
  - *A fault found in the kernel.* `describe` quoted a symbol that keys
    an entry, so a structure with a named entry, described and built
    again, was another structure and its module had another identity.
    A description now keeps the symbol. Two tests hold both, on both
    kernel variants.
  - *Refusals.* The emitter's findings have the bootstrap's words: a
    name bound nowhere or twice, a block with no statement, an import
    that does not fit. What the bootstrap's reader refuses after it has
    parsed is ported, in its words: a header line or `export` in a
    block, and a statement above `x <- e` that needs `x`, itself or
    through a binding or an import. Three forms the bootstrap names in
    a refusal of its own (`and`, `or`, a number in binary) the engine
    does not read, and says where it stopped. `use` the engine reads
    and the rules refuse, until E8.
  - *Faults.* 34 deliberate faults in the rules, four at a time on
    copies, with an unchanged copy as control. 27 failed a test at
    once. 7 passed: four in forms the suite's part did not hold, one in
    places, two in the ported refusals. A text or a case was added for
    each, and all 34 fail now.
  - *The suite* compares 24 texts of the corpus and 26 small texts, in
    about 25 seconds; `ALLEGRO_MODULES=all` or the command compares
    everything. 1,089 tests pass on the machine kernel; the reference
    kernel, run since a file of the kernel changed, passes 999 and
    leaves out 89 that run an Allegretto module.
- **2026-11-30 — rulings on PR #322 (chunk E7, second part)** (the
  review session). All four asks confirmed.
  - The form `keyed` is a form of description. The inventory's entry
    "A description is plain data in a fixed set of forms" is reworded:
    fourteen forms, and a symbol that keys an entry is written as it
    is.
  - Until the loader of E9 the meaning rules are handed the shipped
    primitives' names and hashes, each imported module's declarations
    and identity, and the tree of Allegretto's own functions.
  - `and`, `or` and a number in binary keep the engine's refusal, which
    says where the reading stopped; `use` is refused by the rules until
    E8.
- **2026-12-01 — rulings on the proposal for chunk E8** (the review
  session). The proposal was put in the session and no PR; the
  maintainer ruled each ask.
  - *What a notation is.* Six mechanisms were weighed (the inventory's
    entry "A grammar change reaches to the end of its block" lists
    them). Ruled: `use` takes a value by its path, `use ratio.fractions`,
    and brings no bindings; a module exports as many notations as it
    likes. A declaration form in the module may be added later, and
    with it the question whether `use` takes `with` and `without`
    again.
  - *`changing`.* `use m.a changing rule, rule` names the rules a
    notation may do more to than add.
  - *`use` in a block*, as the way to give a notation a scope.
  - *The right to change the grammar* is held by the grammar a reading
    begins with, for now; a capability of the launcher may take its
    place later.
  - *How a notation's part reads its module.* The hidden second
    binding. A finding where the text binds the module's name again
    was proposed and not taken: a local binding may hide one from a
    scope around it, here as everywhere. The using text need not
    import the notation's module.
  - *Until the loader of E9*, the reader is handed the texts by name.
- **2026-12-01 — chunk E8, first part: a text that changes its
  grammar** (the review session).
  - *Lines read in turns.* `grammar.turns(rule, item, between, asks)`
    is a repetition whose lines may ask for a change. The engine hands
    what a line asks to whoever began the reading
    (`engine.parses_with`), and reads the lines after it in the
    prepared grammar it is given back. A result not yet tried further
    carries the context its next line is read in, so the change ends
    where the lines end and nothing outside them sees it. A text with
    no such line pays one call for each line: Allegretto's whole
    grammar reads 266 lines in 4,183,662 steps, under the test's
    4,300,000.
  - *The only reading so far.* A line that asks is claimed to be the
    one reading of the line that ends where it ends. A reading that
    ends elsewhere has read another text and goes on in the grammar as
    it was. So a line that asks must end at one place: Allegretto's
    `use` line guards each of its repetitions.
  - *A change is made when its line is read*, also on the last line: a
    `use` that is refused refuses the text wherever it stands.
  - *The reader*, `next/ext/lib/reader.alg`. At `use m.a` it reads the
    text of `m` with the engine (which may use notations in turn),
    has the meaning rules write its function, builds it with the
    kernel's `build`, and applies it with every capability and input
    withheld. `m.a` of that is the notation. A module that uses
    itself is refused. Two limits, both the loader's to lift: a module
    with a key cannot be used, since only the kernel makes a key; and
    the engine's own modules that a used text imports are handed over
    as the reader holds them, not read again.
  - *The meaning rules.* A node `from` reads the notation's module
    through a binding named `use m`, which no text can write, in a
    block around the module's own. The module is declared as an
    import is. `meaning.needed(tree)` names what a text needs emitted
    first.
  - *The runner*, `next/ext/run.ts`: the acceptance stream's runner
    reads with the bootstrap, which refuses `use`. This one stands in
    for the loader: texts by name, each needed module emitted first.
  - *Allegretto's grammar.* Its lines are the rule `lines`, its row of
    signs the rule `operators`, and the rules a notation may name are
    listed at the head of `allegretto.alg`.
  - *A consequence the maintainer is asked about.* "A notation a text
    uses can only add" forbids adding to a rule that a rule in force
    tests cannot be read. In Allegretto the body of a binding is an
    expression only where no block begins there, and a block reaches
    every rule. So every notation that adds to a rule Allegretto has
    needs that rule after `changing`.
  - *The kernel's names.* The acceptance stream added `specialize` and
    `sample` to the names a text may write, and the four text
    primitives to those shipped. The meaning rules' list had to be
    given the two by hand: two corpus texts differed until it was. The
    list should be handed to the rules as the shipped primitives are.
  - *Compared again*, since the grammar was regrouped: the two readers
    give the same tree for 198 of 200 texts and both refuse 2; the two
    emitters give the same module, by identity and places, for 190 and
    both refuse 10.
  - *Cost.* A text of three lines takes 43,811 steps; with a `use` of
    a notation from a module of ten lines, 601,209.
  - *Faults.* 28 deliberate faults in the engine, the analysis, the
    changes, the meaning rules, the reader and the grammar, three at a
    time on copies with a control. 23 failed a test at once; a test
    was added for each of 4 more; the last showed a step in the engine
    that did nothing, which is taken out. The harness had scored a run
    that never ended as a pass; it now scores it as a failure.
  - *Not in this part*: the named parts of the parser's state, ruled
    for E8 on PR #314. Until then a notation brings no terminal that
    reads or changes the state, as before.
- **2026-12-02 — rulings on PR #324 (chunk E8, first part)** (the
  review session). The term `turns` is ratified.
  - *`changing` nearly everywhere.* Ruled: the text is checked and not
    the grammar. After a `use`, each line is also read in the grammar
    before it, and a different tree is refused. Adding then needs no
    `changing`. Built in E8's second part; until then `changing` is
    needed as built. The inventory's entry "A notation a text uses can
    only add" has the discussion and the example.
  - *The hidden binding*: no import needed; a module is a dependency
    only where a part of the tree reads it; the binding is the module
    as `import` with no list gives it. Confirmed.
  - *E8 in two parts.* Confirmed. The second part: the comparison of
    lines above, and the named parts of the parser's state.
  - *Rivals.* A rival of a line that asks for a change ends at the same
    byte. `use` is a reserved word, added with this ruling to the same
    PR. `capability`, `input` and `key` are raised with the acceptance
    stream.
  - *Until the loader*: a module with a key cannot be used, and the
    engine's own modules are handed over as the reader holds them.
    Confirmed.
- **2026-12-03 — the kernel's call `check` removed; no environment
  read** (the review session). The acceptance stream reported that it
  uses neither `Kernel.check` nor `ALLEGRO_KERNEL` any more, and the
  maintainer asked for this before E8's second part.
  - *`check`* is gone from the interface and from both variants, with
    the going-over of what was left untouched that only it did. The
    interface's version stays 2: the launcher asks for 2, and nothing
    it calls has changed.
  - *The tests.* Nine tests called it. They now call a helper in the
    test file that does what a caller does: a speculative evaluation,
    then one of each thing the result lists as untouched, a function
    with a cell for each parameter, until nothing is left. Every
    condition they held holds, but one: that a host that listens is
    told of a refutation found in a function nothing calls. That
    function is now evaluated by itself, and the refutation is that
    evaluation's own result; there is no part to tell of. A new test
    holds what remains true: a refuted branch of a conditional is told.
  - *The variant.* `next/kernel/create.ts` read `ALLEGRO_KERNEL`.
    `useVariant(name)` now sets the variant `createKernel` gives, in
    the process, as the acceptance stream's helper does for its side.
    `next/kernel/reference.test.ts` calls it and loads the kernel's
    tests. Its first test held that the kernel followed the variable;
    it now holds the same of `useVariant`, and that the variable is
    not read.
  - *The engine's tests* no longer carry a skip for the reference
    kernel: nothing loads them on it.
  - *How the reference is run now*: `next/kernel/reference.test.ts` is
    among the tests of `npm run test:next`, for the kernel's own; `npm
    run test:next:reference` runs the acceptance stream's. 1,175 tests
    pass, and 535 on the reference.
  - *Ruled on PR #325, 2026-12-03*: the condition that no longer
    holds is accepted as described above, and the interface's version
    stays 2 where a call is removed and nothing its callers use
    changes.
- **2026-12-03 — chunk E8, second part, first half: the text is
  checked, and not the grammar** (the review session). Built as ruled
  on PR #324. The named parts of the parser's state are the other
  half, in a PR of their own: the two share no code.
  - *The rule.* A change may ask that the lines after it be compared
    (`beside`). The engine then reads each such line in the context
    before the change as well. Each reading the line had there must
    still be among its readings to the same end; where the line is
    read to that end and none is alike, the text is refused, with the
    place and both readings in outline.
  - *Two things the rule lets by, on purpose.* A reading the notation
    adds beside one the line keeps: if both live, the text reads two
    ways and is refused at its end, as ever. And the comparison is
    with the grammar before the last `use` only.
  - *One thing it counts that could be let by.* A reading of a part of
    a line is compared like any other, though it may be one that dies
    at the next byte. A first version refused wherever any reading to
    the same end differed, and refused a text for such a part; the
    rule above is what came of it.
  - *Alike.* Two values are alike where they are the same bits or
    symbol, or structures with the same keys in order and entries
    alike. An entry keyed `at`, a place, is left out: two readings of
    the same bytes that are alike in all else have the same places,
    and working the places out was a fifth of the cost.
  - *The reader.* A `use` with no `changing` asks for the comparison,
    and is checked on the grammar by `change.used_compared`, which
    lets adding to a rule under a negative test by. A `use` with
    `changing` is as it was: checked on the grammar by `change.used`,
    and its lines not compared.
  - *The example of the ruling* is a test: a sign `+` before an
    operand turns `1` and `+ 2` on two lines from 3 into 2. With
    `use plus.signs` the text is refused, and the refusal shows the
    sum and the block. With `changing prefixed` it runs and gives 2.
  - *Cost.* Forty lines take 671,733 steps. After a `use` with
    `changing` they take 1,223,212, of which about 550,000 are the
    `use` itself. After a `use` with none they take 1,969,368: the
    lines cost about twice.
  - *Assertions changed*, each with a comment: the test that held
    `use ratio.fractions` refused with no `changing` is replaced by
    three tests of the new rule; and the tests that wrote `changing`
    for a notation that only adds no longer write it.
  - *Faults.* 12 deliberate faults. 10 failed a test at once; a test
    was added for each of the other 2, which were in what counts as
    alike.
- **2026-12-03 — rulings on PR #326, and two notes** (the review
  session). All asks confirmed; the terms `beside` and `alike` are
  ratified.
  - The rule as built stands: each reading a line had must still be
    among its readings. A reading a notation adds beside one that stays
    is refused at the end of the text, as two readings. How well that
    tells the author the cause, and how a notation reserves a word, go
    to the backlog: B-204 (a notation's form that reads what a form in
    force reads) and B-205 (how a notation reserves a word).
  - A reading of a part of a line stays compared, until a case comes
    up.
  - `changing` is to be understood as precedence: with it the
    notation's rules win over those of before; without it a line both
    read otherwise is refused.
  - E8's second part is two PRs. Before the second, the named parts of
    the parser's state, a chunk of its own: worked examples for every
    rule of the parser, each one run by the suite.
  - *A note on speed, for after the parser plan.* The maintainer: the
    engine keeps several partial readings until they die or meet, which
    is slow where there are often several; lookahead or abstract parse
    states will be wanted, and the analysis either needs also finds
    where a grammar is ambiguous. The review session's answer.
    Lookahead can be added step by step, in the way the engine already
    works: the analysis writes a fact on the prepared grammar and the
    engine obeys it, as with the first byte of each alternative today.
    The first steps would be a repetition that keeps only its longest
    result where what follows cannot begin as an item does, a test of
    more than one byte, and rules proved to have one result. Abstract
    states are another way of running a grammar and do not grow out of
    this engine form by form; they can come in beside it, for a part
    of a grammar as one terminal, or as a second engine over the same
    grammar value. Whatever is worked out ahead is worked out again at
    each `use`; a terminal is a function and may leave what it begins
    with unknown; and nothing may be dropped that is not proved dead,
    or an ambiguity is hidden. To begin with: a count of results for
    each form on real texts, and the measure of E10's specialization.
- **2026-12-04 — worked examples for every rule of the parser** (the
  review session). The maintainer, on PR #326: "We need solid examples
  for all parser rules to enable sound reasoning." A chunk of its own,
  before the named parts of the parser's state.
  - *What an example is.* It names the decision it shows, gives a small
    grammar in a comment and as a value, a text, and a claim of what
    the engine reads. The suite runs every claim, so an example cannot
    drift from the engine.
  - *Where.* Five modules of `next/ext/lib/`, `examples_forms`,
    `examples_rows`, `examples_layout`, `examples_changes` and
    `examples_turns`, 92 claims in all, each module under a second.
    And `next/ext/examples/`: seven programs that use a notation and
    the three modules they use, written to be read, each program
    stating what it writes or why it is refused;
    `next/ext/examples.test.ts` runs them. `next/ext/examples.md` is
    the index, in reading order, with a table from decision to example.
  - *The inventory.* Sixteen entries of the chapters "Parsing",
    "Changing the grammar" and "The parser engine" have a line `Worked
    example` that names theirs.
  - *The modules' own tests stay.* They hold every case; the examples
    hold one clear case for each rule, with its explanation.
  - *Found on the way.* `next/ext/readers.ts` reads every text in one
    launch, and a text with `use` ended it refuted, so every text after
    it was told as not read. Each text is now read inside an attempt.
    And the modules of `next/ext/examples/` import the engine's own
    modules, which the bootstrap looks for beside them and does not
    find: the two comparisons with the bootstrap count those texts as
    refused by both. Where a module is found is the loader's, E9.
  - No deliberate faults: the chunk adds examples and one attempt in a
    command, and no rule.
  - *Ruled on PR #327, 2026-12-04*: the shape of an example and the
    place of the `use` examples, `next/ext/examples/`, are confirmed.
    The maintainer reads the examples as the engine's rules are
    discussed, and says where one does not carry its rule.
- **2026-12-04 — chunk E8, second part, second half: the parser's
  state has parts by name** (the review session). Built as ruled on
  PR #314.
  - *The state.* It was one bits value. It is a structure of parts by
    name, each a bits value. `grammar.with_part(g, name, begun)` adds
    one and replaces `with_state`. `grammar.stepper` takes the name of
    the part its function is handed and gives back. `grammar.with_space`
    takes the name of the part the space function reads, or none. The
    engine hands a terminal its part and puts back what it gives.
  - *Layout.* The offside terminals keep the columns of the blocks in
    the part `layout`, `offside.part`.
  - *A notation's own state.* `change.part(name, begun)` adds a part. A
    terminal a notation brings that keeps a state must keep it in a
    part the same notation adds; any other part is a breach, as any
    state was before. Two changes that add one part conflict, and so
    does a part the grammar has.
  - *At a `use`.* A part the changed grammar has and the running state
    has not begins where the change is made. As first built it stayed
    in the state after the block ended; by the ruling below it ends
    with the block.
  - *Assertions changed*, each with a comment: the grammar module's
    claims that held a state of 7 hold it of a part; the refusal "reads
    or changes the state" names the part, and is no breach where the
    notation adds the part.
  - *Cost.* On the text the speed test read on main, the flat grammar
    takes the same 2,558,315 steps, and Allegretto's whole grammar
    4,190,731 where it took 4,186,208.
  - *The speed test failed, and the maintainer was asked.* Its two
    limits are on steps for reading three of the engine's own modules,
    and those modules have grown by 775 bytes with this chunk and the
    two before. 2,633,792 steps against 2,600,000, and 4,314,685
    against 4,300,000. For each byte the engine takes fewer steps than
    on main. The limits are not changed here.
  - *Compared again*, since the state is under every text: the two
    readers give the same tree for 206 of 215 texts and both refuse 9;
    the two emitters give the same module for 195 and both refuse 20,
    ten of them the texts of `next/ext/examples/`.
  - *Faults.* 12 deliberate faults, 12 failed a test at once.
  - *Examples* of `next/ext/lib/examples_layout.test.alg` and
    `examples_turns.test.alg` are brought up to the parts.
  - *Ruled on PR #328, 2026-12-04, and built on the same branch.*
    The speed test reads a fixed text, `next/ext/speed-text.txt`, the
    three modules as they were on main that day, and its limits stay:
    2,558,315 steps against 2,600,000, and 4,209,044 against 4,300,000.
    A part of the state is scoped to the block its `use` is in: it
    ends with the block, and a later block that uses the notation
    begins it anew. A wider scope, that shares between uses, may be
    wanted one day and is left. `with_state` is gone. The term `part`
    is ratified.
- **2026-12-05 — rulings on the proposal for chunk E9** (the review
  session). Put in the session, as E8's was.
  - Making a module is a capability, `modules`, and no primitive any
    code may call: making changes the kernel.
  - Reading a text is the capability `files`, with one part, `read`.
  - A module is found beside the text that names it, then among the
    platform's modules.
  - The platform's modules are handed to the loader already made. A
    text of the program's own hides one of the same name.
  - *One ruling had to be taken again.* A capability's part is a
    primitive function, and "a primitive function takes data and
    returns data" ("Host code reaches a program only as primitive
    functions"). A module is a function, so `modules.make` could not
    hand it back. The review session had not checked the rule before
    proposing, and first built an exception to it as a prototype,
    which is taken out. Ruled: `make` answers with the module's
    identity, and a kernel primitive, `made(identity)`, gives the
    module made under an identity. The maintainer: "a low risk
    solution that we can adapt if we need."
- **2026-12-05 — chunk E9: the module loader, written in Allegretto**
  (the review session).
  - *The loader*, `next/ext/lib/loader.alg`, about 150 lines.
    `load(file, given)` gives `{module, identity, declares}` or the
    findings. For a text it reads through `files`, has the reader read
    it in turns, loads each module the text needs, has the meaning
    rules write the function, builds it with the kernel's `build`, has
    `modules.make` make the module, and takes it with `made`. What is
    loaded is carried along, so a text two texts import is read once.
    A circle is refused with its files. A finding names its file, and
    the line and column where it has one.
  - *Who keeps identity.* The kernel alone: it hashes a module's
    content and what it declares, makes the keys, keeps the modules by
    identity, and supplies imports from that. The loader carries the
    text of an identity from one module into the declarations of the
    next. The capability's host code passes things through.
  - *The kernel.* One primitive, `made`, on both variants. It makes
    nothing: it gives the module recorded under an identity, or a
    refutation. The acceptance stream's test of what the emitter can
    write marks it as work for the emitter, as it is built to.
  - *The capabilities*, `next/ext/capabilities.ts`, as host code.
    `files.read` takes any reader of the shape the acceptance stream's
    bounded reader has.
  - *The reader* asks a function it is handed for the notation a `use`
    names; the loader gives that function. A used module is loaded
    like any other and instantiated with everything it declares
    withheld. The two limits of E8 are gone: a used module may have a
    key, and the engine's own modules are the platform's, found as any
    platform module is.
  - *The meaning rules* are handed the kernel's names a text may
    write, from the acceptance stream's list.
  - *The runner*, `next/ext/run.ts`, is what a launcher is to the
    loader: it makes the kernel and the two capabilities, hands over
    the platform's modules, and applies what the loader gives.
  - *Assertions changed*, each with a comment. Findings name the file,
    `main.alg`, where they named the text, `main`. A module found
    nowhere and a circle are worded by the loader. The test that held
    a module with a key could not be used holds that it can.
  - *Left as it is.* A module a `use` line loads is read again where
    the text also needs it when it runs: the reader cannot yet hand on
    what it loaded. The kernel makes the same module of the same text.
  - *The examples* of `next/ext/examples/` are loaded from their files,
    their modules found beside them and the engine's among the
    platform's.
  - *Compared.* A program of two files loaded by the loader is the
    bootstrap's module by identity. The two emitters give the same
    module for 196 of 216 texts and both refuse 20; the loader's own
    text is among the 196.
  - *Faults.* 12 deliberate faults in the loader, three at a time on
    copies with a control. All 12 failed a test at once, one of them
    by never ending. A test was sharpened first: the kernel makes one
    module of a text read twice, so that a text is read once is held
    by counting what `files` is asked for.
  - *Ruled on PR #329, 2026-12-05*: findings name the file; a module a
    `use` line loads may be read a second time, until it shows in a
    measure; the term `made` is ratified.
- **2026-12-06 — rulings on the proposal for chunk E10** (the review
  session). Measured before it was put: what the row asks cannot all be
  built.
  - *Specializing is taken out of E10.* `specialize` on the engine with
    Allegretto's whole grammar, the text unknown, was given 30,000,000
    steps, 82 seconds, and answered with a failure. On three grammars
    of a rule or two it saves 7 to 22 of every 100 steps. The
    maintainer: "We need a separate chunk on making PE and
    specialization more sophisticated." Filed as B-206 (a specializer
    that ends on the engine) and as chunk K16 (partial evaluation and
    specialization that end on real programs) of §5.
  - *Built* is the platform's modules as saved programs, one record
    each, written by a function that saves what the kernel holds.
  - *The records are in no repository.* A command builds them, a
    launcher builds them on first use, and they are kept beside the
    project.
  - *The engine reads itself* where the loader, started from records,
    loads its own texts and each module it makes is the one it was
    started from, by identity. A command, since it takes minutes; the
    suite does it for small modules.
  - *The text primitives* are taken now. The review session had called
    them the largest gain in sight; a first measure gave 4 of every
    100 steps, and said so.
- **2026-12-06 — chunk E10: the engine shipped built** (the review
  session).
  - *The saver*, `next/ext/save.ts`. It has the kernel describe a
    function under the inspection right and writes each form of the
    description as one node of a record. It is in `next/ext/` and
    changes nothing of the data form, whose file is a contract between
    the streams. What cannot be built again, a capability or a part of
    another module, is not saved.
  - *The records*, `next/ext/built.ts`. Kept under `dist/next-built/`,
    which is not committed, in a file named by a hash of the platform's
    texts: a change to any text is another file. Where there is none,
    the bootstrap's driver makes the records, in about a second, and
    they are written.
  - *The runner* starts from the records: it loads each, checks it is
    the module it says it is, and instantiates the loader with its two
    capabilities. The small module in Allegretto that stood between
    the runner and the loader is gone; the runner reads what the
    loader gives through the kernel's interface.
  - *The engine builds the platform*, `next/ext/build.ts`. One loading
    of a text that imports every module of the platform, each read
    from its own text by the engine, each saved as `modules.make` is
    handed it. Fourteen modules, each the module the loader was
    started from by identity, each record loaded again in a kernel of
    its own the same module: 74,133,419 steps, 337 seconds. The
    records are then the platform's, made by the engine.
  - *And again, from its own records.* Started from the records the
    engine made, with the bootstrap no part of it, the same command
    gives the same fourteen modules in the same 74,133,419 steps.
  - *Speed.* The terminals of `grammar.alg`, and Allegretto's own for
    space, comments, names and numbers, read with `text.byte`,
    `text.span`, `text.starts` and `text.until`. The fixed text: 2,088,216
    steps where it took 2,558,315 with the flat grammar, 18 of every
    100 fewer; 3,563,450 where it took 4,209,044 with the whole
    grammar, 15 fewer. Most of it came from Allegretto's own
    terminals, and not from the grammar module's, which the first
    measure had tried alone. The test's limits are lowered to
    2,200,000 and 3,750,000. Starting from records takes about 0.3
    seconds where the bootstrap takes 1.3 to make them.
  - *Compared again*, since every terminal changed: the two readers
    give the same tree for 207 of 216 texts and both refuse 9; the two
    emitters give the same module for 196 and both refuse 20.
  - *Faults.* Seven deliberate faults in the saver, one at a time;
    all seven failed a test.
  - *Not here.* The bootstrap still makes the first records, and the
    acceptance stream's launcher still loads through its driver: both
    are E11's.
  - *Ruled on PR #330, 2026-12-06*: the chunk K16 (partial evaluation
    and specialization that end on real programs) and B-206 (a
    specializer that ends on the engine) stand as filed; the speed
    test's lowered limits stand; the saver stays in `next/ext/`.
- **2026-12-07 — chunk K16: the diagnosis** (the review session).
  K16 (partial evaluation and specialization that end on real
  programs) opens with what `specialize` does today, before any
  design. Ruled on the proposal: specialization only, the machine
  kernel first, well-defined cases with near-term value.
  - *Two faults.* A call to a function being opened is never opened,
    so a known argument of a function that calls itself is not used. What is left
    of an argument is evaluated again at each use, each time a level
    further; where a function calls itself from several places the
    levels multiply and the specializer does not end.
  - *The cases.* `next/ext/specialize.test.ts`: five tests hold what
    works, six are marked to-do and fail today. The smallest case that
    does not end is the terminal that begins a module in
    `next/ext/lib/flat.alg`, held without the engine.
  - *The record.*
    `docs/records/book-pass/k16-specializer-diagnosis.md`, with the
    measures. No kernel file changed.
  - *Ruled on PR #332, 2026-12-07*: the two faults are the scope of
    the design; the thresholds of the to-do tests are placeholders
    and promise no speed; the term "parts left" is ratified. The
    cases are basic and none needs a deeper look before the design.
- **2026-12-07 — rulings on the design for chunk K16** (the review
  session). K16 (partial evaluation and specialization that end on
  real programs) is built in two steps, a PR each. The description
  forms stay as they are; forms that would let more be optimized, and
  one model for descriptions and expressions, are for later.
  - *Step A, ending.* Rule A1: what the specializer left is **final**,
    not evaluated again in that specialization. Rule A2: an unknown
    argument used more than once is held once, as a function applied
    to it; a structure whose shape is known is not held whole. Equal
    expressions are not joined: that is optimization, not
    specialization. After step A the engine over Allegretto's whole
    grammar is measured and reported.
  - *Step B, gain.* Rule B1: a **copy** per function as written and
    known arguments; a call with the same known arguments goes to the
    same copy; a copy with nothing known is the function as written.
    Rule B2: under an undecided condition a known argument stays
    known only if it is a part of a value known when the
    specialization began, or equals the open copy's; otherwise it
    becomes unknown. The engine walks a rule's items as a **chain**,
    `{h, t}`, made when the grammar is prepared, so that each step is
    a part of the grammar.
  - *The budget.* All or nothing: a specialization that does not fit
    its budget answers "limit". `x => power(x, 1000)` is a measured
    case of step B.
  - *New cases for step B.* `match` over a known pattern walked by
    its parts, to pass; the same walked by index, left to-do as the
    stated limit of rule B2.
  - *The reference kernel* keeps its present `specialize`. The two
    kernels agree on what the function made answers, not on its
    shape.
  - *The host stack.* A run of an expression nested about a thousand
    deep in its own arguments answers "limit" with its budget
    unspent: the machine evaluates a primitive's arguments, and ties
    a body's names, on the host stack. A function calling itself is
    not affected. Ruled: the order is step A, then a kernel chunk
    that takes nested expressions off the host stack, then step B;
    the reference kernel is checked and mended in that chunk; the
    cause is removed and no new answer is added.
- **2026-12-07 — chunk K16, step A: the specializer ends** (the
  review session). K16 (partial evaluation and specialization that
  end on real programs), the machine kernel only.
  - *Rule A1, built.* What the specializer left of a value is final
    for that specialization. `next/kernel/machine.ts` keeps the set
    of such values while a function is specialized.
  - *Rule A2, found built.* A value used more than once was already
    bound once in a block around the body made (`asBody` in
    `next/kernel/core.ts`, since 2026-11-21). The copies the
    diagnosis counted came from the fault A1 mends. Nothing was added
    for A2.
  - *A second fault, found and mended.* A value of the program around
    the function, not yet worked out when the function was
    specialized, was written out in the body made and worked out at
    every call: the engine specialized before its first reading took
    95,213 steps for a text the engine reads in 6,197. Such a value
    now stays itself in the body. It is told by its age: every such
    value has a serial number, and one older than the specialization
    is the program's.
  - *Measured.* The engine over Allegretto's whole grammar:
    `specialize` ends in 410 steps, where it did not end in
    60,000,000. The fixed text of 266 lines reads in 3,439,440 steps
    where the engine takes 3,464,040: under one per cent saved. The
    gain is step B's.
  - *The cases.* Four of the six to-do tests of
    `next/ext/specialize.test.ts` pass and lost their mark; the two
    left are step B's. One limit was a placeholder set too low, 60
    parts for three more tests of a byte, and is 100: each test opens
    `byte`, 28 parts. A test of the engine over the whole grammar is
    added.
  - *Faults.* Three deliberate faults, one at a time; each failed a
    test.
  - *Ruled on PR #333, 2026-12-07*: the limit of 100 parts stands;
    the second fault is part of step A; the term "the program
    around" is ratified.
- **2026-12-07 — chunk K16, the host's stack** (the review session).
  K16 (partial evaluation and specialization that end on real
  programs), between its steps A and B.
  - *Ruled, on what was measured.* The reference kernel stays as it
    is: it evaluates on the host's stack by design, and
    `x => power(x, 1000)` as written answers "limit" on it; the
    earlier ruling that it be mended is reversed. On the machine the
    evaluator is mended now; the other walks over an expression are
    scheduled as B-207 (the walks over an expression made iterative);
    in step B the specializer keeps what it makes shallow, binding an
    inner part to a name past a stated depth.
  - *Built.* `next/kernel/machine.ts` counts the evaluations that
    stand one inside another on the host's stack, and past 64 hands
    the evaluation to the run loop, as it does a call. An expression
    nested 1,000 deep in its own arguments runs and is specialized;
    before, it answered "limit" at about 650. Handing over is no
    step: the counts of steps do not change.
  - *What is left.* The walks that are not evaluation fail between
    1,000 and 2,500 levels on this host. `next/kernel/interface.ts`
    said only the reference kernel had a limit of its own; it says
    now what each has.
  - *Ruled on PR #334, 2026-12-07*: the depth of 64 stands; the
    corrected sentence of the interface stands; B-207 (the walks over
    an expression made iterative) is scheduled after step B; step B
    begins after this PR merges.
- **2026-12-07 — chunk K16, step B: copies** (the review session).
  K16 (partial evaluation and specialization that end on real
  programs), the machine kernel only.
  - *Built.* While a function is specialized, a call to a function
    being opened is opened under decided conditions, as a run opens
    it. Under a condition not decided it goes to a copy made for the
    arguments that are known (rules B1 and B2). The copies are bound
    by name in a block around the body made. A value made anew stays
    known where the open call of the function was given the same.
  - *A third case of the program's values.* A value of the program
    first needed during a specialization is the program's with every
    part made while it was worked out; and no copy is made inside it.
  - *Measured, small cases.* `x => power(x, 5)`: a run takes 12 steps
    where the original takes 70. A known program on an unknown
    number: 10 where 110. A known pattern walked by its parts: 225
    where 420. `x => power(x, 1000)`: 2,004 where 12,010.
  - *Measured, the engine.* Over Allegretto's whole grammar the fixed
    text reads in 3,438,850 steps where the engine takes 3,464,040:
    still under one per cent. Three causes, none the specializer's
    rules. A rule that is remembered is read through the table of
    what is remembered, whose entries are made as calls of the
    function as written and are never evaluated ahead. The engine
    carries what is known, the rules, and what is not, the text, in
    one structure, and makes that structure anew for a rule read in
    turns. It walks a rule's items by a number.
  - *Not built.* The engine's chain of items, ruled with step B, is
    left: alone it changes nothing measurable, and it belongs with
    the two other causes. Keeping what is made shallow was built and
    taken out: a power of 1,500 runs without it, and at 2,000 the
    answer is "limit" with it or without, because the walks that
    make the body fail first. That is B-207 (the walks over an
    expression made iterative).
  - *The cases.* `next/ext/specialize.test.ts`: 18 tests, one to-do,
    the pattern walked by a number, which is the stated limit of
    rule B2.
  - *Faults.* Nine deliberate faults and a control; all nine failed
    a test. Three were missed at first and a case was added for each.
    One, every known argument kept, did not fail but ran past four
    minutes under a budget of 100,000 steps: finding a copy compares
    against every copy of the function, and the budget counts steps
    and not that.
  - *Ruled on PR #335, 2026-12-07*: the engine's three causes get a
    proposal of their own before anything is built; the chain of
    items goes with them; keeping what is made shallow stays out; no
    copy is made inside a value of the program; the cost of finding a
    copy waits for the engine proposal; the term "anew" is ratified.
- **2026-12-07 — chunk K16, step B: three faults** (the review
  session). Found after PR #335 was opened, by cases written for the
  engine proposal. Each gave a function that gives no value.
  - *An older fault, on main since 2026-11-21, both kernels.* Where
    what is left reads a name of a block that was evaluated while
    specializing (a function written in the block, or a value that
    reads itself by its name), the scope the name is read in holds
    the specialization's own unknowns, and no call fills them. Both
    kernels now give back the function as written there. The mend
    proper, writing the block out in what is left, gets a proposal of
    its own, before the engine's.
  - *Two faults of the copies.* A copy is bound outside every other
    copy. A structure made anew is now kept known only if it holds
    nothing unknown; a function written during the specialization
    gets no copy and is never kept known.
  - *The engine* reads its context by a name of a block, so it is
    given back as written. Its earlier specializations compared equal
    on the readings checked and were not sound; the 7 to 22 per cent
    measured at chunk E10 came partly from them.
  - *One assertion changed, by ruling.* `next/ext/ext.test.ts` held
    that the engine specialized takes fewer steps; it holds "the same
    or fewer" until the block is written out.
  - *Ruled on PR #335, 2026-12-08*: all of the above, and the
    reference kernel takes the same safety net though it keeps its
    `specialize` otherwise.
- **2026-12-08 — chunk K16: a block is written out in what is left**
  (the review session). K16 (partial evaluation and specialization
  that end on real programs), the machine kernel.
  - *Ruled on the proposal.* A scope made while specializing, and
    read by what is left, is written out as a block in the function
    made; in the body in which the scope was made, the top function's
    or one copy's; each name as `kernel.scope.N.name`. A name of one
    body read from another is a fault of the kernel, said aloud, and
    no function as written is given back in silence. The reference
    kernel keeps the safety net only. After this: the engine
    proposal, then B-207 (the walks over an expression made
    iterative).
  - *Built.* `asBody` in `next/kernel/core.ts` is told of the blocks
    evaluated meanwhile and binds each name read, once, in the block
    around the body, to what is left of what it was bound to; a value
    bound to a name and used directly is written once, under the
    name. `next/kernel/machine.ts` records the body in which each
    block was evaluated. The number N is never used twice in a
    kernel.
  - *Measured.* `t => local_loop(t)`: a new function, a run 46 steps
    where the original takes 82. The engine is specialized into a new
    function again: over three small grammars a reading takes 206,
    975 and 470 steps where the engine takes 293, 1,045 and 591, and
    the whole readings compare equal.
  - *Not built.* A clause for a structure wholly known that holds a
    function of a block: no case could be made that needs it, and it
    was taken out.
  - *Faults.* Six deliberate faults and a control; five failed a
    test, one after a case was added for it. The sixth is the clause
    taken out.
  - *Ruled on PR #336, 2026-12-08*: the assertion of
    `next/ext/ext.test.ts` stays "the same or fewer", as a safeguard;
    the wording of the fault stands; the clause stays out; the engine
    proposal is next.
- **2026-12-08 — rulings on the engine proposal** (the review
  session). Chunk K16 (partial evaluation and specialization that end
  on real programs). Measured first: specializing the engine over the
  flat grammar, 15 calls reach the rule for copies and none is the
  engine's reading; the reading sits in the entries of the table of
  what is remembered, which nothing needs while specializing. Ruled,
  "something of an experiment": three steps, a PR each, each opening
  with small cases as to-do tests.
  - *Step 1, the kernel, a third rule.* A value **left unevaluated** in
    what is left, an entry of a structure or an argument nothing
    read, is evaluated ahead before the function is made, as under a
    condition not decided; again until none is left; within the
    budget, all or nothing.
  - *Step 2, the engine's text.* The rules travel as a parameter of
    their own, apart from the context; a rule's items are a chain.
  - *Step 3, the measure of "done".* The engine specialized over
    Allegretto's whole grammar, compared tree by tree with the engine
    over the corpus, and the steps saved reported.
- **2026-12-08 — the engine, step 1: what is left unevaluated** (the
  review session). Chunk K16 (partial evaluation and specialization
  that end on real programs), the machine kernel; the rule is the
  third of step B's, after B1 and B2.
  - *Built.* Before the function is made, each value left
    unevaluated in what is left, the top function's body and each
    copy's, is evaluated ahead as under a condition not decided;
    again until none is left; within the budget.
  - *One thing found by a case.* Such a value stands outside the
    calls that were open when it was written. A function that hands
    itself on in a structure, `{h: …, t: tab(c, at + 1)}`, was opened
    without end. So in such a value every call goes to the rule for
    copies, whether or not its function is being opened: with an
    argument known it gets a copy, with none it stays a call of the
    function as written.
  - *Measured.* Four small cases, a structure whose entries only a
    run chooses between: a run takes seven of every ten steps or
    fewer. The engine over the flat grammar: 60 copies where one was
    made, and a reading 4,440 steps where the engine takes 4,579.
    Over Allegretto's whole grammar the fixed text reads in 3,437,589
    steps where the engine takes 3,464,040. The specializer now
    reaches the reading; the rules are lost at each rule reference,
    as foreseen, which is step 2.
  - *Not built.* The record of the body a left value was found in:
    no case could be made that needs it.
  - *Faults.* Five deliberate faults and a control; all five failed
    a test, one after a case was added for it.
  - *Ruled on PR #337, 2026-12-09*: in a value left unevaluated
    every call goes to the rule for copies; the record of the body a
    left value was found in stays unbuilt. Step 2 waits for the
    experiments below.
- **2026-12-09 — rulings: a goal, and experiments before the engine**
  (the review session). Chunk K16 (partial evaluation and
  specialization that end on real programs).
  - *A goal.* `specialize` and partial evaluation are to be one. A
    build phase that binds more names is a specialization of the
    program on what that phase knows. Filed as B-208 (specialization
    and partial evaluation made one).
  - *The maintainer's expectation.* Specializing the engine, or any
    program of size, will give little until other transformations
    stand beside it: not only ones that save time or space, but ones
    that let specialization do more with a given program.
  - *Experiments first.* A suite of cases where a large gain is hoped
    for. Each has the program, a version written by hand, and the
    ratio of their steps; 1.0 is on par. Each opens as a to-do test
    with its ratio printed. The cases: a parser for a known grammar
    (a floating-point literal; arithmetic with precedence);
    formatting against a known format; an interpreter on a known
    program; structures of a known shape; a known function handed to
    a function; recursion made a loop. The cases that need Allegro
    Standard, typed arithmetic and claims decided ahead, are held.
  - *Five things the cases are expected to ask of the specializer.*
    Learning from a condition; carrying a use into the branches of
    what it uses; structures known in shape and unknown in parts;
    arithmetic identities; equal expressions joined. The last was
    deferred on 2026-12-07 only until this discussion.
  - *Fibonacci is not only a dream.* The maintainer: a parser that
    scans, goes back and scans again with an offset is the naive
    `fib` over again; both are mended by remembering results, and
    remembering can itself be specialized where the arithmetic
    relation between neighbouring calls is known. Known arithmetic
    relations are to be material for the specializer. Not the first
    priority.
- **2026-12-09 — the experiments, as they stand first** (the review
  session). `next/ext/experiments.test.ts`: thirteen cases, each a
  program, the same written by hand, and the ratio of the steps of
  the function made to the hand's. For each, one test holds that the
  three answer alike, and one, to-do where it fails, that the ratio
  is at most 1.1. Nothing of the kernel changed.

  | Case | Program | Made | Hand | Ratio |
  |---|---|---|---|---|
  | a floating-point literal, by the engine | 3,447 | 2,680 | 677 | 4.0 |
  | sums and products with brackets, by the engine | 48,906 | 45,595 | 900 | 50.7 |
  | a text after a known format | 129 | 15 | 12 | 1.3 |
  | a small language with a loop | 415 | 66 | 55 | 1.2 |
  | a structure compared with a known one | 84 | 57 | 27 | 2.1 |
  | two known functions over a list | 334 | 331 | 128 | 2.6 |
  | a sum against a running total | 670 | 668 | 670 | 1.0 |
  | Fibonacci | 9,674 | 9,672 | 160 | 60.5 |
  | a test made again where it is decided | 65 | 47 | 34 | 1.4 |
  | a result of two known shapes, tested | 50 | 36 | 36 | 1.0 |
  | arithmetic that comes to nothing | 15 | 12 | 3 | 4.0 |
  | one byte read by four tests | 82 | 58 | 42 | 1.4 |
  | rules in a structure that holds the text | 202 | 151 | 102 | 1.5 |

  Two are on par already and show less than was meant: the sum, since
  steps do not count calls kept waiting; and the result of two
  shapes, since the use is in the body that made the result.
  - *Ruled on PR #338, 2026-12-09*: the specializer is taught first
    to learn from a condition, then to carry a use across a call to a
    copy; a second measure is wanted beside steps, the calls kept
    waiting; the cases stand as they are; B-208 (specialization and
    partial evaluation made one) stands as filed.
- **2026-12-09 — rulings: a second measure, and what is learned from
  a condition** (the review session). Chunk K16 (partial evaluation
  and specialization that end on real programs).
  - *The second measure.* **Depth**: the most calls the machine kept
    waiting at once during an evaluation, reported beside steps. An
    optional addition to the kernel's interface.
  - *What is learned.* Where both branches of a conditional are
    evaluated, each knows how the condition came out: the condition
    itself, true or false; and, where the condition is an equality
    with a known value and it held, that the other side is that
    value. Nothing else. Each such thing is a **fact**.
  - *The same expression.* Judged on what is left after evaluating,
    by content. Equality and inequality are commutative, and nothing
    else is. An expression can be learned about if it performs no
    effect; reading a cell is allowed, since a cell is filled once.
  - *Where an answer is kept.* The maintainer set beside the
    proposal the way of evaluating at each use, with what is known
    there, which keeps nothing on a binding. Compared: that way
    carries what a branch knows everywhere and leaves a loop over
    unknown data unspecialized; keeping one answer on a value and one
    copy for a function shares the work and specializes the loop, and
    carries nothing a branch knows. Ruled: an answer is kept on the
    value or the copy **with the facts it used**. It serves wherever
    those facts hold; elsewhere the value is evaluated again and
    another answer kept. A value that used no fact has one answer, as
    before. A copy is kept by its known arguments and by the facts
    its body used, stated in its own parameters, so the count of
    copies is bounded by the conditions written in the function.
  - *This replaces* the two limits first proposed, and the separate
    step of carrying a use into the branches.
  - *The order.* Values first, then copies, each with its cases,
    measured between.
- **2026-12-09 — the second measure, depth** (the review session).
  Chunk K16 (partial evaluation and specialization that end on real
  programs). `Result` in `next/kernel/interface.ts` gains `depth`,
  optional: the most calls an evaluation kept waiting at once. The
  machine gives it; the reference kernel does not. The experiments
  print it and hold it beside steps: at most 1.1 times the hand's and
  four calls more. The sum that calls itself and then adds goes 205
  deep where the loop written by hand goes 6, and is to-do again. The
  engine over the floating-point literal goes 134 deep where the
  scanner written by hand goes 27.
- **2026-12-09 — what a branch learns, for values** (the review
  session). Chunk K16 (partial evaluation and specialization that end
  on real programs), the machine kernel; the first of the two parts
  ruled.
  - *Built.* Where both branches of a conditional are evaluated,
    each is evaluated with the facts of how the condition came out.
    What is left of an application, a condition, or a value read is
    looked up by its content among the facts in force. The facts an
    evaluation uses are noted, and its answer is kept with them.
  - *One thing decided by a measure.* An answer that rests on a fact
    is kept only where it is known. Kept also where it was still an
    expression, the engine over sums and products took 169,322 steps
    where it had taken 45,595: a value used in a branch and after it
    was then two things for a run to work out. Such a value is
    evaluated once, as it is anywhere, knowing nothing of the branch.
    This is less than the ruling allowed, and is the ask of the PR.
  - *One fault found by a case, before it left the branch.* A name
    of a block remembers its value once known. A value known only by
    a fact was remembered there and read in the other branch: a
    wrong answer, 21 for 20. Such a value is not remembered on the
    binding.
  - *Measured.* A test made again where it is decided: a run takes 25
    steps where the one written by hand takes 34, since where the
    test held the byte is known and not read again. A value written
    before a conditional and used in both branches: what is left is
    `if byte(t, 0) == 47 then 11 else 20`. The engine's cases do not
    move: there the tests are across a call to a copy, which is the
    second part.
  - *Not here.* A copy's body is evaluated knowing nothing of the
    branch that reached it.
  - *Faults.* Ten deliberate faults and a control, run on a copy of
    the tree. Nine failed a test, one after a case was added for it.
    One lookup was shown to be done twice and one of the two was
    taken out. The tenth, that a copy's body knows nothing of the
    branch, was first kept on argument alone: a copy's parameters are
    its own, so a fact about the caller's expressions matches nothing
    in it. Asked for an example, the review session found what is no
    parameter and yet not known: a cell not yet filled. A function
    that tests a cell, reached from both branches of a test of the
    same cell, got one copy that answered 10 whatever the cell held.
    `next/kernel/kernel.test.ts` holds the case, and all ten faults
    now fail a test.
- **2026-12-10 — rulings on PRs #339 and #340** (the review session).
  Chunk K16 (partial evaluation and specialization that end on real
  programs).
  - *An answer that rests on a fact is kept only where it is known*:
    confirmed. The maintainer: this is why other transformations will
    be needed; here the one needed is carrying the code after a
    conditional, or before it, into its branches. A measure is to be
    reported with its ideal beside it, so it can be judged whether
    giving back the original is a fair result or more work is due.
    On the example of the ask: the original 156 steps, an answer kept
    wherever its facts hold 267, as built 144, written by hand 145.
  - *The term "copy" is renamed "specialized instance"*: "a
    specialized instance of `g` for `q` = 7". The names in a function
    made are `kernel.specialized.N`, where they were `kernel.copy.N`.
    Records before this date keep the old word.
  - *What a specialized instance may know.* The maintainer: the fault
    is that an instance made in one scope, with that scope's
    knowledge, is used in another where the knowledge does not apply.
    Ruled: a function is specialized first where it is defined, with
    the knowledge available there, and then in any scope that uses it
    where different knowledge applies. An instance made with one set
    of applicable knowledge is never used where another applies. This
    is the second part, and its rule.
  - *The measure of the experiments.* In place of the ratio of the
    function made to the one written by hand:
    (log(made) − log(program)) / (log(hand) − log(program)), which is
    0 where nothing was gained on the program and 1 where the hand's
    was reached, in proportion. Steps and depth are each to score
    above 0.9. Where the hand's is no better than the program's in
    one of the two, the review session holds only that the function
    made is no worse than the program there; that reading is an ask.
  - *Ruled the same day*: that reading stands; and the review
    session's reading of the rule for a specialized instance stands:
    one instance for what is known where the function is defined;
    another for a use where different knowledge applies; "applies"
    means the facts its body consults, said in its own terms.
- **2026-12-10 — a specialized instance for the knowledge that
  applies** (the review session). Chunk K16 (partial evaluation and
  specialization that end on real programs), the machine kernel; the
  second of the two parts.
  - *Built.* A function is specialized first knowing nothing but its
    known arguments, and what its body looks up is noted, in its own
    terms: with the place of each unknown argument where that
    argument stands. At a call, the facts in force are said in those
    terms; those about something the body looks up are the knowledge
    that applies. With none, the call goes to the instance that knows
    nothing. With some, it goes to an instance made for exactly that
    knowledge, whose body is evaluated with those facts and no
    others. Which arguments are one and the same expression is part
    of the knowledge.
  - *One thing decided by a case.* The first build took every fact
    that could be said in the function's terms to apply. A function
    that walks a text was then made again for each thing known of
    each place it had passed: `skip` left 7,194 parts where it leaves
    66, and two cases did not end. Hence "what its body looks up",
    which bounds the instances of a function by the conditions
    written in it.
  - *A parameter stands for what it was given.* Inside an instance,
    an unknown of its own has the content of what the call handed
    over, so what the caller's branch knows of that is known of it.
  - *Measured.* A function reached from both branches of a test its
    own body makes again: a run takes 159 steps where one instance
    took 175 and the original 269. `blank`: 138 where 157, the
    original 175. The cell case of 2026-12-09 now gets an instance
    for each outcome. The engine's cases do not move: 2,680 and
    45,490 steps as before.
  - *Why the engine does not move.* Its rules are found through the
    context, which holds the text too and is not kept known; and its
    results are structures a caller tests. Neither is a fact about a
    condition. They are step 2 of the engine proposal and the
    transformations the experiments name.
  - *A value with nothing to compare is itself.* What is left of a
    value may be a call left as a call, which has no content to
    compare. The value is still one value, evaluated once, so it is
    keyed by what it is. Without this nothing was learned about an
    expression that reads the result of a call, and a case written to
    show a clause showed nothing until a trace found why.
  - *Faults.* Eight deliberate faults and a control, on a copy of the
    tree. Seven fail a test, three after a case was added or mended.
    One is not shown: that an instance made for some knowledge is
    evaluated with those facts and no others. It makes the rule above
    hold by construction, where the alternative rests on the argument
    that no other fact is about anything the body looks up.
  - *Ruled on PR #341, 2026-12-10*: "applies" means what the body
    looks up; an instance made for some knowledge is evaluated with
    those facts and no others; a value with nothing to compare is
    keyed by what it is. Next is step 2 of the engine proposal: the
    rules as a parameter of their own, and the chain of items.
- **2026-12-10 — the engine, step 2: what is known travels apart**
  (the review session). Chunk K16 (partial evaluation and
  specialization that end on real programs); the engine's own text.
  - *Built.* In `next/ext/lib/engine.alg` the prepared grammar
    travels as a parameter of its own, `q`, beside the context `c`:
    the rules, the function for space and the state a reading begins
    with are read from it, and the context no longer holds them.
    Thirty-one functions gain the parameter. A prepared sequence or
    alternative carries its items also as a chain, `chain`, made in
    `next/ext/lib/analysis.alg`, and the engine walks the chain. The
    items stay as they were beside it: a test reads them by number.
  - *Nothing it reads changes.* Every test of the engine passes as it
    stood. The steps of the fixed text are 2,089,248 with the flat
    grammar and 3,565,414 with the whole, within the limits held.
    The two comparisons over the whole corpus were run again
    (`npx tsx next/ext/readers.ts`, `npx tsx next/ext/modules.ts`):
    of 216 texts the engine and the bootstrap reader give the same
    tree for 207, both refuse 9, and none differ; the modules have
    the same identity for 196, both refuse 20, and none differ.
  - *Measured, the engine specialized.*

    | Grammar | The engine | Made, before | Made, now | By hand |
    |---|---|---|---|---|
    | a sequence | 292 | 206 | 112 | not written |
    | a rule that names itself | 1,044 | 975 | 446 | not written |
    | two readings | 590 | 470 | 270 | not written |
    | a floating-point literal | 3,440 | 2,680 | 1,455 | 677 |
    | sums and products with brackets | 48,790 | 45,490 | 28,972 | 900 |
    | flat Allegretto, a line | 4,577 | 4,440 | 4,026 | not written |
    | Allegretto whole, the fixed text | 3,464,943 | 3,437,589 | 3,429,811 | not written |

    By the measure of the experiments the floating-point literal goes
    from 0.15 to 0.53 and the sums from 0.02 to 0.13.
  - *What it does not reach.* Allegretto's own grammars gain little:
    twelve of every hundred steps on the flat, one on the whole. The
    review session has not traced why. The two differ from the small
    grammars in rules that are remembered, read through the table,
    and in lines read in turns.
  - *Ruled on PR #342, 2026-12-10*: the items stay beside the chain;
    the prepared grammar as a parameter is named `q`; next, the
    review session finds out why Allegretto's own grammars gain so
    little.
- **2026-12-10 — why Allegretto's whole grammar gains nothing** (the
  review session). Chunk K16 (partial evaluation and specialization
  that end on real programs). Found by counting, in a run, the calls
  made to each function.
  - *The flat grammar does gain.* The measure of "twelve in a
    hundred" was taken on a text of one line. Over the fixed text of
    266 lines the engine takes 2,020,689 steps and the function made
    1,168,890: forty-two in a hundred fewer. Its calls go to
    specialized instances.
  - *The whole grammar does not: 3,424,167 and 3,416,231.* Its calls
    go to the engine's functions as written, in the same numbers as
    the engine's own. The cause is the lines read in turns. A line
    may change the grammar, so each result of a line carries the
    context and the grammar its next line is read in, as one
    structure, `w`. That structure holds the context, which is not
    known, so it is not known, and neither is the grammar read out of
    it. After the first line every line is read by the engine as
    written.
  - *The mend, proposed.* The lines keep their own context and
    grammar as parameters, and a result carries another only where a
    line has changed the grammar. Read with "no change", the next
    line is read in the parameters, which are known.
  - *Ruled 2026-12-10*: the mend stands, in a PR of its own.
- **2026-12-10 — the lines read in turns keep their own context and
  grammar** (the review session). Chunk K16 (partial evaluation and
  specialization that end on real programs); the engine's own text.
  - *Built.* In `next/ext/lib/engine.alg` the functions that read
    lines in turns are handed the context and the grammar the lines
    began with. A result carries another, `w`, only once a line has
    changed the grammar; until then `w` is empty and the next line is
    read in what was handed down.
  - *Nothing it reads changes.* Every test of the engine passes as it
    stood. The fixed text takes 3,563,118 steps with the whole
    grammar, where it took 3,565,414.
    Over the corpus of 216 texts the engine and the bootstrap
    reader give the same tree for 207, both refuse 9, and none
    differ; the modules have the same identity for 196, both refuse
    20, and none differ.
  - *Measured, over the fixed text of 266 lines.*

    | Grammar | The engine | Made, before | Made, now | By hand |
    |---|---|---|---|---|
    | flat Allegretto | 2,020,689 | 1,168,890 | 1,168,890 | not written |
    | Allegretto whole | 3,421,871 | 3,416,231 | 2,016,698 | not written |

    The whole grammar now gains as the flat does: forty-one steps in
    a hundred fewer. Specializing it takes 108,577 steps and makes
    1,043 specialized instances.
  - *The gain is not even.* Twelve lines that are rows of signs,
    `v0 = f(0) + 0 * 2`, take 193,057 steps where the engine takes
    212,195: nine in a hundred fewer. With the engine as it was they
    took 207,780. A test holds that such lines gain at all. Why rows
    of signs gain least is not traced.
  - *Ruled on PR #344, 2026-12-10*: the condition added to the test
    stands; next is step 3 of the engine proposal, the measure of
    "done".
  - *Found while building step 3, and ruled 2026-12-11: a call skips
    what holds none of its parameters.* A function is applied by
    copying its body with the arguments put in (`substitute` of
    `next/kernel/core.ts`, which both kernels use). The copy walked
    the whole body at every call. The body of a function made by
    `specialize` holds known values and specialized instances that
    name none of its own parameters. On the fixed text of 266 lines
    the function made took 2,029,908 steps where the engine takes
    3,462,647, and walked 10,763,493 nodes where the engine walked
    7,924,505; 7,424,564 of its nodes sat in parts holding no
    parameter being replaced, against 491,250 of the engine's. By the
    clock the two took the same. *As built*: each parameter has a
    number; an expression, a structure and a function each keep their
    *span*, the least and the greatest number of a parameter beneath
    them, worked out once; a call gives back as it is any part whose
    span lies wholly outside the numbers of the parameters being
    replaced. A part whose span crosses those numbers is walked,
    whether or not it holds one of them. What a call gives and the
    steps it takes do not change. The function made walks 4,120,209
    nodes on that text, and reads it in some 13 seconds where the
    engine takes some 15 (17.7 and 16.3 before). A mask of 32 bits in
    place of the span was tried first and left 2.2 of the 3.9 seconds
    of copying: too coarse. The function made still takes more time
    for each step than the engine, and why is not traced. No ideal
    was written by hand for this grammar.
  - *Ruled 2026-12-11, by the merge of PR #346*: the skipping
    stands as built, and the term "span" with it.
  - *Step 3, the measure of "done", as built 2026-12-11.* The
    command `next/ext/specialized.ts` reads every `.alg` under
    `next/` with the engine and with the function `specialize`
    makes of the engine over Allegretto's whole grammar, and compares
    what the two give, line for line. The texts are read in groups, a
    new kernel for each: one kernel reading them all by both readers
    outgrew the heap. A test, `next/ext/specialized.test.ts`, holds a
    part of six texts.
  - *What the measure found, and its mend, ruled 2026-12-11.* The
    first run gave the same tree for every text and 8 steps in a
    hundred fewer, where the fixed text of 266 lines had given 42.
    The 42 had been measured after the engine had read a text; the
    command specializes before any reading. The fault: a value of the
    program that is not worked out until first needed was worked out,
    while specializing, with the conditions not decided around the
    place that needed it counted as its own. A call it made to a
    function being opened was then left as a call, the value counted
    as not known, and what rested on it was not specialized. Parts of
    the prepared grammar are such values. *The mend*: such a value is
    worked out as it would have been before the specialization began,
    with no condition around it counted; the count is restored after
    (`lazyGen` of `next/kernel/machine.ts`). This was also why rows
    of signs gained least.
  - *The measure, after both mends.* Of 216 texts, 207 give the same
    tree by both and 9 give no tree by both, alike; none differ. The
    engine takes 116,293,741 steps over them all and the function
    made 68,658,996: 41 in a hundred fewer. The least gain of a text
    is 36 in a hundred. By the clock the engine takes 654 seconds
    and the function made 502. Specializing takes 190,301 steps, once
    for a kernel (93,094 before the mend: it now does work the
    engine's first reading did). No ideal was written by hand for
    this grammar, so how far 41 in a hundred is from what could be is
    not known.
  - *A test changed, ruled 2026-12-11.* The test of the engine
    specialized over the whole grammar gave `specialize` a budget of
    100,000 steps. The budget is 1,000,000, and that it ends within
    250,000 is held.
  - *Open.* A kernel that reads large texts holds thousands of
    millions of bytes while it reads; what holds them is not traced.
    Of 216 texts, 61 took more time specialized though none took more
    steps; they were timed with other work on the processor.
  - *Ruled 2026-12-12, by the merge of PR #347 and in conversation*:
    step 3 stands as built, and chunk K16 (partial evaluation and
    specialization that end on real programs) is closed with it.
    B-206 (a specializer that ends on the engine) is done. What the
    experiments still ask of the specializer is not built in the
    kernel now: §11 says where it goes.
- **2026-12-12 — B-207 (the walks over an expression made
  iterative), built** (the review session). The first item of the
  kernel track of §11.1.
  - *The fault.* The machine evaluates off the host's stack, and the
    walks over an expression that are not evaluation did not: each
    called itself once a level, and failed where a value was nested
    some thousands deep.
  - *As built.* The three walks a run makes at every call keep a
    stack written by hand: the span, putting arguments in place of
    parameters, and tying names to a scope (`spanned`, `substitute`
    and `tie` of `next/kernel/core.ts`). The others are written as
    generators and run by `walked` of `next/kernel/walk.ts`, which
    keeps the walks that wait in a list: free names, content, the
    functions around a part, marking, making a body of what is left,
    supplying names, describing, and the saver of `next/ext/save.ts`.
    The order parts are walked in is unchanged, so what a walk gives
    is unchanged; the saver's record is the same list. Both kernels
    have them: they share the core.
  - *Found on the way.* A walk that goes into a function carried a
    list of the functions around it and copied the list at each one:
    for functions nested one in another, the square of their number.
    It is a chain now, one link added for each function. And the
    specializer's own walk over what was left unevaluated
    (`next/kernel/machine.ts`) stood on the host's stack: it is on
    the same trampoline, and a power with an exponent of twenty
    thousand is opened whole where the answer past some fifteen
    hundred was "limit".
  - *How it is known.* `next/kernel/deep.test.ts` nests a value
    100,000 deep through each walk, four ways: in an argument, in the
    place of the function called, in a structure's entry, as a
    function's body. `next/ext/deep.test.ts` saves, loads and runs a
    function nested as deep. A reading of the fixed text takes the
    time it took.
  - *Not in it.* The reference kernel's evaluation stays on the
    host's stack, by ruling. The specializer's other walks in
    `next/kernel/machine.ts`, which look at what is known and what a
    function captures, are not changed: where one of them outgrows
    the host's stack the answer is "limit", and no function is made.
    The check that a value is known in full, and the making of plain
    data from a host's, still call themselves once a level of data.
  - *Ruled on PR #349, 2026-12-12*: B-207 stands as built, with what
    is left out of it; the term "trampoline" is ratified. The road
    from here (§11) was confirmed by the merge of PR #348.
- **2026-12-12 — the harness of the reference definitions** (the
  review session). Chunk T0 of
  `docs/plans/reference-definitions-trial.md`, delivered here with
  the maintainer's gate because it is outside that trial's boundary.
  The plan was ratified by the merge of PR #350.
  - *As built.* `next/prims/reference.ts` holds the argument lists of
    each of the 30 pure primitives and checks a definition's text
    against its primitive: the text is read, its record and its
    imports' need no pure primitive, and on every list both kernels
    give what the host code gives, the same bits or a refusal from
    both. `next/prims/reference-score.ts` prints the score over every
    list. The suite checks every definition written on a sample of
    its lists, which holds each list the host refuses. No definition
    is written: the score is 0 of 30.
  - *The lists.* Edges written out, and values drawn from a seed that
    is the primitive's name, so two runs see the same lists: from 46
    for `bits.int` to 436 for `text.starts`.
  - *That the work can be done.* A definition of `float.neg` in two
    lines agreed on its 87 lists on both kernels. It is not kept:
    the definitions are the trial's.
  - *Found.* Given a structure, the host code of `bits.int` faults
    where every other primitive refuses. No list holds that case. To
    mend it changes the primitive's hash, and every record built
    against it: it is an ask.
  - *Ruled on PR #351, 2026-12-12*: the harness stands as built. The
    fault of `bits.int` is left until the bootstrap is retired. The
    suite checks a sample of each definition's lists and the command
    checks them all. The trial's orchestrating session was started at
    the merge, 2026-12-02 05:40 by the clock, which is where the
    budget of the trial's ruling R5 begins.
- **2026-12-12 — chunk K17 (metadata fields and their rules): the
  proposal** (the review session).
  `docs/records/book-pass/k17-metadata-fields-proposal.md`. It
  proposes two kernel primitives, `register` and `carried`; a rule
  that takes and gives a structure, `[x]` for a field carried and
  `[]` for none; rules asked only where a primitive function is
  applied to a value that carries the field; bits, structures and
  functions as the values that carry fields now; and it leaves
  fields on what is not yet known, the kernel's own three fields as
  fields with rules, and origins to later chunks. Eight asks.
  Nothing is built.
  - *Ruled on PR #354, 2026-12-12*: all eight asks as recommended.
    The primitives are `register` and `carried`; a rule takes and
    gives a structure, `[x]` or `[]`; a rule is asked only where a
    primitive function is applied to an input that carries its
    field; a rule is checked at registration and given a budget at
    each run; bits, structures and functions carry fields now, and
    telling apart ignores them; the kernel's own fields stay as held
    and are shown through the interface; fields on what is not yet
    known wait; the term "carried" is ratified.
- **2026-12-12 — chunk K17 (metadata fields and their rules),
  built** (the review session), to the proposal as ruled.
  - *As built.* Bits, a structure and a function may carry fields
    (`next/kernel/values.ts`). The shared core holds the rest
    (`next/kernel/core.ts`, "Metadata fields"): `register` checks a
    rule and gives the field's writer, a function no name reaches;
    the writer gives a new value that carries the field; `carried`
    reads one. Each kernel asks the rules where it applies a pure
    primitive, a capability's operation, or one of the kernel's nine
    primitives that compute on data, and only where the function or
    an argument carries a field. A rule is run under `attempt` with
    10,000 steps. The interface's `fieldsOf` and `field` are real,
    and show the kernel's own outcome and key mark under
    `kernel.outcome` and `kernel.key`. Two common rules are
    `next/ext/lib/rules.alg`.
  - *What the build added to the proposal.* What a primitive gives
    carries exactly what the rules answer: a primitive whose host
    code hands back its own argument does not hand back that
    argument's fields. Two values of the same bits that carry
    different fields are not the same information, so a module given
    each has two instances. While a field is registered the
    specializer does not take a value found equal to known bits to be
    those bits: the bits say nothing of what it carries. A rule's
    answer for a result that is a symbol is not carried, and is not
    refused.
  - *Found.* At the places a rule is asked, the function applied is
    a primitive, and a primitive carries no field: what a rule is
    told of the function is always nothing in this chunk. The entry
    stays in what a rule is given, for when a rule is asked
    elsewhere.
  - *Measured.* The steps of the fixed reading are what they were:
    3,462,647 by the engine, 2,029,908 by the function made, 81,546
    to specialize. Its time is within what one run differs from the
    next, on this branch and on `main` timed one after the other.
  - *Not in it.* Writing `register` and `carried` in a text:
    Allegretto's readers do not write the two names yet. The
    bootstrap's emitter is the acceptance stream's, and its own test
    names them as work to do; the engine's reading is this stream's
    and follows. Everything §4 of the proposal leaves out.
  - *Ruled on PR #356, 2026-12-12*: the chunk stands as built, and
    the four things the build added stand with it. Next: `register`
    and `carried` made writable in a text the engine reads. PR #352,
    whose lines reached `main` through PR #354, is closed.
- **2026-12-12 — fields written in a text** (the review session).
  Chunk K17 (metadata fields and their rules), the piece ruled on
  PR #356.
  - *As built.* The runner of `next/ext/run.ts` hands the loader the
    names `register` and `carried` with the names the bootstrap's
    emitter writes, so a text read by the engine may name them. An
    example is `next/ext/examples/fields.main.alg` with the module
    `next/ext/examples/units.alg`: the module owns the field `unit`
    and keeps its writer, and the program reads what numbers and
    their sums carry.
  - *The comparison with the bootstrap.* The bootstrap refuses a
    text that names either, since its emitter does not write them.
    `next/ext/modules.ts` counts such a text apart, as one where the
    engine is ahead of the bootstrap, and names it: it is no
    difference between the two emitters, and it ends when the
    acceptance stream's emitter writes the two names. A text refused
    for anything else as well is a difference still.
  - *Found, and traced.* `units.of(x)` is not read, because `of` is
    a reserved word and a name is no reserved word, after a dot as
    anywhere. Allegretto's grammar reserves fifteen words
    (`next/ext/lib/allegretto.alg`, `language`). Seven have a form
    in Allegretto: `if`, `else`, `import`, `export`, `true`, `false`,
    `use`. Eight have none: `when`, `is`, `of`, `and`, `none`,
    `error`, `instanceof`, `subtypeof`. They come from the present
    tree's base grammar, whose forms for them were taken out of
    Allegretto as the standard language's
    (`next/ext/allegretto/forms.md` §5); the words stayed reserved,
    and the bootstrap's reader reserves the same. So none of the
    eight can be a name, a parameter or an entry read with a dot.
  - *Ruled on PR #359, 2026-12-12*: the two primitives are writable
    in a text as built, and the count of texts where the engine is
    ahead of the bootstrap stands. The eight words are left
    reserved, to be looked at again if needed. Next: the rest of
    Part II.
- **2026-12-12 — Part II against the new kernel: an audit** (the
  review session). `docs/records/book-pass/part-2-audit.md`. Of the
  39 decisions of Part II that read "none" in the decision map, 22
  are built and have a test, and move to "written"; 6 are partly
  built; 3 are not built; 8 say how the present tree's host code is
  laid out and have nothing to build. The record gives an order for
  what is left by how many cases of the corpus name each: a branch
  that may not be taken, evaluated in a run without capabilities;
  the bound of capabilities as a claim; origins; a session at a
  prompt.
  - *Ruled on PR #361, 2026-12-12*: the 22 rows stand as moved. The
    first of the order is taken next: a branch that may not be
    taken, with a proposal before any code. The eight decisions with
    nothing to build stay "none" in the map until it has a state for
    them.
  - *Read before the proposal, the same day.* The 20 cases that name
    "A branch that may not be taken is evaluated without
    capabilities" were read one by one. What they ask of the kernel
    is built: where a condition rests on a parameter a phase is not
    given, both branches are evaluated and nothing is performed
    (`speculative`, used by a check and by `specialize`). What is not
    built is a run evaluating both branches of a condition that
    waits on a late answer; one case of milestone 1 asks only that
    neither branch's effect is performed there, which holds. Fourteen
    of the 20 ask besides that a function "may use output" or that a
    claim of purity is refuted: that is the bound of capabilities as
    a claim, the second of the order. So the first is a ruling to
    take and not a build; it is put to the maintainer.
- **2026-12-02 — a branch that may not be taken: ruled; the bound
  of capabilities: a proposal** (the review session).
  - *Ruled 2026-12-02.* A run whose condition waits on a late answer
    waits, as it does today. The decision gains "in a phase", and its
    row of the decision map moves to "written". Two things wait for
    use cases: B-211 (partial evaluation in a run's slack time) and
    B-212 (a run that holds back its refutations). The maintainer's
    model is that a check and a run differ only in the capabilities
    they are given; the kernel has one evaluation for both, and
    looking into a branch it cannot decide is one setting of it.
  - *Ruled 2026-12-02, on the bound.* It means "holds": what a
    function's value has in it, by part. "Performs" is a control, a
    narrowed capability, and no claim. A claim of a bound is
    evaluated through the calls.
  - *The proposal.*
    `docs/records/book-pass/k18-capability-bounds-proposal.md`, for
    chunk K18 (the bound of capabilities as a claim). What a
    function holds is read from what evaluating it ahead leaves, by
    two functions written in Allegretto over `specialize` and
    `describe`: no new mechanism. The inspection right is handed by
    the check's configuration. Seven asks. Nothing is built.
  - *Ruled 2026-12-02, on PR #370.* All seven asks as recommended:
    "holds" is asked of what evaluating the function ahead leaves;
    no new mechanism; the right is handed by the check's
    configuration; by part; a parameter's bound is a claim at the
    call; variants are not closed off and not built; a limit reached
    leaves the claim undecided. The term *held* is ratified.
- **2026-12-02 — chunk K18 (the bound of capabilities as a claim),
  built** (the review session).
  - *Built.* `next/ext/lib/bounds.alg`: `held(right, f, budget)` and
    `within(right, f, allowed, budget)`, in Allegretto, over
    `specialize` and `describe`. No kernel file changed, so no step
    count changed. `next/ext/bounds.test.ts`: seven tests, each on
    both kernels.
  - *Three things the build found.* A part of a capability is a
    primitive, and `describe` refuses a primitive by itself: what
    is left is described as the body of a function of no
    parameters. An entry with no key has `[]` for its key, which
    `==` will not tell apart from a symbol: the kind is asked first.
    The walk settles what each entry added before it reads the
    next: without that the reference kernel, which evaluates on the
    host's stack, ran out of it on a description of 280 parts. The
    last costs about a fifth more steps on the machine (3,690 to
    4,486 on one function).
  - *Where the two kernels differ.* On a function that calls
    itself. The machine evaluates ahead the function a call that
    stays is a call of, and holds only the part it performs. The
    reference kernel leaves that function as written, where it
    reads the whole capability, and holds every part of it. The
    reference holds all the machine does, so a bound the reference
    decides the machine decides too; the reverse is not so. The
    test states it. Put to the maintainer: whether that stands.
  - *Ruled 2026-12-02.* Chunk K18 is confirmed as built, and the
    difference stands: on a function that calls itself the reference
    kernel may hold more than the machine, never less.
  - *Fault probes*, on a copy of the tree: thirteen faults in the
    library's clauses, each caught; the unchanged control passed.
  - *Not built*, as the proposal's §5 says: the notation, a whole
    capability in a bound, a bound that names a variant, the
    launcher's line.
- **2026-12-02 — a value's origin: a proposal** (the review
  session). `docs/records/book-pass/k19-origins-proposal.md`, for
  chunk K19 (a value's origin), the third item of the audit's order.
  An origin is the application that computed a value; it is kept
  where an evaluation is set to keep it, and read by one primitive
  under the inspection right. The path of calls is left to the open
  decision on traces. Six asks. Nothing is built.
  - *Ruled 2026-12-02: held.* What depends on an origin was set
    out for the maintainer. One notation reads what the proposal
    builds: `source of x`, of milestone 4. How a claim was decided
    is already in a claim's record. Who may use a member rests on
    the mark of a part, not on a value's origin. A place is built.
    Diagnostics want the path of calls, which the proposal leaves
    out. The chunk waits for a case that shows what a reader asks.
- **2026-12-02 — Part II closed; the standard language's notation
  is next** (the review session).
  - *Ruled 2026-12-02.* Part II is closed for the kernel stream.
    What the audit left has no case that blocks milestone 4: a
    value's origin is held; capabilities that offer streams and a
    capability supplied per target have no case; the proof that the
    same program and information give the same result stays "to
    prove".
  - *Ruled 2026-12-02.* A session at a prompt goes to the harness
    stream as a candidate trial, planned when trial A of B-210 (the
    harness-decided trials) is reviewed. Its four cases are of the
    acceptance stream's corpus and its prompt is that stream's chunk
    Q14 (the commands), so a trial needs that stream's agreement and
    a file boundary written for its files.
  - *Ruled 2026-12-02.* The kernel stream goes on to the standard
    language's notation as something the engine reads, of §11, with
    the decision review for milestone 4's types beside it. The first
    step is a report of what the notation needs, not code.
- **2026-12-02 — the standard language's notation: what it needs**
  (the review session).
  `docs/records/book-pass/standard-notation-scope.md`. The forms the
  standard language adds to Allegretto, with the cases behind each by
  milestone; the two things that are not forms, what an operator and
  a literal stand for; an order of three chunks, with the grammar
  block moved to milestone 6. Four asks. Nothing is built.
  - *Ruled 2026-12-02, on PR #376.* All four asks as recommended.
    The standard language is one notation, handed by whoever begins
    the reading; the maintainer: "we'll only test it by trying it".
    The order of the report's §5 stands, with the grammar block at
    milestone 6. The decision review for milestone 4's types begins
    beside the notation. The standard language's texts live in
    `next/ext/standard/`.
- **2026-12-03 — chunk K21 (the parts and the order of the walks trial B mended, held by tests), built**
  (the review session). `next/kernel/walks.test.ts`, 12 tests of
  `known`, `knownInFull` and `asData` called on the core, and
  `next/ext/walks.test.ts`, 7 tests of `captures` and `saidIn`
  reached through `specialize`, with one more marked to do.
  - *The probe.* 22 faults, each put alone into a copy of the tree:
    the 18 the workers of trial B listed and 4 of the review
    session's. The suite of 2026-12-03 before this chunk caught 11.
    With the two files it catches 17, and the two files alone catch
    15.
  - *Five are not caught, and no test was found for them.* The parts
    of a key in reverse, and the parts of a saying in reverse: each
    is the same key or saying for the same expression and a
    different one for a different expression, so nothing can tell
    them from the order as written. An expression noted empty for
    good while its function is not yet evaluated, or because of a
    part not itself noted so: no program was found that asks the key
    of an expression before a part of it is evaluated and again
    after. What is said kept by the places only: no caller today
    says one expression under two sets of own parameters, as trial
    B's reviewer found.
  - *A fault found.* A function written in a specialized instance's
    body that applies the instance's unknown, handed to a function
    that calls itself: the function made answers with an expression
    on one text. It was there before trial B. Filed as
    B-218 (a function made that applies an unknown where it means nothing),
    with a test marked to do.
  - *The kernel holds the invariant of ruling 4i.* What an unknown
    stands for is set once, where the unknown is made; set again, the
    kernel faults. So following it leads down and never round.
  - *Ruling 5b.* `entriesKnown` asks once of each entry whether it is
    skipped, and notes it in the structure's frame.
  - *Ruling 4a, by measure.* `asData` keeps its stack written by
    hand. Written with `walked` it took 35 to 41 us on a row of
    1,000 entries where it takes 24, and 184 to 200 ms on a nesting
    of 100,000 where it takes 138. On a row of 3 the two differ by
    less than half a microsecond.
  - *Ruling 4g.* The comment on `capturesWalk` says what brings the
    walk to a stop and that no program was found to bring it round;
    it no longer says there is no way round.
  - *Ruling 4e.* Five lessons of trial B are in the header of
    `next/kernel/walk.ts`.
  - *Ruled on PR #400, 2026-12-03*: the maintainer took the five
    faults as not held by a test ("Got it"), so the chunk is done as
    built. The fault found is mended in a chunk of its own, next
    after chunk N2e (the standard language's grammar prepared once):
    chunk K22 (the cause of a function made that applies an unknown where it means nothing).
- **2026-12-13 — what a writer makes is made anew** (the review
  session). `docs/records/book-pass/conforming-type.md` §26: the
  specialization that did not settle (§25.5) is mended. No asks.
  Next: element facts, starting from case `built`.
- **2026-12-11 — a carried field is written out** (the review
  session). `docs/records/book-pass/conforming-type.md` §25: a
  fault found while measuring arrays for element facts, mended.
  A specialization that does not settle is recorded (§25.5).
  Ruled 2026-12-12 (§25.8, and §14.6 of
  `docs/records/book-pass/told-to-an-observer.md`): next that
  one, then element facts on case `built`.
- **2026-12-11 — need 7 built** (the review session).
  `docs/records/book-pass/told-to-an-observer.md` §14, one ask.
  The trace stream's needs 5 to 9 are all built. Next: element
  facts.
- **2026-12-11 — needs 5 and 6 built** (the review session).
  `docs/records/book-pass/told-to-an-observer.md` §12.9: the six
  asks ruled as recommended. §13: the pause and `open` built,
  four asks on names and limits. Next: need 7, an expression
  evaluated in the scope of a pause, then element facts.
- **2026-12-11 — the trace stream's needs 5 to 9** (the review
  session). `docs/records/book-pass/told-to-an-observer.md` §11:
  needs 8 and 9 built. §12: needs 5 to 7 proposed, six asks.
  Section 24 of the conforming-type record was ruled and merged
  the same day. Next, as ruled: needs 5 to 7 once ruled, then
  element facts.
- **2026-12-11 — a loop is split from the paths that end it** (the
  review session). `docs/records/book-pass/conforming-type.md`
  §24, two asks: whether the split stays with loops that give a
  set, and whether case `checked` stands. Next, once ruled: what
  the maintainer names.
- **2026-12-11 — the forms of recursion counted and ruled** (the
  review session). `docs/records/book-pass/conforming-type.md`
  §22.9 and §23. Next: the build of the loop split.
- **2026-12-11 — part two, the split, proposed** (the review
  session). `docs/records/book-pass/conforming-type.md` §22, four
  asks. Section 21 was ruled yes the same day and merged.
- **2026-12-10 — a fact about an entry makes a structure known in
  part** (the review session).
  `docs/records/book-pass/conforming-type.md` §21, two asks: the
  question of §20.4, built in one narrow change. Next: part two,
  the split, proposed on its own.
- **2026-12-10 — told when facts go out of force** (the review
  session). `docs/records/book-pass/told-to-an-observer.md` §10,
  one ask: the tool stream's need 10. Needs 8 and 9 stand.
- **2026-12-10 — the set of a field's values is carried** (the
  review session). `docs/records/book-pass/conforming-type.md`
  §20, three asks, ruled yes the same day: part one of §19, in
  part. Next: how what is known of a value is said, so that a parameter handed
  on unchanged is the same knowledge at the next call (§20.4);
  then the split.
- **2026-12-10 — lists, in two parts: proposed** (the review
  session). `docs/records/book-pass/conforming-type.md` §19, four
  asks, ruled yes the same day (§19.8): the set of a field's
  values is carried and told first, and the split is proposed on
  its own once that has measured. Next: part one. Owed: terms for
  results with unions (§19.8).
- **2026-12-10 — a structure written out is known in part** (the
  review session). `docs/records/book-pass/conforming-type.md`
  §18, one ask, ruled yes the same day: found while preparing
  lists, and built ahead of them. Next: lists, as a proposal, from a
  program where a choice of two types leaves the place it was
  made (§18.8).
- **2026-12-10 — a known answer holds no entry unevaluated** (the
  review session). `docs/records/book-pass/what-is-known.md` §24,
  no asks: a fault found while preparing lists, mended and held
  by a test. Next: lists, as a proposal
  (`docs/records/book-pass/conforming-type.md` §8, step 3).
- **2026-12-10 — more told to an observer: built** (the review
  session). Ruled in `docs/records/book-pass/told-to-an-observer.md`
  §9 and merged in PR #507. The item below on the function made
  of `facts` is closed by what-is-known §23.8.
- **2026-12-10 — more told to an observer: proposed** (the
  review session). `docs/records/book-pass/told-to-an-observer.md`,
  five asks: the tool stream's first four requests
  (`docs/plans/trace-observer.md` §5.1). Next: its ruling, then
  the build.
- **2026-12-10 — a ring of calls told as written** (the review
  session). `docs/records/book-pass/what-is-known.md` §23, three
  asks. Next: the tool stream's first four requests
  (`docs/plans/trace-observer.md` §5.1), if so ruled; then why
  the function made of `facts` is slower than as written.
- **2026-12-10 — known structures alike taken as the same
  argument** (the review session).
  `docs/records/book-pass/what-is-known.md` §22.5 and §22.6.
  Next: a direct probe of the reading in §22.6, then a proposal
  for the rule for an argument evaluated after.
- **2026-12-10 — why the rule for an argument evaluated after
  cannot yet go** (the review session).
  `docs/records/book-pass/what-is-known.md` §22, two asks. Next:
  known structures alike taken as the same argument.
- **2026-12-10 — a call of the function itself, told by where
  it is written** (the review session).
  `docs/records/book-pass/what-is-known.md` §21, three asks.
  Next: its ruling, and a proposal for an argument evaluated
  after (§21.4).
- **2026-12-10 — what served a function specialized where it is
  made, removed** (the review session).
  `docs/records/book-pass/what-is-known.md` §20. Next: lists, and
  what is known of an element.
- **2026-12-10 — the parser engine over a grammar, measured**
  (the review session).
  `docs/records/book-pass/what-is-known.md` §19, three asks.
  Next: its ruling, and the clean-up of its §16.4.
- **2026-12-10 — a known answer is the value, built** (the
  review session). `docs/records/book-pass/what-is-known.md` §18.
  Next: the measuring of the parser engine over a grammar.
- **2026-12-10 — the parts written, told beside the parts left**
  (the review session).
  `docs/records/book-pass/what-is-known.md` §17. Next: the known
  answer, then the measuring of the parser engine over a grammar.
- **2026-12-10 — from the entry only, built** (the review
  session). `docs/records/book-pass/what-is-known.md` §15.7
  ruled, §16 built. Next: the parts written, the known answer,
  and the measuring of the parser engine over a grammar.
- **2026-12-09 — the two other things, proposed** (the review
  session). Step 4 of `docs/records/book-pass/what-is-known.md`
  §8: its §15, six asks. Next: its ruling.
- **2026-12-09 — a function that calls itself, built** (the
  review session). Step 3 of
  `docs/records/book-pass/what-is-known.md` §8: its §14, with one
  ask (§14.2). Next: the proposal of step 4.
- **2026-12-09 — what an instance gives back, built** (the
  review session). Step 2 of
  `docs/records/book-pass/what-is-known.md` §8: its §13. Next: a
  function that calls itself, step 3.
- **2026-12-09 — the one place, built** (the review session).
  Step 1 of `docs/records/book-pass/what-is-known.md` §8: its
  §12. Next: what an instance gives back, step 2.
- **2026-12-09 — what is known, asked in one place** (the review
  session). Proposed in `docs/records/book-pass/what-is-known.md`,
  with seven asks: the first of the three things ruled in
  `docs/records/book-pass/conforming-type.md` §17, and the place
  the other two ask through. Ruled the same day, all yes: its
  §11. Next: its §8, the one place first.
- **2026-12-09 — the trace of the specializer** (the review
  session). Ruled in `docs/records/book-pass/conforming-type.md`
  §15 and built: §16, with four asks. Next: what an instance gives
  back, and when a call is unfolded where it is written, both read
  with the trace.
- **2026-12-08 — a field fact of one value across a call** (the
  review session). Step 2 of
  `docs/records/book-pass/conforming-type.md` §8, built in part:
  §13, with three asks. A trace of the specializer and a standard
  test of it are proposed in §14, with three asks. Next, where the
  asks are ruled so: the trace, then what an instance gives back
  and when a call is unfolded where it is written.
- **2026-12-08 — a function over one already specialized** (the
  review session). The fault of
  `docs/records/book-pass/conforming-type.md` §11.3, mended: §12,
  with a recursive program added to the measure and two asks. A
  field fact of one value across a call (step 2 of its §8) is next,
  where the asks are ruled so.
- **2026-12-08 — the counts and the three-way measure** (the
  review session). The first step of
  `docs/records/book-pass/conforming-type.md` §8, built: §11, with
  a fault found (§11.3) and two asks, both approved. The mend of
  that fault is next, before a field fact across a call.
- **2026-12-08 — the conforming type, proposed** (the review
  session). `docs/records/book-pass/conforming-type.md`, with eight
  asks and an order of building in its §8. Nothing is built. The
  counts and the three-way measure are next, where the asks are
  ruled so.
- **2026-12-08 — `Type.generic`** (the review session). The third
  step of `docs/records/book-pass/generic-types.md` §8, built:
  §13, with the figures and two asks. Part 3 of
  `docs/records/book-pass/claim-knowledge.md`, a proposal, is
  next.
- **2026-12-08 — `Any`, and `Array` applied to a type** (the
  review session). The second step of
  `docs/records/book-pass/generic-types.md` §8, built: §12, with
  the figures and three asks. `Type.generic` is next.
- **2026-12-08 — constrained types** (the review session). Step 4
  of §11 of `docs/records/book-pass/types-and-conformance.md`,
  built: §15.4. Not built: the notation `Int & _ > 0`, and the
  refusal of a type with fields that draws `Int`, which waits for
  ten cases of the corpus. `Any` and `Array[Int]` are next.
- **2026-12-08 — generic types, proposed and ruled** (the review
  session). `docs/records/book-pass/generic-types.md`. Its §8 is
  the order now: constrained types; `Any` and `Array[Int]`;
  `Type.generic`; part 3 of
  `docs/records/book-pass/claim-knowledge.md` with the list of
  exact types; type variables; the setter's record. Constrained
  types are next.
- **2026-12-08 — narrowing goes** (the review session). Part 2 of
  `docs/records/book-pass/claim-knowledge.md` §4, built: §11, with
  the figures. The maintainer's hypothesis on entry points is
  recorded in §8, to be tested. Part 3, the conforming type, is
  next, as a proposal.
- **2026-12-08 — signatures and abstract types** (the review
  session). Step 3 of §11 of
  `docs/records/book-pass/types-and-conformance.md`, built: §15.3.
  Signatures are compared at an override and in conformance;
  `Function.of` writes one with no body; an abstract type is
  written by a signature in the spec of `Type.define`. Two asks:
  a reserved word as a member's name after a dot, and a function
  with no types conforming to no signature. Part 2 of
  `docs/records/book-pass/claim-knowledge.md` §4 is next.
- **2026-12-08 — a specialized instance written out is not
  specialized again** (the review session). The first mend of
  part 1 of `docs/records/book-pass/claim-knowledge.md` §4: §10.
  The proposal's asks are all ruled (§8). A second fault, where a
  later run in one process read what a specialization left, is
  mended with it. Taking narrowing out, part 2, is next.
- **2026-12-07 — what a claim teaches the specializer, proposed**
  (the review session).
  `docs/records/book-pass/claim-knowledge.md`. Narrowing is ruled
  a stopgap; this proposes what takes its place, in three parts,
  the first of which is a search in the specializer that does not
  end. Five asks. Step 3 of the types order waits on ask 1.
- **2026-12-07 — member symbols and the one rule of conformance**
  (the review session). Step 2 of §11 of
  `docs/records/book-pass/types-and-conformance.md`, built: §15.2.
  A member has symbols; a value conforms to each type its type
  drew; two members of one base name are held apart and read by
  `c[A.symbol("x")]`, or combined by the spec. By the ruling on
  the pull request the members are one collection of a module of
  its own, `members.alg`: seven modules. A call takes 157 steps
  for 165, and 44 specialized for 40. Two asks on the pull
  request are open. Step 3, signatures, is next.
- **2026-12-07 — the types code in modules of its own** (the
  review session). Step 1 of §11 of
  `docs/records/book-pass/types-and-conformance.md`, built: §15.1.
  `methods.alg`, `conformance.alg` and `defined.alg` leave
  `next/ext/standard/lib/standard.alg`. Nothing a program can ask
  changes; a call takes 165 steps as before. One test condition
  changes: three modules are six. Step 2, member symbols and the
  one rule, is next.
- **2026-12-07 — types and conformance, proposed** (the review
  session). `docs/records/book-pass/types-and-conformance.md`, by
  the rulings of §8.5 and §8.6 of
  `docs/records/book-pass/type-define.md`. One rule of conformance
  for every sort of type; a member named by a symbol that says
  which type introduced it; an override that keeps the symbol and
  says who wrote it; one base name drawn from two types combined by
  the spec; a getter and a setter on a computed member. Eight asks.
  Ruled in part the same day (its §14): members not combined are
  held apart and read by `c[x]` with a symbol; the spec combines
  by writing the base name; a setter gives a new value; the rule
  covers constraints and values that are not structures; an
  override conforms to a signature. Revised for those, and its
  nine asks ruled: all as recommended, but that a type with
  fields does not draw `Int`. Its terms are ratified. B-221 (styles of programming that change values in place)
  and B-222 (a type's name is a symbol of its module) are filed.
  The build and the fifth trial follow the rulings.
- **2026-12-07 — slice T4: interfaces** (the review session).
  `docs/records/book-pass/type-define.md` §9.5.
  `Interface.define`, conformance by drawing, and a loose type that
  asks names and types. `tests/typed-types.alg` and
  `tests/interfaces.alg` print their 17 pins as written. A call
  takes 165 steps for 250. The four slices are done; the fifth
  harness-decided trial is next, after its census.
- **2026-12-07 — a type holds one collection of members** (the
  review session). Ruled on pull request #460;
  `docs/records/book-pass/type-define.md` §8.3 and §9.4. A type is
  `{name, members}`, the nine types of the module among them; an
  entry is a record that says its kind: field, method or computed
  (§8.4). A call takes 250 steps for 284. Slice T4 is next.
- **2026-12-07 — slice T3: methods of a spec, and bundles** (the
  review session). `docs/records/book-pass/type-define.md` §9.3.
  A spec's function is a method; a type drawn gives its fields and
  its methods by copy; a name drawn from two types refuses.
  `tests/mixins.alg` prints its 8 pins as written. Drawing `Int`
  breaks no pin. Slice T4 is next, and the fifth trial after it.
- **2026-12-07 — a fifth harness-decided trial, ruled** (the
  maintainer, in conversation: "I agree with your two
  recommendations"). It launches when slice T4 of
  `docs/records/book-pass/type-define.md` merges. Its work is the
  pinned programs of `tests/*.alg` beyond the five that trial D
  scored, run as written against the standard language. The review
  session writes it as an amendment of
  `docs/plans/harness-decided-trials.md`, after a census of which
  programs are read today and how many pins each holds. Slices T3
  and T4 stay with the review session.
- **2026-12-07 — slice T2: a type a program defines, with fields**
  (the review session). `docs/records/book-pass/type-define.md`
  §9.2. `Type.define(spec)` gives a type; applied, it makes a
  value; `new`, `invert`, `eq` and `shown` are written in; the
  binding names the type. A last parameter after three dots takes
  the arguments left. Six tests in
  `next/ext/standard/types.test.ts`. A call takes 284 steps for
  281. Slices T3 and T4 are next.
- **2026-12-06 — slice T1: a type is a value of the type `Type`**
  (the review session). The proposal's six asks were ruled the same
  day, on pull request #457; `docs/records/book-pass/type-define.md`
  §8 holds the rulings and §9.1 what is built. The nine types of
  `next/ext/standard/lib/types.alg` are of the type `Type`, `Type` is its own
  type, and two types are equal where they are one. Four tests in
  `next/ext/standard/types.test.ts`. Slices T2 to T4 are next.
- **2026-12-06 — types a program defines, proposed** (the review
  session). `docs/records/book-pass/type-define.md`. The five
  programs of the types score all hold; the next three pinned texts
  need `Type.define` and `Interface.define`. The record gathers the
  rulings that bear on them, proposes what the build must settle and
  a cut in four slices, T1 to T4, and asks six things. Not ruled.
- **2026-12-06 — the test of steps that rested on another, mended**
  (the review session). By the maintainer's word on pull request
  #455: "go ahead and investigate the test."
  - *The cause.* A run's steps count what is loaded once for a
    process, in the run that first loads it. The same run made five
    times in one process took 582,398 steps and then 232,291 each
    time. `aCall` of `next/ext/standard/specialized.test.ts` takes
    the difference of two runs; by itself, its first pair had the
    350,107 steps between them.
  - *The mend.* `aCall` runs its text once before the two runs it
    measures. No condition of the test is changed.
  - *The right figure.* 281 steps a call for a function with types as
    written, 40 specialized; 203 and 31 narrowed by hand. The same
    by itself and with its file.
  - *Not mended.* A run's steps still depend on what the process
    loaded before it. Any test or measure that reads the steps of a
    single run, or of the first run of a process, has this in it.
  - *Ruled, 2026-12-06*, by the maintainer on pull request #456,
    asked whether a run's steps should stop counting what a process
    loads once: "this a completely normal situation in performance
    measurement. We want to measure what we're focused on and can
    affect, the rest is noise." Read as: the count stays as it is,
    and a measure leaves the loading out of what it compares, as the
    mend does. On the name `called`: "leave it consistent. We may
    review naming conventions, but not a priority."
- **2026-12-06 — optional arguments, as built** (the review session).
  By the maintainer's ruling on pull request #454.
  - *What is built.* A parameter with a default, in a function written
    in brackets or under a name: `function_with` in
    `next/ext/standard/lib/standard.alg`. What a function carries as
    its type holds `defaults`, an entry for each parameter. `called`
    in `next/ext/standard/lib/types.alg` fills in the arguments not
    written, each from those before it; `applied` and the array
    methods that take a function apply through it. `Array.slice`,
    `String.slice` and `String.replace` carry defaults.
  - *Refused.* An argument not written that has no default; a
    parameter with no default after one that has one. More arguments
    than parameters is the kernel's refusal, as before.
  - *Not built.* `this` in a default of a method a text defines:
    there is no such method until `Type.define`. A built-in method's
    default takes the value as its first argument.
  - *Changed.* Three claims of `next/ext/standard/types.claims.alg`
    called `replace` directly with three arguments. They call it
    through `called`.
  - *Measured.* The types score is 96 of 96, from 72.
  - *The cost to a call.* Every call asks whether the function has
    defaults. A function with types as written takes 281 steps a call
    where it took 271; specialized it takes 40, as before
    (`next/ext/standard/specialized.test.ts`, bound 300). A first
    build searched the function's type for the entry and took 333. So
    `defaults` is the first entry of what such a function carries,
    and a function that carries nothing is not searched.
  - *Found, not mended.* That test, run by itself, measures 1,223
    steps a call; run with its file it measures rightly. It rests on
    a test before it. Why is not found.
  - *Ruled, 2026-12-06*, by the maintainer on pull request #455.
    The three changed claims: "Ask 1 confirmed", with "we don't have
    another way to handle defaults when using Allegretto directly."
    The test that rests on another: "go ahead and investigate the
    test." It is looked into in a pull request of its own.
  - *Tests.* Four in `next/ext/standard/types.test.ts`, with controls.
- **2026-12-06 — five methods of an array, as built** (the review
  session). The members `tests/arrays.alg` calls, by the census
  `docs/records/book-pass/types-members-census.md` §6.
  - *What is built.* `slice(start, end)`, `concat`, `map`, `filter`
    and `reduce` on `Array`, in `next/ext/standard/lib/types.alg`. A
    function handed to one is applied as it stands: written there,
    under a name, or with types.
  - *Not built, and asked.* `slice` with one argument. A method takes
    the number of arguments it names; question 2 of the census's §8
    is open. `tests/arrays.alg` stops there at 15 of 32 and
    `tests/dot-access.alg` at 16 of 23.
  - *Changed.* The claim of `next/ext/standard/types.claims.alg` that
    `Array` has no method says it has five.
  - *Measured.* The types score is 72 of 96, from 61.
  - *Tests.* Four in `next/ext/standard/types.test.ts`, with controls.
  - *Ruled, 2026-12-06*, by the maintainer on pull request #454.
    Optional arguments are built: "some number of parameters at the
    end of the parameter list (possibly all of them) can have a
    default value defined, which can be an expression of the previous
    parameters (also including `this` for methods)". The changed
    claim: "Confirmed". They are built in the next pull request.
- **2026-12-06 — a pattern that names a type or a function, as
  built** (the review session). By the maintainer's rulings of
  2026-12-06, recorded in `docs/records/book-pass/m4-types-seam.md`
  §9.
  - *What is built.* `T{x, y: P}` by name and `f(P, Q)` by place, in
    `next/ext/standard/lib/standard.alg`. The module gains `of_type`
    and `made_by`. By place asks the method `invert` of the type or
    function; what has none is refused, and so is a pattern with a
    different number of places.
  - *Changed.* A call written as a pattern is no longer compared; in
    brackets of its own it is.
  - *Waits.* Nothing has `invert` until `Type.define` is built, and a
    function's is written once a form's definition is designed.
  - *Tests.* Eight in `next/ext/standard/types.test.ts`, with
    controls.
- **2026-12-06 — conditions in the standard language as built** (the
  review session). By ruling 5 on pull request #451.
  - *What is built.* `and` and `or` between expressions, in
    `next/ext/standard/lib/standard.alg`: a rule `conditions`, a row
    of the two words over the row of signs, and `expression` reads it.
    They give `both` and `either`. A clause's condition is read by
    that rule. `or` is reserved.
  - *Not built.* `if` with `then` on the next line: Allegretto's `if`
    reads it already.
  - *Measured.* The types score is 61 of 96, from 57.
    `tests/arrays.alg` holds 4 of 32 and stops at `slice` on an array.
  - *Tests.* Three in `next/ext/standard/types.test.ts`, with controls.
- **2026-12-06 — chunk N2c (matching in the standard language) as
  built** (the review session). By the seam's rows for matching and
  the rulings of `docs/records/book-pass/m4-types-seam.md` §8.
  - *What is built.* `when` in `next/ext/standard/lib/standard.alg`:
    the clauses on the line of the `when`, with an `else` or none, or
    a clause to a line in a block. A pattern is `_`, a shape in
    braces, a name, or an expression; `and` adds a condition. A name
    is compared where something binds it and bound otherwise, through
    `use_bindings`. The module gains `matched`, `matched_only`,
    `clause`, `any`, `exactly`, `bound`, `shaped`, `guarded` and
    `unmatched`. Allegretto's grammar module exports its layout
    terminals, `gap` and `bare_word`, for a notation that reads lines
    of its own.
  - *Changed from the seam, and asked.* One call holds every clause,
    so the value is evaluated once. A clause's function takes the
    names its pattern binds as parameters, so no name is invented.
    `T(a, b)` is not built: how a type takes a value apart is not
    ruled. `docs/records/book-pass/m4-types-seam.md` §9.
  - *Not copied from the present tree.* `tests/pattern-match.alg`
    expects 12 from `when point is {x: px, y: py} then x * y`: the
    present tree binds `x` and `y` beside `px` and `py`. Here the
    names bound are the pattern's only. Asked.
  - *Found.* A block of clauses cannot stand inside brackets: a block
    ends at the end of a line. `tests/arrays.alg` reads past its
    `when` and stops at `and` between two conditions, written with
    `then` on the next line: forms of no chunk yet. The types score
    stays 57 of 96.
  - *Tests.* Eight in `next/ext/standard/types.test.ts`, with controls.
- **2026-12-04 — reserved words moved, and a function with types
  made safe from the text's own bindings** (the review session). By
  the rulings of `docs/records/book-pass/reserved-words-and-shadowing.md`
  §7, points 1 and 2.
  - *The words.* Allegretto reserves seven: `if`, `else`, `import`,
    `export`, `true`, `false`, `use`. The seven it never used are
    reserved by the standard notation, beside `none`. A text of
    Allegretto may bind `when`, `is`, `of`, `and`, `error`,
    `instanceof` and `subtypeof`. `next/ext/allegretto/forms.md` says
    so. The bootstrap still reserves them: it is the acceptance
    stream's, and reads no text that binds one.
  - *The function with types.* Its form no longer writes the names
    `then` and `claim` into the tree. The standard module exports the
    kernel's two as `in_turn` and `claim_that`, and the form names
    them through the module, as every other form names what it
    calls. A text that binds `then` and `claim` gets 5 from
    `half(10)`, where on PR #415 it was refuted.
  - *What this does not build.* The ruling is general: a supplied
    name is resolved where the form is defined. What is built reaches
    only a name the defining module exports, and the form's author
    writes the node by hand. A name the module keeps to itself, and a
    way to write a form's meaning so that its names are scoped with
    no such node, are a design of their own: asked in the pull
    request.
  - *Ruled on PR #423, 2026-12-04*, by the maintainer: what is built
    is enough for now. Both of the others will be needed later: a
    part of the tree that carries a value, so that a form's meaning
    reaches a name its module keeps to itself; and a way to write a
    form's definition, its shape with a parameter by name and
    nonterminal and its meaning as a body scoped where it is written.
    The review session writes them as one design record, with the
    first as a way to build the second. Not started.
  - *Measured.* Reading score 31 of 31 after the tree of
    `standard.alg` is kept again, 11,776,240 steps. Types score 30 of
    96, unchanged.
  - *Tests.* Two in `next/ext/standard.test.ts`.
- **2026-12-04 — the standard module's types in a file of their own,
  and the three kinds of member** (the review session). It is the
  second part of the first chunk of the fourth harness-decided
  trial, by a ruling of `docs/plans/harness-decided-trials.md` §12
  that the maintainer confirmed that day.
  - *What is built.* The standard language is three modules under
    `next/ext/standard/lib/`. `value.alg` is what a value carries:
    the field `type`, `typed`, `type_of`. `types.alg` is the nine
    types, each `{name, methods, computed}`. `standard.alg` is the
    notation and what its forms call; it gives each type under its
    own name. Only `types.alg` and its test files are the trial's.
  - *`member`* looks for a field, then a computed member, then a
    method. A field is read only of an object, and only where the
    object has that entry. A method is given bound: a value of type
    `Function` that `applied` applies to the value and then to the
    arguments written. So `f = x.add` and `f(1)` work.
  - *Measured.* The three modules build in 9,292,957 steps, 39 s,
    once. The types score is 30 of 96 as before. The reading score
    has every tree but that of `standard.alg`, whose text changed;
    it is kept again, and the sum is 11,799,084 steps where it was
    12,544,156.
  - *Tests.* `next/ext/standard/types.test.ts`, seven, and
    `next/ext/standard/types.claims.alg`, the claims of the types'
    own methods, run on the modules as shipped built. It is no
    `.test.alg`: those are run by the acceptance stream's runner,
    which has no platform module to import. The trials plan's header
    is mended to name it in a pull request of its own. Fault with a control, in place and restored: a
    method looked for before a computed member, and the test of the
    order fell.
- **2026-12-04 — chunk N3 (what a text is handed), second part as
  built** (the review session). By the rulings on asks 2 and 3 of
  `docs/records/book-pass/m4-types-slice.md` §8.
  - *What is built.* `next/ext/standard/configuration.ts`: the usual
    configuration of the standard language, as lines whoever begins a
    reading hands. They are `capability output`, `import standard`,
    `print(v) => output.write(standard.shown(v))`, and one binding for
    each of the module's nine types. `runStandard` runs a file so.
    Nothing of the loader or the module changed.
  - *The oracle of the fourth trial.* `npx tsx next/ext/types-score.ts`
    runs the five programs of the slice as they are written and counts
    the pins that hold, each by its place among the lines printed. As
    built: 30 of 96. `tests/logical.alg` holds all 19. `tests/types.alg`
    holds 3 and is refuted at "no add on String"; `tests/dot-access.alg`
    0, at "no member length on String"; `tests/objects.alg` 8, at
    `keys`; `tests/arrays.alg` 0, refused at a form of
    chunk N2c (matching in the standard language). 3,874,257 steps
    for the five.
  - *Only the types are handed by name.* The module also exports the
    functions its forms call, `member` and `applied` among them. A
    form names those through the module, so a text needs none of them
    bound, and handing them would hide a program's own name of the
    same spelling.
  - *Found.* A type is not yet a value with a type, so `Int == Int`
    is refuted: "a value with no type". It is the types extension's.
  - *Tests.* Seven in `next/ext/standard/configuration.test.ts`. Fault
    with a control, in place and restored: `print` made to show 1
    whatever it is given, and four tests fell.
- **2026-12-04 — chunk N2f (the standard language shipped built) as
  built** (the review session). Ruled on PR #415 the same day.
  - *What is built.* The standard language's modules are the texts of
    `next/ext/standard/lib/`; the one there now is `standard.alg`,
    moved from beside the programs. `next/ext/shipped.ts` has the
    engine build each from its text, starting from the platform's
    records, and saves it as a record. The records are kept under
    `dist/`, in a file named by a hash of the platform's texts and
    these, so a changed text is another file. `runFile` of
    `next/ext/run.ts` starts from the platform's modules with these
    after them.
  - *Why the engine and not the bootstrap.* The module binds `none`,
    which the bootstrap reserves. The bootstrap is the acceptance
    stream's, and it need not learn the standard language's words.
  - *What a program sees.* `import standard` and a reading begun with
    the standard notation find the module among the platform's, made.
    A `standard.alg` beside a program still hides it, as any text
    beside a program hides a platform module.
  - *Measured.* The first program's first loading: 570,028 steps,
    1.9 s, where it took 8.34 million and about 28 s. Building the
    record: 8,673,839 steps, 33 s, once for each change of a text.
    The record is 263,868 bytes. A process that finds no file under
    `dist/` builds it, so a fresh checkout pays once, in the first
    process that asks.
  - *Tests.* Three new in `next/ext/standard.test.ts`: no text of the
    library is read and one module is made; the record's identity is
    that of the module made from the text; a first loading stays
    under 1.5 million steps. Three tests of a language whose text
    must be read now put the module's text beside the program
    themselves; none of their conditions changed. Fault with a
    control: `runFile` started without the records, and the first new
    test fell with "the module standard is found neither as … nor
    among the platform's modules"; restored, it passed.
  - *Not done here.* `next/ext/reading-score.ts` still reads the
    module's text for its own driver. A launcher of the acceptance
    stream starts from the platform's records alone; `shipped()` is
    there for it to call.
- **2026-12-04 — chunk N2d (the standard language's forms that add
  a rule) as built** (a sub-agent of the review session built it
  while the session wrote the types slice; the session read the
  change, kept the changed tree of the reading score and ran the
  suite).
  - *What is built*, in `next/ext/standard/standard.alg` (since chunk
    N2f (the standard language shipped built) at
    `next/ext/standard/lib/standard.alg`). `x: T = v`
    gives `conforming(v, T)`. `(x: T, y): R => e`, and the line
    `f(x: T): R => e`, give `function_of([T, []], R, …)` with a
    claim before the body for each parameter that has a type and
    `returning(R, …)` around it. `v instanceof T` gives `conforms`
    and `A subtypeof B` gives `subtype`, both as tight as `<`. `~T`
    gives `loose(T)`. `F of v` gives a call of `field` with the
    name as a symbol, and `error e` gives `raised(e)`; both bind as
    a sign before an operand does. A text with a part in braces
    gives `joined` of its parts, each part in braces through
    `shown`. `none` reads the module's binding of that name (first
    built as `no_value`; see the ruling below).
  - *The functions behind them are stand-ins*, as chunk N2b's are:
    a type is under itself only, a loose type asks for methods by
    name, `shown` is a method of the four types of values written
    out. The types extension replaces them.
  - *Allegretto's grammar* exports eight of its terminals, with no
    rule changed, so a notation writes its forms with them.
  - *Steps for one evaluation*, the Allegretto equivalent first:
    `x: T = v` 2 and 58; a call of a function with two typed
    parameters and a typed answer 1 and 145; `instanceof` 36;
    `subtypeof` 8; `~T` 3; `type of v` 11; `error e` 10; a text
    with one part in braces 3 and 210; `none` 0 and 1. These are
    the goal for B-208 (specialization and partial evaluation made
    one), as chunk N2b's table is.
  - *What it costs to read.* The text of `standard.alg` doubled, to
    19.5 KB. Its first loading in a kernel went from 4.26 to 8.34
    million steps, about 28 seconds; a later loading, with the
    language kept, went from 380,032 to 406,391 steps for
    `first.main.alg`. The reading score reads that text, so its sum
    went from 7,979,261 to 12,515,968 steps, with every other tree
    the one kept. The review session kept the changed tree of
    `standard.alg`: the text changed, not the reading. This makes
    the ruling of 2026-12-04 that the standard language ships
    built, "later", worth bringing forward: asked on this chunk's
    pull request.
  - *Probe.* Twenty faults put into the new functions, with a
    control, each restored: nineteen caught at first, and the
    twentieth (a loose type that asks for one method only) after a
    case was added.
  - *Left out.* A function type written as a type, `(A) => B`. An
    error handed on through a sign. A stroke before a brace in a
    text with no part in braces is still refused.
  - *Asked on the pull request.* What a part not written is, `[]`
    as built or a type of everything. The name `no_value` behind
    `none`, a word Allegretto reserves. That `then` and `claim` in
    a typed function's body are read as the text binds them, so a
    text that binds either name changes them. The level of
    `instanceof` and `subtypeof`.
  - *Ruled on PR #415, 2026-12-04.* The level of `instanceof` and
    `subtypeof`: agreed. The standard language shipped built is
    brought forward: agreed, "fully justified"; it is the next
    chunk. Three asks were answered with questions and stay open:
    how a part not written differs from a type of everything, and
    whether a return type not written is the type partial
    evaluation finds for the body; what `none` and `no_value` are
    to each other; and whether a form makes `then` and `claim`
    reserved, which the maintainer asked to be settled as a
    position on reserved words and shadowing in general.
  - *Ruled the same day, second round.* **A part not written is
    `[]`: agreed.** It means "not written, to be found"; that a
    return type not written is the type partial evaluation finds
    for the body goes to the proposal of B-208 (specialization and
    partial evaluation made one) as a requirement. **`none` is taken
    out of Allegretto's reserved words and defined in the standard
    language.** The maintainer: a language built as an extension
    must be able to redefine terms, or it has to be a language of
    its own; and `no_value` does not work as a name. Built on this
    pull request: `next/ext/lib/allegretto.alg` no longer reserves
    the word, the standard module binds `none`, and the notation
    reserves it with `change.reserve`, so a text read as the
    standard language may not bind it. The bootstrap's grammar,
    which is the acceptance stream's, still reserves it: said in
    the pull request's section for the other stream. **`then` and
    `claim`: open**, for the position on reserved words and
    shadowing. The maintainer asked for an example. Run on this
    branch: a module that binds `then(a, b) => a` and writes
    `half(n: Int): Int => n / 2` is refuted at `half(10)` with "a
    claim that is not true", where the same module without that
    binding writes 5. A module that imports `half` from another
    text and binds `then` itself writes 5: the binding reaches only
    the typed functions of the module that holds it.
- **2026-12-04 — chunk N3 (what a text is handed), first part as
  built** (the review session), by the maintainer's rulings 2 and 3
  of 2026-12-04 on `docs/records/book-pass/m4-types-slice.md`.
  - *What was ruled.* A program of the standard language writes
    `print(1 + 2)` with no import and no capability, and that is one
    configuration: another may hand other modules and capabilities,
    or none. So what a text is handed is said by whoever begins the
    loading, and is no rule of a language.
  - *What is built.* `load` of `next/ext/lib/loader.alg` takes
    `given.handed`: the tree of a text of header lines and bindings,
    in Allegretto. A line of it stands in every text of the loading
    as if the text wrote it first, unless the text declares or binds
    that name itself. A statement among the lines is left out. A
    module the lines import is read as Allegretto and is handed
    nothing, as a notation's module is written in the language below
    it. `load` and `runFile` of `next/ext/run.ts` take the lines as a
    text and read them once for a kernel.
  - *Not built here.* `print`, the names of the standard module a
    text is handed, and the lines themselves for the standard
    language: they need `shown`, which chunk N2d (the standard
    language's forms that add a rule) brings. No command hands lines
    yet.
  - *Measured.* A one-line Allegretto text handed three lines loads
    and runs in 69,233 steps, 15,448 with none handed and a finding:
    the difference is the module the lines import, read. The reading
    score is unchanged: 31 of 31, 7,979,261 steps.
  - *Probe.* Four faults put into the new functions of the loader,
    with a control: a text's own line not preferred, no file read as
    the language below, statements kept, headers not handed. Each
    was caught by the four tests added to
    `next/ext/loader.test.ts`. The probe ran in the worktree and the
    file was restored after each.
  - *Left open.* A finding in a line handed shows the place in the
    lines, not in a text. A name the lines bind and the text never
    reads costs nothing at a run; whether it should be listed for a
    reader of the text is not decided.
- **2026-12-04 — chunk N2e, second half as built** (the review
  session), by the maintainer's ruling of 2026-12-04 on the ask of
  PR #401: the runner keeps a language between loadings now, and the
  standard language ships built later, when the types extension
  replaces the functions of `standard.alg`.
  - *The loader* (`next/ext/lib/loader.alg`) exports `language`:
    what a loading needs of its language, the reading begun in the
    changed grammar and the language's module as loaded. `load` takes
    it back as `given.kept` and then loads nothing for the language.
  - *The runner* (`start` of `next/ext/run.ts`) asks for it once for a
    directory and a language, notes every text read for it, one that
    was absent included, and keeps it for the kernel. At a later
    loading it reads those texts again and compares. If each is the
    same it hands the kept value over. If one differs it lets the
    value go and asks again. A language that is refused is not kept.
    A caller that asks to be told of each module made gets nothing
    kept, so it is told of the language's module every time.
  - *Steps of a loading read as the standard language*, second
    loading on one kernel, before and after: a two-line text
    3,905,219 and 24,625; `first.main.alg` 4,261,571 and 380,032;
    `forms.main.alg` 4,599,993 and 721,061. With the first half, a
    two-line standard text loads in 24,625 steps where it took
    8,433,954 on 2026-12-03.
  - *Tests*, four in `next/ext/standard.test.ts`: a second text in a
    kept language loads in fewer than 400,000 steps; a language kept
    is let go when a text read for it has changed; a refused language
    is refused at each loading; a caller told of modules is told of
    the language's each time. With the comparison taken out, on a
    copy of the tree, the second of them fails.
  - *Left*: a `use` line still loads its notation's module and lets
    go of it. Nothing measured asks for that mend yet.
  - *Trial C does not wait for this*, by the maintainer's ruling of
    the same day. Its orchestrating session was started on
    2026-12-04 at 01:07 UTC.
- **2026-12-03 — the oracle of trial C as built** (the review
  session), under B-174 (the book pass) by section 11 of
  `docs/plans/harness-decided-trials.md`, where it is chunk
  C0 (the oracle of trial C).
  - *The command.* `npx tsx next/ext/reading-score.ts` reads the 31
    texts of `next/ext/reading/texts.json` with the engine, 20 as
    Allegretto and 11 as the standard language, on one kernel. For
    each it writes what the reader gave as one text: every part of
    the tree in its order with every place, or the refusal with its
    words. It compares that with the text kept under
    `next/ext/reading/kept/` and prints the steps. 21 of the texts
    give a tree and 10 a refusal. No text of the list is a file the
    trial may change.
  - *The start.* On `main` with chunks N2e (the standard language's grammar prepared once)
    and K22 (the cause of a function made that applies an unknown where it means nothing)
    merged: 31 of 31 trees are the ones kept, 8,420,188 steps, about
    a minute. Reading `standard.alg` is 3,650,019 of them.
  - *The test*, `next/ext/reading-score.test.ts`, holds the same in
    the suite, and that each text of the list has a tree kept.
  - *The probe.* 14 faults were put into the engine's own texts one
    at a time, on a copy of the tree, with a control. The score
    caught 11: a place that ends after the space that follows; the
    stop of a sequence taken from the wrong item; a line that begins
    at its newline; the items of a repetition last first; a line at
    the same column carried on; a block ended by a line at its own
    column; a level that groups from the other side; an operation's
    place ending with its left operand; a refusal's line and column
    changed over; a refusal one byte on; the least of two ranges
    taken for the greater. It did not catch 3: a stateful terminal
    that gives no bytes, a deeper line taken for a line of the block,
    and space carried the wrong way in `flat.alg`. Neither language
    reads through those parts. The engine's own tests, run by
    `next/ext/ext.test.ts` in the suite, caught all three. So the
    oracle as a whole, the score and the suite, caught 14 of 14.
  - *What the score does not hold.* `flat.alg`, `map.alg`, `set.alg`
    and `names.alg` are read through little or not at all by the two
    languages. Their own tests in the suite hold them.
- **2026-12-03 — chunk K22 as built** (the review session).
  Chunk K22 (the cause of a function made that applies an unknown where it means nothing)
  found the cause of B-218 (a function made that applies an unknown where it means nothing)
  and mended it.
  - *The cause.* A function written in a body being specialized is
    asked, when it is evaluated, whether it holds an unknown of that
    body. One that does gets no specialized instance outside the
    body. A function written directly as an argument, as `x => g(x)`
    in `walk_with(x => g(x), t, at)`, is not put off as other
    arguments are: `later` hands it over tied to its scope, and
    nothing evaluates it before `specializedFor` reads the arguments.
    So it was never asked, counted as known, and an instance of
    `walk_with` was made around it. In that instance `g` means
    nothing. A function bound to a name of a block first, as in the
    cases chunk K21 wrote, is evaluated on the way and was right.
  - *The mend*, in `specializedFor` of `next/kernel/machine.ts`: a
    function among the arguments is evaluated before the arguments
    are read, as an argument put off already is.
  - *The test.* The test marked to do in `next/ext/walks.test.ts` is
    a test now: the function made answers as the original on all
    five texts, in 199 steps where the original takes 267. The suite
    has 13 tests to do where it had 14.
  - *Why one of chunk K21's faults hid it.* That fault took a nested
    function's own parameters for unknowns of the body around it, so
    every function with a parameter counted as holding one.
- **2026-12-03 — chunk N2e, first half as built** (the review
  session). Chunk N2e (the standard language's grammar prepared once)
  was planned on a finding of chunk N1 that was wrong about the cause.
  Measured on one kernel, changing Allegretto's grammar by the
  standard notation and preparing the result take about 0.1 million
  steps together. The steps went into reading text:
  - *The language's own text was read twice in a loading.* The loader
    loaded the notation's module to begin the reading and let go of
    what it had loaded, so the program's forms, which call that
    module, had it loaded again. `standard.alg` takes 3.8 million
    steps to read. Mended in `next/ext/lib/loader.alg`
    (`with_language`): the module is loaded once, before the text,
    and the text's loading begins with it loaded. Only that module is
    carried over. A text the language needs was read as Allegretto;
    the same text needed by the program is still read again, as the
    language.
  - *The text of Allegretto's own functions was read at every
    loading*, 0.8 million steps. Mended: the loader exports
    `own_read`, `next/ext/run.ts` calls it once for a kernel, and
    `given.own` is the tree.
  - *Steps of a loading, before and after*, second loading on one
    kernel: a two-line text read as Allegretto 807,430 and 22,037;
    a two-line text read as the standard language 8,433,954 and
    3,905,219; `first.main.alg` 8,809,037 and 4,261,571;
    `forms.main.alg` 9,147,460 and 4,599,993.
  - *Tests*, two in `next/ext/standard.test.ts`: a loading reads
    `standard.alg` once, and a short text's second loading takes
    fewer than 100,000 steps. Both fail with the loader as it was, on
    a copy of the tree.
  - *What is left*, for the second half: every loading still reads
    `standard.alg` once, 3.8 million of the 3.9 million steps a short
    standard text takes. A `use` line also loads its notation's
    module and lets go of it, so a text that both uses and imports a
    module reads it twice. Proposed on the chunk's PR, not built.
- **2026-12-03 — trial B ended, and the marks of its oracle taken
  off** (the review session). The kernel's seven walks keep stacks
  of their own: `npx tsx next/kernel/deep-walks-score.ts` reads 10
  of 10 on `main`, run by the review session with the marks off.
  The ten tests are counted by the suite from here. The maintainer
  ruled the trial's asks on 2026-12-03, recorded in
  `docs/plans/harness-decided-trials.md` §8. What they leave this
  stream is chunk
  K21 (the parts and the order of the walks trial B mended, held by tests), before
  B-208 (specialization and partial evaluation made one).
- **2026-12-03 — chunk N1 (a reading that begins in a notation
  handed to it), built** (the review session).
  - *Built.* `reader.begun(notation)` gives Allegretto's grammar
    changed by a notation, and `reader.read_in` reads a text in it.
    The loader takes one thing more, `language`: the path of a
    notation, as a `use` line writes one. The texts it loads are read
    in that grammar. The notation's own module, and what that module
    needs, are read as Allegretto. `levels.remade` gives a row of
    signs with another function for what its signs give. The runner
    hands the path on.
  - *The stand-in.* `next/ext/standard/standard.alg`: a notation that
    wraps two rules of Allegretto's grammar and adds none. A number
    or a text written out gives a call of `literal`; `+` and `-` give
    calls of `sum` and `difference`, which go by what their operands
    are, held in a metadata field. Nothing of it is the standard
    language's design.
  - *What the question of the report's §3 came to.* A notation can
    replace what a literal gives. `meaning.alg` is unchanged. So the
    standard language can be one notation.
  - *A statement to the maintainer corrected.* The session said the
    loader already had a place for a notation handed at the start.
    It had not: it had one for the notation a `use` line names. This
    chunk adds the other.
  - *Found, for the chunks after.* A reading in a handed notation
    takes about three times the steps of the same text read as
    Allegretto (2,614,594 beside 830,078 for a text of three lines):
    the changed grammar is prepared again at each loading, where
    Allegretto's is prepared once. A number written out is no rule
    of its own in Allegretto's grammar, so the stand-in wraps the
    rule `primary`; a minus before a number is then a negation of a
    call, and the least integer cannot be written. Both are for
    chunk N2.
  - *Ruled on PR #378, 2026-12-03*: the maintainer confirmed the
    chunk as built, took the correction, and took both findings as
    work for chunk N2. The term "stand-in language" stands until
    chunk N2 replaces what it names.
- **2026-12-03 — the decision review for milestone 4's types, its
  first output proposed** (the review session).
  `docs/records/book-pass/m4-types-seam.md` names the function each
  form of the standard language's notation calls, and what it is
  handed. Four asks: the rule that a form names one function and
  decides nothing about types; the list; a name in a pattern always
  binds; one function for every sign. Nothing is built.
  - *Ruled on PR #379, 2026-12-03*: the rule agreed; one function
    for every sign agreed; the term "seam" ratified. The list agreed
    for most, with two changes: `a && b` gives `both(a, b)` with no
    function written around `b`, since the kernel evaluates an
    argument when it is needed; and `member` gives a method bound to
    its value. A name in a pattern is not ruled and is discussed
    first.
  - *Ruled in the session, 2026-12-03*: names in patterns, as a
    mechanism (the record's §8). A form says what it wants of a
    name through a function that gives a node of the tree: bind,
    read, or read-or-bind. The meaning rules resolve the nodes when
    the scope has been read. Kernel names and namespaces do not
    count as bound; a name is bound inside its own definition; a
    name twice in one pattern is one binding. A form learns which
    names turned out bound through `use_bindings`, and the two
    reading functions are written with it. A form that holds a
    value once across several bindings binds several names to one
    expression, and the meaning rules write the hidden name. Open:
    narrower scopes, by use case.
- **2026-12-03 — chunk N2 cut into three, and chunk N2a (the nodes
  by which a notation's form asks about names), built** (the review
  session).
  - *Ruled in the session, 2026-12-03*: chunk N2 (the forms milestone
    4 needs) is three chunks, each its own pull request: N2a, the
    name nodes; N2b, the forms with no pattern; N2c, matching. The
    review's next output, the types extension's own surface, is
    written after N2a and before N2b.
  - *Built.* `next/ext/lib/meaning.alg` answers a node
    `use_bindings`: it calls the node's function with the names
    asked about that are bound and those that are not, and what the
    function gives stands in the node's place. A name bound later in
    the block counts, and so does the name being defined. The
    kernel's names, the namespaces and Allegretto's own functions do
    not count. A line `bind` binds several names to one value, which
    the rules hold under a name made from the line's place, as
    `<3:1>`. `next/ext/lib/names.alg` makes the nodes: `use_bindings`,
    `fetch`, `fetch_or_bind`, `bind`, `finding`. The reader's
    comparison of two readings passes over an entry that holds a
    function on both sides (`next/ext/lib/engine.alg`).
  - *Added to what was ruled, for the maintainer to rule.* The node
    carries `parts`: the parts of the tree its function places. Two
    walks of the rules run before any scope is known, and cannot call
    the function: the one that finds which modules a text needs
    loaded first, and the one that finds which names a statement
    uses. They read the parts. So the rules hold the function to its
    parts: what it gives may read no name and no module beyond the
    names asked about and what the parts read, and a notation that
    breaks this has a finding. And Allegretto's own functions
    (`is_failure`, `handle` and the others) are treated as the
    kernel's names are: not bound.
  - *How it is known.* The test modules of `meaning.alg`,
    `engine.alg` and `names.alg`. Seven faults were put into a copy
    of the tree, one at a time, and each made a test fail; the first
    run missed one, that each name reads the value held, and a claim
    was added for it.
  - *Ruled on PR #384, 2026-12-03*: the chunk stands as built. The
    node's `parts` and the check that holds its function to them
    stand. Allegretto's own functions do not count as bound. The
    node makers live in `next/ext/lib/names.alg`.
- **2026-12-03 — the decision review for milestone 4's types, its
  second output proposed** (the review session).
  `docs/records/book-pass/m4-types-surface.md` says what the
  functions of the seam work on: one field `type` that no primitive
  hands on; a type as its constructor, carrying what it is; members
  looked up on the type; a sign with no method refused; interfaces
  declared; and two ways to keep a member private. Eight asks.
  Nothing is built.
  - *Ruled 2026-12-03, in three rounds on the record's pull
    request* (its §10). As proposed: the field; what is left out of
    milestone 4; the default `eq`; the names. A function with no
    annotation needs no call, and passes where a function type with
    parameters is asked. A missing method refuses; the left
    operand's method handles coercion, and `Int` with `Float`
    refuses to start with. Private members are the module's by a
    key now, and the type's by a later proposal to the kernel.
    Changed from the proposal: a type is an object whose `type` is
    `Type`, with its constructors as methods, and an application is
    a form, ``applied(f, [a, b])``.
- **2026-12-03 — chunk N2b (the standard language's forms that have no pattern), its first part built**
  (the review session).
  - *Built.* `next/ext/standard/standard.alg` is the standard
    language's notation in place of the stand-in. It adds no rule
    to Allegretto's grammar and changes what five rules give. A
    value written out gives a call of `literal`; a list and a
    record, of `array` and `object`; a sign between operands, of
    `operated` with the sign's name; `&&` and `||`, of `both` and
    `either`; `p.a`, of `member`; `p[i]`, of `at`; an application
    and a pipe, of `applied`. A function with no annotation and a
    symbol are left as written.
  - *The functions the forms call are the least that runs a
    program*: four types of values written out, with the methods of
    their signs. They are not the types extension, which replaces
    their bodies and keeps their names.
  - *One finding of chunk N1 mended.* A minus before a number
    written out is part of the number, and the least integer can be
    written. The notation's call remembers the number as written;
    no rule of Allegretto's grammar changed.
  - *Three places the build left the seam*, each ruled below.
    `applied(f)(a, b)` in place of ``applied(f, [a, b])``: Allegretto
    has no way to apply a function to a list of arguments. A sign
    names a function by its number of operands, `operated_1` and
    `operated_2`: a function takes a fixed number of arguments. And
    `member` reads an entry of a structure that carries no type,
    which is what a module and a capability are.
  - *What a ruling means in a program.* `int.text(1) ++ "!"` is
    refused: what a primitive gives carries no type. The program of
    chunk N1 that joined such texts now writes them one by one.
  - *Measured*, steps for each form in a loop, beside the same text
    read as Allegretto. Hand-written ideal: not written.

    | Form | Allegretto | Standard |
    |---|---|---|
    | a turn of the loop: `==`, `-`, an application, two numbers | 5 | 207 |
    | `a + b` | 1 | 39 |
    | `if a < b then … else …` | 2 | 96 |
    | `a == a && b == b`, in an `if` | 6 | 280 |
    | `p.a` | 2 | 31 |
    | `p[i]` | 2 | 26 |
    | `f(a)` | 1 | 6 |
    | `[a, b]` | 1 | 10 |
    | `{x: a}` | 1 | 10 |

    Nothing is specialized here. The seam rests on the specializer
    opening these calls where the types are known, which is
    B-208 (specialization and partial evaluation made one).
  - *Not in this part*: the forms that need a rule added to the
    grammar (a type written beside a value, a function with types,
    `instanceof`, `subtypeof`, `~T`, `F of v`, `error`, a text with
    parts in braces, `none`); and chunk N1's other finding, that a
    notation handed at the start has its grammar prepared at each
    loading.
  - *Ruled on PR #392, 2026-12-03.* `applied(f)(a, b)` approved.
    The maintainer preferred that a sign go through `applied` too,
    with the sign's name in place of the function, and failing that
    a function named by the number of operands. The first does not
    work: what `applied` gives would have to take one argument for
    `-a` and two for `a + b`, and Allegretto writes no function of
    any number of arguments. So the functions are `operated_1` and
    `operated_2`; no sign takes three. A structure with no type is
    supported, as a function with none is. The chunk is cut in two:
    the forms that add a rule are
    N2d (the standard language's forms that add a rule). Chunk N1's
    other finding is a chunk of its own:
    N2e (the standard language's grammar prepared once). The steps
    table is the goal for the specializer: close to Allegretto's
    counts now, and a redesign where that is not enough.
    To review after this chunk: which of the kernel's calls a
    program should reach as primitives, as was discussed for a cell
    and for building a function.
- **2026-12-03 — a kernel primitive that applies a function to a
  list of arguments, proposed** (the review session).
  `docs/records/book-pass/kernel-apply.md`, at the maintainer's word
  on PR #392. `apply(f, args)` is the interface's `expression`
  reached by a program. With it the standard language has one
  function behind every application and every sign. The record
  reviews the kernel's other calls and proposes no other. Six asks.
  Nothing is built.
  - *Ruled on PR #393, 2026-12-03*: all six asks confirmed. The
    primitive is aligned with the description's form of an
    application, a function and a list of arguments. The
    interface's version goes from 2 to 3. Filed:
    B-217 (one representation for an expression and its description).
- **2026-12-03 — chunk K20 (a function applied to a list of arguments), built**
  (the review session).
  - *Built.* The kernel primitive `apply(function, arguments)` in
    both kernels, by `docs/records/book-pass/kernel-apply.md`. The
    arguments are the entries of a structure that have no key. It
    makes the application a text writes with its arguments in a row
    and evaluates it as that one is: an entry is evaluated only
    where the function needs it, and too few or too many refuses in
    the same words. The interface's version is 3. Allegretto binds
    the name.
  - *The specializer needed nothing.* Where the function and the
    list are known the application made is opened as any other, and
    the function made holds no call of `apply`
    (`next/kernel/apply.test.ts`).
  - *The standard language has one function behind every
    application and every sign*: `applied(f, args)`. What is
    applied is a function, or a symbol, which is the method of that
    name on the first argument's type. `operated_1` and
    `operated_2` are taken out.
  - *The bootstrap does not know the name.* Its emitter's list of
    the names Allegretto binds is the acceptance stream's; no text
    it reads uses `apply`. The engine's runner hands the name to
    the texts it reads, beside the two for metadata fields.
  - *Measured*, steps for each form, as chunk N2b measured them.
    Hand-written ideal: not written.

    | Form | Allegretto | Chunk N2b | Now |
    |---|---|---|---|
    | a turn of the loop | 5 | 207 | 221 |
    | `a + b` | 1 | 39 | 44 |
    | `if a < b then … else …` | 2 | 96 | 101 |
    | `a == a && b == b`, in an `if` | 6 | 280 | 290 |
    | `p.a` | 2 | 31 | 35 |
    | `p[i]` | 2 | 26 | 30 |
    | `f(a)` | 1 | 6 | 10 |
    | `[a, b]` | 1 | 10 | 14 |
    | `{x: a}` | 1 | 10 | 14 |

    An application costs 4 steps more and a sign 5. The last four
    rows each hold one application more than the form named, so
    their rise is that application's.

## 8. Sessions

This section is self-contained.

**Two sessions, one repository.** The repository is the only state the
two sessions share. Neither reads the other's conversation.

- **The review session** runs this stream and, since amendment M3 (§6),
  the tidy-up stream under its own plan. The maintainer discusses each
  chapter there. It works in worktrees under `.claude/worktrees/`, one
  single-use branch per PR, and opens each PR for the maintainer. It
  reports through this plan's §7 (one bullet per PR, dated, with counts
  and lint lines), through the tidy-up plan's §7, and through its PRs,
  whose bodies carry W-008's four parts. It reads B-182 when a chapter's
  edit merges and opens tidy-up chunks from it.
- **The orchestrating session** runs the implementation streams, the
  leading edge of the language toward the next validating demo, and
  keeps the maintainer's status board. The board reads this plan's §7
  and the tidy-up plan's §7.

**What each session never does.**

- The review session edits code in two kinds of chunk only (R32, §6).
  In a chapter chunk, once B-186 (a lane for the monotonic pass) lands,
  it makes the chapter's decisions' own code and test changes under
  §2.7, and nothing else; until then a chapter chunk edits no `src/`,
  `lib/`, `tests/`, `demos/`, `bench/` or `scripts/` file, except the
  ids baseline under M1 (§6). In a tidy-up chunk it edits only the
  unit's files that the tidy-up plan's boundary names. A change in a
  file inside an active implementation stream's boundary is ruled by
  the maintainer case by case (R32). It never edits another stream's
  backlog items, lane row, manifest row or changelog section.
- The orchestrating session never edits `docs/book/**`,
  `docs/reading-order.json`, `docs/records/book-pass/**`, this plan or
  the tidy-up plan, except `units.md` status cells under §2.4; never
  appends a line to B-182, checks one off or rewrites one; never edits
  this stream's or the tidy-up stream's backlog items, lane row,
  manifest row or changelog section. Its implementation streams declare
  their boundaries in their plans' headers, which is how a tidy-up chunk
  knows what to wait for.
- Neither session lowers a ratchet baseline outside the B-164 rule, or
  merges a PR: both streams are human-gated.

**Starting.** The review session reads, in order: `CLAUDE.md`; this
plan; `docs/plans/book-pass-briefs.md`; `docs/plans/book-chapters-now.md`
(§3.1 and §6, the precedent); `docs/book/allegretto/evaluator.review.md`
(what a count looks like); `docs/book/README.md` and
`docs/reading-order.json`. It then starts the first chunk in §5 that is
not waiting.

## 9. The kernel that keeps its own stack

This section is the plan of the nine chunks that close the rebuild's
rows of §5's table. It is self-contained for a reader who knows the
decision inventory.

### 9.1 Outcome

A second kernel variant, here called **the machine**, which evaluates
with a stack of its own. The reference kernel stays as it is. "One
reference kernel is the root of trust" says a variant "is trusted as far
as it agrees with the reference", so the reference is the oracle: the
machine is right where it answers as the reference does, and where a
ruled decision says it must answer otherwise, a test says so by name.

When the last of the nine closes, `next/kernel/create.ts` gives the
machine, and
the reference stays in the tree, small and slow, to compare against.

### 9.2 What the rulings ask of it

Each line names the decision that asks.

| The machine must | Decision |
|---|---|
| Recurse as deep as its budget and memory allow | "Limits are step budgets" |
| Run a loop written as a recursion in constant space | "A loop written as a recursion runs in constant space" |
| Take up a waiting computation at the point where it stopped, so nothing is walked or charged twice | "When information arrives, what waited on it is evaluated again" |
| Run one task at a time, the ready ones in the order their answers arrived | "One task runs at a time, and a slice never changes what happens" |
| Pause at the end of a slice and go on with the paused task first | the same |
| Keep a budget for each evaluation, never filled up again, and drop what is in flight when it is spent | "Limits are step budgets" |
| Let `fill` take up the waiters | "A late answer or its failure fills a cell as plain data" |
| Give the earlier of two answers and cancel only what nothing else can need | "The first of two answers is one kernel primitive" |
| Share what an operation does not change | "The kernel shares what an operation does not change" |
| Evaluate a function with its parameters unknown | "A function can be specialized with its parameters unknown" |

Everything the reference kernel does today is asked as well: the tests
are the list.

### 9.3 Why the reference cannot be bent into it

The reference evaluates by calling itself, on the host's stack. Three
of its properties follow from that and cannot be patched.

- **Depth.** A recursion a few hundred calls deep ends at the host's
  limit.
- **Waiting.** A computation that waits returns what is left of it as
  an expression. When the answer comes, the whole of what is left is
  evaluated again from its top. Work is charged twice, and it cannot
  pause.
- **Time.** The acceptance stream's speed tests show the time for one
  step growing with the size of the run: 7.5 microseconds at the
  smallest parser test and 17.2 at the largest
  (`docs/plans/rebuild-acceptance.md` §7, 2026-11-20). Milestone 3 of
  `docs/plans/rebuild.md` is signed when time grows in step with the
  work.

### 9.4 The design

**Frames.** A computation is a stack of frames. A frame is what is to
be done with a value once it is known: apply this function to it, take
this branch, record this claim. Evaluating an expression pushes frames
and pops them. Nothing uses the host's stack in proportion to the
program.

**A call in tail position pushes no frame.** The value of a function's
body, through `if`, `then` and a block, is evaluated in the frame of the
call that made it. That is what makes a loop run in constant space.

**A value evaluated when needed is a slot.** An argument, a binding and
an entry are each a slot with three states: not started, being
evaluated, known. A computation that needs a slot being evaluated waits
on the slot. A computation that needs a slot it is itself evaluating
needs itself, which is a refutation.

**Two ways not to know.** They are different, and the reference treats
them alike.

- *A parameter left unknown*, such as a capability a phase was not
  given. No answer will come during this evaluation. The machine
  answers with an expression, as the reference does: what could be
  evaluated is, and the rest is what is left.
- *A cell*, the answer of an operation that takes time. An answer will
  come. The computation is suspended where it stands and registered on
  the cell.

**A wait splits the stack.** When a computation meets an unfilled cell,
the frames between that point and the nearest frame that does not need
the value yet become a task, waiting on the cell. The frames above go
on. The frames that do not need the value yet are those of `also`, of an
argument of a primitive function, of an entry needed in full, and the
top of an evaluation. `then` and a claim that holds need it, so they
wait too. A task that finishes writes its value into the slot the frames
above will read.

**Tasks.** A task is a suspended stack. The ready tasks stand in one
line, in the order their answers arrived. The machine runs the first
until it finishes, waits or the slice ends. A task that a slice paused
goes back to the front.

**Evaluation ahead.** Where a `then` or a claim holds what is written
after it, the reference still evaluates that with no effect performed,
so that a refutation in it is found at once. The machine does the same
with a task that may perform no effect and whose value is dropped. Only
its refutations and its claims are kept.

**Marks, claims, identity, descriptions, saved programs.** Unchanged.
They are the parts both variants share once the reference kernel is
split.

### 9.5 How it is known to be right

- **Both variants run the same tests.** The 106 tests of
  `next/kernel/kernel.test.ts` and those of the saved program and the
  shipped primitives make a kernel in ten places. From the chunk that
  brings the machine, each runs once for each variant.
- **Where the two must differ**, the test says so and names the
  decision. Step counts are the main case: "Limits are step budgets"
  lets them vary with the kernel variant. Twelve assertions pin a count
  today.
- **The acceptance stream's programs** are run on both variants through
  `next/kernel/create.ts`, which chooses by the environment variable
  `ALLEGRO_KERNEL`. Their harness needs no change. The printed lines
  and the way each run ends must be the same.
- **New abilities have tests of their own**: a recursion a million
  calls deep; a loop of a million turns in constant space; a pause in
  the middle of an effectful computation that performs nothing twice;
  the earlier of two answers; a list of a hundred thousand entries
  built by `put`.
- **Deliberate faults**, as in every chunk so far, with the count of
  those caught reported.
- **Speed.** `npm run bench:next`, the acceptance stream's, when the
  machine first passes every test and again at the end. The condition is theirs: time per step does not grow
  with the size of the run.

### 9.6 What can go wrong

1. **Splitting `next/kernel/kernel.ts`.** It is one function of
   two thousand lines whose parts share state. The split must change no
   behaviour. If it cannot be done cleanly, the machine is written as a
   second whole kernel and the shared parts are copied; that costs
   about a thousand duplicated lines and two places to keep in step.
2. **A waiting result read as an expression.** The reference returns
   what is left as an expression, which a host can read. The machine
   returns a handle. Reading it means reading the frames back as an
   expression, which is also what specialization needs, so it is
   planned with it, in the last chunk. Until then the machine refuses that one call
   on a waiting result. One test reads what is left of a computation
   with an unknown parameter; that case is unaffected.
   *Dropped by ruling on 2026-11-21.* Specialization did not need it:
   a function is specialized ahead of what is done, where nothing
   waits. Nothing else reads a waiting task, since phases are rerun and
   no residual is saved. It is taken up again when something needs it.
3. **Evaluation ahead.** In the reference it falls out of evaluating
   what is left again. In the machine it is a mechanism of its own. If
   it proves costly or unfaithful, the question goes to the maintainer:
   it exists only to find a refutation early.
4. **Step counts.** A step of the machine is not a step of the
   reference. Budgets written for one may not suit the other. The
   acceptance stream's tests no longer pin counts.
5. **The interface made one** changes the acceptance stream's
   launcher. It is done with them, in one pull request each side.

### 9.7 What is not in it

Metadata fields and their rules; the module loader and the parser
engine in Allegretto; capabilities that offer streams; the standard
language. They follow, on the machine.

## 10. The parser engine and the module loader

This section is the plan of the eleven chunks E1 to E11 of §5's table.
It is self-contained for a reader who knows the decision inventory.

### 10.1 Outcome

A parser engine and a module loader written in Allegretto, under
`next/ext/`. A program's texts are then read, loaded and run with no
code of the present tree: the bootstrap in `next/bootstrap/`, which
reads Allegretto with the present tree's engine, is deleted. That is
milestone 8 of `docs/plans/rebuild.md`.

### 10.2 What the rulings ask

Each line names the decision that asks.

| It must | Decision |
|---|---|
| Be written in Allegretto, test first and in small steps, on nothing of the standard language | "The parser engine and the module loader are written in Allegretto" |
| Take a grammar as a value, in seven rule forms | "Grammars are values" |
| Accept left recursion; give the order of alternatives no meaning; report every parse; settle the parse up to each change of grammar; carry a state beside the position | "Any parsing algorithm will do that meets five conditions" |
| Read characters, with no scanner before it | "Scannerless parsing" |
| Take a terminal as a function of the position and the state | "A terminal is a function, so a grammar can define its own" |
| Answer a description, with the place of each part | "Parsing is evaluation"; "A description is plain data in a fixed set of forms" |
| Answer a failure as data for a text that does not parse | "Parsing is evaluation" |
| Treat two parses of a text as a refutation, and hold a production marked `unambiguous` to one reading at its end | "Ambiguity is a claim" |
| Change the grammar in the middle of a text, from a production so marked, by a capability | "A text can change the grammar it is read in" |
| Check that a notation only adds, on the grammar, with no text parsed | "A notation a text uses can only add" |
| Combine grammars the same in either order, or refuse | "Grammars combine without regard to order" |
| Find a text through a capability, and never fetch a value | "The loader reaches files through a capability"; "A module is an extension that arrives as a file" |
| Ship already built, as expressions | "The platform's parser engine ships already built" |

### 10.3 What exists

- **A toy engine**, `next/corpus/speed/parser.alg`, the acceptance
  stream's speed test: 156 lines, five rule forms, first match wins, no
  left recursion. It shows the notation is enough to write an engine
  in. It meets one of the five conditions.
- **The bootstrap**, `next/bootstrap/`, the acceptance stream's:
  Allegretto's grammar for the present tree's engine, a reader of that
  engine's parse tree, and an emitter of saved programs. It refuses
  `use`.
- **The kernel's side**: `describe` and `build`, with descriptions
  keyed by name and places; `module`, which takes a function, the
  number of its keys and its declarations; `specialize`.
- **The present tree's engine**, `src/grammar2/`, 7,266 lines of host
  code. It meets two of the five conditions: left recursion and a
  state. It gives the order of alternatives a meaning. It is read for
  what a grammar needs, and nothing of it is carried over.

### 10.4 The design proposed

**The algorithm.** A descent that keeps what it has tried, where what
a rule gives at a position and a state is the set of all its results:
each an end position, a state, and what was matched. The order of
alternatives then has no meaning, since every alternative is tried and
every result kept, and every parse is reported. A rule that recurses on
the left is met again at the same position while it is being tried; it
is then given the results found so far, and tried again until a turn
adds no result. A rule entered again at the same position with a
changed state is refused, as ruled.

This is simpler to write test first than the algorithm the present
book names, and it meets the five conditions. It is of the family of
Earley's algorithm: a table of what was tried at each position, every
parse reported, cubic at worst on an ambiguous grammar. It works from
the top down over whole rules, where Earley's works from the bottom up
over a rule with a mark in it, so it can carry a state and call a
terminal that is a function. Its cost for a grammar without ambiguity
is close to the size of the text times the number of rules tried at
each position. Ruled on 2026-11-24.

**Made to be fast from the start.** The algorithm is not what makes an
engine on the kernel slow; the work at each character is. Four things
are in the design from the first chunk that has an engine:

- *What cannot match is not tried.* An analysis of the grammar gives
  the characters each alternative can start with, and the engine tests
  one character before it tries an alternative.
- *A terminal does its work in one step.* A terminal is a function, and
  a shipped primitive is one: such as a primitive that measures a run
  of characters of a class. The maintainer: these "can be built on an
  optimal tokenizer that is configured from grammar productions", with
  no need to build that at once.
- *Only what pays is remembered*: the results of a rule that recurses
  on the left or is reached by more than one path.
- *The engine is specialized over its grammar*, which removes the
  looking up of rules.

**A research goal this serves.** The maintainer, on 2026-11-24: "I
have a research goal to demonstrate that highly sophisticated PE
specialization can optimize an Earley parser into an optimally
efficient parser with performance equal to GLL. That makes me more
interested in starting with the algorithm you've described, and using
it to find improvements for the Allegro PE algorithm." So where the
engine is slow, each chunk reports what specialization left undone, as
a finding for the kernel.

**What it stands on.** Allegretto has structures, and no table that is
changed in place. What the engine has tried is kept in a map written
in Allegretto, as a tree, where putting an entry makes a few small
structures and copies nothing else. Chunk E2 builds it and measures
it, since the engine's speed rests on it.

**Places.** "A parser records where each expression came from in its
text" says a place is a metadata field that the parser's extension
registers. The ruling of 2026-11-22 made a place an entry of a part's
description, `at`. The engine follows the later ruling: it writes `at`.
The earlier entry is to be reworded when the chunk that builds it is
recorded; the maintainer is asked to confirm.

**What a parse of a module gives.** Three things, as ruled: the
description of the module's function, its declarations in order, and
the number of its keys. The loader builds the function from the
description and hands the kernel the three.

**A text that changes its grammar.** The engine settles the parse at a
production marked `unambiguous`. The form there stands for an
expression that calls `parser.extend`; the engine has it evaluated,
takes the new grammar, and reads on. So the engine is called with the
capability to evaluate what it read, and parsing and evaluation take
turns.

**Shipped built.** The engine and the loader are a saved program,
emitted once by the bootstrap while it exists and by the engine itself
after. A parser for one grammar is the engine specialized over that
grammar, with the kernel's `specialize`.

### 10.5 How it is known to be right

- **Test first.** Each chunk's tests are written before its code, as
  Allegretto modules whose claims are the assertions. A test passes
  where every claim is decided.
- **The corpus.** The acceptance stream's corpus holds 61 cases of the
  parser engine, due at milestone 8. Each chunk names the cases it
  makes pass.
- **Two readers.** From E7 the engine and the bootstrap both read every
  program of the corpus, and the two results must be the same module,
  by identity. The acceptance stream's chunk that retires the
  bootstrap holds this until the bootstrap goes.
- **The engine reads itself** (E10): its own text, read by the engine,
  gives a module of the same identity as the one that read it.
- **Deliberate faults**, as in every chunk so far.
- **Speed**, measured at E3 and at E10 and reported. No condition is
  set on it here; the acceptance stream's speed tests are theirs.

### 10.6 What can go wrong

1. **Speed.** On the machine the toy engine reads 64 terms in 2.2
   seconds: about 33 milliseconds a term, for five rules and nothing
   remembered. An engine that tried every alternative of Allegretto's
   grammar at every character, with no more thought, would take
   minutes for a module and about an hour for the corpus. The four
   things of §10.4 are meant to prevent that, and how far they do is
   not known. **The target, ruled on 2026-11-24: a module of 200 lines
   of Allegretto is read in under 10 seconds, and the engine's own
   tests take under a minute in all.** (Restated by the maintainer on
   2026-11-29: the minute is for the library modules' own tests; the
   comparison of the corpus is a command of its own.) E3 measures it. Where it is
   missed the plan stops for a ruling. The ways on from there are a
   faster kernel for what specialization leaves, which the rebuild's
   plan has as a later track, or a comparison over the corpus that
   runs apart from the gate.
2. **The map.** If a map written in Allegretto is too slow, the kernel
   needs one more shared form: a structure where an entry is put in
   place of another without copying the rest. That would be a chunk of
   its own, asked for when E2's measurement shows it.
3. **Reading Allegretto before the engine exists.** The engine's own
   text is Allegretto, read by the bootstrap until E10. So the engine
   may use no form the bootstrap does not read, `use` among them.
4. **Running tests in this lane.** The tests need a text read and a
   module run. Both are the acceptance stream's code today. This stream
   calls it and does not edit it; where it lacks something, the need
   goes to them through a pull request's hand-off.
5. **Recovery after a parse fails.** "Parse failure reporting and
   recovery" asks for error productions and recovery points. The plan
   has the farthest point in E3 and nothing more. Recovery is left
   until a tool needs it; the maintainer is asked to confirm.

### 10.7 What is not in it

The grammar of the standard language, and its `grammar { … }` block;
metadata fields; a session at a prompt; the analyses of a check's
second phase, which wait for this engine to show which are of use.

## 11. The road from here

Ruled 2026-12-12. The maintainer asked what remains on the kernel
track and then in the whole, with a guess of the time for each, and
set a rule for the work on speed. The times are the review session's
guesses from the pace of November 2026, with two sessions and the
maintainer's gate as it is. They are not commitments.

### 11.1 The order

The nine milestones of `docs/plans/rebuild.md` §5 govern. Milestones
1 to 3 are signed.

**Replaced on 2026-12-03**, at the maintainer's word of that day.
The table before guessed weeks only, 24 to 35 in all, with the
maintainer's gate on every pull request. Since then three pieces of
work were decided by a harness (`docs/plans/harness-decided-trials.md`
and the plan it follows), and a pull request with no open ask merges
on green. This table counts chunks, the maintainer's time and usage
beside the weeks. It covers the kernel stream's chunks only. Every
figure is the review session's guess, and none is a commitment.

| Phase | Chunks | Need a ruling | Suited to a harness | Elapsed | The maintainer's time |
|---|---|---|---|---|---|
| Before trial C: the tests of the mended walks, the standard grammar prepared once, the trial's oracle | 3 | 0 | 0 | 2 to 3 days | 5 minutes |
| Trial C: the engine's reading made quicker | 5 to 7 | 0 | all | half a day and its review | 40 minutes |
| The rest of the notation: matching, and the forms that add a rule | 4 to 5 | 2 | 0 | 3 to 5 days | 1 hour |
| The rest of the kernel track: Part II's remaining decisions, capabilities that offer streams, a session at a prompt, the kernel items filed in the backlog, the bootstrap retired | 15 to 22 | 10 | 4 to 6 | 2 to 3 weeks | 3 to 5 hours |
| Milestone 4: specialization and partial evaluation made one, then types as extensions; trial D | 20 to 30 | 10 to 12 | 5 to 8 | 3 to 4 weeks | 4 to 7 hours |
| Milestone 5: refinements, claims and proofs, laws, effects, contracts, termination | 25 to 35 | 15 to 20 | 8 to 12 | 4 to 6 weeks | 5 to 10 hours |
| Milestones 6 and 7: the first models | 12 to 18 | 6 | 4 to 6 | 2 to 3 weeks | 2 to 4 hours |
| Milestone 9: the launcher in a browser, 34 chapters, the present tree deleted | 40 to 45 | 5, and every chapter read | few | 3 to 5 weeks | 13 to 26 hours |
| All | 125 to 165 | about 50, and the chapters | 25 to 40 | 15 to 23 weeks | 30 to 55 hours |

*Usage.* Trial B cost 1.88 million tokens for three chunks and its
record: about 0.6 million for a chunk decided by a harness, so 15 to
25 million for the chunks suited to one. The first trial used about
four tenths of a week's subscription in four and a half hours. At
that rate six to eight trials take two to three weeks' worth of
subscription, spread over the whole. What the review session uses
building a chunk itself had not been measured when this was written.

*Measured, and what the guess rests on.* 126 pull requests of the
book pass merged in the 30 days to 2026-12-03. Trial B's time,
tokens and the maintainer's minutes. Five chunks in the day of
2026-12-03, merged on green, with the maintainer answering within
minutes.

*Assumed.* A chunk is two or three pull requests. Ten chunks a week
hold where a ruling comes within a day. The maintainer spends 15 to
30 minutes on a chunk that needs a ruling, a minute on one that
merges on green, 40 minutes on a trial with its review, and 20 to 40
minutes reading a chapter: only the trial's figure was measured. The
acceptance stream keeps pace; its chunks, cases and usage are not in
the table. How much of the kernel track's rest has already landed
was not counted.

*What it says.* The weeks fall because the gate no longer adds hours
to a pull request that carries no ask. The count of chunks does not
fall, and a trial adds chunks: an oracle before it and what its
review finds after. Work that waits on a ruling moves as before. The
widest doubt is still on milestones 4 and 5. The largest row for the
maintainer's time is milestone 9, since every chapter is read.

*The review session's usage, measured from 2026-12-03.* Each pull
request of a chunk says in its notes what the session used on the
chunk: the replies, the tokens written, and the tokens read, from
the session's own transcript between the chunk's start and its last
push. The first measure: from 15:56Z to 21:34Z on 2026-12-03 the
session wrote 0.19 million tokens in 311 replies, and read 72
million, nearly all of them the conversation read again from a
cache at each reply.

### 11.2 The rule for work on speed

The maintainer's goal: a declarative program, fully optimized,
performs comparably to one written by hand for speed, with rare
exceptions, and the same holds for a program exported to another
runtime. Reaching that needs what the standard language and the
models deliver. So an optimization is worked on now only where it
helps reach them.

- *Now*: B-207 (the walks over an expression made iterative), which
  is correctness: an expression nested deep overflows the host's
  stack. What a kernel holds while it reads a large text, only if it
  blocks the engine reading the standard language's notation.
- *At the start of milestone 4*: B-208 (specialization and partial
  evaluation made one). A build phase is a specialization on what
  that phase knows, and the standard language's checking rests on it.
- *After the standard language exists*: carrying the code before or
  after a conditional into its branches, arithmetic identities, equal
  expressions joined, structures known in shape and unknown in parts.
  Each wants what the standard language gives: a proved law to
  justify a rewrite, effects to say what may be moved or joined,
  refinements as what a branch learns. Built then, each is a
  rewriting by a law; built now, each is a case written by hand in
  the kernel.
- *Later still*: remembering results with the arithmetic relation
  between neighbouring calls, and the experiments that need the
  standard language, which are held.

### 11.3 This project and the project-orchestrator

`majodali/project-orchestrator` is the coordinating service of
`docs/plans/parallel-streams.md`. Each project is to serve the other:
this one's development is to move onto it, and it is to be written
again on this platform's models. Read at its head of 2026-12-02, it
manages itself and its service; no other project has run a task on
it; it is classified C1 and says it must be promoted before it
orchestrates a C2 project, which this is; it merges on a reviewing
agent's verdict; it has no notion of lanes or of a baseline that only
falls; it becomes the only writer of the backlog.

Ruled: neither project moves onto the other now.

1. *Now, about a day each.* This project gives the orchestrator its
   needs as proposals: lanes with files owned, baselines that only
   fall, a mode in which the owner approves each pull request, checks
   filtered by path. The orchestrator's state model becomes a named
   specification for milestone 7's planning model.
   The needs are written out in
   `docs/records/book-pass/orchestrator-requirements.md`.
2. *The orchestrator serves this project first, on one kind of work*:
   the cases due at milestones 4 to 9, which are many, small and
   checked by machine. The kernel stream stays as it is: what limits
   it is the maintainer's rulings, not dispatch. Before that, the
   orchestrator's pilot on `majodali/methodology-tools` has run real
   tasks, it is promoted to C2, and it has the owner's approval mode.
3. *This project serves the orchestrator after milestone 7*: its
   core, which is a schema, its invariants, a loop and a rendering,
   is written as a model. What joins it to GitHub and to the sessions
   stays as it is.

The orchestrator's service repository was not read; what is said of
its inside is from the documents of `majodali/project-orchestrator`.
