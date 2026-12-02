---
type: stream-plan
status: active
backlog: B-210
lane: R
merge: merge-on-green
oracle:
  - npm run test:shards
  - npm run typecheck:next
  - npm run lint:lanes
  - npm run lint:streams
  - npx tsx next/prims/reference-score.ts
  - npx tsx next/prims/mends-score.ts
chunks: [A0, A1, A2, A3]
reserves: [B-210]
boundary:
  - next/prims/index.ts
  - next/prims/hashes.ts
  - next/prims/reference.ts
  - next/prims/reference-score.ts
  - next/prims/reference/**
---

# Four pieces of work decided by a harness, each reviewed before the next — the harness-decided trials

> **Status: active** — written 2026-12-02 by the review session at the
> maintainer's instruction of the same day, after the review of the
> reference-definitions trial
> (`docs/plans/reference-definitions-trial.md`, closed). It became
> active at the merge of its pull request, #366, which ratified the
> rulings of §7 as recommended and the merge policy of the header
> under deviation D-2 (merge-on-green streams) of
> `docs/classification.md`. A0 merged in pull request #367 on
> 2026-12-02 at 20:54Z, which starts the clock of ruling S6. The
> status line and the header's `status` say the same thing.
>
> **Reader**: the session that runs a trial, starting with no
> context, and the maintainer who watches it. Assumed known: the
> closed plan named above, whose terms this plan uses as it defines
> them: worker, reviewer, orchestrating session, parked, rework,
> harness.

## 1. Outcome and terms

The first trial showed that work a harness decides can be done
without the maintainer's gate on each pull request: 30 definitions in
four and a half hours, where the maintainer spent under five minutes.
It also showed three costs. It used about four tenths of a week's
subscription. Its reviewers were not kept as apart from the work as
its plan said. And nobody asked whether the work, correct as it was,
served the project's higher goals.

This plan runs four more trials, one after another, each changed by
what the one before showed. The maintainer reviews each before the
next begins.

| Trial | The work | Its oracle |
|---|---|---|
| A | five mends: three of a primitive's host code, two of the harness | five tests written first, and the score of the reference definitions |
| B | the specializer's remaining walks made iterative | tests at depth, written first |
| C | the engine's reading made quicker | the same tree for every text of the corpus, in fewer steps |
| D | a slice of the standard language's types | the acceptance stream's cases, after a decision review |

Only trial A is planned here in full. B, C and D each get their
chunks, boundary and oracle by an amendment to this plan, ratified by
its own pull request, when the trial before has been reviewed.

Terms.

- <a id="def-higher-level-reviewer"></a>The *higher-level reviewer*
  is an agent that reads a finished chunk against the project's
  goals, not against its correctness. §5 is its guidance.
- <a id="def-usage"></a>*Usage* is what a trial costs the
  maintainer's subscription. A trial records, for each pull request,
  the tokens each worker, reviewer and higher-level reviewer used, as
  the orchestrating session is told them when each ends.
- <a id="def-held"></a>A pull request is *held* when it is reviewed
  to the end and not merged, by a ruling that says when it will be.

## 2. What the first trial measured

From its record. Score 30 of 30 from 0. 4 hours 32 minutes by the
clock, of a budget of five days. Nine pull requests of fifteen. 29
review rounds; 64 findings, of which 44 "hard to read", 18 "untrue or
not shown", 2 "wrong"; the gate never failed. No revert. The
maintainer's attention: under five minutes, by the maintainer's own
estimate. Usage: about four tenths of a week's subscription, by the
maintainer's account; not measured by the trial.

Where it left its plan, by its own report: reviewers were sometimes
given the worker's notes; one reviewer read every round of a pull
request, its own findings' mends among them; no reviewer ran the
score command; the orchestrating session wrote part of every pull
request it judged ready; chunks were cut from chunks not yet merged,
which made 12 of 14 merge commits.

## 3. What changes from the first trial

Each is a rule of every trial of this plan.

1. *A reviewer is given the diff and this plan, and nothing else.*
   The brief to a reviewer is the text of §4, word for word, with the
   pull request's number put in. No account of the work, no figure, no
   note of the worker's or of the orchestrating session's.
2. *A reviewer runs the oracle itself*: the score command of the
   trial, on every list, and reports the line it printed.
3. *A mend is read by another reviewer* than the one whose finding
   it answers, briefed the same way, and given the finding.
4. *The orchestrating session writes no code and no mend.* A worker
   does. It writes pull request descriptions, the record, and briefs.
5. *No chunk is cut from a chunk not yet merged.* A chunk begins
   from `main` after the chunk before it has merged, or has been
   held.
6. *Usage is recorded*, for each pull request and each role.
7. *A smaller model does the work and the review*; the
   orchestrating session's brief names which. No file of the
   repository names a model, by the project's rule.
8. *A higher-level reviewer reads each chunk*, by §5.

The first trial's rules that are not changed stand: the plan's file
boundary is held by the lane lint; every review round is in the pull
request's description in full; a question that needs a ruling is
parked and the work goes on; rework is counted and not hidden.

## 4. The brief to a reviewer

> You are reviewing pull request N of majodali/allegro. You took no
> part in writing it. Read `docs/plans/harness-decided-trials.md`,
> and then the pull request's diff against `main`. You are given
> nothing else, and you ask for nothing else.
>
> Run the trial's score command yourself, on every list, and give the
> line it prints.
>
> Answer five questions, each with a finding or "none":
> 1. Does anything changed lie outside the plan's boundary, or change
>    a test condition?
> 2. Does the change do anything the plan's rulings do not allow?
> 3. Is anything wrong for an input the oracle does not hold? Name
>    the input.
> 4. Is anything harder to read than it need be? Say what would be
>    plainer.
> 5. Is anything in the pull request's description untrue or not
>    shown?

Where a reviewer reads a mend, the brief adds the finding the mend
answers, and one question: does the mend answer the finding, and has
it made anything worse?

## 5. The higher-level reviewer

**When.** Once for each chunk, after its last review round: after
the merge, or after the pull request is held. It never holds a merge.

**What it is given.** The chunk's diff, this plan, and the documents
that state the goals:

- `docs/book/vision.md`, whole: what the platform is for and what
  its design is held to;
- `docs/plans/book-pass.md` §2.6, the organizing principles, and
  §11, the road from here and the rule for work on speed;
- in `docs/plans/book-pass-inventory.md`, the entry of each decision
  the chunk builds or touches.

It is given no account of the work from anyone who did or reviewed
it.

**What it is not asked.** Whether the work is correct: the oracle and
the reviewers answer that. How the text reads. It runs nothing.

**What it answers**, in at most 400 words, each with a finding or
"none". The first four are the tests the design is held to, as the
maintainer stated them on 2026-12-02: few concepts, a design that can
be explained, a language built for use, and a development that shows
how a language is designed.

1. *Few concepts.* Does the chunk use only the concepts the design
   already has? Name any concept, mechanism or special case it adds,
   and say whether the same could be had from what is already there.
2. *Explained.* Could a reader be told why it is this way, using
   only what comes before it? Say where the telling would be hard.
3. *For use.* Would it hold in real use, at size and at speed, or
   only on the example it was built against?
4. *What it shows.* What does the chunk show about the design of a
   language, and is that written where a reader will find it?
5. Does the work build what the decision decides, or something
   beside it?
6. What did the chunk take for granted that the maintainer has not
   ruled?
7. What should the maintainer look at with their own eyes, and why?
   At most three things.

**What happens to its findings.** They are put in the pull request's
description under "Higher-level review", in full, and each is an ask
to the maintainer in the record. No finding of the higher-level
reviewer is mended by the trial on its own: the maintainer rules
first.

## 6. Trial A

**The work.** Five mends, ruled on 2026-12-02 from the questions the
first trial parked.

| Chunk | What | How it ends |
|---|---|---|
| A0 | the oracle: `next/prims/mends.test.ts`, five tests each to do, and `next/prims/mends-score.ts`, which counts how many hold. 0 of 5. | merged with the maintainer's gate, under B-174 (the book pass), before the trial starts |
| A1 | the three mends of host code: `bits.int` refuses a structure; `text.int` refuses a byte order mark; a float operation whose answer is not a number gives one bit pattern. With them the hashes, and the reference definitions that follow the code. | **held**: reviewed to the end and not merged, until the bootstrap is retired, by the maintainer's ruling. A primitive's hash is its identity, and records built against the old one stop loading |
| A2 | the harness tells a definition that ran out of the host's stack from one that ran out of steps | merged on green and a clean review |
| A3 | each primitive that walks a text is checked on a text of thirty thousand bytes, on the machine kernel, with a budget the harness states for that list; the suite's sample leaves the long lists out | the same |

A1 is first so that A2 and A3 begin from `main` with nothing waiting
on them. A1's pull request is opened as a draft.

**The oracle.** `npx tsx next/prims/mends-score.ts`: on `main` it is
to read 2 of 5 after A2 and A3; on A1's branch, 3 of 5 with the
other two to do. And `npx tsx next/prims/reference-score.ts`, on
every list: 30 of 30, on `main` and on A1's branch. In A3 the long
lists are part of every list.

**The boundary** is the header's. The two test files and the two
score commands' tests are outside it. A test of `next/prims/` that
holds the old behaviour of a primitive, where there is one, is not
changed by a worker: it is parked, with the test named.

**What may be found in A1.** The gate may be red on A1's branch for a
reason outside the boundary: a record somewhere built against a
primitive's old hash. That is not mended. It is written in the record
as what the retiring of the bootstrap will have to change, which is
what holding the chunk is for.

**Stop conditions.** One day by the clock from the merge of A0, or
six pull requests. Every chunk is merged or held. `main` red by a
merge of the trial, and one mend has not made it green. An oracle
found wrong: it is the maintainer's to change.

## 7. Rulings

Each is recommended as written, and taken by the merge of this plan's
pull request.

- **S1 — the eight changes of §3.**
- **S2 — the reviewer's brief of §4**, word for word.
- **S3 — the higher-level reviewer's guidance of §5**: when it
  reads, what it is given, its five questions, and that its findings
  are asks and not mends.
- **S4 — A1 is held**, not merged, until the bootstrap is retired.
- **S5 — the long text is checked on the machine kernel only.** The
  reference kernel evaluates on the host's stack, by ruling, and a
  definition that walks thirty thousand bytes by calling itself
  cannot be evaluated there.
- **S6 — the budget of trial A**: one day or six pull requests.
- **S7 — the maintainer reviews each trial before the next
  begins**, and the next is planned by an amendment to this plan.

From the review of the first trial, ruled 2026-12-02 and recorded
here:

- The dates of 2026-12-03 to 2026-12-12 in the plans and the
  changelog were written between 2026-11-29 and 2026-12-02. They are
  not rewritten: each entry's pull request says when it was. From
  2026-12-02 an entry carries the day it was written.
- The reference definitions of `text.span` and `text.until` stand:
  cost is not a goal, and the budget was stated for the harness's
  lists.
- The three faults of host code are mended together when the
  bootstrap is retired, which is what A1 prepares.

## 8. Record

**What is measured**, for each trial: the score; time by the clock;
pull requests opened, merged, held, reverted; review rounds and
findings by kind; the higher-level reviewer's findings; rework;
parked asks; usage by role; the maintainer's attention, by the
maintainer's estimate.

**The report at the end of a trial** sets these beside the first
trial's and the book pass's, and says what it would change for the
next.

**Trial A.**

- Started 2026-12-02T20:54Z (the merge of PR #367, A0). Stop by
  2026-12-03T20:54Z, or at six pull requests (S6).
- Scores at the start: `mends-score.ts` 0 of 5;
  `reference-score.ts` 30 of 30.
- Pull requests so far: one (the one that sets this record going).

## 9. Sessions

- *The review session* (the kernel stream of the book pass) wrote
  this plan and delivers each trial's oracle under B-174 (the book
  pass). It takes no part in a trial's other chunks.
- *An orchestrating session* runs each trial, started from this plan
  alone. It works by §3 to §5.
- The acceptance stream is not touched by trial A. Trial D is to
  work on its cases, and is planned with it.
