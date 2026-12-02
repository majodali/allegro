---
type: stream-plan
status: closed
backlog: B-209
lane: R
merge: merge-on-green
oracle:
  - npm run test:shards
  - npm run typecheck:next
  - npm run lint:lanes
  - npm run lint:streams
  - npx tsx next/prims/reference-score.ts
chunks: [T0, T1, T2, T3, T4, T5, T6, T7]
reserves: [B-209]
boundary:
  - next/prims/reference/**
---

# A reference definition for each pure primitive, built without a gate on each pull request — the reference-definitions trial

> **Status: closed** — the trial stopped on 2026-12-02 at 10:13Z, by
> the second stop condition of §3: every primitive agrees. The score
> is 30 of 30 and nothing is parked; four asks wait for the
> maintainer in §7, with the report. The plan was written by the
> review session at the maintainer's instruction and ratified by the
> merge of its pull request, PR #350, on 2026-12-02; that merge
> ratified the rulings of §6 as recommended and the header's merge
> policy, under deviation D-2 (merge-on-green streams) of
> `docs/classification.md`. Chunk T0 merged in PR #351 at
> 2026-12-02T05:40Z, which started the clock of ruling R5 (the
> budget). The status line and the header's `status` say the same
> thing.
>
> **Reader**: the session that runs the trial, starting with no
> context, and the maintainer who watches it and rules on §6. Assumed
> known: the methodology's vocabulary; `docs/plans/rebuild.md` §8 for
> how two streams share the repository; `next/prims/index.ts` for what
> a pure primitive is. Terms are defined in §1.

## 1. Outcome and terms

Two outcomes, and the second is the one the trial is for.

1. *The work.* Each of the 30 pure primitives of `next/prims/index.ts`
   has a reference definition that agrees with its host code, or is
   parked with the question that stopped it. This is the decision
   "Every pure primitive the platform ships has a reference
   definition" of `docs/plans/book-pass-inventory.md`, which is ruled
   and not built.
2. *The trial.* A measured comparison of two ways of working: the
   maintainer approving every pull request, as the book pass runs
   (`docs/plans/book-pass.md`), and the maintainer ruling before the
   work and auditing after it, with an oracle and an independent
   review in between. The maintainer's words, 2026-12-12: "reduce how
   much I limit the rate of progress, and increase the work that can
   be done autonomously, with well-defined, measurable goals."

Terms.

- <a id="def-reference-definition"></a>A *reference definition* of a
  pure primitive is a composed function written in Allegretto that
  uses kernel primitives and other reference definitions and nothing
  else, and gives what the primitive's host code gives.
- <a id="def-agrees"></a>A reference definition *agrees* with its
  primitive on an argument list when both give the same bits, or both
  refuse. The reasons of two refusals are not compared (ruling R1).
- <a id="def-score"></a>The *score* is how many of the 30 primitives
  have a reference definition that agrees on every argument list of
  the harness, on both kernels.
- <a id="def-harness"></a>The *harness* is the test and the argument
  lists of chunk T0. The trial's working agents cannot change it.
- <a id="def-worker"></a>A *worker* is an agent that writes
  definitions. A *reviewer* is an agent that reads a finished pull
  request with no part in writing it. The *orchestrating session* runs
  the trial: it hands out chunks, calls reviewers, merges, and keeps
  the record.
- <a id="def-parked"></a>A primitive is *parked* when its definition
  needs a ruling. The question is written in §7 and the work goes on
  with another primitive.
- <a id="def-rework"></a>*Rework* is a commit made to a pull request
  after its first review round, a pull request that mends one merged
  earlier in the trial, or a revert.

## 2. The problem, measured

In the session of 2026-12-10 to 2026-12-12 the kernel stream opened
nine pull requests. Each waited for the maintainer. Of the asks those
reports carried, most asked the maintainer to confirm that work
matched a ruling already given; fewer asked for a new ruling. The
first kind can be answered by a check a machine runs and by a reader
who did not write the work. The second kind cannot.

The acceptance stream already merges on green
(`docs/plans/rebuild-acceptance.md`, header). What it has not done is
measure the difference, or add a reviewer between green and merged.

The book pass's pace under the gate, for comparison: about nine
chunks a week from 2026-11-13 to 2026-12-02, counted from the merges
of the kernel stream.

## 3. Oracle and stop conditions

**The oracle.** The harness of chunk T0, in the suite and so in the
gate: for each primitive with a definition, the definition agrees
with the host code on every argument list, on the machine kernel and
on the reference kernel. The score is printed by a command T0 adds,
and T0 adds that command to this header's `oracle`.

**What makes the oracle hard to fool.**

- The harness and its argument lists are outside the boundary of §4.
  `npm run lint:lanes` refuses a pull request of this trial that
  touches them.
- A definition is saved as a program, and the record's list of pure
  primitives it needs must be empty. So a definition cannot call the
  primitive it defines, or any other host code. The harness checks
  this.
- The argument lists are fixed edges and values drawn from a seed, so
  two runs see the same lists.

**A pull request merges when** the gate is green, a reviewer's round
has no finding left open, and the four conditions of deviation D-2
(merge-on-green streams) hold. The orchestrating session merges it.

**The review round.** The reviewer is given the pull request's diff,
this plan, and nothing the worker wrote about its own work. It
answers five questions, each with a finding or "none":

1. Does anything changed lie outside §4, or change a test condition?
2. Does a definition use anything but kernel primitives and other
   definitions?
3. Is a definition wrong for an argument the harness does not hold?
   The reviewer names the argument.
4. Is a definition harder to read than it need be? The reviewer says
   what would be plainer.
5. Is anything in the pull request's report untrue or not shown?

A finding is mended, or answered with why it is not one, or parked as
an ask. The reviewer reads the mend. A second reviewer is called
where the first and the worker do not agree after two rounds; if they
still do not, the finding is parked.

**Stop conditions.** The trial stops, and the orchestrating session
reports, when any of these holds:

- the budget of ruling R5 is spent;
- every primitive agrees or is parked;
- the gate is red on `main` because of a merge of this trial, and one
  mend has not made it green;
- a worker or reviewer finds that the harness itself is wrong. The
  harness is the maintainer's to change.

**A primitive is parked**, and the trial goes on, when its definition
needs a ruling: what the primitive means on an argument is not said
by `next/ext/allegretto/forms.md` §3 or by its host code's comment,
or two readings are both defensible.

## 4. File boundary

The trial's pull requests edit `next/prims/reference/**`, this plan's
§7, and the trial's own section of `docs/CHANGELOG.md`. Nothing else.

They do not edit: the harness; `next/prims/index.ts` and
`next/prims/hashes.ts`, since a primitive's host code is its
identity; `next/kernel/**`; any test outside
`next/prims/reference/**`; any baseline; any ruled text.

Chunk T0 is outside this boundary by design. It is delivered under
B-174 (the book pass) with the maintainer's gate, before the trial
starts.

## 5. Chunk sequence

| Chunk | What | Gate |
|---|---|---|
| T0 | the harness: the test, the argument lists for all 30 primitives, the check that a definition needs no pure primitive, the command that prints the score. No definition. Score 0 of 30. | the maintainer, under B-174 (the book pass) |
| T1 | the order tests `int.lt`, `int.le`, `int.gt`, `int.ge`; `int.neg`, `int.add`, `int.sub`, each on the bits | on green and a clean review |
| T2 | `int.mul`, `int.div`, `int.mod` | the same |
| T3 | `bits.int`, `text.byte`, `text.span`, `text.starts`, `text.until` | the same |
| T4 | `int.text`, `text.int` | the same |
| T5 | `float.neg`, the float tests `float.eq`, `float.lt`, `float.le`, `float.gt`, `float.ge`, and `int.float`, `float.int` | the same |
| T6 | `float.add`, `float.sub`, `float.mul`, `float.div` | the same |
| T7 | `float.text` | the same |

The order runs from what is plainly definable on bits to what is
hard. T6 and T7 may end parked: rounding as IEEE 754 binary64 does it
is long to write on bits, and the shortest text that reads back as
the same float is longer. A trial that ends with those parked has
still measured what it set out to. A chunk may be split, one pull
request for a primitive, where the orchestrating session finds that
plainer.

## 6. Rulings

Each is recommended as written. The merge of this plan's pull request
takes them all, as the book pass's plan was ratified.

- **R1 — what agreeing is.** The same bits, or both refuse. The
  reasons of refusals are not compared.
- **R2 — what a definition may use.** Kernel primitives and other
  reference definitions. No pure primitive, and no capability.
- **R3 — cost is not a goal.** A definition may take many steps. Each
  argument list is given a budget the harness states; a definition
  that does not end in it does not agree.
- **R4 — the merge policy.** Merge on green under deviation D-2
  (merge-on-green streams), with one condition added for this trial:
  a review round with no finding left open.
- **R5 — the budget.** Five days by the clock from the merge of T0,
  or fifteen pull requests, whichever is first.
- **R6 — where the maintainer watches.** Each pull request's
  description carries a section "Independent review" with every round
  in full: the reviewer's five answers, what was done about each
  finding, and the reviewer's reading of the mend. §7 of this plan
  holds one line for each pull request and each parked ask. The
  maintainer may stop the trial with a word at any time.
- **R7 — rework is not a fault of the trial.** The maintainer's
  words, 2026-12-12: "it doesn't matter as long as after the trial we
  have results to compare." Rework is counted, not avoided at the
  cost of the record.
- **R8 — who runs it.** An orchestrating session of its own, apart
  from the review session, which hands work to other agents as it
  needs. The maintainer's suggestion of 2026-12-12.

## 7. Record

**What is measured**, by the orchestrating session, as it goes:

| Measure | How it is taken |
|---|---|
| the score | the command of T0, at each merge |
| pull requests opened, merged, reverted | counted |
| review rounds for each pull request | counted |
| findings by kind | each round's five answers: outside the boundary, a use not allowed, wrong, hard to read, untrue report |
| rework | as defined in §1, counted |
| parked asks | listed here with the question |
| the maintainer's time | the maintainer's own estimate at the end, in minutes |
| time by the clock | from the merge of T0 to the stop |

**The report at the end** sets these beside the book pass's: its nine
chunks a week under the gate, its asks to a pull request, and the
maintainer's estimate of the time those took. It says which findings
a reviewer caught that the gate did not, and which the maintainer
caught that neither did.

**The record.** Times are by the clock, UTC.

- *Start*: 2026-12-02T05:40Z, the merge of T0 (PR #351). Score 0 of
  30. The budget of ruling R5 ends at 2026-12-07T05:40Z or with the
  fifteenth pull request, whichever is first. Every pull request of
  the trial counts toward the fifteen, PR #353 first among them.
- *Dates.* The dates of 2026-12-12 in this plan (§1, §2, R7, R8) and
  in the trial's changelog section were written before the merge of
  PR #350, which GitHub's clock puts on 2026-12-02. The plan's stand
  in ruled text and are left as written; the changelog's are left for
  the same correction. See the parked asks.
- *Edits beside §4's words.* PR #353 edits this plan's header and
  status line and the plan's row of `docs/plans/README.md`, which §4
  does not list. The warrants: §3 has the score command join the
  header's `oracle`; the notes of PR #351 hand the status and the
  oracle entry to this trial's first pull request; the rule "Status
  documents under streams" of `CLAUDE.md` lets a stream edit its own
  row of the manifest.

- *NaN payloads.* The definition of `float.neg` changes the first
  bit and keeps the other 63, for every float, what is not a number
  (NaN) included. The harness holds one NaN, the one every host
  writes. That the host code does the same for the other NaN bit
  patterns was shown on this trial's host only (Node 22 on x86-64),
  by the worker and the reviewer of chunk T5: the language's standard
  lets an engine write another NaN in their place. Not parked: the
  reviewer judged that "a float with its sign changed" has one
  meaning.

One row for each pull request of the trial, added by the next pull
request after it merges. The last pull request, which adds the report
below, has no row: its own description holds its review.

| PR | Chunk | Score after | Review rounds | Findings by kind | Rework |
|---|---|---|---|---|---|
| #353 | none: the plan set active, the record started | 0 of 30 | 3 | outside the boundary 1 (by §4's words; kept, with warrants), hard to read 8, untrue report or not shown 4; wrong 0, a use not allowed 0 | 2 commits (both mends) |
| #355 | T1 | 7 of 30 | 3 | hard to read 4, wrong 1 (an observation: sturdier on a small host stack; nothing wrong at the default); outside the boundary 0, a use not allowed 0, untrue report 0 | 3 commits (1 mend, a merge of main, the record) |
| #357 | T2 | 10 of 30 | 3 | hard to read 4, untrue report or not shown 2; outside the boundary 0, a use not allowed 0, wrong 0 | 3 commits (2 mends, a merge of main) |
| #358 | T3 | 15 of 30 | 5 | hard to read 4, untrue report or not shown 6, and the cost of long texts parked as ask 2; outside the boundary 0, a use not allowed 0, wrong 0 | 7 commits (3 mends, 3 merges, the record) |
| #360 | T5 | 23 of 30 | 3 | hard to read 5; outside the boundary 0, a use not allowed 0, wrong 0, untrue report 0; the worker's question on NaN bit patterns a note, not parked | 6 commits (2 mends, 2 merges of main, 2 of record) |
| #362 | T4 | 25 of 30 | 4 | hard to read 5, untrue report or not shown 1, and the byte order mark parked as ask 3; outside the boundary 0, a use not allowed 0, wrong 0 | 5 commits (1 mend with the record, 3 merges, the row of PR #360) |
| #363 | T7 | 26 of 30 | 4 | hard to read 7, untrue report or not shown 2; outside the boundary 0, a use not allowed 0, wrong 0 | 5 commits (2 mends, 2 merges, the record) |
| #364 | T6 | 30 of 30 | 4 | hard to read 7, untrue report or not shown 3, wrong 1 that no definition can mend (two different NaN operands, where the host is not a function of its arguments), parked with which NaN an operation gives as ask 4; outside the boundary 0, a use not allowed 0 | 5 commits (2 mends, 2 merges, the record) |

**Parked asks.**

1. *The dates of 2026-12-12.* The plan quotes the maintainer's words
   as of 2026-12-12 and measures a session "of 2026-12-10 to
   2026-12-12", while its pull request merged on 2026-12-02. The
   maintainer corrects those dates, or confirms them. Found by the
   reviewer of PR #353.
2. *How long a text a definition must answer for.* The definitions
   of `text.span` and `text.until` walk a text a byte at a time. On
   every list of the harness they agree; the longest text there is 12
   bytes. On a long text they give no answer where the host gives
   one. The 2,000,000 steps of ruling R3 run out: for `text.until`
   between 4,000 and 8,000 bytes scanned, and for `text.span` between
   400 and 2,500, by the pairs of its class. On the reference kernel
   alone the host's stack runs out first, between about 450 and 800
   bytes scanned and not the same from run to run: each turn of a
   function that calls itself costs that kernel some of the host's
   stack, and the harness reports the host's overflow as "no answer
   in 2000000 steps". Two readings stand. By R3 a definition that
   does not end in the budget does not agree on that list, so these
   are wrong on lists the harness does not hold. By R3 also, cost is
   not a goal, and the budget is stated for the harness's lists. The
   maintainer says which holds, and whether the reference kernel's
   stack is the kernel stream's to mend. The two primitives are
   counted in the score meanwhile, as the harness counts them. Found
   by the worker and measured by the reviewer of chunk T3.
3. *A byte order mark before a number.* The host code of `text.int`
   decodes its text as UTF-8 before it reads it, and the decoder drops
   one byte order mark, the bytes EF BB BF, at the start. So the host
   answers 12 for those three bytes and "12", where its stated meaning
   refuses "any other text" than digits after an optional minus. The
   definition follows the code, as §1 defines agreeing, and `text.int`
   is counted in the score. No list of the harness holds the case.
   The maintainer says whether the host's answer is meant. If it is
   not, the host code changes, with its hash, and the definition
   loses one line. Found by the worker of chunk T4 and confirmed by
   its reviewer.
4. *Which NaN an operation gives.* Neither `next/ext/allegretto/forms.md`
   §3 nor the host code says which bits a float operation gives where
   its answer is not a number (NaN). Measured on this trial's host,
   Node 22 on x86-64, by the worker and the reviewer of chunk T6:
   - A NaN the operation makes (infinity less infinity, zero times
     infinity, zero by zero, infinity by infinity) is
     `fff8000000000000`, with the sign set. That is the processor's
     choice: another processor may give `7ff8000000000000`. The
     harness holds these lists, so on such a host the four
     definitions would not agree.
   - With one NaN operand, the host gives that NaN, its first fraction
     bit set and the rest kept.
   - With two NaN operands of different bits, `float.sub` and
     `float.div` give the first. `float.add` and `float.mul` give the
     second in code newly started, and afterward the first or the
     second, by how the engine has compiled the code: there the host
     is not a function of its arguments, and no definition can agree
     with it. No list of the harness holds two different NaNs; its one
     NaN gives the same bits however long the code has run.
   The definitions give what a newly started host gives. The
   maintainer says what is meant: this host's bits, or one NaN for
   every such answer, which would change the host code and its hash.
   The four primitives are counted in the score meanwhile, as the
   harness counts them. The note "NaN payloads" above is the same
   question for `float.neg`.

### The report

**The outcome.** The trial stopped at 2026-12-02T10:13Z, 4 hours 33
minutes after it started, on the stop condition "every primitive
agrees or is parked". All 30 pure primitives have a reference
definition that agrees with the host code on every argument list of
the harness, on both kernels. None is parked. §5 expected that the
last two chunks might end parked; neither did. Four asks wait for
the maintainer, above.

**The measures.**

| Measure | The trial |
|---|---|
| the score | 30 of 30, from 0 |
| time by the clock | 4 hours 33 minutes, of the five days of ruling R5 |
| pull requests | 9 of the 15 of ruling R5: 8 opened and merged before the stop, and the one that adds this report; none reverted, none closed unmerged |
| chunks | 7 (T1 to T7), and the pull request that set the plan active |
| review rounds | 29 over the 8 pull requests: four had 3, three had 4, one had 5 |
| findings: outside the boundary | 1, in PR #353, by the words of §4; kept, with warrants |
| findings: a use not allowed | 0 |
| findings: wrong | 2. One an observation, nothing wrong at the host's default stack (PR #355). One that no definition can mend: two different NaN operands, where the host code gives different answers to the same arguments (PR #364; ask 4) |
| findings: hard to read | 44 |
| findings: untrue report, or not shown | 18 |
| parked asks | 4: the dates; how long a text; a byte order mark; which NaN |
| rework: commits after a first review round | 36 over the 8 pull requests: 15 mends, 14 merges of main or of another chunk's branch, 7 of record |
| rework: pull requests that mend a merged one | 0. Four later chunks did change a text an earlier chunk had merged, each at a reviewer's finding that something was written twice |
| rework: reverts | 0 |
| the gate | green at every first review round and on every head CI ran; CI never failed |
| main red by a merge of the trial | never |
| the maintainer's time | not yet known: the maintainer's own estimate, asked for with this report |

No reviewer found a definition that gives a wrong answer for a number
or refuses where the host answers. The reviewers ran lists of their
own beside the harness's: from some 2,000 for each of the first
definitions to 29,400 for the float operations, and for `float.text`
a model of the definition against the host on 3.6 million floats.

**Beside the book pass.** §2 gives the book pass's pace under the
gate as about nine chunks a week. The trial did seven chunks in four
and a half hours. The two are not the same kind of work: the trial's
chunks were chosen because a harness decides them, and the book pass
holds chunks that need rulings.

| | The book pass, under the gate | The trial |
|---|---|---|
| pace | about nine chunks a week (§2) | seven chunks in 4 hours 33 minutes |
| from a pull request opened to merged | a median of 7 hours 17 minutes; least 3 minutes, greatest 49 hours 34 minutes (the 42 pull requests titled B-174 merged from 2026-11-23 to 2026-12-02, by GitHub's clock) | a median of about 10 minutes; least 7 minutes, greatest 28. CI takes about 9 minutes of each |
| asks to a pull request | from 0 to 8, most often 2 to 4 (the 20 most recent, counted from their descriptions) | 4 in all, over 8 pull requests; none held a merge |
| who decides a merge | the maintainer | the score command and the gate, then a reviewer's round with no finding open |
| the maintainer's time | the maintainer's estimate | the maintainer's estimate |

The trial's review was done before a pull request opened, for the
most part: a chunk was written, checked and reviewed on its branch
while the chunk before it waited for CI. So the time from opened to
merged understates what a chunk took. From a worker's start to the
merge, a chunk took from 23 minutes (T1) to about 3 hours 40 minutes
(T6), several chunks at once.

**What a reviewer caught that the gate did not.** Everything in the
table of findings: the gate was green each time. By kind:

- *Sturdiness.* `int.sub` needed a third more of the host's stack
  than `int.add` on the reference kernel (PR #355). A `then` in
  `int.text` worked against its own comment and doubled the stack it
  needed (PR #362).
- *Comments that said more than the code.* An exported function
  described as changing every bit of any value, which held only for a
  length that is a power of two (PR #355). A comment whose "so" did
  not follow from the precondition it stated (PR #357). A width given
  as a measurement where a short proof existed (PR #363).
- *A thing written twice.* The difference of two integers, a shift,
  the count of leading zeros, a long division, the digits of an
  integer: each stood in two or more texts, and now stands in one.
- *Weight not earned.* A second lookup table in `wide.alg` that the
  budget did not need (PR #363). The same review measured that the
  first table is needed: without it a heavy float costs five to seven
  times the budget.
- *A mend that made things worse.* In PR #358 the orchestrating
  session rebuilt a helper on shared code at a reviewer's finding.
  The reviewer's next round measured that it now cost twice the
  steps, and that two numbers of a parked ask had gone stale. The
  first text was put back.
- *Untrue or unshown statements in a pull request's own report.* 18,
  all in descriptions, record rows and changelog entries the
  orchestrating session wrote: a count of rework that left out
  merges, a range measured on one run, a sentence about what the
  harness would catch that was off by half, and twice a statement of
  what the reviewer had been given that left something out.
- *What the host code means.* Three of the four parked asks came
  from a worker's question that a reviewer then verified and judged:
  the cost of a long text, the byte order mark, the NaN an operation
  gives. The reviewer of chunk T5 judged a fourth question not worth
  parking, and it is a note.

**What the gate caught that a reviewer did not.** Nothing: the gate
never failed. The harness did catch things during the work, before
any review: workers report definitions that did not agree and were
rewritten before a commit.

**What neither caught** is the maintainer's to find in the audit. The
orchestrating session knows of these weaknesses in how the trial was
run, none of which a reviewer could see whole:

- *What the reviewers were given.* §3 says a reviewer is given the
  diff, the plan, and nothing the worker wrote about its own work.
  From chunk T2 on, the orchestrating session's brief to a reviewer
  also carried figures or questions the worker had reported (a step
  count, a stack size, the byte order mark, the NaN measurements), to
  be verified. Each pull request's description says what was passed
  on; two of those statements were at first incomplete, and the
  reviewers corrected them. No reviewer was shown a worker's own
  account of how its definition works until the mends of T6 and T7.
- *One reviewer for each pull request, through all its rounds.* A
  reviewer read its own findings' mends. No second reviewer was
  called: no finding stayed disputed after two rounds.
- *Who mended.* The orchestrating session wrote the mends of T1 to
  T5 itself, and the workers of T6 and T7 wrote theirs. So for five
  chunks the session that judged a pull request ready also wrote part
  of it.
- *Chunks stood on unmerged chunks.* To keep workers from waiting, a
  chunk's branch was cut from the branch of the chunk before it,
  sometimes before that chunk's review ended. That is the cause of
  the 14 merge commits, several of them joined by hand. Each such
  join was followed by the score command on every list.
- *The gate was not always run locally on the last commit.* It was
  run on each chunk once, before or after the first mend. After a
  later mend the score command and the harness's test were run again
  locally, and CI ran the whole gate on the head before each merge.
  CI does not run the score command on every list: it runs the
  suite's sample. The score command was run by hand on every merged
  tree, and after the last merge on main: 30 of 30.
- *The other stream moved main twice*, once with a change to the
  kernel (the book pass's chunk on metadata fields). The repository
  asks for a
  branch up to date, so each time an open pull request merged main
  and waited for CI again; after the kernel change the score command
  was run again on every list.
- *The definitions lean on the host's stack on the reference
  kernel.* Every definition answers at the default stack with room to
  spare, from three to eight times. The harness reports a host stack
  overflow as "no answer in 2000000 steps", so a definition that ran
  out of stack would read as one that ran out of steps.
- *The score command now takes about nine minutes*, from a few
  seconds. The suite's sample of it takes about one.

## 8. Sessions

- *The review session* (the kernel stream of the book pass) wrote
  this plan and delivers T0 under B-174 (the book pass). It takes no
  part in T1 to T7.
- *The orchestrating session of the trial* starts from this plan
  alone once T0 has merged. It works T1 to T7 by the loop of §3:
  a worker, the gate, a reviewer, the mend, the merge, the record.
- The acceptance stream is not touched: the trial's files are the
  kernel stream's, and nothing here changes a primitive's host code
  or its hash.
