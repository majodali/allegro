# K16: what the specializer does today

> **Record.** Reader: RD-2 (the owner returning after a gap). Form:
> W-008 (reports map their deliverables). Subject: the diagnosis that
> opens chunk K16 (partial evaluation and specialization that end on
> real programs) of `docs/plans/book-pass.md`, 2026-12-07. Author: the
> review session. It states where `specialize` fails, on the smallest
> programs found, before any design.

## Asks

1. **Review the failing cases** in `next/ext/specialize.test.ts`, and
   say which, if any, deserve a deeper look before the design.
2. **Confirm the two faults as the scope of the design.** Fault 1: a
   call to a function being opened is never opened. Fault 2: what is
   left of an argument is evaluated again at each use.
3. **Confirm the thresholds as placeholders.** Each to-do test needs a
   number to fail against. The numbers there are chosen to fail today
   and pass under any design that mends the fault. They promise no
   speed.

## What is already covered

The scope is the one ruled on the proposal: specialization only, on
the machine kernel first, well-defined cases with near-term value. The
tests are marked to-do, so the suite stays green. Nothing in the
kernel has changed.

## What changed

### The measures

Three measures are taken of each case. The steps `specialize` takes.
The **parts left**: the forms in the description of the function made.
The steps a run of the function made takes, beside the original's.

### Fault 1 — a call to a function being opened is never opened

`next/kernel/machine.ts` keeps a list of the functions whose bodies it
is evaluating ahead. A call to one of them stays a call to the
original, whatever it is given. That is what makes the specializer
end. It also means a known argument of such a call is not used.

| Case | `specialize` | Parts left | A run: original → made |
|---|---|---|---|
| `x => power(x, 5)` | 8 steps | 46 | 70 → 60 |
| `x => run(prog, x)`, `prog` known | 6 steps | 109 | 110 → 104 |

The function made for `power` still tests the exponent and still
calls `power`. This is why the engine over a small grammar gains 7 to
22 per cent and no more: the grammar is the known argument of the
functions that call themselves.

### Fault 2 — what is left of an argument is evaluated again at each use

A call's arguments are evaluated, the function's body takes them in
place of its parameters, and the body is evaluated. Where an argument
is not known, what is left of it is an expression. It is evaluated
again at each place the parameter stands. By then the function that
left a call in it is no longer being opened, so the call is opened one
level further.

`skip` calls itself from one place. `blank` calls itself from three,
through `comment` and `line_end`.

| Uses of the value | `skip`: steps, parts | `blank`: steps, parts |
|---|---|---|
| none (the function alone) | 15, 91 | 37, 204 |
| one | 17, 94 | 39, 207 |
| two | 38, 120 | 687, 745 |
| three | 67, 145 | 195,178, 8,485 |

With one place the growth is a level a use. With three places the
levels multiply. A test of a byte uses its place twice, so a function
that tests the byte at the end of `blank` three times does not end in
2,000,000 steps.

This is the fault that stops the engine. The terminal that begins a
module in `next/ext/lib/flat.alg` is `first_column`, which tests the
byte after `blank` three times and calls itself. Alone it does not
end. Measured through the engine, budget 1,500,000 steps:

| Grammar | `specialize` |
|---|---|
| flat's rules up to `line` | ends, 10,000 to 25,000 steps each |
| a star of the rule `primary` | ends, 28,422 steps |
| a star of a line | ends, 1,020,911 steps |
| the terminal that begins a module, alone | does not end |
| the terminal that ends a line, alone | does not end |
| the rule `module` | does not end, also at 60,000,000 |

### The tests

`next/ext/specialize.test.ts`. Five tests hold what works today: the
specializer ends and the function made answers as the original. Six
are to-do and fail today:

| Test | Fault | Today |
|---|---|---|
| a power with a known exponent | 1 | a run 60 steps of 70 |
| a known program run on an unknown number | 1 | a run 104 steps of 110 |
| a value used four times stands once | 2 | 294 parts more than one use |
| `blank` used twice is left small | 2 | 5,867 parts, one use 623 |
| `blank` used three times ends | 2 | does not end in 100,000 steps |
| the terminal of the flat grammar ends | 2 | does not end in 100,000 steps |

Every test also requires that the function made answers as the
original on the case's arguments.

### Not here

No test runs the engine: the smallest engine case that does not end
is the terminal above, and the test holds it without the engine. The
whole grammar stays the measure of "done" and is a command, not a
test. Evaluation with unknowns outside `specialize` is not measured.

## Terms introduced

- **Parts left** — the number of forms in the description of a
  function the specializer made; a measure of its size.
