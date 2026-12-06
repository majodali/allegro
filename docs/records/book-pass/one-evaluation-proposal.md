# Specialization and partial evaluation made one: a proposal

> **Status: ruled (§8, §9, §12); step 1 built (§9); step 2 measured
> (§10); step 3 built in the kernel (§13), measured where a module is built
> and not kept there (§14); step 4 measured (§16) and moved to a build
> (§17); step 5 written into the decisions (§18); a function made knows the
> facts where it is written (§19); the experiments looked at a second
> time, three rules built, its ask ruled (§20); a structure known in part
> and a symbol known (§21)** —
> written 2026-12-04 by the review session for B-208 (specialization
> and partial evaluation made one). §7 holds the asks and §8 the
> ruling. §9 corrects a sentence of §2 and of §3.
>
> **Reader**: the maintainer, who rules §7. Assumed known: the
> kernel's `specialize`, and the measure of 2026-12-10 that the
> experiments use (`next/ext/experiments.test.ts`, its first lines).
>
> **What it rests on**: `next/kernel/machine.ts` and
> `next/launch/launcher.ts` as read on 2026-12-04; the records of the
> specializer in `docs/plans/book-pass.md` §7 and §11.2;
> `docs/records/book-pass/reading-cost-measure.md`; and one
> measurement of that day, in §2.

## 1. What there is today

The kernel has one evaluator. It is used four ways, and they differ
in what they do with a value that is not known.

| | A run | Ahead of what is done | A check | `specialize` |
|---|---|---|---|---|
| What is unknown | a cell not yet filled | a cell, behind a `then` or a claim that waits | every input and capability the check does not name | the function's parameters |
| Does the unknown arrive | yes | no | no | no |
| What is left | waits, and is evaluated again | waits | thrown away | final |
| An `if` on an unknown | neither branch | neither branch | both | both |
| An effect | performed | not performed | not performed | not performed |
| A branch knows its condition | no | no | no | yes |
| A call that would not end | has no bound but the budget | not opened twice | not opened twice under a condition | goes to a specialized instance |
| What it gives | an answer | an answer in part | findings | a function |

Three things follow.

- **The check and `specialize` are one thing built twice.** Both
  evaluate with unknowns that do not arrive, both evaluate both
  branches, both perform nothing. The check has none of what
  `specialize` learnt in 2026-12: what is left made final, a branch
  that knows its condition, specialized instances.
- **The check's work is thrown away.** The launcher evaluates the
  program with `speculative`, reports what was refuted, and then
  evaluates the program again for the run. The decision "A phase
  hands its residual to the next" (`next/decisions.json`, open) is
  not what is built.
- **A claim teaches nothing.** A branch of an `if` is evaluated
  knowing its condition. What follows a claim is not evaluated
  knowing the claim: `learnt` in `next/kernel/machine.ts` is called
  for the condition of an `if` only. The decision "A contract is a
  predicate that becomes knowledge" (`next/decisions.json`, settled)
  is not built in the new kernel.

## 2. What it costs today

**The standard language, one form at a time.** The table of chunk
N2b (the standard language's forms by name) gives `a + b` as 39
steps where Allegretto takes 1, and a turn of a loop as 207 where
Allegretto takes 5. Chunk N2d (the standard language's forms that
add a rule) gives a call of a function with two typed parameters and
a typed answer as 145 steps where Allegretto takes 1.

**The same, specialized.** Measured 2026-12-04, in the usual
configuration with one handed line more, `spec(f) => specialize(f,
2000000)`. Each function is called in a loop of 100 turns and of 600
turns; the figure is the steps one turn adds, less the steps of a
turn that calls a function handing back its first argument.

| Function | As written | Specialized |
|---|---|---|
| `add(a: Int, b: Int): Int => a + b` | 198 | 70 |
| `plain(a, b) => a + b` | 52 | 43 |

With nothing known but the function's own text, `specialize` takes
out two thirds of the typed function's steps and a sixth of the
plain one's. What is left is the three claims, each evaluated in
full, and the search for `add` among the methods of a type that the
first claim has just established.

**The experiments.** Of the 13 cases of
`next/ext/experiments.test.ts`, 2 are on par with the function
written by hand. The other 11 are marked to-do.

**Reading.** `docs/records/book-pass/reading-cost-measure.md` sorts
2,366,260 of 8,420,188 steps of reading, 28.1%, as the cost of the
engine being interpreted. The fourth trial's first mend took 105,690
of those out. The record calls the figure a lower bound on what is
of that kind. It is also an upper guess at what this proposal gives a
reading, and no more than a guess: the engine specialized over
Allegretto's whole grammar took 41 of every 100 steps out, measured
2026-12, with the specializer as it is.

## 3. The account proposed

**One operation.** The kernel evaluates an expression with what is
known. A value that is not known is one of two kinds.

- It **arrives**: a cell in a run, which someone may fill. The
  evaluation that needs it waits, and goes on when it is filled.
  Nothing changes here.
- It **does not arrive**: a parameter of a function being
  specialized, an input or capability a phase was not given.
  (Until 2026-12-05 this list held a third, "a cell met ahead of
  what is done". §12 strikes it: in a run the cell arrives.)

Four rules cover every evaluation with an unknown that does not
arrive.

1. **One way to evaluate.** What is left is final. Both branches of
   an `if` on an unknown are evaluated, each knowing the condition.
   Nothing is performed. A call that would not end goes to a
   specialized instance. This is `specialize` as built; the check
   and the evaluation ahead of what is done come to it.
2. **It gives a function of its unknowns.** `specialize(f, budget)`
   is the case where the unknowns are parameters. A phase is the
   case where they are the program's inputs and capabilities: the
   check gives its findings and the function made, and the run
   applies that function to what the run is given. A phase is a
   specialization of the program on what the phase knows, which is
   the backlog item's sentence.
3. **A function made is specialized where it is made.** By the
   ruling of 2026-12-10, a function is specialized first where it is
   defined, with the knowledge there. The kernel does this itself:
   during a specialization, the body of each function made is
   evaluated with its parameters unknown, as a value left
   unevaluated is today. No form of a language asks for it, so it
   holds for Allegretto, the standard language and any other.
4. **A claim that holds is knowledge.** What follows a claim is
   evaluated knowing the claim, as a branch knows its condition. An
   assumption is knowledge in the same way. The plan's §11.2 puts
   "refinements as what a branch learns" after the standard language
   exists. It exists now, and §2's 70 steps are this rule not being
   there.

**What rules 3 and 4 give the typed function.** `add` is specialized
where the module defines it. The claim on `a` is evaluated once at
each call, as it must be. After it, the type of `a` is known, so the
search for `add` among the type's methods is done while
specializing. The sum is a structure known in shape: its type is
written, its value is not known. So the claim on the answer is
decided while specializing and leaves nothing. What is left is two
claims and one addition.

## 4. What the rulings sent here

- **A return type not written.** Ruled 2026-12-04: a part not written
  means "to be found", and the type partial evaluation finds for the
  body is a requirement on this proposal. With rules 3 and 4 the
  body is evaluated with its parameters unknown and their claims
  known. Where every path gives a value whose type is known, that
  type is the answer's type. Where none is found, nothing is claimed
  of the answer. Two things are not the kernel's and go to the types
  extension: where the type found is written on the function, and
  what a tool says when none is found.
- **The counted map of own parameters** (`withParams` in
  `next/kernel/machine.ts`), ask 4f of
  `docs/plans/harness-decided-trials.md`. Under rule 2 it is the one
  way the kernel says which unknowns are whose: a function's, a
  specialized instance's, a phase's. Proposed: kept, and ruled so.
- **Keepings by context**, ask 4j of the same plan. The machine keeps
  an answer with the facts it used and gives it again wherever those
  facts hold. Proposed: that is the rule, and the decision
  "Expressions memoize per evaluation context"
  (`next/decisions.json`, settled, not built) is reworded to it: the
  context is the facts the answer used.
- **B-218 (a function handed on in a specialized instance).** Mended
  2026-12-03 in four lines. Its test stays. Nothing more is asked.

## 5. The steps, and how each is known to be right

Each step is a pull request or two, on the machine kernel. The
reference kernel keeps its `specialize`, by the ruling of 2026-12:
the two kernels agree on what a function made answers, not on its
shape.

| Step | What is built | How it is known |
|---|---|---|
| 1 | Rule 4: a claim, and an assumption, as knowledge while specializing | tests in `next/ext/specialize.test.ts`; `add` of §2 scored by the experiments' measure against one written by hand, two claims and an addition; the experiment `condition` no worse |
| 2 | Rule 1: the evaluation ahead of what is done and the check evaluate as `specialize` does; the flags `ahead` and `speculative` become one | the whole suite unchanged; the steps of a check over the corpus, before and after |
| 3 | Rule 3: a function made during a specialization is specialized | §2's table with no handed line; the tables of chunks N2b and N2d measured again; the steps a loading of the standard module takes, before and after |
| 4 | Rule 2: the check gives the function made and the run applies it | the steps of check and run together over the corpus; every pinned output unchanged |
| 5 | The book: the chapter on evaluation says the account of §3 | the reading order's lints |

Step 4 changes `next/launch/launcher.ts`, which is lane Q's. The
kernel's part is that an evaluation with `speculative` gives the
function made beside its findings. The launcher's part is asked of
the acceptance stream on the step's pull request.

**The budget.** A specialization is all or nothing today. Under
rule 3 that would let one function that does not fit spoil a whole
module. Proposed: each function made has a budget of its own, and
one that does not fit stays as written.

**What can go wrong.**

- *Rule 1 costs more than it saves.* Both branches behind a claim
  that waits are evaluated where neither is today. Step 2 measures
  it, and is dropped if a check takes more steps for no finding
  more.
- *Rule 3 makes a loading slow.* Every function of every module is
  specialized at each loading. The standard module ships built, so
  its functions are specialized once, when it is built. A program's
  own are specialized at each run until programs are kept built
  too.
- *The specializer's own faults.* Building it found several faults
  that the tests then standing had not caught (the plan's §7). Step
  3 puts every
  function of every text through it. Each step is probed with
  deliberate faults, and step 3 runs the whole corpus.

## 6. What is not in it

- The transformations of the plan's §11.2: carrying code into the
  branches of a conditional, arithmetic identities, equal expressions
  joined, remembering by the relation between neighbouring calls.
  Each is a rewriting by a proved law and waits for laws.
- A residual saved between executions. By the decision "A phase
  hands its residual to the next", a residual leaves the kernel by
  export only.
- The reference kernel.
- The types extension: where a type found is written, what a type's
  own type is.

## 7. Asks

1. **The account.** One operation; an unknown either arrives or does
   not; rules 1 and 2 for one that does not. Recommended.
2. **A claim that holds is knowledge, now** (rule 4, step 1).
   Recommended as the first step: it is small, and the typed
   function's 70 steps are its measure.
3. **A function made is specialized where it is made, by the kernel**
   (rule 3), with a budget for each function and a function that
   does not fit left as written. The other way is that a language's
   form for a function asks for it. Recommended: the kernel, so that
   no language has to.
4. **The check hands the function made to the run** (rule 2, step 4),
   and the launcher's part is asked of the acceptance stream.
   Recommended.
5. **A return type not written**: the type found where every path
   gives one, and nothing claimed where none is found. Recommended.
6. **The counted map of own parameters is kept; the decision on
   keepings by context is reworded** to "an answer is kept with the
   facts it used". Recommended.
7. **The order of §5**, steps 1 to 5. Step 2 may be dropped on its
   own measure.
8. **Two terms**: an unknown that *arrives*, and one that *does not
   arrive*. Ratify or strike.

## 8. Ruled

**2026-12-04, on PR #425.** The maintainer: "all eight confirmed as
recommended." So:

1. The account of §3 stands: one operation, an unknown that arrives
   or does not, rules 1 and 2.
2. A claim that holds is knowledge, and is built first.
3. A function made is specialized where it is made, by the kernel.
   Each has a budget of its own, and one that does not fit stays as
   written.
4. The check hands the function made to the run. The launcher's part
   is asked of the acceptance stream on that step's pull request.
5. A return type not written is the type found where every path
   gives one. Where none is found, nothing is claimed.
6. The counted map of own parameters is kept. The decision
   "Expressions memoize per evaluation context" is reworded to "an
   answer is kept with the facts it used", in the pull request of
   step 1.
7. The order of §5 stands. Step 2 may be dropped on its own measure.
8. The terms *an unknown that arrives* and *an unknown that does not
   arrive* are ratified.

## 9. Step 1 as built, and what it found

**2026-12-04.** The step is built on the machine kernel. It did less
for the function with types than §2 and §3 say, and it found three
things beside itself.

**A correction.** §2 says the 70 steps left of `add` are "this rule
not being there", and §3 that what is left would be two claims and
one addition. Both are wrong as written. The claim on `a` says that
the name of `a`'s type is "Int". The search for `add` needs `a`'s
type, not its name, and nothing in the claim gives that. With the
rule built, `add` specialized still takes 68 steps a call.

**What is built.**

- *A claim that holds is knowledge* (rule 4). While a function is
  specialized, what follows a claim left undecided is evaluated
  knowing the claim, as a branch knows its condition. A claim made
  again is decided; a test of what was claimed is decided.
- *So that two readings of one thing are seen to be one.* Reading a
  field and writing one are things that perform nothing, so an
  expression that holds them can be learned about. What is given
  where a field is not carried, and what a writer writes, are
  evaluated ahead while specializing. A refutation left in a branch
  and the empty structure each have one content. A value that
  carries a field is told apart from the value that carries none.
- *A value made after a claim rests on the claim.* The specializer
  evaluated a value again, knowing nothing, wherever its answer
  rested on a fact and was not known: the value might be used where
  the fact does not hold. That threw away what a claim taught every
  value whose answer is not known, which is most of them. Now a
  value made while a fact is in force keeps what is left resting on
  that fact: it is part of what the branch, or what follows the
  claim, comes to, and is reached only where the fact holds. The rule
  of 2026-12 stands for a value made before the fact.
- *A field written on a value that is not known is known.* While
  specializing, reading the field `f` of what a writer of `f` was
  applied to gives what the writer wrote, whatever the value comes
  to. This is "structures known in shape and unknown in parts", for
  a field.
- *A fault mended.* `asBody`, which writes out what a specialization
  left, followed a known value that holds itself without end. A type
  is such a value: `Int` holds the method `eq`, which holds `Int`.
  The kernel on `main` runs out of memory on a case of five lines of
  Allegretto. A structure or a function is now written once, and is
  itself where it is reached again from inside.

**Measured**, steps for one call over a function that hands back its
first argument. The first two rows are held by
`next/ext/standard/specialized.test.ts`; the third is one run of a
script that is not kept:

| Function | As written | Specialized |
|---|---|---|
| `add(a: Int, b: Int): Int => a + b` | 197 | 68 |
| the same, each parameter's type written on it after its claim | 195 | 31 |
| `twice(a: Int): Int => inc(inc(a))`, before and after this step | 417 | 128, now 119 |

The second row is written by hand in Allegretto. It is what the form
of a function with types would give if it *narrowed* each parameter:
after the claim that `a` conforms to `Int`, the body reads `a` with
`Int` written on it. Then the type is known while specializing, the
method is found, and the claim on the answer is decided. 31 steps is
under the 36 of a version written by hand with two claims and an
addition.

**Corrected 2026-12-05.** The mend to `asBody` above was wrong for a
function reached again through a value already written under a name:
what was in it stayed unwritten, and a function made answered with an
expression. It was on `main` for a day. The walk now asks first
whether a value has anything in it to write, and writes one that
holds itself under a name.

**Not built, and found.** `describe` of a value that holds itself
does not end either. No test describes one; it is filed as
B-219 (describing a value that holds itself).

**Asks.**

1. *A field written on a value that is not known is known*, as
   built. One thing it changes: where the value comes to a
   refutation, reading the field no longer refutes, since the field
   is given without the value. The value still refutes wherever it
   is itself used. Recommended.
2. *A value made after a claim rests on the claim*, as built. It
   narrows a rule of 2026-12. Recommended.
3. *Narrowing*, not built: the form of a function with types hands
   its body each parameter with its type written on it. Two limits:
   a loose type (`~T`) is not written, since the value keeps its own
   type; and `Function` is not written, since a function's type says
   more than its name. With types that stand under other types this
   becomes a choice the types extension makes: a method is then found
   by the type written and not by the type the value came with.
   Recommended now as a stand-in, like the rest of the seam.

**Ruled 2026-12-04, on PR #429.** The maintainer: "All asks
confirmed as recommended." So: a field written on a value that is
not known is known; a value made after a claim rests on the claim;
the form of a function with types narrows each parameter, but not
one of a loose type and not one of `Function`, as a stand-in until
the types extension. The term *narrowing* is ratified. Narrowing is
built in the pull request after this one.

**Narrowing as built, 2026-12-04.** The form binds each parameter
again after its claim, to `narrowed` of the value and its declared
type (`next/ext/standard/lib/standard.alg`). Measured as above:

| `add(a: Int, b: Int): Int => a + b` | As written | Specialized |
|---|---|---|
| before the form narrowed | 197 | 68 |
| with it | 271 | 40 |
| narrowed by hand | 195 | 31 |

Specialized, it saves 28 of 68 steps. As written it costs 74 more:
each parameter is bound again through a function and a test of its
type's kind. A function that is not specialized is slower by that
much until step 3 (a function made is specialized where it is made),
which is what makes the saving the usual case. The 9 steps between
the form and the version by hand are not looked into.

**Ruled 2026-12-05, on PR #432.** The maintainer confirmed the ask
as recommended: the cost as written is accepted until step 3. §12
places step 3 in a built module, a check and `specialize`, so a
program that is only run keeps this cost after step 3 as well.

## 10. Step 2 measured, and dropped in part

**2026-12-05.** Step 2 has two halves, and §5 gave them one measure.

*The evaluation ahead of what is done, in a run.* Tried behind a
switch on the branch `claude/one-way-ahead`, which is not merged:
wherever a run evaluates ahead (behind a `then` or a claim that
waits, and after a refutation), both branches of a condition not
decided are evaluated, as `specialize` does.

| | As on `main` | Both branches ahead |
|---|---|---|
| The suite of `next/`, 1,521 tests | 0 fail | 0 fail, no finding differs |
| Steps of `next/ext/types-score.ts` | 3,872,811 | 4,020,289 |
| Steps of the checks of the corpus, 26 programs | 1,010 | 1,010 |

It costs 3.8% more steps on the one program measured and finds
nothing more. In a run the unknown is a cell, and it arrives: what
both branches would find early, the run finds when the cell is
filled. Ruling 7 of §8 says step 2 may be dropped on its own
measure. This half is dropped. A run's evaluation ahead stays as it
is, and §3's "a cell met ahead of what is done" is struck from the
unknowns that do not arrive.

*The check evaluates as `specialize` does.* Not measured, because it
cannot be yet: the checks of the whole corpus take 1,010 steps
together, and a check already evaluates both branches. What it lacks
(a branch that knows its condition, what is left made final,
specialized instances) is what step 4 needs in order to hand the
function made to the run. Proposed: this half is built in step 4 and
measured there, by the steps of check and run together.

So the order becomes: step 3, step 4 with the check's half of
step 2, step 5.

## 11. Step 3 tried, and where a function is specialized

**2026-12-05.** Rule 3 says a function made is specialized where it
is made, "during a specialization". It does not say what starts one
when a program is only run. A trial answered that before anything
was built. On the branch `claude/one-way-ahead`, behind a switch and
not merged, the kernel specialized every function at its second call
in a run, each under a budget of 2,000 steps.

- *It works for most functions.* Over the five programs of
  `next/ext/types-score.ts`: 218 functions tried, 195 made, 23 over
  the budget, 68,304 steps spent specializing.
- *It finds a fault of the specializer.* The grammar engine then
  stops: a function made answers with an expression where the
  original answers with a structure. Traced to PR #429, and mended in PR #434.
- *It changes what a run is seen to do.* Of 448 tests of the kernel,
  the corpus and `specialize`, 8 fail. A host that listens is told of
  branches and claims met ahead, inside the specializing. A claim is
  counted once more. Pinned counts of steps move (500,004 to
  500,015). What rests on a restored outcome no longer names its
  builder, through a function made. Two tests of the evaluation ahead
  of what is done see a call opened that they hold is not.

The first two are what the step is for. The third is not wanted: a
run would be told of work it did not ask for, and every pinned count
of steps in the corpus, which is the acceptance stream's, would
move.

**Proposed.** A function is specialized only inside a
specialization, as rule 3 is worded, and a run starts none:

- when a module is built to be shipped, each function it makes is
  specialized, once (`next/ext/build.ts`);
- in a check, when step 4 makes the check a specialization of the
  program;
- inside `specialize`, each function made in the body.

A program that is run with no check is evaluated as written, and is
seen to do exactly what it does today. §2's table with no handed
line then holds for a function of a built module and for a checked
program, not for a program that is only run.

**Before it.** The fault found, and the rests lost through a
function made, are faults of `specialize` as it stands on `main`.
Each gets a test with `specialize` written out and is mended first.
The trial at the second call is kept as the way to find more: it
puts every function of a text through the specializer.

**The trial again, with both faults mended** (PR #434, PR #435). The
five programs of `next/ext/types-score.ts` hold the pins they hold
on `main`, 57 of 96: every function made answers as the one written.
945 functions were tried, 447 made, 498 were over the budget of
2,000 steps. The whole takes 4,760,697 steps where `main` takes
3,879,503: 1,035,975 go to specializing, and these programs call
their functions too few times to earn them back. Of the 448 tests, 7
fail, and each is the run being seen to do something else: events
told, a claim counted, a pinned count of steps, a call opened ahead.
None is a wrong answer. So the cost and the changed observations are
what is left against specializing in a run, and both say what is
proposed above.

## 12. Ruled, 2026-12-05

**On PR #433.** The maintainer: "All four asks confirmed as
recommended." Three of the four are that pull request's. So:

1. The check's half of step 2 is built in step 4, and measured there
   by the steps of check and run together.
2. "A cell met ahead of what is done" is struck from §3's unknowns
   that do not arrive. A run's evaluation ahead stays as it is.
3. A run starts no specialization. A function is specialized when a
   module is built to be shipped, in a check, and inside
   `specialize`.

The fourth is PR #432's, recorded in §9 there: narrowing's cost for
a function evaluated as written is accepted until step 3.

The order is step 3, step 4 with the check's half of step 2, step 5.

## 13. Step 3 as built: the kernel's part

**2026-12-05.** During a specialization, each function made is
specialized where it is made (`next/kernel/machine.ts`,
`specializedWhereMade`). Its body is evaluated with its parameters
unknown, as the body of the function asked for is. It is done once
for a function and the place it was made in.

*What counts as made.* A function written in the body being
specialized: handed back, bound in a block, written as an argument
or as an entry of a structure. A function of the program is not
made there, wherever it is read from. Before this step a function
made was left as written: specializing `t => x => ...` took one
step and gave the function back.

*Its budget.* Each function made has 2,000 steps of its own, the
trial's figure, taken from the budget of the whole. One that does
not fit stays as written, and so does one whose body is refuted
whatever it is given. The figure is fixed in the kernel. Functions
made inside functions made are specialized to a depth of 8.

*A value of the body around it.* A function made may read a value
of the body it is written in that nothing has needed yet. That
value is worked out then, as the body's own and on the body's
budget, and is known inside the function from then on.

*A function that calls itself.* A call that stays a call of a
function made goes by the function's name, where it has one. The
name is bound, in what is written out, to the function made of it.
So a function that calls itself, or two that call each other, call
what was made and not what was written.

Measured, in steps (`next/ext/specialize.test.ts`):

| A function made in the body | A call, as written | A call of what is made | Specializing |
|---|---|---|---|
| handed back, holding the body's unknown | 101 | 14 | 100 |
| written in a structure, holding nothing unknown | 85 | 16 | 78 |
| reading two values of the body around it | 103 | 15 | 102 |
| reading a value around it that takes 9,000 steps | 9,114 | 38 | 9,115 |
| calling itself by its name | 51 | 46 | 28 |
| not fitting its budget | 6,017 | 6,017 | 2,001 |

The engine specialized over Allegretto's whole grammar is unchanged
at 176,533 steps: no function is made in it. Its functions are the
program's.

*Not done, and known.*

- A function made knows nothing of what the branch around it knows.
  Rule 3 says "with the knowledge there". The facts in force where
  it is made are not handed in yet.
- A function that holds nothing of the body, and was a value before
  the specialization began, is the one already made. It is not
  specialized again.
- The reference kernel (`next/kernel/kernel.ts`) leaves a function
  made as written. Its `specialize` was the weaker one already, and
  the two agree on every answer.
- A value of the body around, cut short by the host's own limit
  while a function made needs it, leaves the body whole: an instance
  not finished calls the function as written. This path was probed
  with a fault put in by hand and has no test, since no text reaches
  that limit.

*Next: the build of a module.* §12 places step 3 also where a
module is built to be shipped. A first try on the standard
language's modules found what stands in the way. What a
specialization leaves can hold a refutation as a value, where a
branch always refuses: `else refuse("a value with no type")` of
`next/ext/standard/lib/value.alg`. A module's function holds no
refutation: it has no content and no record. So what is left must
be written with the expression that refused, and not with the
refutation it came to. That is the next pull request, with the
measures §12 names.

## 14. Step 3 where a module is built: measured, and not kept

**2026-12-05.** The build of a module was made to specialize the
module's function before the kernel makes the module of it: 2,000,000
steps for a module, and the function as written where that does not
fit. It was measured on the standard language's three modules and on
the platform's seventeen. It works, and it gains nothing. The wiring
is not in this pull request. The five mends it needed are.

*Measured, the standard language.* The three modules specialize in
35, 14,575 and 24,482 steps, and the records reload with the same
identities.

| | As written | Specialized |
|---|---|---|
| The three records, in bytes | 7,306 / 102,939 / 244,645 | 9,634 / 189,792 / 318,938 |
| A call of typed `add`, the function as written | 271 | 276 |
| A call of typed `add`, the function specialized | 40 | 40 |
| The types score (`next/ext/types-score.ts`) | 57 of 96 | 57 of 96 |

*Measured, the platform.* The engine builds its seventeen modules.

| | As written | Specialized |
|---|---|---|
| The build, in steps | 76,336,891 | 76,449,932 |
| The seventeen records, in bytes | 2,445,078 | 3,182,427 |
| Loading `next/ext/lib/set.alg`, in steps | 710,139 | 710,905 |

*Why it gains nothing.* A module built alone does not know its
imports: they are parameters of its function, and unknown. What a
module's functions do is mostly call the imports and each other. A
call of an import stays a call. A call of a function of the module
with nothing known of its arguments stays a call. So there is little
to work out, and what is written out is the same calls with more
names bound. Most functions a module hands out do not fit 2,000
steps either and stay as written: the specialization of
`next/ext/lib/analysis.alg` takes 6,004 steps, three functions each
at its budget.

The gain §11 measured came from a function specialized where its
modules are known: the typed `add` with `Int`'s methods found. That
is the check's place, step 4.

*The five mends.* Each was a fault of what a specialization leaves,
found by making a module of it. Each has a test in
`next/ext/specialize.test.ts`, and each test fails with its mend
taken out.

1. A branch that always refuses was left as the refutation it came
   to. It is left as the expression that refuses, with its names
   tied to where it was written. This is the obstacle §13 named.
2. A value of the body used once, inside a function written in what
   is left, was written inside that function and worked out at every
   call. It is bound outside the function. A number or a parameter
   is no work and stays where it is used.
3. The kernel makes a module of the function as written. A function
   that `specialize` made comes tied to the scope it was made in,
   and was refused as not closed.
4. A specialized instance that read a value of the body, which holds
   a function made that calls a function of the body's block by its
   name, was a fault of the kernel: "the name of a block evaluated
   in one body is read from another". The name is written out in
   the instance as well. This fault came in with §13's call by name
   and was reachable through `specialize`; its test specializes the
   module of `next/ext/lib/allegretto.alg`, since no smaller text
   was found that makes the instance.
5. A value of a block that nothing had needed was written out as the
   block wrote it, with the block's names free in it. It is tied to
   its block first.

Two more, of the write-out's cost and not of its answer: a function
made writes no value that an enclosing body writes, and a value
being worked out by an enclosing body is unknown to a function made
and not a refutation.

*Not kept.* `start` of `next/ext/run.ts` took a budget and handed
the loader a `modules.make` that specializes first;
`next/ext/shipped.ts` passed 2,000,000. Both are as they were. §12's
third ruling names the build of a module as a place a function is
specialized. Whether it stays one is asked on the pull request after
this one.

## 15. Asked: the build of a module

**2026-12-05.** One ask, from §14.

§12's third ruling reads: "A run starts no specialization. A
function is specialized when a module is built to be shipped, in a
check, and inside `specialize`."

**Ask.** Strike "when a module is built to be shipped". A module is
shipped as written. A function is specialized in a check and inside
`specialize`.

*Recommended: strike it.* §14 measured the build of a module both
ways. Specialized, the records are 1.3 times the size, the build
takes as long, and a text loads in the same steps. Nothing is
gained, because a module built alone does not know its imports.

*The other answer: keep it, and ship the modules specialized.* The
wiring is small and was working. It costs the size and gains
nothing now. It would gain only if a module were built with its
imports known, which is a different build from the one the platform
has: each module is built once, alone, and used by many programs.

*What does not change either way.* Step 4 is next. In a check the
program's modules are known, so a function of the program is
specialized with the methods of its types found. That is where §11
measured the gain.

## 16. Step 4 measured from outside the launcher, and asked

**2026-12-05.** Step 4 is "the check gives the function made and the
run applies it". Before building it, it was tried without changing
the launcher: a kernel wrapped so that, where the launcher applies
the program's module function for a run, `specialize` makes a
function of it first and that function is applied. The check is
left as it is. The probe is not in the tree.

*Measured, over the corpus of `next/corpus/allegretto/`.* 145
programs, of which 121 have a run. Steps, summed.

| | As on `main` | Budget 1,000 | Budget 5,000 | Budget 100,000 |
|---|---|---|---|---|
| The checks | 1,010 | 1,010 | 1,010 | 1,010 |
| Specializing | 0 | 21,747 | 42,718 | 256,228 |
| The runs | 9,124 | 7,271 | 5,542 | 5,002 |
| Programs specialized, and kept as written | | 109, 12 | 113, 8 | 115, 6 |
| All together | 10,134 | 30,028 | 49,270 | 262,240 |

The median program specializes in 73 steps. Two do not fit 100,000.

*What it shows.* A program that is specialized and then run once
costs more than it saves, at every budget: three times the steps at
the smallest, twenty-six times at the largest. The runs do get
shorter, by 20% to 45%. So the function made pays only where it is
applied more than once: a program kept built and run again, or a
function called in a loop, which §13 and `specialize` already
cover. §5 foresaw this under "Rule 3 makes a loading slow": "A
program's own are specialized at each run until programs are kept
built too." Nothing keeps a program built today.

*What already works.* 119 of the 145 programs print and end as
pinned. The kernel's part of step 4 as §5 wrote it, "an evaluation
gives the function made beside its findings", is there: the
evaluation of `specialize` reports the claims it decides. In
`next/corpus/allegretto/m3/claim-holds.alg` it decides the claims
of lines 4 and 7, the run of the function made decides those of
lines 5 and 8, and the run as written decides all four.

*What differs, 26 programs.* Sixteen import a module: the probe
hands the function made the wrong arguments, since a module's
imports are parameters of its function. That is the probe's fault,
and is the launcher's part to do rightly. Ten report a claim in one
place where the pinned result has it in another: decided while
specializing, so not seen in the run. Whoever applies the function
made must add the two lists.

**Ask.** Where does the function made of a program come from?

*Recommended: from a build, not from each launch.* A program is
specialized when it is built to be kept: a build gives the record
of the function made, with the claims it decided. A run of a built
program applies it and adds the claims. A launch of a text checks
and runs as it does today. Rule 2 of §3 stands as an account: a
build is a specialization of the program on what the build knows.
Nothing keeps a program built yet, so this is filed in the backlog
and built when a built program exists. The check's half of step 2
(§10) is dropped with it: a check that hands nothing on needs
nothing made final. Step 5, the book's chapter, is next.

*The other answer: as §5 wrote it.* Every launch with a check
specializes the program and the run applies what is made. It costs
what the table shows on a program run once. The launcher's part is
then asked of the acceptance stream, and the two things above that
differ are mended there.

## 17. Ruled, 2026-12-05

**On PR #438.** The maintainer: "Both asks confirmed as
recommended. These are good learnings, our assumptions have been
busted. It's clear though that specialization is still very
valuable for a program that will be run many times. In all these
cases we need to keep our eyes on how specialized code performs
against code hand-written for performance." So:

1. "When a module is built to be shipped" is struck from the third
   ruling of §12. A module is shipped as written. With the
   second ruling here, a function is specialized inside `specialize`
   and where a program is built to be kept.
2. The function made of a program comes from a build, not from each
   launch. A launch of a text checks and runs as it does today. It
   is B-220 (a program built to be kept) of `docs/backlog.md`, built
   when a built program exists.
3. The check's half of step 2 is dropped with it.
4. Step 5, the book's chapter, is next. It says the account of §3
   with rule 2 as an account of a build.

*The standing measure.* Whatever specializes is measured against a
function written by hand for speed, not only against the program as
written. The experiments already do this
(`next/ext/experiments.test.ts`: the program, the function made and
the one written by hand, with a score). B-220 carries it: a built
program is measured against one written by hand before it is called
done.

## 18. Step 5 as done

**2026-12-05.** §5 says "the chapter on evaluation says the account
of §3". The book has no chapter on the rebuilt kernel yet: by the
plan (`docs/plans/book-pass.md`, "Superseded in part, 2026-11-13")
the code is rebuilt first and the chapters are written from it
afterwards. Until then a chapter is its decisions in
`docs/plans/book-pass-inventory.md`. So the account is written
there, in the chapter "Evaluation" and the chapter "Phases":

- "A function can be specialized with its parameters unknown" gains
  two sentences, by the rulings of §8: a claim is knowledge for what
  follows, and a function made is specialized where it is made. Six
  notes say the account, what was built, where a function is
  specialized and on what measures, and the standing measure
  against code written by hand.
- "A phase hands its residual to the next" gains a note: a build is
  a specialization, and a program built to be kept takes up the
  option not taken on 2026-11-18.

The present book's chapter on the evaluator
(`docs/book/allegretto/evaluator.md`) describes `src/evaluator.ts`
and is not changed: nothing of this is built there.

With this the five steps are done or placed: 1 built, 2 dropped on
its measure, 3 built in the kernel, 4 moved to a build (B-220), 5
written here.

**Ruled 2026-12-05, on PR #439.** The maintainer: "Ask confirmed as
recommended." Step 5 is met by the decisions of
`docs/plans/book-pass-inventory.md`. The book's chapter on
evaluation is written from the rebuilt tree, when its chapters are.

## 19. A function made knows what was known where it is written

**2026-12-05.** §13 left one part of rule 3 undone: "A function
made knows nothing of what the branch around it knows." It is built
(`next/kernel/machine.ts`, `writtenKnowing`).

*The rule.* A function made starts its specialization knowing the
facts in force where it is written: the conditions of the branches
around that place, and the claims before it. Each fact is said
again in the new specialization's own terms; one that cannot be
said there is not known there.

*Where a function is written.* A function bound in a block is
written where the block is, whoever reads its name first. The
block's facts are kept with the block when it is evaluated. Any
other function made is written where it is evaluated: handed back,
or written as an argument or an entry.

*Why it is sound.* The function is a value of that place. A value
of a branch is reached only where the branch's condition came out
so, and a value after a claim only where the claim held. This is
the reasoning §9 uses for a value made after a claim.

*A function written in a value put off.* An entry of a structure
or an argument is evaluated when something needs it, which may be
inside a branch far from where it was written. The function in it
is then made knowing that branch. So the facts a function made used
count as used by the evaluation around it: the value is kept with
them, serves only where they hold, and is worked out again
elsewhere. Without this a text of the suite answered wrongly ("a
structure written with a function in it that holds the body's
unknown").

*One function, two sets of facts.* A function as written may be
evaluated where different facts hold, in two specialized instances
of the function it is written in. What is made of it knowing one
list of facts is kept by that list and serves only there.

Measured, in steps (`next/ext/specialize.test.ts`):

| A function made | A call, as written | Made, knowing nothing | Made, knowing |
|---|---|---|---|
| in a branch, testing the branch's condition again | 26 | 21 | 12 |
| after a claim, testing what was claimed | 27 | 22 | 13 |
| bound in a block that is in a branch | 28 | 21 | 12 |

A fourth test holds the rule of where a function is written: a
function bound where nothing is known, which calls itself by its
name, its name first read in a branch, answers rightly from the
other branch. With the reader's facts in place of the block's it
answers wrongly: the name is bound to one function made, and that
one would know the first reader's branch.

## 20. The experiments, a second look

Asked 2026-12-05, after the standing measure of §17: specialized
code is measured against code written by hand for speed. The
thirteen experiments of `next/ext/experiments.test.ts` were read
again for the smallest things the specializer could learn. Three
were built. Three more cases are on par, five in all, the third by
the ruling below.

**Ask.** The case `joined` now takes 36 steps where the hand's takes
42. Its depth is 10, the hand's is 10 and the program's is 8. The
measure calls a case on par in depth, where the hand's is no better
than the program's, only if the function made is no deeper than the
program. Recommended: count such a case on par where the function
made is no deeper than the hand's. The case then counts.

**Ruled, 2026-12-05**: "Both asks confirmed as recommended." The
measure of depth is changed so (`onPar`,
`next/ext/experiments.test.ts`), and `joined` is on par. No other
case changes by it. The term "written in", said of a specialized
instance whose body stands at the call, is ratified.

### 20.1 What was built

*A specialized instance written in where it is called.* An
instance that does not come to call itself, and is only ever
called, is no longer bound to a name and called: its body stands at
the call, each parameter replaced by the argument. It is written in
where it is called from one place, or has at most eight parts. An
argument is evaluated when needed and once. So a call whose
argument is an expression is written in only where the body uses
that parameter at most once and not inside a function. This is
done where the function made is put together
(`inlinedInstances`, `next/kernel/machine.ts`).

*A use carried into the branches of a choice.* Where a primitive
that needs its arguments is applied to a choice not yet decided,
both of whose branches are known, the primitive is worked out for
each branch. What is left is the choice between the two answers. A
branch around the use that knows how the condition came out gets
the one answer. A choice whose condition is itself a choice between
a truth and its opposite is written on the inner condition
(`carriedIn`, `choiceOf`). Three limits hold it:

- Only bits and symbols are carried. With a structure carried, the
  specialization of the float reader stopped after 10,473 steps
  with the answer `limit`: the engine's calls then had known
  arguments and nested without end, each evaluating its argument
  ahead, until the host's stack was exhausted. (Corrected
  2026-12-05: this first said the budget was spent tenfold. The
  budget is 3,000,000 steps and was not spent.)
- What comes of a branch is a value made anew, as what any
  primitive works out is. A number chosen this way does not make a
  specialized instance of its own.
- A branch that does not come to a value leaves the use as it was.

*Equal expressions joined.* An expression left that has the content
of one left before is that one: one value, worked out once where
the function made runs (`joinedAs`). Three limits hold it:

- The two are in one body. A specialized instance's unknown and
  the expression it stands for in the caller have one content, and
  are not one text: the body an expression can be written in is the
  instance whose unknowns it holds.
- The expression has an expression among its parts. One over plain
  parts costs no more worked out twice than held and read twice.
- The one left before was left knowing no more than is known at
  the second. Two in the two branches of a test stay two: each is
  worked out at most once as it stands.

A value made to hold an expression left is seen through in a
function made inside the body as well. Without that, a function
made in a branch no longer knew the branch's condition (three tests
of §19 failed).

### 20.2 Measured

Steps over each case's arguments: the program, the function made
before and after, and the one written by hand. Depth in brackets
where it changed.

| Case | Program | Made, before | Made, after | By hand | On par |
|---|---|---|---|---|---|
| float | 3,440 | 1,455 | 1,294 | 677 | no |
| arithmetic | 48,790 | 28,909 | 27,926 | 900 | no |
| format | 129 | 15 | 15 | 12 | yes, as before |
| interpreter | 415 | 66 (depth 9) | 55 (depth 8) | 55 (depth 8) | yes, new |
| shape | 84 | 57 | 57 | 27 | no |
| handed | 334 | 331 | 299 | 128 | no |
| running_total | 670 | 670 | 670 | 670 | no: depth |
| fib | 9,674 | 9,674 | 9,674 | 160 | no |
| condition | 65 | 25 | 25 | 34 | yes, as before |
| into_branches | 50 | 36 (depth 12) | 25 (depth 7) | 36 (depth 8) | yes, new |
| identity | 15 | 12 | 12 | 3 | no |
| joined | 82 | 58 | 36 | 42 | yes, new, by the ruling |
| known_in_part | 202 | 147 | 147 | 102 | no |

The two large cases moved little: float from 0.53 of the way to the
hand's to 0.60, arithmetic from 0.13 to 0.14. What is left of them
is the engine's own structure, which none of the three rules
removes.

### 20.3 A measure that was wrong, and why it is told

Midway, the arithmetic case showed 2,008 steps for the function
made, against the hand's 900. It was not a result. The function
made stopped early with an expression for an answer: an expression
of one specialized instance had been joined with an equal one of
another body, and read an unknown that body does not have. The
experiment's first test, that the three answer alike, failed and
said so. The rule that the two are in one body came of it. A count
of steps means nothing until the answers are alike.

### 20.4 A test condition changed

`next/ext/deep-walks.test.ts`, "two expressions nested 100000
levels are known to be the same": the function made took two steps
for each level, and the test held that the steps beyond two a level
are the same at both depths. Equal expressions are joined now, the
function made evaluates the one, and the test holds the same of the
steps beyond one a level.

### 20.5 What the cases still ask

- float, arithmetic: the engine's own text. A structure chosen
  between two known ones is not carried (20.1), and a rule that
  begins with itself is not read as a loop.
- shape: a number worked out anew that is bounded by a known count.
- handed: a function written in place and handed on; two passes
  over a list made one.
- running_total, fib: a proved law, and remembering results.
- identity: arithmetic identities. `x + 0` is `x` only where `x`
  is known to be a number.
- known_in_part: structures known in shape and unknown in parts.

## 21. A structure known in part, and a symbol known

Asked 2026-12-05: "keep exploring strategies to address these
remaining cases." The cases are shown one by one in
`docs/records/book-pass/experiments-case-by-case.md`. This section
is what was built next. No ask.

### 21.1 What was built

*A structure known in part.* A structure made during the
specialization that holds something unknown was, as an argument,
unknown whole. It is now known in its shape and in the entries that
are known. The specialized instance is made for those. Each entry
not known is an unknown of the instance, and the call hands that
entry over in the argument's place (`inPart` in `specializedFor`,
`next/kernel/machine.ts`). Two limits hold it:

- Only the structure's own entries are looked at. An entry that is
  itself a structure made during the specialization is unknown.
- Met inside a call of the same function, the structure is known in
  part only if it has the entries it had in that call. A structure
  that grows from call to call would make an instance for every
  size it reaches. Without this limit the arithmetic experiment made
  955 instances in a minute, each for a row one entry longer, and
  did not end.

*A symbol that is data is known.* A symbol was never a known
argument: put into a body bare, it would be read as a name. It is
handed over quoted.

Three smaller things came of reading what the two made:

- A value held that is only a parameter or a number is written
  where it is used, never bound (`asBody`, `next/kernel/core.ts`).
- Where an instance is written in and an argument is a number, a
  primitive over numbers in its body is worked out, and a call in
  it is tried again: its argument may now be a number.
- An instance's calls are counted only from bodies that are
  written. An instance nothing calls kept another from being
  written in.

### 21.2 Measured

| Case | Program | Made, before | Made, after | By hand |
|---|---|---|---|---|
| known_in_part | 202 (depth 10) | 147 (depth 12) | 72 (depth 9) | 102 (depth 8) |
| float | 3,440 | 1,294 | 1,279 | 677 |
| arithmetic | 48,790 | 27,926 | 23,303 | 900 |

The ten other cases are unchanged. `known_in_part` is the three
tests and nothing else, and takes fewer steps than the hand's. It
is one level deeper than the hand's, so by the measure it is not on
par, and stays a to-do. Why it is a level deeper is not looked
into.

The cost is seen in arithmetic. Specializing it takes 59,030 steps
where it took 49,697, and the function made is 1.46 million
characters where it was 1.25 million. A trial with only the symbol
rule took 10,490 steps and made 179,006 characters, for 24,464
steps at a run: the structure rule adds eight times the text for 5%
fewer steps. That trade is recorded and not acted on.

### 21.3 What it says of the two large cases

The context was the guess for what holds the engine cases back:
`known_in_part` is the engine's shape in small. With these two rules
the engine cases moved by 1% and 17%. The guess was wrong for
them. What is left is that the engine builds a list of results for
every position, and a structure chosen between two known ones is
still not carried (§20.1).

## 22. The cases still to do: one rule built, two trials not built

Written 2026-12-05, while the maintainer reads the record of the
cases (`experiments-case-by-case.md`). One small rule is built. Two
larger ones were tried and are not built: each breaks a condition
that a test holds today, so each is an ask. The trials are kept as a
patch, `experiments-made/trial-rules.diff`, against main as it stood
after §21.

### 22.1 Built: a choice of true or false on a comparison

`if a == b then true else false` is `a == b`. The kernel's `same`
gives a truth and nothing else, so the choice adds a step and a
level and no information. The rule is applied where an undecided
choice is put together (`truthOfComparison` in
`next/kernel/machine.ts`). It holds for `same` only: of a shipped
primitive the kernel does not know that it gives a truth.

No case of the table moves by this rule alone. It is the last level
of `shape` once the counter of §22.2 is known: see there.

### 22.2 Tried, not built: a counter that stays known

Today a number worked out anew becomes unknown at a call under a
condition not decided (the limit stated at `specializedFor` in
`next/kernel/machine.ts`). `shape` walks
a known structure by an index, and the index is unknown from the
second entry on.

The trial keeps such a number known while fewer than four calls
given one are open in the specialization. Measured, with §22.1:

| Case | Before | With the trial | By hand |
|---|---|---|---|
| shape, steps (depth) | 57 (7) | 26 (6) | 27 (6) |
| arithmetic, steps (depth) | 23,303 (337) | 23,227 (341) | 900 (42) |
| arithmetic, steps to specialize | 59,030 | 23,400 | |
| arithmetic, characters made | 1,459,760 | 387,932 | |
| float, steps (depth) | 1,279 (141) | 1,279 (141) | 677 (27) |

`shape` becomes the three tests and nothing else, and is on par.
The function made for arithmetic is a quarter of the size and is
made in two fifths of the steps. Why it shrinks is not looked into.

What it breaks. Five tests of `next/ext/specialize.test.ts` fail,
and one does not end in 40 seconds:

- "the terminal that begins a module in the flat grammar:
  specializing ends";
- "a value made anew and handed down unchanged stays known in the
  specialized instance";
- "after a value of the program is worked out, the conditions around
  count again";
- "a function that walks a text is not made for every position";
- "a structure that grows from call to call";
- "a structure that reads itself by its name": does not end.

The fifth test of `next/ext/deep-walks.test.ts` counts other steps
than it holds. Some of these hold the present rule itself: a text
walked by a position is opened four positions deep under the trial,
which that test forbids. The one that does not end is not
understood.

The bound is a guess. A counter with no bound costs four instances
and gains nothing. The sound rule would keep the number known where
the function's own test bounds it by a known count. That is a
proof about the function, and is not tried.

### 22.3 Tried, not built: a structure carried into the branches

§20.1 carries a use into the branches of an undecided choice where
each branch comes to bits or a symbol. The trial carries a
structure too. Arguments are evaluated ahead to learn whether they
are known; with structures carried, one such evaluation opens
another without end, and the host's stack runs out (the fault of
§20.1). So the trial bounds how many are open one inside another.

| Bound | float: steps (depth) | Steps to specialize | Characters made |
|---|---|---|---|
| not carried | 1,279 (141) | 1,582 | 31,165 |
| 1 | 1,021 (133) | 4,140 | 47,866 |
| 2 | 1,009 (134) | 6,384 | 61,662 |
| 3 | 1,005 (134) | 10,154 | 84,012 |
| 4 | 1,003 (134) | 15,927 | 118,531 |
| 8 | 1,003 (134) | 69,999 | 464,024 |
| 16 | 1,003 (134) | 471,095 | 3,390,704 |

At a bound of one `interpreter` falls back from 55 steps to 255: one
level of looking ahead is what it rests on. At two no case of the
table is worse. Arithmetic moves from 23,303 to 22,797.

What it breaks. "The engine specialized over Allegretto's whole
grammar ends" holds that specializing takes fewer than 250,000
steps. It takes about 190,000 today and 742,759 under the trial at a
bound of two.

So: a fifth off `float`, a fiftieth off arithmetic, for four times
the work of specializing an engine and twice the size made. The
hand's 677 is not reached at any bound.

### 22.4 One level of depth: where it comes from

`known_in_part` is one level deeper than the hand's: 9 against 8.
The hand's calls `byte`. The same three tests written by hand with
`byte` written out in place take 77 steps at a depth of 9. A
choice written in place is one level deeper than a call of a
function that makes the choice. The level is the evaluator's count,
and not something the specializer leaves undone.

`shape` under the trial of §22.2 was one level deeper for another
reason: the last test stood as a choice of true or false. That is
§22.1.

### 22.5 What the cases still ask, read from what is made

- float, arithmetic. The engine builds a result for every way a
  rule can end: where it ends, how far it read, a value. The case
  asks only whether there is a result. The function made still
  builds every value (`fronted`, `whole`, `laid`, `as_seq_each`,
  `maybe_each` in `experiments-made/float.txt`) and discards it.
  The hand's builds nothing. And the engine calls itself once for
  each item, not as its last act: its depth grows with the text,
  134 against 27. Neither is a matter of what is known. The first
  asks that an entry nobody reads is not made. The second asks
  another engine, or a proved law.
- shape: §22.2.
- handed. Inside a specialized instance, a function written in
  place and applied there is left as a function applied:
  `(x => x + 1)(l.h)`. At the top of the function made the same call
  is opened. Opening it in the instance is a step an item. Making
  the two passes one is a law of `map`, and is not specialization.
- running_total, fib, identity: as §20.5 says. Each asks a law or a
  type, and none is a matter of what is known.
- known_in_part: §22.4. Its steps are below the hand's.

### 22.6 Ruled, 2026-12-05

On §22.2 the maintainer ruled that a fixed limit is not built. Their
account: unrolling trades space for time, and four is arbitrary: a
loop of ten should probably be unrolled, one of a hundred maybe not.
In place of a limit, a transformation is judged by what it gains
against what it costs. In the maintainer's words: the code "will be
increased in size by a factor M (size' = size * M) and have a
performance improvement of a factor of K (speed' = speed / K). We
could have a baseline trade-off quotient Q - if K/M > Q then accept
the transform, if < Q do not." Asked for, and ruled yes on each:

1. a design for this method, said beside what the literature has;
2. a table of the two factors for prefixes of 1 to 16 on `shape`,
   `skip` and the two engines, by inspection beside measured;
3. a primitive that reads one byte in one step, since the
   arithmetic of bit positions is a cost that exported code would
   not have;
4. the tests of §22.2 that fail, and the one that does not end,
   looked into first.

Also from the maintainer, as things to weigh in the design: whether
the two factors can be had by inspecting the expressions before and
after, and not by a benchmark; whether steps are the right measure,
since they count some space; a branch seldom taken gains little; a
loop of unknown length might be unrolled into windows of a fixed
length as well as into a prefix; and step counts will in time have
to be mapped onto what exported code costs.

On §22.3 no ruling is made. The maintainer names two kinds of
optimization. Concrete optimization is what `specialize` does today:
evaluating, unrolling and unfolding within a budget, which needs
values that become concrete. Abstract optimization inspects the
expression an unknown value comes from, takes it apart, and
explores its branches against the branches of what uses it, so that
conditions are decided that no amount of evaluation decides. The
structure carried into the branches is, in their reading, a case of
the second kind. It stays not built, and is carried into that study
as an example.

## 23. How fast is fast enough, and what waits for the standard language

Written 2026-12-05. The maintainer, the same day: "In the spirit of
only doing what is needed, but also respecting the chickens and the
eggs, we should determine (a) how far we need to improve performance
to keep the Allegro train moving and (b) determine what of these
approaches is best implemented after Allegro Standard is done." This
section is a proposal for both. It is not ruled.

### 23.1 Done first: the cases read a byte in one step

Ruled 2026-12-05 (§22.6, item 3). No primitive was needed:
`text.byte` is shipped, and the engine's terminals read by it since
chunk E10 of `docs/plans/book-pass.md`. The cases wrote the read out
in the arithmetic of bit positions, four steps. So in `float` and
`arithmetic` the code written by hand paid four steps a byte and the
engine one. The table flattered the function made.

The cases now read by `text.byte` (`next/ext/experiments.cases.ts`).

| Case | Made | By hand, before | By hand, now |
|---|---|---|---|
| float | 1,279 (141) | 677 (27) | 398 (25) |
| arithmetic | 23,303 (337) | 900 (42) | 513 (38) |
| condition | 15 (5) | 34 (8) | 15 (6) |
| into_branches | 15 (5) | 36 (8) | 17 (6) |
| known_in_part | 40 (7) | 102 (8) | 43 (7) |

The function made for `float` takes 3.2 times the hand's steps, and
not 1.9. `known_in_part` is on par: its one level of depth (§22.4)
went with the written-out read. Six cases of thirteen are on par.

`joined` keeps the read written out. Its subject is an expression of
several steps read four times. With `text.byte` the function made
takes the program's 34 steps and the hand's 30: an expression of one
step is not joined. That is a finding, and the case's condition is
not changed.

### 23.2 What speed the plan asks for, measured

The plan holds one requirement of speed: a module of about 250
lines is read by the engine in 10 seconds (chunk E3). It is met
with the flat grammar. With Allegretto's whole grammar it is
missed, and the plan says whether the target stands is the
maintainer's to rule (chunk E7). No requirement rests on any of the
thirteen cases: each is marked hoped for.

The engine shipped built (chunk E10) is not specialized. Measured
here on the text of the speed test, on a machine slower than the
one the target was set on:

| Grammar | Reader | Steps | Seconds |
|---|---|---|---|
| flat | the engine | 2,022,485 | 8.1 |
| flat | the function made | 1,126,854 | 6.2 |
| whole | the engine | 3,413,673 | 15.3 |
| whole | the function made | 1,942,821 | 13.1 |

Specializing takes 76,624 steps and 1.1 seconds for the flat
grammar, 183,765 and 4.6 for the whole.

Corrected in §24.1: the seconds of this table are too high for both
readers, which were timed one after the other in one process. The
steps, and the two findings below, stand.

Two things follow.

- In steps the specializer already does what the target asks. The
  function made for the whole grammar takes fewer steps than the
  engine takes for the flat one, which is the level the target was
  met at.
- In time it does not. Steps fall by 43% and seconds by 14%. A step
  of the function made takes one and a half times as long as a step
  of the engine. Why is not known. Until it is, steps overstate what
  specialization gains, in the cases as well.

### 23.3 Proposed: what is needed now

1. Find why a step of the function made takes longer. It bears on
   every number in this record.
2. Ship the engine specialized over Allegretto's grammar in the
   build, once item 1 is understood. Every module read gains by it.
3. Nothing else for speed before the standard language. A rule of
   the specializer is built before then only where it mends a wrong
   answer or a specialization that does not end.

### 23.4 Proposed: what waits

| Approach | What it needs | When |
|---|---|---|
| Judging a transformation by gain against cost (§22.6) | a count of cost that stands for exported code | after |
| A counter bounded by a known count | the bound stated and proved: a refinement of the standard language | after |
| Arithmetic identities (`identity`, `format`) | the type of the operand | after |
| Laws: two passes made one, adding in another order (`handed`, `running_total`) | laws stated and proved | after |
| Another algorithm (`fib`) | not specialization | not planned |
| A structure carried into the branches, the consumer shared | nothing of the standard language | after, unless §23.3 falls short |
| An entry nobody reads not built (`float`, `arithmetic`) | nothing of the standard language | after, unless §23.3 falls short |
| The engine's text written for specialization | nothing of the standard language | after, unless §23.3 falls short |
| A stopping rule in place of a budget; laws applied without order; a solver | the above first | after |

The reason for the order. The standard language is built on the
specializer being right and ending, not on its being fast. And four
of the approaches need what only the standard language gives: types,
refinements and proved laws. Built before it they would rest on
guesses, as the limit of four did.

### 23.5 Ruled, 2026-12-05

The maintainer confirmed each as proposed.

1. The bar before the standard language: the engine reads a module
   of about 250 lines with Allegretto's whole grammar in the 10
   seconds of the plan's target. Nothing is required of the thirteen
   cases.
2. Now: why a step of the function made takes longer is found; then
   the engine specialized over Allegretto's grammar is shipped in
   the build.
3. The design for judging a transformation by gain against cost,
   its table of the two factors, and the diagnosis of the tests that
   fail under the counter kept known (§22.6, items 1, 2 and 4) wait
   until after the standard language. §23.4 stands as the order.

## 24. Why a step of the function made takes longer

Written 2026-12-05, for §23.5 item 2. It ends in two proposals. They
are not ruled.

### 24.1 The times of §23.2, corrected

§23.2 timed the engine and the function made one after the other in
one process. Each reader timed alone, in a process of its own, three
times for the whole grammar and twice for the flat:

| Grammar | Reader | Steps | Seconds |
|---|---|---|---|
| flat | the engine | 2,022,485 | 5.8 to 6.2 |
| flat | the function made | 1,128,714 | 4.8 to 5.8 |
| whole | the engine | 3,413,673 | 10.9 to 11.9 |
| whole | the function made | 1,948,302 | 9.6 to 10.2 |

The seconds of §23.2 were too high for both, by what the process
had done before. What §23.2 found stands: with the whole grammar
steps fall by 43% and seconds by about 14%, and a step of the
function made takes about one and a half times as long.

Against the bar of §23.5: on this machine the function made reads
the text in about 10 seconds and the engine in about 11.5.

### 24.2 Where the time goes

A profile of the reading alone, the whole grammar:

| Where | The engine, ms | The function made, ms |
|---|---|---|
| all | 11,107 | 9,933 |
| the host's collector of garbage | 1,965 | 1,874 |
| `substitute` | 1,760 | 1,853 |
| `tie` and its `at` | 1,085 | 1,092 |
| `evaluated` | 1,054 | 818 |

A call puts its arguments in place of the function's parameters
through the whole body (`substitute` in `next/kernel/core.ts`), and
the names of the body are tied to a scope (`tie`). Both make new
expressions, which the host then collects. These three rows are
about 45% of the time for either reader, and they do not fall with
the steps.

Counted during the reading:

| | The engine | The function made |
|---|---|---|
| calls of `substitute` | 587,094 | 196,985 |
| parts looked at | 26,052,503 | 13,517,125 |
| parts looked at for each call | 44 | 69 |
| parts made anew | 7,402,146 | 3,779,866 |
| of those, inside a branch of a choice | 5,579,797 | 2,333,756 |

So the function made calls a third as often, and each call puts
arguments into a body half again as large: writing instances in,
and unfolding, make bodies larger. A step counts the call. It does
not count the size of the body.

Three quarters of what the engine's calls make anew lies inside a
branch of a choice, and at most one branch of a choice is
evaluated.

What is not explained: the parts looked at halve, and the time in
`substitute` does not fall. Timed directly it is 4.2 seconds for
the engine and 3.1 for the function made, the collector's pauses
inside it counted. The profile and the direct timing do not agree
on how much, and neither says why a part costs more in the function
made.

### 24.3 Proposed: arguments put into a branch when it is chosen

A choice's two branches are left as written when the arguments are
put into the body. The branch chosen has them put in then. The
other never has.

It is a change to how the kernel applies a function, and so to
every run: the engine as it is gains by it as much as a function
made. No count of steps changes. What it could save is bounded by
the table: up to three quarters of what `substitute` makes anew.
What it saves in seconds is not known until it is tried.

It needs a proposal of its own before it is built: a branch left
as written is a new thing for every part of the kernel that reads
an expression before it is evaluated.

### 24.4 Proposed: how the specialized engine would be shipped

Tried: the function made for the whole grammar, handed to the saver
of `next/ext/save.ts`. It is refused: "what is saved is a function,
with nothing around it." A function made is a function inside a
block that binds its specialized instances and the values it holds.

So shipping it needs two things that are not there:

1. the saver takes a function made: the block around it, its
   instances and the values held;
2. the platform's reader is the function made where the built
   record has one, and the engine as written elsewhere. The modules
   read must be the same by identity whichever reads them.

It gains about 14% of the time of reading a module. §24.3 would
gain for every run, and comes first.

### 24.5 Ruled, 2026-12-05

1. §24.3: yes, the proposal is written and the change tried. The
   maintainer states it as a principle, of which this is one
   instance and perhaps the one that gains most: "we want to be
   really lazy during evaluation and delay all operations until they
   are necessary." Specialization does the opposite, "as eager as
   possible where it pays dividends." And the principle reaches
   abstract optimization (§22.6): "when a function is invoked, how do
   we only evaluate the parts of its result we need? Specialization
   should merge expressions across invocations and then evaluation
   uses a pull model."
2. §24.4: agreed. Shipping the specialized engine waits until the
   change of §24.3 is measured.

## 25. Lazy at a run, eager at a specialization

Written 2026-12-05, for the ruling of §24.5. One change is built and
measured. It gains less than §24.3 hoped, and §25.3 says what that
means for the principle. §25.5 holds three asks.

### 25.1 What a run puts off today, and what it does not

Put off already: an argument is evaluated when something needs it,
and once; an entry of a structure when it is read; a binding of a
block when its name is needed; a branch of a choice only if it is
taken.

Not put off: at a call the arguments are put in place of the
parameters through the whole body, branches not taken among them
(`substitute` in `next/kernel/core.ts`).

### 25.2 Built: arguments put into a branch when it is chosen

In a run, `substitute` leaves the two branches of a choice as
written, with the arguments beside them (`Deferred` in
`next/kernel/values.ts`). The evaluator puts the arguments into a
branch when it comes to evaluate it (`putIn` in
`next/kernel/machine.ts`). Ahead of a run, and in a specialization,
both branches are evaluated and nothing is put off: that is the
eager half of the principle. A choice inside a structure or inside
a function written in the body is not left so, since those are read
by more than the evaluator.

No count of steps or of depth changes anywhere: the suite holds
them, and passes as it was.

Counted while the speed test's text is read with the whole grammar:

| | The engine, before | after | The function made, before | after |
|---|---|---|---|---|
| parts looked at | 26,052,503 | 13,451,123 | 13,517,125 | 10,389,120 |
| parts made anew | 7,402,146 | 3,965,703 | 3,779,866 | 2,831,231 |

Timed, each reader alone in a process, four times each way, in
seconds. The machine is another than that of §24.1, and slower.

| Grammar | Reader | Before: mean (least) | After: mean (least) |
|---|---|---|---|
| flat | the engine | 7.9 (7.6) | 7.4 (6.7) |
| flat | the function made | 6.0 (5.5) | 5.7 (5.3) |
| whole | the engine | 13.2 (12.9) | 13.2 (12.1) |
| whole | the function made | 12.0 (10.5) | 10.9 (10.1) |

The times vary by a tenth or more from run to run. Read with that
in mind, the change gains about 5%: between nothing and 9% by the
means.

### 25.3 What the measure says

The work of `substitute` halved for the engine, and the time fell
by a twentieth. That agrees with the profile of §24.2, read
rightly: `substitute` itself was 16% of the time, and halving it is
what was got. §24.3 took the three rows together, 45%, as what the
change could reach. It reaches one of them.

The time has no one place. The host's collector takes 18%,
`substitute` 16%, tying names 10%, the evaluator's own step 9%,
and the rest is spread thin. A further change of this kind, the
arguments of a call or the entries of a structure left as written
until needed, would each gain a few percent and each add a form
like `Deferred`.

One change would remove these costs and not a share of one: a
parameter looked up where it is used, and never put in. A call
would make a small table of its arguments and evaluate the body as
it is written. Nothing of the body is copied, so there is little to
collect and nothing to tie again. What it could reach is the 45% of
§24.2; what it would gain is not known. It is a rebuild of how the
kernel applies a function, and specialization reads bodies with
their arguments in them, so it reaches there too. It is not sized
more closely than this.

### 25.4 Results by parts

The maintainer asks how only the parts of a result that are needed
are evaluated. At a run that already holds for a structure: an
entry is evaluated when read. A caller that reads one entry of a
result pays for that entry. What it still pays for every other
entry is its making: the expression and its place in the
structure. So laziness bounds the loss from an entry nobody reads
(§22.5, §23.4), and does not remove it.

Removing it is specialization's part: the function that makes the
result and the function that reads it merged into one body, in
which the entry never read is never written. How much the engine
spends making entries that are never read is not measured.

### 25.5 Asks

1. Is the change of §25.2 kept? It gains about 5% on every run, for
   one form the evaluator must know. Proposed: yes.
2. §24.5 put shipping the specialized engine off until this was
   measured. It is: with both, the whole grammar's text is read in
   10.9 seconds where the engine as it was takes 13.2, on a machine
   that takes 7.9 for what the plan's machine takes 6 to 7. Shall
   the saver be made to take a function made, and the built
   platform read by it (§24.4)? Proposed: yes, next.
3. A parameter looked up and never put in (§25.3): now, or after
   the standard language? Proposed: after. The bar of §23.5 is
   reached without it, and it rebuilds the middle of the kernel.

### 25.6 Ruled, 2026-12-05

1. The change of §25.2 is kept. (Removed 2026-12-06 by a later
   ruling, once a run put arguments in nowhere:
   `docs/records/book-pass/parameters-looked-up.md` §7.1.)
2. Shipping the specialized engine is next: the saver takes a
   function made, and the built platform is read by it.
3. Not ruled. The maintainer asks how much work lies before the
   standard language is done: "this change could be worth
   implementing first." The answer given, from
   `next/corpus/cases.json`: the three milestones signed hold 165
   cases; milestone 4, the typed part, holds 653 and milestone 5,
   refinements, contracts and proofs, 542. So about two thirds of
   the corpus lies in the standard language and before its end, and
   every case of it is run by the kernel's way of applying a
   function. On that the proposal of §25.5 item 3 is changed: a
   design and a trial that measures the gain come now, in a record
   of their own, and the ruling on building follows the measure.
   The record is `docs/records/book-pass/parameters-looked-up.md`
   (2026-12-06).

## 26. Shipping the specialized engine: what it needs, and whether it is needed now

Written 2026-12-06. §25.6 ruled shipping the specialized engine next.
A first try found two things it needs that are not built, and the
speed it was wanted for is now reached without it. §26.4 asks.

### 26.1 The speed, after a parameter is looked up

`docs/records/book-pass/parameters-looked-up.md` §5 and §6. With
Allegretto's whole grammar, the engine as it ships reads the text of
the speed test in 9.2 to 10.3 seconds, where it took 12.0. The plan's
one requirement of speed is 10 seconds (§23.2), set on a faster
machine. The function made reads it in 7.6 to 8.1 seconds.

So the engine as written is at the bar. Shipping the function made
would gain about a fifth more.

### 26.2 What the saver meets

The function `specialize` makes of the engine over the whole grammar
was handed to the saver (`next/ext/save.ts`), changed for the try to
take a block around a function. Two things followed.

1. **The record is 34 times the whole platform.** It has 935,725
   nodes and 68 million characters. The platform's seventeen modules
   together have 14,741 nodes and 2 million characters. The saver
   writes what `describe` gives, and a description is a tree: a part
   the function made holds once and uses in many places is written
   out at each use.
2. **The record does not load.** The kernel refuses it: "the function
   has the free name(s) zeros, ones, term, class; a module names only
   what its blocks bind and what it is handed". The function made
   holds functions of other modules, and those read names their own
   modules bind: `zeros` and `ones` are private to
   `next/ext/lib/class.alg`, `term` is of `next/ext/lib/grammar.alg`.
   The refusal is right by the rule it states. A record has no form
   for a part of another module, read where it stands.

The change to the saver is not kept.

### 26.3 What shipping would take

- A description, or a saver, that keeps a shared part shared.
- A form in the record for a part of another module, and a ruling on
  what a module's identity is when it holds one.
- Then the place the loader reaches the reader
  (`next/ext/lib/reader.alg`, `read_in`): a text may change the grammar
  it is read in, so the function made serves a reading that begins in
  Allegretto's grammar and the engine as written serves the rest.

The second point is a decision about modules, not about speed.

### 26.4 Asks

1. **Shipping the specialized engine waits until after the standard
   language.** Recommended. The bar is reached by the engine as
   written, and shipping needs a decision about modules (§26.3) that
   is better taken with the standard language's modules in view.
2. **No further work on speed before the standard language**, unless
   a later measure falls short. Recommended. One cheap step is known
   and not proposed: an argument's names are tied at every call, and
   could be tied once for each expression now that a body is not
   copied.

### 26.5 Ruled, 2026-12-06

The maintainer: "I agree - the specialized engine needs more work to
get the size and structure under control. Let's move on with the
standard language."

1. Shipping the specialized engine waits until after the standard
   language.
2. No further work on speed before it. The work goes on with the
   standard language.

