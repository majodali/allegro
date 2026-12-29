# A refutation kept where a field read is answered

> **Status: built.** Proposed on 2026-12-28 at the maintainer's request and ruled the same day: the four asks of §7 as recommended.
> Built on 2026-12-29. §3.1 says what the building found and what the maintainer ruled then; §5.1 holds the measure.
>
> **Reader**: the maintainer. The reader knows `specialize`, the
> rules that answer a field read (`docs/plans/knowledge.md`) and
> backlog item B-234.

This plan proposes how a function made by `specialize` keeps a
refutation that the function as written reaches through a field
read. Read §1 for the fault, §2 for what two trials showed, §3 for
the proposal, §4 for the two designs not proposed, §5 for the
order of building, §6 for the limits.

## 1. The fault

`carried(value, field, otherwise)` needs its value. As written, a
refutation in the value refutes the read.

While a function is specialized, a rule may answer the read from
the shape of the value, and the value is not evaluated. What is
left holds the answer and nothing of the value. A refutation in
the value is gone.

Every rule that answers does this. With
`mark = register(`mark, rules.nothing)`:

| Body of `f(x)` | The rule that answers |
|---|---|
| ``carried(mark(x + 1, 7), `mark, 0)`` | a field written in view |
| ``carried(bump(x), `mark, 0)``, with `bump(v) => mark(v + 1, 7)` | what an instance gives back |
| ``carried([mark(x + 1, 7)][0], `mark, 0)`` | an entry by its place |
| ``carried(if x + 1 == 5 then mark(1, 7) else mark(2, 7), `mark, 0)`` | what both branches carry |

Each `f` of a text is refuted as written, and the function made
answers 7. All were run on main on 2026-12-28.

The decision "A function can be specialized with its parameters
unknown" (`docs/ruled-decisions.md`) says an effect stays in what
is left, and a refutation in a branch stays in that branch. The
maintainer ruled on 2026-12-28 that a possible refutation is an
effect and is never eliminated. The fault breaks both.

All answers pass through one line: the read of `carried` in
`applied` of `next/kernel/machine-evaluation.ts`.

## 2. What two trials showed

Both are on the branch `claude/also-seen-through`, unmerged.

**Trial 1: the read keeps its need.** The answer is left as
`also(value, answer)`. The four cases of §1 then refute as
written. Eleven tests of the typed language's specialization
fail: the answer is no longer a known value, so a method is not
found and a claim is not decided.

**Trial 2: trial 1, and `also` is seen through in a strict
place.** Where the kernel needs a value and finds
`also(first, known)`, it uses the known value and gives the result
after `first`. A rule was added: a value given after another
carries what the value itself carries.

- In a strict place the answer decides again.
  ``(t => if t == 7 then 1 else 2)(carried(mark(x + 1, 7), `mark, 0))``
  is left as `also(mark(x + 1, 7), 1)`.
- The same eleven tests fail. The typed library hands a type on as
  an argument: ``at_in(p, i, carried(p, `type, []))``. An argument
  is not a strict place. The specializer counts
  `also(first, known)` as an argument not known, and the instance
  it makes for the call knows nothing of the type.
- One measure: the narrowed function of
  `next/ext/standard/specialized.test.ts` takes 83 steps a call
  specialized. On main it takes 31.

So a need wrapped around an answer is sound, and is lost as
knowledge wherever the specializer asks whether a value is known
without needing it.

## 3. The proposal: the need stays wrapped, and an instance knows through it

The answer stays `also(value, answer)`, as in trial 2. Three
places then learn to know through it. Each is a place where the
specializer asks what is known of a value it does not need.

1. **An argument of a call sent to an instance.** Where an
   argument is `also(first, known)`, the instance is made knowing
   the known value of that parameter, and the parameter stays a
   parameter. In the instance's body the parameter reads as
   `also(parameter, known)`.
   - The instance decides by the known value.
   - A use of the parameter in a strict place evaluates the
     parameter first. That forces the caller's argument, and with
     it `first`.
   - A parameter the body never needs forces nothing, as in the
     function as written.
   - The specializer already holds a fact of an argument not known
     ("the call an instance was made for put in force"). The known
     value is a fact of that kind. Whether that form carries it is
     for the building to confirm.
2. **An entry of a structure made anew.** A structure with an
   entry `also(first, known)` is known in that entry, and the entry
   as left keeps the `also`.
3. **The answer of an instance.** Where an instance's body leaves
   `also(first, known)`, a call of it carries the fields the known
   value carries. The rule added in trial 2 does this.

**Why this design.** Its failures show. A place that does not know
through `also` loses knowledge: a test of steps fails, and the
function made still refutes where the one written does. No place
can be missed in a way that gives a wrong answer.

**What it costs.** What is left grows by `also` and by reads of a
parameter. Each is a step or two a call. §5 measures it.

### 3.1 What the building found

All three places are built, and the six cases of §1 and §2 are
tests that pass. The building found more than the three places.

- **Place 1 did not bring the eleven tests back.** The loss was
  elsewhere, in the items below. Place 1 is built for an argument
  known in whole or in part: the instance is handed the first as
  one unknown more.
- **More places need a value before anything else.** `claim`,
  `then`, `also` and a field writer each see through
  `also(first, value)`: they act on the value, and what comes of it
  is given after the first.
- **Rules that read what is left** followed `then` to its second
  part. They follow `also` the same way: what an instance gives,
  what every entry carries, what a branch learns, and a field read
  (the rule "what is given after another").
- **A value given after a need may not be evaluated yet.** Where it
  is needed, it is evaluated first.
- **Needs are written flat, each once.** `also(a, also(b, value))`
  holds each thing evaluated before the value once, in the order
  first evaluated. Two expressions the specializer keys alike are
  one need.
- **A need the value evaluates on every path is not written.**
  `also(n, if n == 0 then a else b)` is the `if`. No refutation is
  lost. Where two different things would both be refuted, the one
  the function made reports may differ from the one the function
  as written reports. The maintainer ruled this on 2026-12-29:
  without it one test of steps failed and small typed programs cost
  up to 90% more steps.

## 4. Two designs not proposed

**The need carried beside the value.** The read gives the plain
answer, and the evaluator collects what must be evaluated first.
It writes that out where the result is left: at a branch, at a
value put off, at a body. The kernel carries what a result rests
on in this way.

- The answer stays known everywhere, with no change to the
  specializer's handling of arguments.
- Its failures do not show. The specializer evaluates ahead of
  need in several places: both branches of a choice, an argument
  to see what is known, what `carried` gives otherwise. A need
  collected there and written out in the wrong place makes the
  function made refute where the one written does not. A need not
  written out is the present fault again. Neither fails a test of
  steps.
- It is the larger change and the harder one to check.

**The fault left until the kernel tells what cannot be refuted
(B-236).** Most values read in a typed program come from a
primitive such as `+`, which is refuted on a value of the wrong
kind. Until the kind of a value is a fact, B-236 drops few needs.
It does not replace this plan. It later removes the `also` this
plan leaves where the value cannot be refuted.

## 5. The order of building

Each step is one pull request. Each is measured by
`next/ext/standard/specialized.test.ts`,
`next/ext/standard/specialization-case.test.ts` and
`npm run bench:next` against main.

1. **The cases as tests.** The four of §1 and the two of trial 2,
   in `next/ext/specialize.test.ts`, each marked to do. No change
   to the kernel.
2. **Trial 2 and place 1 of §3**, built together: trial 2 alone
   fails eleven tests and cannot merge. Done when the six cases
   pass and no test of main fails.
3. **Places 2 and 3 of §3**, as far as a failing test or a measure
   asks for them.
4. **The measure.** The steps a call of each case of
   `specialization-case.test.ts` takes, before and after, in the
   pull request.

**Where it stops.** If step 2 does not bring the eleven tests back
with place 1 alone, or a case costs over 10% more steps than on
main, the work stops and is reported before more is built.

### 5.1 The measure

Steps a call, on main and as built, from
`next/ext/standard/entries.test.ts` and
`next/ext/standard/specialized.test.ts`:

| Case | Main | Built |
|---|---|---|
| Numbers, from its entry | 21 | 21 |
| Shapes, from its entry | 21 | 21 |
| Arrays, from its entry | 20 | 24 |
| Counted, from its entry | 31 | 34 |
| Narrowed function | 34 | 34 |
| A value passed down two turns | 57 | 57 |
| A list of two built and summed | 408 | 440 |
| One turn of a counting loop | 15 | 16 |

Steps 2 and 3 were built as one pull request. Step 2 passed the
stop of this section twice, each time reported to the maintainer,
who ruled to continue. Arrays and counted remain over 10%: what is
left there is a need the value does not evaluate on every path.

## 6. Limits

- **Which refutation is reported may differ** where two different
  things would both be refuted (§3.1).

- **A condition that cannot be refuted keeps its `also`** until
  B-236.
- **The same value needed twice is written twice.** Where the
  value is shared in what is left it is evaluated once. Where it
  is not, it is evaluated again. The measure of step 4 shows what
  that costs.
- **B-235 is not mended here.** A field read that answers a symbol
  is still refused.
- **Other primitives that need a value and are answered without
  it.** `carried` and the primitives carried into a choice (B-232)
  are the two found. Ten probes of `kind`, `count` and `get` on a
  value not known, run on 2026-12-28, found no other.

## 7. Asks

1. **The design of §3**: the need stays wrapped in `also`, and an
   instance knows through it. Recommended over the two of §4.
2. **The order of §5 and its stop.** Recommended as written.
3. **The term "strict place"**: a position where the kernel needs
   a value before it can go on, such as a choice's condition, a
   primitive's argument, or the value `carried` reads. Ratify or
   strike.
4. **The term "need"**: a value that the function as written
   evaluates before an answer is used, and that what is left must
   still evaluate. Ratify or strike.
