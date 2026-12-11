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
