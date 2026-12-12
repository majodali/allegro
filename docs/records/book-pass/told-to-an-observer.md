# More told to an observer: a proposal

Status: proposed 2026-12-10 by the review session (the kernel
stream). Ruled the same day (§9).

The trace observer stream asks seven things of the kernel
(`docs/plans/trace-observer.md` §5.1). The maintainer ruled on
2026-12-10 that the first four are taken up next, in one proposal
and one pull request, and that the last three wait for a proposal
of their own. This is the proposal for the first four.

## 1. What an observer is told today

A host sets one observer (`observe` of `next/kernel/interface.ts`).
The kernel tells it each thing as it happens, as one of six
kinds: a branch, a call, a claim, an effect, a refutation, and a
thing the specializer did. Each carries the part it is about,
the part's place, and whether it was evaluated ahead. Only the
last kind carries the steps spent.

A call is told when a composed function is opened. Nothing is
told when its body has given its value. Nothing tells what the
call was handed, and nothing tells a binding.

## 2. What is proposed

Four additions. None changes what a run does, the steps it
takes, or anything a host without an observer sees.

### 2.1 The steps spent, on every kind

Every kind carries `steps`: the steps the evaluation had spent
when the thing was told. It is the count the specializer's kind
carries today, by the same name.

### 2.2 What a call was handed

The kind "call" carries `arguments`: the values the body
receives, in the order of the parameters. An argument is mostly
not evaluated yet when the call is opened. It is told as it
stands, and reading it does not evaluate it.

### 2.3 The end of a call

A new kind, "result": told when the body of a composed function
has given its value. It carries the call as its part, the
function, and the value.

A call that is the value of its caller's body is not kept open
by the kernel today: a function that calls itself so goes round
with no memory kept for each turn. To tell each call's end the
kernel has to keep one record for each call open. It does so
only while an observer is set. Then a loop written as a function
that calls itself takes memory in proportion to its turns, and
at its end the ends of all its calls are told, the innermost
first, each with the same value.

The value is told as it stands. A structure in it may hold
entries not evaluated yet.

A call opened and never ended, because the evaluation reached
its limit or was refuted on the way, has no "result".

### 2.4 A binding evaluated

A new kind, "bound": told when a name bound in a block is
evaluated for the first time. It carries the name, the value,
and as its part the expression the name is bound to.

It is told once for each binding. A binding nothing reads is
never told, since it is never evaluated. A name read again is
not told again.

A parameter is not a binding of a block. Its value is the
argument of §2.2, told when the call is opened and not again
when it is evaluated.

## 3. What it costs

Without an observer: nothing. What is told is only put together
while a host listens, as today.

With an observer: the steps are the same. The memory of §2.3 is
the one cost.

## 4. The test conditions

1. A run takes the same steps and gives the same answer with an
   observer as without, on a pinned program that calls itself in
   the last position many times.
2. Every "result" follows its "call", and the calls open at any
   point nest: a "result" is of the call opened last and not
   ended.
3. On a pinned program, each call's `arguments` and each
   "result" value, once evaluated, are the pinned values.
4. On a pinned program, each binding that is read is told once,
   with its name and the pinned value, and a binding nothing
   reads is not told.
5. `steps` never falls from one thing told to the next.

## 5. The second kernel

`next/kernel/kernel.ts`, the reference kernel, tells an observer
too, and the kernel tests run on both. It gets the same four
additions, so the two stay alike.

## 6. Not in this proposal

Requests 5 to 7: a pause at any thing told, what is open at a
pause, and evaluating an expression in the scope of a pause.

A parameter told when it is first evaluated. The tool can show
an argument's value from the "result" of the call that computes
it, or from a later proposal if that is not enough.

## 7. Asks

1. The four additions as stated in §2. Recommended: yes.
2. The memory of §2.3 while an observer is set. Recommended:
   yes. The other choice is to tell the end only of a call that
   is not the value of its caller's body; a recording then
   cannot give every call its result.
3. A parameter's first evaluation is not told (§2.4, §6).
   Recommended: yes for now; the tool stream says if it needs it.
4. The reference kernel gets the same additions (§5).
   Recommended: yes.
5. The two new kinds are named "result" and "bound".
   Recommended: yes; they are names of the interface, not terms
   of the book.

## 8. Terms introduced

No terms introduced.

## 9. Ruled, 2026-12-10

The maintainer: "All asks confirmed as recommended".

So: the four additions of §2 are built; memory is kept for each
open call while an observer is set; a parameter's first
evaluation is not told; the reference kernel gets the same; the
new kinds are "result" and "bound".

## 10. Built, 2026-12-10: told when facts go out of force

Need 10 of `docs/plans/trace-observer.md` §5.1, sent by the
maintainer on 2026-12-10 ("There is another request from lane T in
PR 516"). The tool stream's page shows the facts learnt in the
open body, and cannot say which are still in force.

### 10.1 What is built

One more thing the specializer tells, `"lapsed"`, in
`next/kernel/interface.ts` and `next/kernel/machine.ts`.

- A branch under a condition not decided, or a claim, tells
  `"learnt"` where it puts facts in force. It now tells `"lapsed"`
  where they go out of force: when the branch is evaluated, or
  what followed the claim is.
- `"lapsed"` carries what its `"learnt"` did: the condition, how
  it came out, and the count of facts.
- Each `"learnt"` has one `"lapsed"`, and the two nest as brackets
  do. The one exception: a specialization that ends at its limit
  between the two.
- The interface's version stays 3. Nothing is told where none
  listens, and listening changes no step.

**What a host can now work out.** The facts in force at a thing
told are those of each `"learnt"` not yet answered by its
`"lapsed"`. Inside an instance's body, from `"instance"` to
`"done"`, they are the facts the instance `knows` and those learnt
in that body. What was in force around the call is not in force
inside: the kernel sets it aside there. The interface file says
so at `"lapsed"`.

`next/ext/trace.ts` prints it: "no longer in force, 1 fact: …".

### 10.2 Tests

`next/ext/standard/specialization-case.test.ts`: over every case
in the one form, each `"lapsed"` answers the newest `"learnt"` not
yet answered, with the same outcome and count; none is left open;
and each case learns something.

The tool stream's tests pass with the new thing told (27 of 27).

### 10.3 Asks

1. **Is the name "lapsed" accepted?** The other names in view:
   "ended", which the end of a specialization has; "forgot",
   which says more than is so.

**Ruled, 2026-12-11.** The maintainer set PR #518 to merge on
green with the name as built, and it merged. A merged PR is the
approval (`docs/book/process.md` §3), so "lapsed" stands.

### 10.4 Terms introduced

No terms introduced. "lapsed" is a value of the interface, asked
above.

### 10.5 Needs 8 and 9

An instance's body as it was left, and the function a
specialization made, stand for the tool stream's second
increment. They are not built here.

## 11. Built, 2026-12-11: the body an instance left, and the function made

Needs 8 and 9 of `docs/plans/trace-observer.md` §5.1, for the
second half of the tool stream's specialization view: the function
as written beside what the specializer left of it. The maintainer
sent both to the kernel stream on 2026-12-10, and on 2026-12-11
said to do them next.

### 11.1 What is built

Two fields on things the specializer already tells, in
`next/kernel/interface.ts` and `next/kernel/machine.ts`.

- **`left`, on "done" and on "again".** The body of the instance as
  it was left. It is an expression over the instance's unknowns.
  A call of an instance in it is a call of that instance's name.
  It is not yet written as a function's body: a value used twice
  is one value in it, where the function made binds it under a
  name. "again" carries what the first evaluation left. Where the
  instance is a loop split from the paths that end it
  (`docs/records/book-pass/conforming-type.md` §24), `left` is the
  loop.
- **`made`, on "ended".** The function the specialization made,
  where its outcome is "made". It is the value `specialize` gives.
  Any other outcome carries none.

To carry the function, an "ended" with the outcome "made" is now
told once the function is written out, and no longer just before.
Nothing is told between the two points, so the order of what is
told is as it was. The steps it tells are those the
specialization took, as before.

The interface's version stays 3: both are additions. Nothing is
told where none listens, and listening changes no step.

### 11.2 Tests

`next/ext/standard/specialization-case.test.ts`: over every case
in the one form, each "done" and "again" carries a body, there is
at least one for each instance made, the last thing told is an
"ended" with the outcome "made" that carries a function, and the
steps it tells are the steps the specialization took.

The tool stream's tests pass unchanged.

### 11.3 Asks

No asks. The form was the kernel stream's to choose
(`docs/plans/trace-observer.md` §5.1), and both needs were sent
and ruled. The interface file changes, so the pull request is the
maintainer's to merge.

### 11.4 Terms introduced

No terms introduced.

## 12. Proposed, 2026-12-11: a pause, what is open at it, and an expression evaluated there

Needs 5 to 7 of `docs/plans/trace-observer.md` §5.1, for the tool
stream's live session (T4) and for evaluating at a pause (T5).
§6 left them for a proposal of their own. Nothing of this section
is built.

### 12.1 What the kernel does today

- A call of `evaluate`, `advance` or `fill` may take a slice. When
  the slice is spent the machine keeps its stack as it stands, the
  call returns "paused", and `advance` goes on. Nothing says where
  it stopped.
- The machine pauses only between two steps of an evaluation that
  is not made from inside another and is not ahead of what is
  done. A function being specialized is evaluated ahead, so
  nothing pauses inside a specialization: the host's own stack
  holds it. Read off `runStack` of `next/kernel/machine.ts`.
- An observer is called while the evaluation stands still, and
  returns nothing. It may read values. It may not evaluate,
  advance or fill.
- While a host listens the machine keeps each call open, with the
  function and what it was handed (§2.3). Each open call has a
  scope, which holds its parameters and the names of the blocks
  around it.
- The reference kernel has no slices.

### 12.2 Need 5: a pause at a thing told

**Proposed.** The observer may answer `"pause"`. The kernel then
stops at the first point it can, as a spent slice does: the call
returns "paused", and `advance` goes on from there.

- **Where it stops.** In a plain run the first point is before
  the next step, so the thing told is the last thing told before
  the pause, or nearly: a step may tell more than one thing. The
  result of the call carries how many things were told after the
  one that asked. A host that records has them all in order.
- **Inside a specialization it does not stop.** The pause takes
  effect when the specialization is over. The same holds for any
  evaluation ahead of what is done, and one made from inside
  another. To stop there the machine would have to keep the
  specializer's own work as a stack it can lay down, which it
  does not do.
- **The reference kernel** ignores the answer, as it ignores a
  slice.

**The other way, not proposed.** The evaluation already stands
still while the observer is called. A host could do its looking
from inside the call, and never return until the person steps.
That works inside a specialization too. But a page cannot wait
inside a call: it has to return to draw and to hear a key. The
tool stream's page is one file opened from disk, where the means
of waiting in a second thread are not to be had.

### 12.3 Need 6: what is open

**Proposed.** One call that only reads, `Kernel.open()`. It gives
the calls open, innermost first. For each: the function, the call
as written with its place, what it was handed, and the names in
its scope with their values, each as it stands. Reading does not
evaluate: a name not yet evaluated is told as an expression.

- It answers at a pause, and inside a call of the observer. So a
  host can read what is open at a thing told inside a
  specialization too, though it cannot pause there.
- At a pause the part about to be evaluated is given with it.
- Names: the parameters of each open call, and the names bound in
  the blocks its body is written in, up to the module. A module's
  names are many; they are given on request, by one flag.
- It gives nothing where no host listened when the calls were
  opened, since a call that is the value of its caller's body is
  then not kept (§2.3).

### 12.4 Need 7: an expression evaluated in the scope of a pause

**Proposed.** `Kernel.evaluate` takes one more limit: `within`,
the number of an open call as `Kernel.open()` lists them. The
expression's names are then read in that call's scope. It is
allowed only with `speculative`, so nothing is performed and
nothing of it stays, and only at a pause.

- The host hands an expression, not a text. Reading a text into
  an expression is the language's work, above the kernel.
- A value the paused run has not evaluated yet, and that the
  expression needs, is evaluated for the expression and not kept
  for the run. So the run goes on afterwards in the same steps.
  This is the one part with a cost to build: today a value is
  evaluated once and kept.
- Not inside a call of the observer: the interface says an
  observer may not evaluate, and that stays so.

### 12.5 What it costs

Without an observer: nothing. With one that never answers
`"pause"`: nothing more than today. The steps of a run are the
same paused or not.

### 12.6 Test conditions

1. A pinned program, paused at a pinned thing told and advanced
   to its end, prints what a plain run prints, in the same steps.
2. At that pause, `open()` gives the pinned calls and the pinned
   values of the pinned names.
3. An expression evaluated there gives the pinned value, performs
   nothing, and the run then ends in the same steps as in 1.
4. A pause asked inside a specialization takes effect after its
   "ended", and the result says how many things were told since.
5. Inside a call of the observer, `open()` gives the calls open
   at that thing told.

### 12.7 Asks

1. **Need 5 as an answer of the observer, stopping as a slice
   does** (§12.2). Recommended: yes.
2. **No pause inside a specialization** (§12.2). Recommended: yes
   for now. The tool stream reads a recording there, and
   `open()` answers inside the observer's call.
3. **Need 6 as one reading call, valid at a pause and inside the
   observer's call** (§12.3). Recommended: yes.
4. **Need 7 as a limit of `evaluate`, speculative only, at a
   pause only, with what it evaluates not kept for the run**
   (§12.4). Recommended: yes.
5. **Built in two pull requests: needs 5 and 6, then need 7.**
   Recommended: yes. T4 needs the first, T5 the second.
6. **Does the interface's version go to 4?** The observer's type
   changes from giving nothing to giving nothing or `"pause"`. A
   host written for 3 still fits. Recommended: stay at 3.

### 12.8 Terms introduced

No terms introduced. `"pause"`, `open` and `within` are names of
the interface, asked above.

### 12.9 Ruled, 2026-12-11

All six asks of §12.7 are confirmed as recommended. The pause is
an answer of the observer and stops as a slice does. There is no
pause inside a specialization. `open()` is one reading call,
valid at a pause and inside the observer's call. `evaluate` takes
`within`, speculative only, at a pause only, and keeps nothing
for the run. Needs 5 and 6 are built in one pull request and need
7 in the next. The interface's version stays at 3.

## 13. Built, 2026-12-11: a pause the observer asks for, and what is open

Needs 5 and 6, as ruled in §12.9. Need 7 is not built.

### 13.1 The pause

- The observer may answer `"pause"`. The machine then stops at the
  point where a spent slice would stop it. The call returns
  "paused", and `advance` goes on.
- The result carries `toldSince`: how many things were told after
  the one that asked. In a plain run it is 0 in the test's
  program.
- A pause asked inside a specialization takes effect when the
  specialization is over. The same holds for any evaluation ahead
  of what is done, and one made from inside another.
- A pause asked in a call that ends before a point where it could
  stop is dropped. The next call does not inherit it.
- A speculative evaluation is ahead throughout, so it never
  pauses.
- The reference kernel ignores the answer.

### 13.2 What is open

`Kernel.open(how?)` gives `calls`, innermost first. Each has
`function`, `call`, `at`, `given` and `names`.

- **Where it answers.** At a pause, and inside a call of the
  observer. Anywhere else it gives no calls.
- **At a pause** it also gives `part` and `at`: the call about to
  be begun where the pause stands just before one, and else the
  expression whose evaluation was begun last. That call is listed
  among the open calls.
- **Inside a call of the observer**, a call just told is not yet
  listed: it is listed once its body is begun.
- **Names.** The parameters first, then the names of the blocks
  open in the call's body where the evaluation now is. Each value
  is as it stands: one not yet evaluated is the expression
  written. A name hidden by a nearer one is left out.
- **The flag `all`** gives the names of the scopes around the
  call too. §12.3 said "a module's names". The machine does not
  mark a scope as a module's, so the flag gives every scope
  around the call, a module's among them.
- **Which calls.** Those of the evaluation that was paused. Work
  a block left going, or a part split off to wait for a late
  answer, is another evaluation: its calls are not listed with
  it.
- **A function opened ahead** (inside a specialization) is listed
  with what it was given. It has no scope of its own there, so
  its names are its parameters only.
- Nothing is listed where no host listened when the call was
  made (§2.3).

### 13.3 What it costs

Without an observer: one test in `evaluate` and one where a stack
is begun, and nothing kept. The steps of every pinned program are
the same. With an observer, each call told keeps one record on
the frame it already kept.

### 13.4 Tests

`next/kernel/kernel.test.ts`, three tests, each seen to fail with
its part taken out:

1. Conditions 1 and 2 of §12.6: a program paused at the third
   call told, and advanced to its end, gives the same value, and
   the steps of the two calls are the steps of a plain run. At
   the pause `open()` gives the three calls with their places,
   names and values, and `all` adds the name of the block around.
2. Condition 5: inside the observer's call, at each conditional
   decided, `open()` gives the calls open then.
3. Condition 4: a pause asked at a specialization's "begun" takes
   effect after its "ended", and `toldSince` counts what was told
   between.

Condition 3 is need 7's.

### 13.5 Found while building, for need 7

An expression given as a name's value at a pause may hold values
the paused run has not evaluated. Evaluating it, even with
`speculative`, evaluates them and keeps them: the run then goes
on in fewer steps. The test reads such values after the run is
over. Need 7 has to evaluate them for the expression only, as
§12.4 says.

### 13.6 Asks

1. **The count is named `toldSince`**, on `Result` and `Advance`.
   §12.2 said the result carries the count and gave it no name.
   Recommended: yes.
2. **The flag is named `all`, and gives every scope around the
   call** (§13.2). Recommended: yes.
3. **A call just told is listed once its body is begun**, so the
   observer told of a call does not yet see it in `open()`
   (§13.2). Recommended: accept. The observer has the call in
   hand.
4. **Only the paused evaluation's calls are listed** (§13.2).
   Recommended: accept until a program shows the need.

### 13.7 Terms introduced

No terms introduced. `toldSince` and `all` are names of the
interface, asked above.

### 13.8 Ruled, 2026-12-11

All four asks of §13.6 are confirmed as recommended. The count
is named `toldSince`. The flag is named `all` and gives every
scope around the call. A call just told is listed once its body
is begun. Only the paused evaluation's calls are listed.

## 14. Built, 2026-12-11: an expression evaluated in the scope of a pause

Need 7, as ruled in §12.9.

### 14.1 What is built

`Kernel.evaluate(expression, { speculative: true, within: n })`.
`n` is the number of an open call as `Kernel.open()` lists them,
0 the innermost.

- **Names.** The expression's names are read where the paused
  evaluation is within that call: the scope `open()` takes the
  call's names from.
- **Parameters.** The host does not hold a function's parameters.
  So a symbol spelled as a parameter's name is what the parameter
  was given. A block's name spelled the same is hidden by it, as
  in `open()`.
- **Nothing is kept.** A value of the paused run that the
  expression needed is evaluated, and put back as it was when the
  call is over. So is a binding's remembered value. The run goes
  on in the steps it would have taken.
- **Nothing is performed.** It is a speculative evaluation: an
  effect stays in what is left.
- **Refused** with an `InterfaceError`: `within` without
  `speculative`; `within` where nothing is paused, inside the
  observer's call among them; a number that names no open call.
  The reference kernel never pauses, and refuses every `within`.

### 14.2 A case to know

The innermost call at a pause may be about to be begun. Its
body's blocks are then not open, and a name one of them binds
comes to a refutation, as a name not bound does anywhere.

### 14.3 Test

`next/kernel/kernel.test.ts`, "an expression evaluated in the
scope of a pause…": condition 3 of §12.6. At the pause of §13.4
it reads a parameter, a sum of two and a block's name in each of
the three open calls, holds that an effect is not performed, and
that the run then ends in the steps of a plain run. It holds each
refusal. With the putting back taken out, the run ends in 33
steps for 35 and the test fails.

### 14.4 Asks

1. **A symbol spelled as a parameter's name reads the parameter**
   (§14.1). §12.4 did not say how a host names a parameter.
   Recommended: yes.

### 14.5 Terms introduced

No terms introduced.

### 14.6 Ruled, 2026-12-12

The ask of §14.4 is confirmed as recommended. A symbol spelled
as a parameter's name reads that parameter.
