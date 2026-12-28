# The repository made smaller — a clean-up, proposed

> **Status: active.** Proposed on 2026-12-13 at the maintainer's
> request and ruled the same day: all thirteen asks of §6 as
> recommended (§9). Part one is built (§11 to §14) and part two is
> built (§15 to §21). §10 holds the order of work.
>
> **Reader**: the maintainer. The reader knows the rebuild program
> (`docs/plans/rebuild.md`) and the two trees.

## 1. The outcome wanted

The maintainer's words, 2026-12-13: "The repo has become bloated, so
we want to shrink it to a fraction of the current size." In scope:
retiring the old kernel, documentation and process (the lanes
suspended for now), code quality, anything that removes bloat.

The clean-up is in two parts, as the maintainer ruled the same day:
outside the kernel (§3) and inside it (§4).

## 2. What is there, measured

Tracked files on `origin/main`, 2026-12-13: 940 files, 15.6 MB,
about 230,000 lines.

| Where | Files | Lines | Share |
|---|---|---|---|
| `docs/` | 186 | 96,600 | 42% |
| `next/` (the new tree) | 485 | 65,300 | 28% |
| `src/` (the present tree's code) | 58 | 51,600 | 22% |
| `lib/`, `tests/`, `demos/`, `bench/`, `pcp/`, `grammar/`, `web/`, `website/`, `previews/` | 170 | 20,100 | 9% |
| `scripts/` and the root files | 46 | 5,000 | 2% |

Inside `docs/`: plans 37,400 lines in 47 files; records 24,700 in
62; the book 17,700 in 40; `docs/CHANGELOG.md` 11,100;
`docs/backlog.md` 4,700.

Inside `next/`: `ext` 16,300; `kernel` 15,300; `corpus` 11,700
(and two data files of 1.1 MB); `launch` 7,500; `bootstrap` 4,400;
`tools` 3,000; `trace` 2,900; `prims` 2,600; `models` 1,400.

Inside `next/kernel/`: `machine.ts` 4,471; `kernel.test.ts` 4,238;
`core.ts` 1,913; `kernel.ts` (the reference kernel) 1,333;
`interface.ts` 1,017, of which 737 are comment lines.

The remote holds about a dozen branches with no pull request, none
merged; the 129 and 111 first written here counted stale local
records of branches GitHub had already deleted on merge.

Two things are each called the old kernel. This proposal treats
both, and ask 1 of §6 asks which is meant:

- **The present tree**: `src/`, `lib/`, `tests/` and the rest of
  the table's rows 3 and 4. Milestone 9 of `docs/plans/rebuild.md`
  §5 deletes it.
- **The reference kernel**: `next/kernel/kernel.ts`, kept beside
  the machine to compare against.

## 3. Part one: outside the kernel

It collides with no kernel work and can start on a ruling.

### 3.1 The present tree

What the new tree still takes from it, found by reading the
imports and the commands of `next/`:

1. **The first notation's parser.** `next/bootstrap/` reads
   programs with the present parser engine: `src/grammar2/`, 7,300
   lines. Milestone 8 replaces it.
2. **The oracle.** `next/corpus/harness.ts` runs `src/index.ts`
   in a child process beside the new kernel. That needs the whole
   present language: `src/` and `lib/`.
3. **The corpus's source.** `next/tools/corpus.ts` lists the
   present suite (`src/test/`) to keep
   `next/corpus/registered-tests.json` in step.
4. **A speed comparison.** `next/corpus/speed/` times the present
   tree beside the new one.

Recommended, in two cuts:

- **Cut one, now.** Delete what nothing in `next/` reads: `web/`,
  `website/`, `pcp/`, `bench/`, `previews/`, `deploy.sh`,
  `V1-INVENTORY.md`, the root `BACKLOG.md`, and the scripts and
  gates that serve only them. About 11,000 lines. The public site
  stops being built from this repository; ask 3. (`demos/` and
  `tests/` stay until cut two: 10 and 61 corpus cases name a
  program there. `grammar/` stays too: one file of `next/` names
  it.)
- **Cut two, after one piece of work.** Record the oracle's
  answers once: every corpus case keeps the lines the present tree
  printed for it, as data. The harness then compares against the
  record, and the programs the cases name are copied under
  `next/corpus/`. After that `src/` goes except `src/grammar2/`,
  and `lib/`, `tests/`, `demos/` and `grammar/` go, with the
  present tree's gate (the
  shards, the plane, unit, load and boundary lints, and their four
  baselines). About 53,000 lines. `src/grammar2/` goes at
  milestone 8.

The last commit that holds the present tree gets a tag, so it is
one command away. Milestone 9's condition changes from "the corpus
passes" to "the oracle's answers are recorded"; that is a change
to `docs/plans/rebuild.md` and to lane Q's plan, and it is the
maintainer's.

Not measured: how many corpus cases need the oracle run live
because their expected lines are not yet in the data. That count
decides the size of cut two's one piece of work, and is the first
thing to measure.

### 3.2 Documentation

The documents are 42% of the repository and the larger part
records how something came to be, not what is so. Git holds how
it came to be.

Recommended:

1. **`docs/CHANGELOG.md` (11,100 lines) is deleted.** Merged pull
   requests are the record of what landed. A short file of
   milestones signed takes its place.
2. **`docs/backlog.md` (4,700 lines) is cut to its open items.**
   Items closed, dissolved or frozen go.
3. **Plans (37,400 lines): only plans in force stay.**
   `docs/plans/rebuild.md` and the plans of the work under way,
   each cut to outcome, state and what is next. The dated entry
   lists inside a plan (`docs/plans/book-pass.md` is 5,500 lines,
   mostly those) go. Closed plans and `docs/plans/archive/` go.
4. **Records (24,700 lines): a record goes once its ruling is
   built.** What a ruling decided is kept in one place: a line in
   the decisions file, and the book where it is about the
   language. The two extracts under
   `docs/records/book-pass/adversarial*/` (2,500 lines, generated)
   go first.
5. **The book (17,700 lines): chapters about the present tree go
   with it.** `docs/book/implementation-map.md`,
   `docs/book/units.md`, `docs/book/layers.md` describe `src/`.
   The chapters that state the ruled design stay, and are the one
   place design truth lives.
6. **The 231 ruled decisions stay,** in one file. Today they are
   in `docs/plans/book-pass-inventory.md` (4,700 lines) and
   `next/decisions.json`. One of the two is enough; ask 6.
7. **`CLAUDE.md` (377 lines) shrinks to the new tree's commands
   and invariants.** Most of its gotcha list is the present
   tree's.

A target, to rule on: `docs/` under 15,000 lines.

The two Tier-0 documents are untouched unless the maintainer says
otherwise. `docs/book/process.md` changes under §3.3.

### 3.3 Process

Recommended while one stream runs:

1. **The lanes are suspended.** The lane check leaves CI
   (`npm run lint:lanes`), with the stream-plan check
   (`npm run lint:streams`) and the lane manifest
   (`scripts/analyze/lanes.json`). The "For the other stream"
   section leaves the pull request form. The rule that the
   interface file is merged only by the maintainer is kept or
   dropped by ask 8.
2. **One branch and one pull request at a time, merged on green**
   where no ask is open. That is today's practice.
3. **The pull request is the record.** A proposal with asks is
   the pull request's description. A ruling is the merge, or a
   line in the decisions file where it outlives the change. No
   separate record file, changelog entry, plan entry and backlog
   edit for each change: four status documents are edited in
   every pull request today.
4. **The four-part report stays** for asks to the maintainer. It
   is short and it works.
5. **The document lints are cut to what the smaller book needs:**
   links resolve, and the reading order holds. The identifier
   ratchet (782 today) is dropped: it polices a habit of citing
   by number that items 1 to 3 of §3.2 remove.
6. **The methodology binding is restated.** Suspending lanes and
   dropping the per-change status documents are deviations from
   the methodology declared in `docs/classification.md`. They are
   entered in its deviation register, or the classification is
   lowered; ask 9.

### 3.4 The rest of `next/` outside the kernel

`next/corpus/`, `next/launch/`, `next/bootstrap/`, `next/tools/`
and `next/models/` are 27,500 lines that the acceptance stream
wrote. I have not read them closely enough to recommend cuts.
Recommended: one survey, with the tools of §5, before any
proposal. Two candidates are visible already:

- `next/corpus/registered-tests.json` (148 KB) is generated from
  the present suite. It goes with cut two of §3.1.
- `next/tools/` holds the decision map and the corpus tooling
  that kept two sessions in step. Part of it loses its purpose
  with the lanes.

### 3.5 Housekeeping

- The remote's branches with no pull request are the maintainer's
  to keep or delete; none is merged.
- `.claude/memory/` holds eight files from before the rebuild.
  They are read at the start of every session. Stale ones go.
- `package.json` scripts and CI jobs that serve what was deleted
  go with it.

## 4. Part two: inside the kernel

Recommended after step 4 of
`docs/records/book-pass/conforming-type.md` §8 (element facts),
which adds to the same code. Each item changes no behaviour. The
gate for each is the whole suite with every step figure unchanged.

1. **The reference kernel is retired.** `next/kernel/kernel.ts`,
   1,333 lines, with `next/kernel/reference.test.ts`. It was the
   root of trust while the machine was new. Since then the work
   has gone into the machine: the reference specializes in a
   plainer way (8 lines name it in `kernel.ts`, 124 in
   `machine.ts`) and refuses the scope of a pause. Five test
   files run twice to keep it. This
   reverses the ruled decision "One reference kernel is the root
   of trust", so it is an ask and not a clean-up; ask 10.
2. **`machine.ts` is split.** 4,471 lines in one closure. Four
   files by what they do: evaluation; the specializer; the rules
   of facts and fields; the observer and the pause.
   `specializedFor` alone is about 310 lines.
3. **History leaves the comments.** 251 comment lines in `next/`
   carry a date: what was so until a day, what was found when. A
   comment says what the code does and why. Git says when.
4. **`interface.ts` is cut.** 1,017 lines, 737 of comment. With
   one stream it is no longer a contract between sessions, and
   kinds that nothing reads can go (`FactTold.value` is one,
   already ruled to go).
5. **`kernel.test.ts` is split by subject.** 4,238 lines. Tests
   move and none is weakened.
6. **Dead code is found by tool and removed:** exports nothing
   imports, mechanisms a later one replaced, the six `*-score.ts`
   files if nothing runs them.
7. **`next/ext/` is surveyed** (16,300 lines, 152 files) the same
   way before any cut is proposed.

## 5. Code quality: measured before, and after

Recommended: one script, kept, that prints for `next/`:

- lines by directory, and comment share;
- the longest functions and the deepest nesting;
- duplicated blocks (a duplicate finder);
- exports nothing imports (an unused-export finder);
- casts to `any` and unchecked casts, by file.

It runs before part two, to choose the work, and after, to show
the result. It is not a gate.

## 6. Asks

1. **Which is the old kernel to retire: the present tree, the
   reference kernel, or both?** Recommended: both, as §3.1 and
   §4 item 1.
2. **The present tree goes in two cuts (§3.1).** Recommended: yes.
3. **The public site (`web/`, `website/`, `deploy.sh`) leaves
   this repository in cut one.** Recommended: yes, if the site
   can rest as it is deployed. Otherwise it is kept until the new
   tree can build it.
4. **The oracle's answers are recorded as data, and milestone 9's
   condition changes to that (§3.1).** Recommended: yes.
5. **The documentation recommendations of §3.2, items 1 to 5 and
   7, and the target of 15,000 lines.** Recommended: yes.
6. **One home for the 231 decisions (§3.2 item 6).** Recommended:
   `next/decisions.json` moved to `docs/`, the inventory deleted
   once checked to hold nothing the data lacks.
7. **The process of §3.3, items 1 to 5.** Recommended: yes.
8. **The interface file is merged by the maintainer only.**
   Recommended: dropped while one stream runs.
9. **The methodology: deviations registered, or the
   classification lowered (§3.3 item 6).** Recommended: register
   the deviations; it is the smaller change.
10. **The reference kernel is retired (§4 item 1).** Recommended:
    yes.
11. **Part two's items 2 to 7 (§4), after element facts.**
    Recommended: yes.
12. **The measuring script of §5.** Recommended: yes.
13. **Who makes part one.** Most of it is outside the files I
    may edit today. Recommended: I make it, by your word, as a
    run of small pull requests, each a deletion with its gate
    green.

## 7. What it comes to

If every ask is ruled as recommended, by lines:

| Where | Today | After |
|---|---|---|
| `docs/` | 96,600 | under 15,000 |
| Present tree | 71,700 | 0 (7,300 until milestone 8) |
| `next/` | 65,300 | about 55,000, less what §3.4 and §4 item 7 find |
| The rest | 5,000 | about 2,000 |
| **All** | **about 230,000** | **about 72,000 to 80,000** |

About a third of today's size. The "after" figures for `next/`
are an estimate, not a measurement.

## 8. Terms introduced

No terms introduced.

## 9. Ruled, 2026-12-13

The maintainer, in session: "All recommendations confirmed. For
ask 7, we are suspending all lanes and this session will take
responsibility for the entire repo." (Ask 7 of the report is ask
13 of §6.)

So all thirteen asks stand as recommended, and:

- Both the present tree and the reference kernel are retired.
- All lanes are suspended. One session, the one that wrote this
  plan, may edit every file of the repository. The Tier-0
  documents still change only by the maintainer's word.
- The decision "One reference kernel is the root of trust" is
  reversed.

## 10. The order of work

**Ruled further on 2026-12-14**, in session: the five pull requests
the suspended streams left open are taken over and merged; the
present tree's gate is retired from CI before cut one, so that cut
one is deletion only; and the gate is to be made faster, "the
biggest thing slowing us down presently". The gate's first change
is in CI's workflow: no present-tree job, a change to documents
alone waits for the document lints only, and the new tree's tests
run in six shares where they ran in four.

Each line is one pull request, merged on green where it opens no
ask.

1. **The process.** The lanes suspended in `CLAUDE.md`,
   `docs/book/process.md` §3 and §7 as far as they state lanes,
   CI and `package.json`; the deviations entered in
   `docs/classification.md`. First, so that what follows is
   allowed by the rules in force.
   The lane check left CI in the pull request that brought this
   plan, since the plan's own file is in no lane. **Done,
   2026-12-13**: deviations D-3 (one session, no lanes) and D-4
   (the pull request is the record) in `docs/classification.md`;
   `docs/book/process.md` §5 and §7 point at them; `CLAUDE.md` and
   the pull request form follow. The scripts of the lane and
   stream-plan checks, and their tests in the present tree's
   suite, go with cut two.
2. **Housekeeping.** The stale memory files.
3. **Cut one of the present tree.** **Found smaller, 2026-12-14.**
   The present suite's tests import `web/`, `website/`, `bench/`
   and `pcp/`, and the corpus lists that suite: about 100 of those
   tests are acceptance cases with a milestone, which a deletion
   now would drop from the corpus. What can go cleanly is about
   1,200 lines (`previews/`, `deploy.sh`, `V1-INVENTORY.md`, the
   root `BACKLOG.md`, the lane and stream-plan scripts with their
   tooling tests). It goes after the documents, which name those
   files in many places; the rest goes with cut two.
   **Done, 2026-12-21**: `previews/`, `V1-INVENTORY.md`, the root
   `BACKLOG.md`, and the lane and stream-plan scripts with the lane
   manifest and their five tests. The five were acceptance cases
   classed as detail, and left the corpus with them. `deploy.sh`
   stays until cut two: it deploys `website/`, and a chapter of the
   present tree cites its lines as evidence.
4. **The documents**, in several pull requests: the changelog
   and backlog; the plans; the records; the book's chapters on
   the present tree; one home for the decisions.
   **First, 2026-12-14**: the changelog, the archived plans, the
   two generated extracts and the 27 plans of the present tree,
   about 36,000 lines. A document that names one of them names
   history: `scripts/doc-ref-gone.json` lists what was removed and
   the reference lint passes a reference to it. The list shrinks
   as the documents that name them go, and is removed when empty.
5. **The oracle recorded**, measured first; then **cut two.**
   Brought forward to follow the documents: it is what lets the
   present tree go in one cut.
6. **The survey of §3.4**, and what it finds.
7. Element facts (step 4 of
   `docs/records/book-pass/conforming-type.md` §8) goes on
   beside these, one pull request at a time.
8. **Part two**, after element facts: the measuring script, the
   reference kernel, then items 2 to 7 of §4.

## 11. Two chapters before the records go: proposed and ruled 2026-12-17

**Why.** §3.2 item 4 says a record goes once its ruling is built
and what it decided is kept in one place. For the specializer and
for the standard language's type system that place does not exist:
the rulings are in the records, in comments and in tests. So two
chapters are written first, and the records that fed them go after.

**How the outlines were made.** The nineteen records of §11.3,
11,600 lines, and `docs/plans/knowledge.md` were read in full. Each ruling in force
was listed with its source and marked built, ruled and not built,
or unclear, by finding its test or its identifier under `next/`.
No test was run for the listing.

### 11.1 The specializer: fourteen sections

1. Evaluating unknowns
2. Applying a function
3. Specialization rules
4. Evaluating ahead
5. Calls
6. Instances
7. Facts
8. Joining branches
9. Recursion
10. Rewriting
11. Writing out a function
12. Knowledge
13. Observers
14. Fields, bounds and origins

### 11.2 The type system of the standard language: fourteen sections

1. The standard language
2. The type of a value
3. Types as values
4. Members
5. Defining a type
6. Overriding and combining
7. Signatures and interfaces
8. Constrained types
9. Conformance
10. Annotations
11. Generic types
12. Built-in types
13. Operators and method lookup
14. Notation

Exact type and conforming type are defined in section 9 of this
chapter in a few lines, and everything the specializer does with
them is in the specializer's chapter, sections 7 to 9.

### 11.3 The records each chapter replaces

The specializer: `one-evaluation-proposal.md`, `what-is-known.md`,
`claim-knowledge.md`, `parameters-looked-up.md`, `kernel-apply.md`,
`told-to-an-observer.md`, `k17-metadata-fields-proposal.md`,
`k18-capability-bounds-proposal.md`, `k19-origins-proposal.md`,
and the specializer's part of `conforming-type.md`, which is most
of it. 7,800 lines.

The type system: `types-and-conformance.md`, `type-define.md`,
`generic-types.md`, `types-members-census.md`, `m4-types-seam.md`,
`m4-types-surface.md`, `m4-types-slice.md`,
`standard-notation-scope.md`, `reserved-words-and-shadowing.md`.
3,700 lines.

`dr2-part-2-the-kernel.md` and
`dr4-part-4-the-standard-language.md` review the decisions of the
inventory, and go with the one home for the decisions (§3.2
item 6), not here.

### 11.4 What the listing found

- **Ruled and not built: about forty items**, across both. Seven
  of them have a backlog item. Examples: a computed member with a setter; more than
  one constructor; type variables; the notation `Int & _ > 0`; the
  bound on a path's facts; origins.
- **Built otherwise than ruled: three.** (Addressed in §11.5.2;
  the third was miscounted.)
  1. A type with fields that draws a type of bits is ruled refused
     and is accepted; a test holds that it is accepted. Ten corpus
     cases write it.
  2. A computed member is ruled `{kind, get, set}` and is built
     `{kind: computed, f}`.
  3. A function that does not call itself is ruled always opened
     in place; three exceptions are in the kernel. The maintainer
     accepted one, the test for a ring among values evaluated
     after. The other two, a call of an instance written out and
     the fault of an open backlog item, are not ruled.
- **Standing and never ruled: five matters of the built-in
  types**, listed in the header of
  `next/ext/standard/lib/types.alg`: a text is bytes, `toString`
  is `shown`, and three more.
- **Stale statements in code.** `next/kernel/interface.ts` still
  documents a function specialized where it was made, which was
  removed.
- **Element facts are ruled in two forms.** `conforming-type.md`
  §3 rules a fact carried on a path. `docs/plans/knowledge.md`
  §11.2, later, rules a question asked of the expression left. The
  kernel follows the later.

### 11.5 Asks

1. **The outlines** of §11.1 and §11.2. Recommended: as written.
2. **What a chapter states.** Recommended: only what is built, as
   a rule in the present tense, each rule naming the test that
   holds it. No history, no measurement, no ask.
3. **Where what is ruled and not built goes.** Recommended: two
   backlog items, one for each chapter, each a list of the items
   with one line apiece. A chapter names its item once, at its
   end.
4. **The three built otherwise than ruled.** Recommended: the
   chapter states what is built, and the item of ask 3 holds the
   ruling as work to do. No ruling is withdrawn by this.
5. **Element facts.** Recommended: the chapter states the form of
   `docs/plans/knowledge.md` §11.2, since it is the later ruling
   and the one built.
6. **The form of a chapter.** Recommended: a plain chapter under
   `docs/book/`, with `def-` anchors for its terms and no
   intermediate representation beside it. W-009 (the methodology
   corpus writes its deliverables IR first) was adopted for five
   named chapters and is not extended to these two. An
   intermediate representation and its review would add files
   where this plan removes them.
7. **Where they live.** Recommended:
   a chapter named `specializer` in a new directory `kernel`
   under `docs/book/`, and a chapter named `types` in
   `docs/book/standard/`. `docs/book/standard/` holds the
   present tree's chapters until cut two; `type-system.md` there
   is the present tree's and goes with it.
8. **The order.** Recommended: the type system first, since more
   of it is settled; then the specializer; then one pull request
   that removes the records of §11.3 and adds the two backlog
   items. Each chapter is its own pull request, read by the
   maintainer before it merges.
9. **The five matters never ruled** of the built-in types.
   Recommended: the chapter states them as built and marks them
   "standing, not ruled", and they are asked together when the
   chapter is read.

### 11.5.1 Rulings, 2026-12-17

- **Asks 2, 3, 6, 7, 8 and 9: as recommended.**
- **Ask 1: the sections stand, with shorter headings.** A heading
  gives the purpose of its section and does not foreshadow its
  content. The tone is informative and technically precise. §11.1
  and §11.2 above carry the headings as ruled; the first form
  listed the content of each section beside its heading.
- **Ask 4: the three are addressed now, before the clean-up is
  completed.** They are not recorded as work to do. Each is built
  as ruled, or brought back for a ruling where the ruling and the
  code cannot both stand, before the chapter that states it is
  written.
- **Ask 5: not answered.** The chapter is written on the
  recommendation unless the maintainer says otherwise.

### 11.5.2 The three of ask 4, addressed 2026-12-17

1. **A type with fields that draws a type of bits: built as
   ruled.** `Type.define` refuses it: "Type.define draws Int,
   whose values are no structures, into a type with fields". The
   fields are the spec's or a drawn type's. The corpus cases that
   wrote it had changed already, in the present tree's two texts,
   so nothing waited. Two test conditions of
   `next/ext/standard/types.test.ts` changed, as the ruling of
   2026-12-07 said they would: the test that such a type is made
   now holds the refusal, and the test that it does not conform to
   `Int` now holds the same of a type with fields that draws
   nothing.
2. **A computed member: its record is `{kind, get}`.** The
   function was named `f`. `set` is absent of every member,
   because nothing can write a member: the standard notation has
   no form that gives a value with one field changed. The ruling
   of 2026-12-07 left that form to one ruling for fields and
   setters both. It is asked below.
3. **A function that does not call itself is always opened in
   place: the ruling and the kernel agree.** The listing of §11.4
   counted three exceptions. Read against the kernel, one
   condition leaves a call as a call, in three cases
   (`leftAsCall` in `next/kernel/machine.ts`):
   - a call of a function that is being opened, under a condition
     not decided: the function calls itself;
   - a call of an instance written out, ruled 2026-12-08: an
     instance is made only for one of the other two cases, so its
     function calls itself or is in a ring;
   - a call of a function in a ring of calls, in a value evaluated
     after the body: accepted by the maintainer.

   None leaves a call of a function that does not call itself.
   The third thing counted, the fault of the open backlog item on
   a value put off, opens a call that should stay a call, of a
   function that does call itself. It is a fault and not an
   exception to this ruling, and no case in the tree reaches it.

**Ask.** The form that gives a value with one field changed. It
is wanted before a setter can be written or used. Recommended: it
is taken with the notation, when a case asks for it, and the
chapter states that a member is not written.

### 11.5.3 Rulings, 2026-12-18

All as recommended.

- **The chapter on the type system** merged as written
  (`docs/book/standard/types.md`).
- **Ask 5, element facts**: the specializer's chapter states the
  form of `docs/plans/knowledge.md` §11.2.
- **The form that gives a value with one field changed** waits
  for a case. The chapter states that no member is written.
- **The second operand of a sign of a built-in type** is accepted
  where it conforms to the type. Built the same day: with `Loud`
  drawing `Int`, `1 + Loud(4)` is `5`. It refused before, where a
  parameter typed `Int` accepted the same value.
- **The five matters of `String` never ruled** stand as built: a
  text is bytes; `toString` is `shown`; `split` and `replace`
  refuse an empty text to find; `indexOf("")` is 0; the bytes
  that are blank.

### 11.5.4 Done, 2026-12-18

Both chapters are merged: `docs/book/standard/types.md` and
`docs/book/kernel/specializer.md`. The nineteen records of §11.3
are removed, and `scripts/doc-ref-gone.json` lists them, so a
reference to one is a reference to history. The backlog holds what
is ruled and not built in two items, one for each chapter.

Comments in the code under `next/` still name the records, about
130 times, each beside the date of a ruling. They are left as
references to history.

### 11.6 What it comes to

About 11,500 lines of records become two chapters of 600 to 900
lines each and two backlog items. `docs/records/book-pass/` is
then left with the reviews of the inventory and the few records
whose work is not built.

### 11.7 Terms introduced

No terms introduced.

## 12. One home for the decisions: proposed 2026-12-18

Ask 6 of §6 was ruled as recommended: `next/decisions.json` moved
to `docs/`, and the inventory deleted "once checked to hold
nothing the data lacks". The check was made. The inventory holds
what the data lacks, so the recommendation cannot be carried out
as worded, and this section proposes what to do.

### 12.1 What each file holds

Both hold 256 decisions. The count was 231 when phase 1 closed,
and decisions were added after.

`next/decisions.json`, 261 lines, has one row for each decision:
its title, part, chapter and type; `present`, its status against
the present tree; `owner`, a stream; `state`, where it stands in
the new tree (68 are `written`, 188 `none`); and `unit`, the file
under `next/` that realises it. It does not say what the decision
decides.

`docs/plans/book-pass-inventory.md`, 4,680 lines, has for each
decision:

| Field | Entries | Characters | What it is |
|---|---|---|---|
| Decides | 256 | 97,000 | the decision, in one to five sentences |
| Depends on | 256 | 31,000 | the decisions it rests on, by title |
| Options recorded | 256 | 41,000 | the alternatives that were not taken |
| Significance | 256 | 17,000 | a number from 1 to 5, and a reason |
| Notes | 489 | 159,000 | how the entry changed in each review |
| Sources | 256 | 37,000 | documents of the present tree, and records |
| Status, Type, Chapter | 256 each | 28,000 | what the data file repeats |
| Label, Rationale kind | 256 each | 23,000 | classifications made for the review |
| Held finding | 83 | 16,000 | a fault of the present tree |
| Units, Book home | 135, 89 | 10,000 | places in the present tree and its book |
| Use case, Worked example | 57, 16 | 10,000 | examples, mostly of Part V |

Around the decisions it has 630 lines more: a table of contents
with a summary of each chapter, the findings held, the maintainer's
motivations for the tour, a map of the present tree's chapters,
the open questions, and a key of identifiers.

### 12.2 The proposal

**One file, in Markdown, that people read:** a file named
`ruled-decisions` under `docs/`. A decision is a statement in prose, and
97,000 characters of prose are not read or reviewed inside the
strings of a data file.

Each decision keeps six things:

- its title, as a heading under its part and its chapter;
- what it decides;
- what it depends on;
- the options recorded;
- its type, and its significance as a number;
- its state in the new tree and its unit, which move in from the
  data file.

`next/decisions.json` is removed. The tool that checks it,
`next/tools/decision-map.ts`, reads the one file: it parses the
inventory already. The corpus tool, which reads decision titles
from the data file, reads them through the same parser.

What goes: Notes, Sources, Label, Rationale kind, the reason
beside a significance, Units, Book home, Held finding, `present`
and `owner`. Each describes the review that made the inventory,
the present tree, or the streams. Use cases and worked examples
are kept where the decision is of Part V, where they say what the
decision means.

Of the 630 lines around the decisions, the summary of each chapter
is kept under the chapter's heading. The rest goes.

By lines: 4,941 in the two files become about 1,900 in one.

### 12.3 The records beside the inventory

Twelve records are left in `docs/records/book-pass/`, 3,529
lines. Eight are of the review that made the decisions: the six
decision reviews, the close of phase 1 and the audit of Part II.
They hold the rulings by which a decision reads as it does, and
the decision as ruled is in the one file. Recommended: the eight
go with the inventory. The other four are not of the decisions and
are left for the survey of §3.4.

The two adversarial reviews are named by the inventory's open
questions as 31 issues, none ruled. They are not in this
directory's twelve; where they are, and whether the 31 issues are
still open, is checked before anything that names them is removed.

### 12.4 Asks

1. **The one file is Markdown, named `ruled-decisions`, under
   `docs/`.**
   Recommended: yes. This changes the letter of ask 6 as ruled,
   which named the data file as the one kept.
2. **The six things kept for each decision (§12.2).** Recommended:
   yes.
3. **What goes (§12.2).** Recommended: yes. Each is in the
   repository's history.
4. **`present` and `owner` go now**, before cut two. Recommended:
   yes. `owner` names streams that are suspended. `present` says
   how the present tree stands against a decision, and nothing
   reads it but the check that it matches the inventory.
5. **The eight records of the decision review go with the
   inventory (§12.3).** Recommended: yes.
6. **The order.** Recommended: one pull request that writes the
   file from the two by a script, changes the two tools and their
   tests, and removes the inventory, the data file and the eight
   records. The script is run once and not kept. The pull request
   states a count for each field before and after, and is read by
   the maintainer before it merges.

### 12.5 Ruled 2026-12-19, and built 2026-12-20

Asks 1 to 6 were ruled as recommended. The file is
`ruled-decisions.md` under `docs/`: 2,854 lines, against 4,941 in
the inventory and the data file, and 2,393 in the eight records
that went with them. §12.2 estimated 1,900 lines; a blank line
between a heading and its fields is the difference.

The count of each field, before and after:

| Field | Before | After |
|---|---|---|
| Decides, Depends on, Options recorded | 256 each | 256 each |
| Type | 256, some with a remark | 256, the word alone |
| Significance | 256, with a reason | 256, the number alone |
| State, Unit (from the data file) | 256 each | 256 each |
| Former titles (the data file's `was`) | 21 | 21 |
| Use case, Worked example | 57, 16 | 57, 16 |
| Status, Chapter, Label, Rationale kind, Sources | 256 each | 0 |
| Notes | 491 | 0 |
| Units, Book home, Held finding | 135, 89, 83 | 0 |
| `present`, `owner` (the data file) | 256 each | 0 |

Five things differ from §12.2, and the pull request states each:

1. **Use cases and worked examples are all kept.** §12.1 said they
   were mostly of Part V. That was wrong: none is of Part V. Fifty
   of the use cases are of Part VI and the worked examples are of
   Part III. The ruling kept them where they say what the decision
   means, so all 73 stay.
2. **Three statements the maintainer ruled are kept under their
   parts**: the thesis of Part I, and the introductions of Part V
   and Part VI. They sat between the decisions and are no field.
3. **The note of the twelve entries not to build from as written
   is kept**, at the head of the file, and so is the sentence under
   each of the two held chapters.
4. **The identifiers of the present tree's records were taken out
   of 24 Options recorded lines**, each with the clause that only
   cited it. No other line of a decision differs from the inventory's. The key that named them went with the
   inventory, and the document lint counts an identifier with no
   name.
5. **Notes count 491**, by the script that wrote the file; §12.1
   said 489.

The two adversarial reviews were checked before the inventory's
open questions were removed. Both were removed on 2026-12-14. The
first review's 31 issues were ruled by 2026-11-17, and the second
review's fourteen clusters by 2026-11-20; the inventory's statement
that none was ruled was out of date.

The check `npm run lint:decisions` now reads the one file: every
decision has each of the seven fields, a type, a significance from
1 to 5, a known state, and a unit that exists. It no longer writes
or synchronises anything. `--rename` retitles a decision and keeps
the old title.

Ask 7, the comments in the code that name removed records, was
withdrawn as recommended. Proposed in its place: each comment
loses the record's path and section number and keeps its own
statement, as a pull request of its own.

Ruled 2026-12-21 and built: 104 comments in 37 files under `next/`
lost the path of a removed record and its section number; the five
comments that named the inventory name the one file. No comment
under `next/` names a removed record now. Comments that name a plan
still in the repository are as they were, and so are the present
tree's, which goes whole at cut two.

### 12.6 Terms introduced

No terms introduced.

## 13. Cut two measured: proposed 2026-12-21

§3.1 left one thing unmeasured before cut two: how many corpus
cases need the present tree run live. It is measured here, with
what else the new tree still takes from the present one. Three of
§3.1's statements were found out of date.

### 13.1 What was measured

**The pins need nothing recorded.** The corpus has 613 pin cases
in 71 programs. Each case already holds the line the present tree
prints, in its `expect` field: 613 of 613. No case needs the
present tree run to know its answer. §3.1 expected a piece of work
here; there is none.

**The pinned programs are not in the new tree.** The 71 programs
are under `tests/` (61) and `demos/` (10), 4,238 lines. A pin
names its program by path and line. Tests of the new tree also read
programs from `tests/`.

**A test case is a name, and its condition is in the present
suite.** The corpus has 1,374 test cases. 1,235 are due at a
milestone: 1,005 must survive and 230 change by a ruling. A case
holds the test's module and name, its decisions and its milestone.
What the test asserts is the body of the test, in 19 modules of
the present tree, 18,046 lines. When those go, the body is in
history only.

**How far the cases are realised.** A case is realised when a
passing program under `next/corpus/allegretto/` names it. Of 1,846
cases due, 173 are realised and 1,673 are not. So most of the
bodies are still to be read by whoever realises them.

**The first notation's reader needs three files, not all of
`src/grammar2/`.** `next/bootstrap/allegretto-grammar.ts` loads
`base-grammar.ts`, `engine.ts` and `types.ts` of `src/grammar2/`,
2,736 lines, and they import nothing but each other. §3.1 said
7,300 lines. The other six files of that directory import the
present evaluator and go with it.

**Four things in `next/` run or read the present tree:**

| What | Where | What it does |
|---|---|---|
| The calibration | `next/corpus/harness.ts --present` | runs each pinned program on the present tree and compares |
| The corpus's source | `next/tools/corpus.ts`, `registered-tests.json` | lists the present suite's tests, and fails when the list differs |
| The census | `next/bootstrap/census.ts` | reads test bodies under `src/` |
| The speed comparison | `next/corpus/speed/` | times the present tree beside the new one |

Of the four, the corpus's check runs in CI.

### 13.2 What is proposed

1. **The 71 pinned programs are copied under `next/corpus/`**,
   keeping their paths, so a pin's path and line still name its
   line. The corpus's check keeps comparing each pin's `expect`
   with the program's `// expect:` line.
2. **A test case keeps its name, and its body stays in history
   under a tag.** The tag is put on the last commit that holds
   the present tree. The corpus's note names the tag, and a case's
   module and name find the body there. The alternative is to copy
   the 19 modules, 18,046 lines, under `next/corpus/` as text that
   nothing compiles or runs. It keeps the bodies one search away,
   at the cost of 18,000 lines of code that refers to files that
   no longer exist.
3. **The corpus becomes its own source.** The list of registered
   tests, the listing of the present suite and the commands that
   synchronise with it go. The check keeps what it holds of a
   case's class, ruling, decisions and milestone.
4. **The calibration, the census and the present side of the speed
   comparison go.** Each needs the present tree to run.
5. **The three files of the first notation's reader move under
   `next/bootstrap/`**, and the rest of `src/` goes. They go at
   milestone 8, as ruled.
6. **What goes:** `src/` but those three files (48,752 lines),
   `lib/` (2,765), `tests/` (3,608), `demos/` (2,310), `grammar/`
   (384), `bench/` (1,360), `pcp/` (1,321), `web/` (2,784),
   `website/` (5,299), `deploy.sh`, and the present tree's gate:
   the suite's commands, the shard script, the plane, unit, load
   and boundary lints and their four baselines. About 70,000
   lines. `CLAUDE.md` is rewritten to the new tree's commands and
   invariants.
7. **Milestone 9's condition.** `docs/plans/rebuild.md` says the
   program is done when every case passes on the new tree, the
   parser engine written in Allegro has replaced the bootstrap
   parser, and the present tree is deleted. After cut two the
   third clause is met early. The wording is the maintainer's.

The book's chapters on the present tree are not in this cut. They
are documents, and belong to the survey of §3.4.

### 13.3 Asks

1. **Test cases: the tag, or a copy of the 19 modules (§13.2
   item 2).** Recommended: the tag.
2. **Who makes the tag.** A tag is a push outside this session's
   branch. Recommended: the session pushes one tag, named
   `present-tree`, on the commit before cut two merges.
3. **Items 1 and 3 to 6 of §13.2.** Recommended: yes.
4. **Milestone 9's wording (item 7).** Recommended: the third
   clause is struck when cut two merges, and the other two stand.
5. **Cut two is one pull request, read by the maintainer before
   it merges.** Recommended: yes. It removes about 70,000 lines.

### 13.4 The test cases by kind: measured 2026-12-23

Ask 1 is withdrawn. The maintainer asked why a case is a record
whose body is kept elsewhere. The answer is history: the corpus
was an index over a suite that ran, and a gate held the two
together. The gate is retired and the suite is to go, so each case
has to hold its own condition before that. This section measures
what that takes.

A script read the body of every test case due at a milestone,
1,235 of them, and sorted it by what the body calls. Fourteen
bodies were then read by eye and agreed with their kind. The
script is not kept.

| Kind | Cases | With a note | What the body does |
|---|---|---|---|
| 1a. Runs a pinned program | 65 | 65 | compares a program's lines with its pins; the pins are already cases |
| 1b. Observes a result | 515 | 165 | evaluates a program text and compares its value, or the message it stops with |
| 2. Runs a program, then reads the host | 507 | 365 | evaluates or parses a text, then reads a report, a notification or a value's metadata through a host function |
| 3. Runs no program | 111 | 77 | calls a host function directly |
| Not judged | 37 | 23 | 30 are registered in a loop; 7 call nothing the script knows |

Kind 2 by what is read: a value and its metadata, 301; provers,
obligations and verdicts, 85; the parser engine's host interface,
79; a process or the file system, 42.

Kind 3 by module of the present suite: `pcp.ts`, 45;
`types-battery.ts`, 26; `grammar2-engine.ts`, 11; `refinements.ts`,
9; others, 20.

By milestone:

| Kind | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| 1a | | | | 12 | 28 | 12 | 13 | | |
| 1b | 1 | 2 | 105 | 318 | 83 | 2 | | 4 | |
| 2 | 23 | 6 | 18 | 105 | 220 | 47 | 25 | 61 | 2 |
| 3 | 1 | 1 | 3 | 17 | 64 | 3 | 11 | 11 | |

What the kinds mean for the work:

- **Kind 1a, 65 cases**, needs nothing. Each repeats pins that the
  corpus holds; the case can go once its program is copied.
- **Kind 1b, 515 cases**, can be made whole by a script: the
  program text is a literal in the body, and its answer is what
  the present tree gives when run once. Each becomes a program
  with its expected lines, the form a pin has. Sixty-five of them
  build the text in code and may need a hand.
- **Kind 2, 507 cases**, can have the program text taken out by
  the same script. The condition cannot be recorded as output: it
  is about something the present tree shows only through host
  code. Each needs its condition stated in words. 365 have a note;
  124 of the notes restate the condition; the others say only how
  the test asserts. So about 380 conditions are still to be
  written, by reading the body.
- **Kind 3, 111 cases**, tests host code alone. Each is reviewed:
  it is detail of the present tree and leaves the corpus, or it
  states a rule and gets its condition in words.

Not measured: whether the script for kind 1b records every case
without a hand. That is known when it is written.

### 13.5 The asks, revised

Asks 2 to 5 of §13.3 stand. In place of ask 1:

1. **Each test case holds its own condition before the present
   tree goes.** Recommended: yes. Kind 1b becomes programs with
   expected lines, recorded once from the present tree. Kind 2
   keeps its program text and gets its condition in words. Kind 3
   is reviewed case by case. Kind 1a goes.
6. **The order.** Recommended: kind 1b and the program texts of
   kind 2 first, by script, in one pull request. Then the
   conditions of kind 2 and the review of kind 3, by milestone,
   lowest first, a pull request for each milestone. Cut two
   follows the last of them. The tag of ask 2 is still made: it
   costs nothing and holds the bodies as they were.
7. **Who writes the 380 conditions.** They are restatements of
   what a test asserts, and a wrong one misstates an acceptance
   condition. Recommended: the session writes them and each pull
   request lists them for the maintainer to sample, as the
   classing of the corpus was done.

Ruled 2026-12-23: asks 1, 6 and 7 approved as recommended.

### 13.6 The recording: built 2026-12-23

The first step of ask 6 is built. The present tree's suite was run
once with a recorder in its evaluation entry and its assertion
functions. The recorder was a temporary change to three files of
`src/` and is not kept. All 1,374 tests ran; two failed, neither on
language behaviour: one needs a tool this machine lacks, the other
is the lint that caught the recorder.

`next/corpus/cases.json` now holds, on each test case due at a
milestone:

- **`programs`**: each text the test had the present tree
  evaluate, the names of its extensions, and either the line the
  present tree prints for the result or the message it stopped
  with, with the notifications of the compilation. 976 cases hold
  1,275 programs; 122 programs stop.
- **`asserts`**: what each assertion of the test expected, with
  its label, in order. 1,128 cases hold 4,321 assertions.

By kind of §13.4:

| Kind | Cases | With programs | With assertions only | Nothing recorded |
|---|---|---|---|---|
| 1a | 65 | 0 | 0 | 65, by design |
| 1b | 515 | 515 | 0 | 0 |
| 2 | 507 | 417 | 54 | 36 |
| 3 | 111 | 14 | 96 | 1 |
| Not judged | 37 | 30 | 4 | 3 |

Kind 1b is whole: every case holds its program and the present
tree's answer. The 65 texts built in code were recorded like the
others, since the recorder saw the text as it ran.

What was left out. A program whose text is a file of the
repository is recorded by path, 25 of them: 18 under `bench/`, 4
under `tests/`, 2 are `basics.alg`, 1 under `lib/`. Cut two copies
those files with the pinned programs. 288 assertions in 14 cases
were dropped because the expected value held a path of this
machine or ran past 2,000 characters. The 90 cases of kind 2
without a program parse a text or call the parser engine directly;
the recorder watched evaluation only.

`npm run lint:corpus` holds the form of both fields, and
`next/tools/corpus.test.ts` has a case for each form accepted and
each refused.

### 13.7 The conditions: written 2026-12-23

Every test case of class survives now says what must hold without
its test's body. `npm run lint:corpus` refuses one that does not.

§13.4 counted about 380 conditions to write. That count was wrong:
141 were missing. Two things were miscounted. A case of class
changes already holds its condition in `becomes`, the ruled new
result; 198 of the cases of kinds 2 and 3 are of that class. And
302 notes restate the condition, not 124: the first count took
only notes that begin with the word.

The 141 are written, each into its case's note after the word
`restated`, the form the 302 already had. Each was written from
the test's body and its recorded programs and assertions. Where
the existing note said the case was unsure, the restatement says
so too. By milestone: 4 at milestone 2, 8 at 3, 14 at 4, 61 at 5,
11 at 6, 9 at 7, 33 at 8, 1 at 9.

The review of kind 3 moved no case to detail. Each of its
surviving cases states a rule that a ruled decision bears on, and
its note now says which behaviour stays and which part is the
present tool's.

A surviving case holds its condition in one of three ways, and
`holdsCondition` in `next/tools/corpus.ts` checks them: it runs a
program against its pins; it holds a recorded program; its note
restates the condition.

### 13.8 Cut two: built 2026-12-23

The present tree is out of the repository. It is at the tag
`present-tree`, on the last commit of `main` before this cut.

What was done, by the items of §13.2:

1. **The programs are under `next/corpus/programs/`**, at the paths
   they had: the 71 pinned programs and the 18 others a recorded
   program names by file, 89 in all. A pin's `file` is the path
   under that directory.
2. **A test case's body is at the tag**, at the case's `module`. The
   case holds its condition (§13.6, §13.7).
3. **The corpus is its own source.** The list of registered tests,
   the listing of the suite, `--init` and `--sync` are gone. The
   check derives each test case's id from its module, its name and
   its place, and the corpus's test holds the count of cases, so a
   case removed fails it.
4. **The calibration and the census are gone**; the speed benchmark
   times the kernel alone. The comparison of a pinned program's
   lines with its pins stays in the harness, with its tests, for
   the runner of the standard language.
5. **The three files of the parser engine are under
   `next/bootstrap/grammar2/`**, and pass the typecheck as they are.
6. **Gone:** `src/`, `lib/`, `tests/`, `demos/`, `grammar/`,
   `bench/`, `pcp/`, `web/`, `website/`, `basics.alg`, `deploy.sh`,
   the root `tsconfig.json`, the present suite's commands and shard
   script, the plane, unit, load and boundary lints with their four
   baselines, and three packages nothing else used. `CLAUDE.md` is
   rewritten.
7. **Milestone 9's third clause is struck** in
   `docs/plans/rebuild.md`.

Three things beyond §13.2:

- **The document lints' tests moved.** They were in the present
  suite. The probes of each lint against a known-bad document are
  now `next/tools/doc-lints.test.ts`.
- **`README.md` changed.** Its quick start named commands that are
  gone. It now gives the commands that run, says the implementation
  is being rebuilt, and points to the tag for the earlier one. The
  wording is for the maintainer to review.
- **The website's source is gone with `website/`.** The deployed
  site is not touched by this cut; nothing in the tree can deploy
  it again. A new site is its own work.

Not in this cut: the book's chapters on the present tree. Several
cite files under `src/`. They wait for the survey of §3.4.

Next: the survey of §3.4.

### 13.9 Terms introduced

No terms introduced.

## 14. The survey of §3.4: measured and proposed 2026-12-23

The code under `next/` outside the kernel is in use, and the
survey finds little of it to cut: about 300 lines. The size is
in the documents. The book still describes the tree that is
gone, in about 8,000 of its lines.

### 14.1 The code, measured

Lines of TypeScript under `next/`, tests apart, with the texts
in Allegro beside them:

| Directory | Code | Tests | `.alg` | Markdown |
|---|---|---|---|---|
| `kernel` | 10,129 | 5,727 | 0 | 0 |
| `launch` | 3,722 | 4,226 | 2 | 0 |
| `trace` | 2,690 | 839 | 0 | 255 |
| `ext` | 2,649 | 5,503 | 7,319 | 636 |
| `bootstrap` | 2,293 | 1,677 | 0 | 0 |
| `bootstrap/grammar2` | 2,736 | 0 | 0 | 0 |
| `corpus` | 1,886 | 1,286 | 234 | 1,592 |
| `corpus/allegretto` | 0 | 0 | 2,614 | 466 |
| `corpus/programs` | 0 | 0 | 4,630 | 0 |
| `tools` | 1,485 | 1,106 | 0 | 0 |
| `prims` | 795 | 550 | 1,243 | 23 |
| `models` | 0 | 0 | 0 | 1,404 |

How it was measured: every module's imports were followed, and
every exported name was searched for in every other file. The
search is by name in text, not by the compiler, so it can miss
a name used only through a re-export. It cannot report a used
name as unused.

What it found:

1. **Three commands nothing imports and no script names**, 76
   lines: `next/kernel/deep-walks-score.ts`,
   `next/prims/mends-score.ts`, `next/prims/reference-score.ts`.
   Each printed the score of a trial that has ended. The tests
   they counted are in the suite.
2. **The corpus tool's code for making and classing the
   corpus**, about 80 lines with its tests: `initialCorpus`,
   `applyOverlay` and the command `--apply`. Every case is
   classed, and the corpus is its own source, so neither has a
   use left.
3. **Four exports used nowhere, their own file included**:
   `Core` of `next/kernel/core.ts`, `SAVED_PROGRAM_VERSION` of
   `next/kernel/saved-program.ts`, `startReading` of
   `next/launch/engine-reader.ts`, `DecisionType` of
   `next/tools/decision-map.ts`.
4. **177 more exports are named in no other file.** They are
   used inside their own file, so the code is live and only the
   word `export` is spare. Not worth a pull request on its own;
   the measuring script of §5 can hold the count.
5. **Comments that name the lanes and the streams.** 94 files
   carry a line "Whose: the kernel stream (lane R)" or its
   like; 69 files name a chunk of a plan. Item 3 of §4 already
   takes history out of the kernel's comments. The same pass
   can cover all of `next/`.
6. **Used, and staying:** the commands that print an experiment
   or a trace (`show-experiment.ts`, `show-trace.ts`,
   `next/trace/show.ts`), the scores two tests import
   (`reading-score.ts`, `types-score.ts`), the scenarios and the
   model specifications.

### 14.2 The documents, measured

54 documents were read and classed: the 42 under `docs/book/`
and 12 beside it. 20,999 lines.

| Class | Files | Lines |
|---|---|---|
| A. Describes the present tree's code; its subject is gone | 8 | 4,254 |
| B. Design that stands; cites the present tree as evidence | 14 | 4,268 |
| C. For a user: commands and behaviour the tree cannot run | 4 | 920 |
| D. Mixed: design, and an account of the present tree | 13 | 7,794 |
| E. About the new tree, or a register | 9 | 3,737 |
| F. A stub of a few lines that points elsewhere | 6 | 26 |

**Class A**: `docs/book/implementation-map.md`,
`docs/book/allegretto/evaluator.md` with its IR and its review
record, `docs/book/demo-ladder.ir.md`, and the three IR files of
`docs/book/platform/` (build pipeline, tooling, host).

**Class C**: `docs/book/getting-started.md`,
`docs/book/language-reference.md`,
`docs/book/proving-in-allegro.md`, `docs/messaging.md`.

**Class D**, with the share that is the present tree's:
`docs/book/concepts.md` (45% of 2,689 lines: the "As
implemented" and "Delta" of every entry), `docs/book/units.md`
(60%), `docs/book/allegretto/metadata-and-capability.md` and
its IR (40%), `docs/book/actors-and-activities.md` (40%),
`docs/book/vivace/planning-dsl.md` (25%),
`docs/book/standard/contracts.md` (45%), `totality.md` (50%),
`type-system.md` (50%), `core-types.md`, the two chapters of
`docs/book/extension/`, and `docs/book/platform/README.md`.
About 3,600 of the 7,794 lines are the present tree's.

Seven faults found on the way:

1. `docs/reading-order.json` names four records that were
   removed.
2. `docs/decisions.md` says new decisions continue its series
   at D53. `docs/ruled-decisions.md` is the one home.
3. Two chapters describe the type system in the present tense,
   one for each tree. `docs/book/standard/types.md` says of
   `type-system.md` that it "goes with" the present tree.
   The same holds of `evaluator.md` beside
   `docs/book/kernel/specializer.md`.
4. `docs/book/preface.md` states that a check of the suite
   forbids an import against the unit order. The check is gone.
5. Several chapters name the changelog as the home of what
   landed. It was removed on 2026-12-14.
6. `docs/book/extension/README.md` and
   `docs/book/standard/README.md` link to stubs of class F.
7. `docs/book/getting-started.md` lists a fourth rung as
   delivered; the demo ladder says three.

Two plans are closed and still in `docs/plans/`:
`reference-definitions-trial.md` (565 lines) and
`trace-observer.md` (757). The book pass, `book-pass.md` (5,504
lines), is marked active. Its subject is the present chapters.

### 14.3 What is proposed

1. **The small cut in the code**: items 1 to 3 of §14.1, about
   160 lines, and the tests of the removed corpus code. One
   pull request, merged on green.
2. **Class A goes**: eight files, 4,254 lines, with their rows
   in the reading order and the table of contents.
3. **Class F goes**: six stubs, and the links to them repointed.
4. **Class D is cut to its design**: the sections and blocks
   that give an account of the present tree are removed, about
   3,600 lines, and nothing is rewritten. `type-system.md` goes
   whole: `types.md` replaced it. One pull request per chapter
   or small group, each read against the chapter's headings so
   that no design is lost.
5. **Class B loses its citations** of removed files and its
   status stamps. Small edits.
6. **Class C**: `getting-started.md` is rewritten to the
   commands that run, a page long. `messaging.md` goes: its
   receipts are programs and commands that are gone. The
   language reference and the proving guide stay, each with one
   opening sentence that says the tree does not yet run what
   they show. They state the surface the corpus pins.
7. **The seven faults** are mended in the pull requests above.
8. **The two closed plans go**, as the closed plans went on
   2026-12-14.

After these the book is about 12,000 lines where it is 21,000.

### 14.4 Asks

1. **The small cut in the code**, proposal 1. Recommended:
   approve.
2. **Classes A and F go**, proposals 2 and 3. Recommended:
   approve. A chapter of class A can be written again from the
   new tree when its area is built, as the specializer's and
   the type system's were.
3. **Class D cut to its design, nothing rewritten**, proposal 4.
   Recommended: approve. The other choice is to leave these
   chapters until each is rewritten for the new tree, which
   keeps 3,600 lines that describe nothing in the repository.
4. **Class C**, proposal 6. Recommended: as proposed. The
   choice that is yours: whether the language reference and the
   proving guide stay while the tree cannot run them.
5. **The book pass**: close `docs/plans/book-pass.md` and
   remove it with its records? Its phase 1 gave the ruled
   decisions; its later phases edit chapters this section
   removes or cuts. Recommended: close and remove.
6. **`docs/book/process.md`** is Tier 0 and names the removed
   commands, the changelog and the website in §5, §6, §9 and
   §10. Yours to amend, or to hand me with your word.
7. **Comments across `next/`**, item 5 of §14.1: fold into
   item 3 of §4, in part two. Recommended: approve.

**Ruled 2026-12-24**: all seven approved as recommended. Ask 6
stays open in one respect: who amends `docs/book/process.md`.

**Built 2026-12-24, proposal 1**: the three score commands, the
overlay code of the corpus tool with its command and its one
test, and the four dead exports. `initialCorpus` stays: the
corpus tool's tests build their corpus with it.

**Built 2026-12-24, proposals 2, 3 and 8, and ask 5**: the eight
chapters of class A; `docs/book/standard/type-system.md`; the six
stubs at the top of `docs/` and 22 more the classing had not
counted, under `docs/design/`; the two closed plans; the book
pass plan with its four records and the record of the evaluator
chapter's review; four stale memory files. About 12,900 lines.
The reading order and the table of contents lose their rows, and
the four rows of records removed earlier. Faults 1, 2 and 6 of
§14.2 are mended. The backlog item of the book pass is closed
and gone. A document that still names a removed path names
history: the paths are in `scripts/doc-ref-gone.json`.

**Built 2026-12-24, proposal 4**: the twelve mixed chapters cut
to their design, in two pull requests. 7,515 lines before,
5,583 after: 1,932 lines went, where §14.2 estimated 3,600. The
estimate counted whole sections as the present tree's; read
closely, many hold a ruling or a rule beside the account, and a
passage whose class was unsure was kept. No `def-` anchor went.
Three numbered sections went whole: the revalidation records of
`contracts.md` (§9) and `totality.md` (§6), and "Measuring it"
of `units.md` (§8).

Open after it: `docs/book/allegretto/metadata-and-capability.ir.md`
is the IR its chapter was rendered from. Its evidence is line
ranges of removed files, and the chapter's cut left its render
map stale.

**Built 2026-12-24, proposals 5, 6 and 7**: eleven design
chapters lose their citations of removed files and their status
stamps, 3,283 lines to 2,860; `structures.md` alone goes from
1,369 to 1,004. `getting-started.md` is rewritten to commands that
were run on the tree. `docs/messaging.md` is gone. The language
reference and the proving guide each say the tree does not yet
run all they show. Faults 4, 5 and 7 of §14.2 are mended; fault 3
went with the two chapters.

Open after it: `docs/book/preface.ir.md` still holds the claim of
the removed check, which its chapter no longer renders.
`docs/documentation-census.md`, a census taken on 2026-10-16,
lists documents that are gone.

**Ruled and built 2026-12-24**: the two IR files, the preface's
review record and the documentation census are removed. The
chapters stand as written.

### 14.5 Terms introduced

No terms introduced.

## 15. Part two: measured before, 2026-12-24

The script of §5 is `next/tools/measure.ts`, run as
`npm run measure`. It parses each TypeScript file under `next/`
alone and checks no types, so an export counts as used where its
name occurs as a word in another file. It is not a gate.

What it measures on the tree before part two, the three files of
the earlier parser engine apart:

| Measure | Before |
|---|---|
| Lines of code, tests apart | 25,509, 19% of them comment |
| Lines of tests | 20,888 |
| Functions over 50 lines | 70 |
| Functions over 100 lines | 27 |
| Functions over 200 lines | 12 |
| Longest function | `createMachine` of `next/kernel/machine.ts`, 4,678 lines |
| Deepest nesting | `createCore` of `next/kernel/core.ts`, 16 |
| Repeated blocks of 8 lines or more | 30, holding 367 lines beyond the first of each |
| Exports named in no file | 0 |
| Exports named in their own file only | 114 of 608 |
| Exports named by tests only | 114 |
| Casts to `any`, code and tests | 0 |
| Casts through `unknown` | 3 in code, 12 in tests |
| Annotations of `any` | 0 in code, 2 in tests |

Two things the figures show that §4 did not say:

- **`next/kernel/core.ts` is the second closure.** `createCore`
  is 1,908 lines and holds the deepest nesting of the tree. §4
  item 2 names only `machine.ts`.
- **The repeats are the reference kernel.** Of the 30 repeated
  blocks, 21 are between `next/kernel/kernel.ts` and
  `next/kernel/machine.ts`: 272 of the 367 lines. Retiring the
  reference kernel (§4 item 1) removes them.

The casts need no work: the code holds three casts through
`unknown` and none to `any`.


**Built 2026-12-24, §4 item 1**: the reference kernel is retired.
`next/kernel/kernel.ts`, `next/kernel/reference.test.ts`,
`next/launch/kernel-variant.ts` and `next/launch/reference-run.ts`
are removed, with `npm run test:next:reference` and its step in CI.
`createKernel` of `next/kernel/create.ts` gives the machine. No
command takes `--kernel`, and `kernel` is no setting. A kernel still
names its variant, and a result still names the kernel it rests on.
The description of the rules and of the kernel's primitives moved
from the head of `kernel.ts` to the head of `machine.ts`. The change
removes 2,351 lines and adds 633, in 64 files.

`npm run measure` after it, the three files of the earlier parser
engine apart: 24,337 lines of code, from 25,509 (the script's row
`all` reads 27,073 with those three files), and 20,694 lines of
tests, from 20,888. "Repeated blocks of 8 lines or more: 8, 87
lines beyond the first of each", from 30 holding 367. Functions
over 50 lines: 64, over 100: 24, over 200: 10.

## 16. The machine split: the state record, ruled 2026-12-26

`createMachine` of `next/kernel/machine.ts` is one closure of 154
functions that share 31 variables. The four files of §4 item 2 all
read and write them: the evaluator, the tasks and the specializer
write 10, 7 and 8 of them, the observer and the pause 17. So the
split cannot be made by moving code alone.

Ruled: the 31 variables become the fields of one record, `m`,
which each file of the split receives. A **state record** is that
record: the machine's shared variables as one object.

**Built 2026-12-26, step 1**: the record, inside the one closure.
447 references change from a variable to a field of `m`; each
field keeps the comment its variable had. No function moves yet.

What it costs, by `npm run bench:next` before and after on one
machine, median of 5 runs in ms:

| Test | Size | Before | After |
|---|---|---|---|
| Parser | 64 | 1,207 | 1,177 |
| Parser | 256 | 5,081 | 5,063 |
| Parser | 512 (one run) | 10,420 | 10,374 |
| Typed loop | 1,024 | 185 | 188 |
| Typed halving | 16,384 | 1,566 | 1,644 |
| Typed halving | 65,536 | 6,881 | 6,665 |

The differences are inside the spread between runs. The step
counts are the same.

Next: the functions move to their files, the rules of facts and
fields first. Functions of one file that call those of another
in a ring are handed to each other when the machine is put
together.

**Built 2026-12-26, step 2**: the 154 functions are in their
files. `next/kernel/machine.ts` keeps the rules of evaluation at
its head and `createMachine`, which makes the state record, makes
the parts and hands each part the others. A **part** is one file's
functions, made over the state record by one function of that
file.

| File | Holds | Lines | Functions | Names other files call |
|---|---|---|---|---|
| `next/kernel/machine.ts` | the rules of evaluation, `createMachine` | 248 | | |
| `next/kernel/machine-state.ts` | the shared types, the state record | 384 | | |
| `next/kernel/machine-tasks.ts` | the stacks run and the tasks that wait | 487 | 26 | 10 |
| `next/kernel/machine-evaluation.ts` | evaluation | 1,704 | 60 | 10 |
| `next/kernel/machine-rules.ts` | the rules of facts and fields | 914 | 39 | 25 |
| `next/kernel/machine-specializer.ts` | the specializer | 1,183 | 19 | 5 |
| `next/kernel/machine-observer.ts` | the observer, the pause, the kernel's interface | 370 | 10 | 2 |

There are five parts and not four. The stacks and the tasks are
called by each of the four others and call one function of
theirs, `pause`, so they are a file of their own. The calls and
the frames an evaluation makes went with evaluation: the tasks
name none of them.

Fourteen containers that more than one part uses joined the
state record: `instancesOf`, `ready`, `taskOf`, `waitersOf`,
`interestOf`, `waitedCells`, `waitedFor`, `stacksRun`,
`writtenOut`, `groupOf`, `PENDING`, `refutedFrom`, `heldLeft` and
`unknownOf`. A part takes those it uses from the record once,
when it is made, since none is ever assigned again. 137
references change from a name to a name of another part
(`evaluate` to `ev.evaluate`). No function body changes
otherwise, and no type was added. Of the 1,272 comment lines
none is lost; 69 are added, the files' heads and the handing
over.

What it costs, by `npm run bench:next` on one machine, median of
5 runs in ms: step 1 as built, then two runs of step 2:

| Test | Size | Step 1 | Step 2 | Step 2 again |
|---|---|---|---|---|
| Parser | 64 | 1,177 | 1,214 | 1,238 |
| Parser | 256 | 5,063 | 4,956 | 4,660 |
| Parser | 512 (one run) | 10,374 | 10,195 | 10,611 |
| Typed loop | 1,024 | 188 | 260 | 172 |
| Typed halving | 16,384 | 1,644 | 1,750 | 1,657 |
| Typed halving | 65,536 | 6,665 | 6,489 | 6,229 |

The 260 is the spread of that row: the typed loop at 1,024 run 21
times in each of three fresh processes gave medians of 154, 169
and 172 ms before step 2 and 160, 167 and 176 after. The step
counts are the same in every row.

`npm run measure` counts the five functions that make the parts
and the one that makes the record where it counted
`createMachine`: functions over 50 lines 69, from 64; over 100:
29, from 24; over 200: 14, from 10. The longest of the machine is
`makeEvaluation`, 1,682 lines, from `createMachine`, 4,683.

## 17. History leaves the comments: built 2026-12-28

§4 item 3, over all of `next/` but the three files of the earlier
parser engine and the pinned programs. 188 files change, in
comments only: about 930 lines in, 1,360 out. Dates, the lanes
and streams, plan chunks, pull request numbers and citations of
removed plans are gone. Where a sentence of history held the
reason for the code, the reason is restated in the present
tense.

How it is known that no code changed: each `.ts` file gives the
same tokens before and after once comments are left out, by the
TypeScript parser. Each `.alg` file keeps its line count and its
code lines. Two `.alg` files have a kept reading that records
positions in the text; those two readings were made again and
differ in positions only.

Not changed, because they are code: test titles and messages
that name a date, a chunk or a trial.

What the pass found, not mended here:

- `next/kernel/machine-rules.ts`, `keyOf`: an expression with no
  key for want of an answer is remembered nowhere, so the work
  grows with the square of the depth above it.
- `next/tools/configuration.ts`: the phase `check` is given the
  check capabilities, where the decision "The platform ships
  three phases: check, run and export" says the loader's alone.
- `next/ext/ext.test.ts`: the grammar's speed test takes about
  13 seconds against a target of 10; and one assertion holds
  `<=` where `<` may now hold.
- `next/ext/modules.ts`, `engineAhead`: may be dead, since the
  emitter now writes `register` and `carried`.
- `next/prims/index.ts` and `next/prims/reference.ts`: two
  comments state what is no longer so (no reference definition
  written; `bits.int` faults on a structure).
- `next/ext/specialize.test.ts`: two comments disagree on
  whether a function is specialized where it is made.
- `next/launch/allegretto.ts` says it stays until the tests have
  moved to `allegro`; they may have.
- `next/ext/allegretto/forms.md` does not state six names the
  emitter writes, and still names the streams.

## 18. The interface file cut: built 2026-12-28

§4 item 4. Two kinds that nothing produced or needed are gone
from `next/kernel/interface.ts`:

- `FactTold.value`. A fact told holds `values`; the recorder of
  `next/trace/record.ts` reads those now.
- The outcome `"as written"` of a specialization's end, which
  nothing gave.

The file is 989 lines, about 700 of them comment. The comment
pass (§17) took the history and the streams out of it. What is
left is the statement of each call and each kind, which a host's
author reads. It is kept.

## 19. The kernel's tests split by subject: built 2026-12-28

§4 item 5. `next/kernel/kernel.test.ts`, 4,201 lines, is eight
files of tests and one of what they share:

| File | Tests | Lines |
|---|---|---|
| `kernel.test.ts` | 40 | 693 |
| `kernel-modules.test.ts` | 22 | 452 |
| `kernel-values.test.ts` | 20 | 507 |
| `kernel-evaluation.test.ts` | 30 | 665 |
| `kernel-waiting.test.ts` | 41 | 719 |
| `kernel-specializing.test.ts` | 9 | 170 |
| `kernel-observer.test.ts` | 10 | 350 |
| `kernel-check.test.ts` | 28 | 544 |
| `kernel-testing.ts` | 18 declarations shared | 200 |

Each test moved whole, with its comments. The 202 tests run
under the same names before and after, and all pass. A
declaration that tests of more than one file use is in
`kernel-testing.ts`; one that a single file uses stayed with it.

## 20. Dead code found by tool: built 2026-12-28

§4 item 6. Two tools were asked: `npm run measure` for exports
that no file names, and the gate's compiler with its check for
names declared and never read.

- No export is named in no file.
- 115 imported names that nothing read are removed, in 13 files.
  Most were in the eight files the kernel's tests were split
  into, which each took the old file's whole list.
- A set of functions that the machine wrote to and never read,
  `met` of `next/kernel/machine-evaluation.ts`, is removed with
  its two writes and the constant read from it.
- Three unused constants are removed: one in
  `next/ext/reading-score.ts`, one in `next/ext/standard.test.ts`
  and one in a test of the kernel.

After it the compiler's check finds no name declared and never
read under `next/`, the earlier parser engine apart. The check is
not in the gate.

Not removed: 114 exports that only their own file names, where
only the word `export` is spare, and 114 that only tests name.
`Root` and `Group` of `next/kernel/values.ts` are used.

## 21. `next/ext/` surveyed, and part two measured after: 2026-12-28

### 21.1 The survey of `next/ext/` (§4 item 7)

152 files, 16,945 lines:

| Part | Files | Lines | What it is |
|---|---|---|---|
| `lib/` | 36 | 5,558 | the engine and the libraries, written in Allegretto |
| `standard/` | 31 | 3,740 | the standard language: 23 texts, 5 files of tests |
| top level, code | 15 | about 2,250 | running, building, saving and shipping a module; the trace |
| top level, tests | 18 | about 3,900 | |
| `reading/` | 37 | 751 | 31 kept readings, 5 texts, their list |
| `examples/` | 12 | 143 | |
| `allegretto/forms.md` | 1 | 576 | the forms of Allegretto |

No cut is proposed. Every file is the language, a test of it, or
a tool that a test or a person runs:

- Four files compare or score and are imported only by their
  tests: `modules.ts` (the two emitters), `specialized.ts` (the
  engine and the engine specialized), `reading-score.ts` (the
  kept readings) and `types-score.ts` (the pins held). Each is
  a measure that a test holds.
- `show-experiment.ts` and `show-trace.ts` are imported by
  nothing: a person runs them.

What the survey shows is time, not size: the tests of `next/ext/`
are the slow part of the gate. Six files take 100 seconds or more
each by `next/tools/test-times.json`.

### 21.2 Part two, measured after

By `npm run measure`, the three files of the earlier parser
engine apart:

| Measure | Before (§15) | After |
|---|---|---|
| Lines of code, tests apart | 25,509 | 24,583 |
| Lines of tests | 20,888 | 20,319 |
| Longest function | 4,678 lines | 1,907 (`createCore`) |
| Functions over 200 lines | 12 | 14 |
| Repeated blocks of 8 lines or more | 30, 367 lines | 7, 77 lines |
| Comment lines with a date | 295 | 0 |
| Exports named in no file | 0 | 1 |
| Casts to `any` | 0 | 0 |

The one export named in no file is `comparePrograms` of
`next/corpus/harness.ts`, kept for the runner of the standard
language.

The functions over 200 lines rose because five makers replaced
`createMachine`. The files are smaller; the closures are not.
`createCore` of `next/kernel/core.ts`, 1,907 lines, is now the
longest function and is not in §4.

Part two is built, items 1 to 7. The repository is about 98,700
lines: `docs/` about 25,000, `next/` code and tests about 47,600
with the earlier parser engine, the corpus and its programs the
rest.

