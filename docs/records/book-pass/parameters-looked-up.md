# A parameter looked up where it is used — design, trial and measure

> **Status: ruled 2026-12-06 (§7.1): the change is kept.** Written 2026-12-06 by the review session, at the
> maintainer's word of 2026-12-05 on pull request #447: "Go ahead with
> design and trial on 3." Item 3 is that of
> `docs/records/book-pass/one-evaluation-proposal.md` §25.5 and §25.6.
>
> **Reader**: the maintainer, who rules §7, and the acceptance stream,
> whose programs the kernel runs.

## 1. The outcome

In a run, the kernel no longer puts a call's arguments into the
function's body. It evaluates the body as written. The call's scope
holds what each parameter was given, and a parameter is looked up when
it is evaluated.

Reading the speed test's text takes 21% to 27% less time by the
measure taken turn about (§5), and 14% to 24% by a later batch (§6). No count of
steps and no depth changes. The whole suite passes: 1,561 tests,
1,552 pass, 9 to-do, where main has 1,554, 1,545 and 9. The seven
more are the four new tests; three of them run on both kernels.

The engine specialized over Allegretto's whole grammar reads the text
in 7.6 to 8.1 seconds on the machine of this measure, where it took
10.4. The plan's bar is 10 seconds
(`docs/records/book-pass/one-evaluation-proposal.md` §23.2).

## 2. What was done before, and what it cost

A call of a composed function was evaluated by making a copy of the
body with each parameter replaced by its argument (`substitute` in
`next/kernel/core.ts`), and evaluating the copy. Pull request #447
left the branches of a choice out of the copy until one is taken.

The cost was measured in §24 and §25 of the proposal. Every call
walked its body and made new parts for all of it that a parameter
reaches, whether or not the run then evaluated those parts. The parts
made were garbage after the call. `substitute` took about 16% of the
time and collecting garbage about 18%.

## 3. The design

### 3.1 The scope of a call

A scope (`ScopeV` in `next/kernel/values.ts`) gains what the
parameters of a call were given: `params`, a map from parameter to
value. The scope made for a call holds its own. A scope made inside
that call, a block's, takes its parent's. So any scope answers for the
parameters of the nearest call around it in one lookup.

At a run, a call makes one such scope and evaluates the function's
body in it, as written. Nothing is copied.

### 3.2 Where a parameter is looked up

- **Evaluated.** `evaluate` in `next/kernel/machine.ts`, given a
  parameter, takes what the scope holds for it. This happens before
  the depth is counted, so depth is what it was when the argument
  stood in the body.
- **Handed on.** `later` makes an argument, an entry or a branch wait.
  Given a bare parameter it returns what the call was given: the same
  waiting value, evaluated once whoever needs it.
- **The one-step rule.** An argument that is one step of work on known
  values is evaluated at the call. `oneStep` now reads a parameter
  through the scope, so a loop's counter is still worked out at each
  turn.

A parameter that no call around it was given stays what it was: an
unknown.

### 3.3 A function written in the body

A function written in a body may use the body's parameters, and may
outlive the call: it is returned, or kept in a structure. So it cannot
look them up later. When such a function is evaluated or handed on, the
call's arguments are put into it, by `substitute`, once for each call
(`capturedIn` in `next/kernel/core.ts`; the result is kept on the
call's scope). A function is then a closed value, as before.

It follows that a body only ever holds parameters of the nearest call:
any outer call's were put in when the function was made. This is why
one lookup is enough and no chain of calls is searched.

### 3.4 A function's own parameters

`substitute` now leaves a function alone when one of that function's
own parameters is among those being put in. Before, this could not
arise. Now it does: a function handed to itself as an argument is
evaluated inside its own call, where the scope holds its own
parameters. Without the rule `(f => f(f))(f => f(f))` did not stop at
its step budget. The rule is right in any case: a function's
parameters are its own.

### 3.5 Ahead of a run, and specializing

This follows the ruling of 2026-12-05: lazy at a run, eager at a
specialization. Ahead of a run and in `specialize`, a call still puts
its arguments in at once. What is evaluated there is also looked
into, part by part, by the rules that learn from it, and those rules
read expressions that stand by themselves.

Two places join the two ways:

- An expression written in a run and evaluated later ahead of a run,
  or by `specialize`, has the arguments put in first (`evaluate` and
  `later`).
- A structure already built is read as it stands and is never built
  again. Where one holds a parameter, the arguments are put into it.
  A function made by `specialize` holds such structures.

### 3.6 What a call keeps alive

A call's scope does not point at its caller's call. Its parent is the
parent of the caller's own call. So a chain of calls is not a chain of
scopes.

A value that waits holds the scope it was written in. Once it is
known, in a run, it lets go of that scope. Otherwise each turn of a
loop would hold the turn before it through its argument.

## 4. What is not changed

- The reference kernel (`next/kernel/kernel.ts`) still puts arguments
  in. The two kernels answer alike on every test that runs on both.
- The steps counted, the depth, and every observation a host is told.
- Module functions: a module's instance is still made by putting its
  arguments in, once for each distinct set.
- `substitute` and `Deferred` stay. `substitute` is used ahead of a
  run, in `specialize`, for modules and for functions written in a
  body. Leaving a branch for later (`Deferred`, pull request #447) is
  now reached by no path of a run. Ask 2 of §7 is about it.

## 5. The measure

The speed test's text (`next/ext/speed-text.txt`), read by the engine
and by the function `specialize` makes of it. Each number is the mean
of four runs, each in a fresh process, old and new taken turn about on
one machine. Times are milliseconds of reading alone.

| grammar | reader | steps | before | after | change |
| --- | --- | --- | --- | --- | --- |
| flat | engine | 2,022,485 | 7,001 | 5,188 | −26% |
| flat | function made | 1,128,714 | 5,002 | 3,974 | −21% |
| whole | engine | 3,413,673 | 11,950 | 9,246 | −23% |
| whole | function made | 1,948,302 | 10,408 | 7,560 | −27% |

Steps are the same before and after, in every run. Specializing took
the same time both ways (about 0.9 seconds flat, 4.6 whole): it does
not use the new way.

Memory in use after reading, in megabytes, mean of four:

| grammar | reader | before | after |
| --- | --- | --- | --- |
| flat | engine | 311 | 347 |
| flat | function made | 391 | 320 |
| whole | engine | 533 | 627 |
| whole | function made | 712 | 618 |

The engine holds more and the function made holds less. These were
taken before a known value let go of its scope (§3.6); §6 says what
was measured after.

The measure was made with a switch in the machine that chose the old
way or the new. The switch is removed: kernel code holds no such
switch.

## 6. What the trial found on the way

Three faults showed in the trial, each caught by the suite, and each
now part of the design:

1. Four tests of `specialize` failed: a function made answered with an
   expression. A structure already built held a parameter that nothing
   looked up (§3.5, second point).
2. One test of the launcher did not end: a function handed to itself
   (§3.4).
3. Before either, the kernel's own 550 tests passed at the first run.

One thing is known and not mended. A run that ends waiting, on a cell
not yet filled, leaves an expression. A part of it that waits may hold
a parameter as written, with its scope beside it. It is evaluated
rightly when the answer arrives. A host that prints it sees the
parameter's name where it saw the argument before. No test reads such
a part.

After the switch was removed and a known value was made to let go of
its scope, the whole suite was run again (§1) and the new way timed
again, four fresh runs each. The old way could no longer be run
beside it, so these times are not taken turn about with it.

| grammar | reader | time, ms | memory, MB |
| --- | --- | --- | --- |
| flat | engine | 5,350 | 278 |
| flat | function made | 4,056 | 319 |
| whole | engine | 10,280 | 528 |
| whole | function made | 8,057 | 605 |

Memory is now below the old way for every reader. The times are 2%
to 11% above the first batch of the new way. Runs on this machine
differ by that much from one batch to the next, and letting go of a
scope is one more write for each value. Which of the two it is was
not separated. Against the old way of §5 the gain is 14% to 24% by
these numbers and 21% to 27% by those of §5.

## 7. Asks

1. **Keep the change.** Recommended. It gains about a fifth to a
   quarter on reading (§5, §6),
   changes no count, and the suite passes. It brings the specialized
   engine under the plan's bar on the machine of this measure.
2. **Remove the leaving of branches (`Deferred`), now unreached in a
   run.** Recommended, in a pull request of its own. It was built by
   pull request #447 and the ruling of 2026-12-05 kept it. Nothing in
   a run reaches it now. Removing it removes its test in
   `next/kernel/core.test.ts`, which is why it is asked and not done.
3. **Next: ship the specialized engine**, as ruled in §25.6 of the
   proposal. No change to that ruling is asked. The remaining time is
   spread as §24 found: collecting garbage, tying names, and the
   evaluator's own step. Each call now makes one scope and one map;
   tying an argument's names is the next cost that is paid at every
   call and could be paid once for each expression, because a body is
   no longer copied. That is not proposed here.

### 7.1 Ruled, 2026-12-06

The maintainer: "Keep the change and remove the previous branch
deferral in a separate PR."

1. The change is kept.
2. The leaving of branches is removed in a pull request of its own,
   its test with it.
3. Shipping the specialized engine follows, as ruled before.

Item 2 is done (2026-12-06): `Deferred`, `putIn` and the `lazily` way
of `substitute` are removed, and the test "asked to, the arguments
are not put into the branches of a choice, and are put in when a
branch is taken" with them. The last point of §4 no longer holds of
`Deferred`.

## 8. Tests

- `next/kernel/core.test.ts`: a function's own parameters are never
  put into it.
- `next/kernel/kernel.test.ts`: a function handed to itself keeps its
  parameters; a function made in a call holds what that call was
  given; a parameter handed on, bound in a block or written as an
  entry is what the call was given.

Each was run with its mend off and seen to fail. With the rule of
§3.4 off, the test of a function handed to itself does not end, and
the test of `substitute` fails. With functions not closed over the
call (§3.3), the test of a function made in a call fails. With a bare
parameter not looked up where it is handed on, the last three fail.
