# The bound of capabilities as a claim: a proposal

> **Status: ruled** — written 2026-12-02 by the review session
> for chunk K18 (the bound of capabilities as a claim) of
> `docs/plans/book-pass.md`, after the maintainer's notes of the same
> day. The maintainer took all seven asks of §7 as recommended, the
> same day, on PR #370; the rulings are recorded in the plan's §7.
> The build follows this text; what it found is §8.
>
> **Reader**: the maintainer ruling on §7. Assumed known: the
> decision "What code may do is bounded by the capabilities it is
> given, and that bound is a claim" of
> `docs/plans/book-pass-inventory.md`, and
> `docs/records/book-pass/part-2-audit.md`.

## 1. What is settled

From the maintainer, 2026-12-02.

- The bound means *holds*: which capabilities a function's value
  has in it. What it is handed as an argument it does not hold.
- A bound is by part: `output.write`, not only `output`.
- *Performs* is no claim. It is a control: a narrowed capability
  handed in place of the whole one.
- A claim of a bound is evaluated through the calls a function
  makes, by partial evaluation.

The 39 cases of the corpus that name the decision speak the same
way: "holds no capability, so it is pure"; a bound refuted because a
branch "reaches the output capability"; a parameter bound refuted
"at the call".

## 2. What "holds" is asked of

The maintainer's question: if a bound is evaluated by partial
evaluation, is there any need to show what another module's function
holds? Is the claim not just evaluated through the calls?

It is, and that settles more than the one question.

A function as written names more than it uses. `f(x) =>
text.upper(x)` names the module `text`, and by the name reaches every
function of it. Asked of the function as written, "what does `f`
hold" would be everything any function of `text` holds. That is no
use.

Evaluated ahead with its parameters unknown, the same function is
left with what its calls come to: the body of `upper`, and nothing
else of `text`. So the question is asked of *what evaluating the
function ahead leaves*. That is what the kernel's `specialize` gives.

On the kernel as it is, with no change:

| Function | Holds, as written | Holds, evaluated ahead |
|---|---|---|
| `sq(x) => x * x` | nothing | nothing |
| `log(x) => output.write(x)` | `output.write` | `output.write` |
| `quiet(x) => if false then output.write(x) else x` | `output.write` | nothing |
| `send(x) => if x == 9 then net.post(x) else x` | `net.post` | `net.post` |
| `apply(f, x) => f(x)` | nothing | nothing |

Each line was run: the description of the function, and of what
`specialize` makes of it, read for the parts of capabilities in it.

So there is one question, and a phase decides what it is asked of. A
check asks it with the program's inputs unknown. A later phase that
knows more leaves less, and the answer can only shrink.

## 3. The design proposed

### 3.1 No new mechanism

The kernel already has both halves. `specialize(f, budget)` gives
what evaluating `f` ahead leaves. `describe(right, g)` gives a
description, in which a part of a capability is the form
`capability`, with the capability's name and the part's.

What a function holds is the set of those forms in the description
of what is left. Two functions written in Allegretto, in a text of
the extensions' library:

```
held(right, f, budget)             // the parts of capabilities f holds:
                                   //   [{capability: "output", part: "write"}, ...]
within(right, f, allowed, budget)  // true where every part held is among `allowed`
```

A bound is then an ordinary claim, decided by the kernel as any
claim is, with its outcome recorded:

```
claim(bounds.within(right, sq, [], 10000))                 // sq is pure
claim(bounds.within(right, log, [{capability: "output", part: "write"}], 10000))   // log may write
```

Where `specialize` answers that it reached its limit, `held` gives a
failure and the claim is undecided, not true.

### 3.2 Other modules' functions

Nothing of another module needs showing to the program. The
evaluation goes through a call into another module's function as it
goes through any call. What is described afterwards is what is left,
read with the inspection right, to which no part is opaque.

A call that stays a call is the one case to state. Evaluating ahead
does not open again a function it is already opening, and leaves the
call. The function called is then a value in what is left, and is
read as any value is: its own body is in the description.

### 3.3 Who may ask: the right, handed by the check

Reading what any function holds needs the inspection right. The
maintainer's suggestion is a function of the launcher, since the
check needs that right over all code and runs in a check phase.

Three difficulties with host code of the launcher doing the reading:

- *Who decides.* The decision says the kernel decides the claim
  "like any other", and "Only the kernel records the outcome of a
  claim". A launcher that checks bounds itself makes a second way of
  deciding, beside claims, with no strength recorded: the parallel
  machinery the vision's §2 warns of.
- *One launcher, one meaning.* The terminal and the browser each
  have a launcher. A bound would mean what each one's code says.
- *Host code cannot do it.* A primitive's host code is handed values
  it cannot evaluate or describe.

What the suggestion is right about is kept: the right comes from the
launcher, and the reading happens in a check. The check's
configuration hands the inspection right, a value, to the module
that states bounds, as it hands any input. The functions of §3.1 are
ordinary Allegretto, evaluated by the kernel. In a phase that is not
handed the right, a bound is not decided again: its outcome was
recorded by the check.

So the launcher's part is one line of configuration, and nothing is
added to the kernel.

### 3.4 By part

The description already says which part: the form `capability` holds
both names. `allowed` lists parts. A whole capability in a bound is
all its parts, which the library can say from the capability's
definition when the standard language defines one.

### 3.5 What a function is handed

`apply(f, x) => f(x)` holds nothing. What it does is what its
argument holds, and that is bounded where the argument is given: a
bound on a parameter is a claim at each call, about the value handed
there. The corpus's cases ask for exactly that ("refuted at the
call"). It is the same `within`, asked of the argument.

### 3.6 Variants of a capability

The maintainer's note: variants will matter. A phase may be given
another variant of a capability, and a variant may carry a control,
about which a claim can be made.

Two things in this design are chosen so as not to close that off.

- *A bound names a capability and a part, not an implementation.*
  The terminal's `output.write` and the browser's are one name. A
  check's variant, which names an effect and cannot perform it, is
  the same name again. So a bound decided in a check holds of the
  run.
- *A variant with a control is a function written around the
  capability.* A log that appends to one file is a function that
  holds `files.write`. To this design it holds `files.write`, and a
  bound cannot yet say "only the narrowed log". For that, a bound
  would name a value and stop there, not looking inside it. That is
  a small addition to `held`, and it wants a use case first.

Not built here, then, and not shut out.

## 4. What it costs

A claim of a bound evaluates its function ahead once, in the check.
That is work a check already does for a function it reaches. The
budget is the claim's own.

## 5. What is not in this chunk

- The notation. `effects output` and the type slot `f: pure` are the
  standard language's, and lower to these claims: milestone 5.
- A whole capability named in a bound, until a capability's
  definition exists in the new tree.
- A bound that names a variant (§3.6).
- The launcher's line that hands the right in a check: the
  acceptance stream's.

## 6. How it is known to be right

- The table of §2 as tests, on both kernels, and the cases of the
  corpus that can be said without the notation: a pure function; one
  that writes; one bound to write that also posts; a branch that
  cannot be decided; a call through another module; a function that
  calls itself; a parameter bounded at the call; a limit reached.
- Fault probes on a copy of the tree.
- No kernel file changes, so no step count changes.

## 7. Asks

Each is recommended as §3 writes it.

1. **What "holds" is asked of**: what evaluating the function ahead
   leaves, with its parameters unknown (§2).
2. **No new mechanism**: two functions in Allegretto over
   `specialize` and `describe` (§3.1), and a bound is a claim.
3. **The right is handed by the check's configuration** to the
   module that states bounds; no host code of a launcher reads a
   function (§3.3).
4. **By part**, a whole capability later (§3.4).
5. **A parameter's bound is a claim at the call** (§3.5).
6. **Variants are not closed off and not built** (§3.6).
7. **A limit reached leaves the claim undecided.**

## 8. As built

Added 2026-12-02 with the build, `next/ext/lib/bounds.alg` and
`next/ext/bounds.test.ts`.

- §3.2 said a function a call stays a call of is read "as any value
  is". On the machine that function has itself been evaluated ahead,
  and the answer is exact. On the reference kernel it is as written,
  and as written `output.write` reads the whole of `output`: every
  part of it is held. The reference holds more, never less.
- A part of a capability handed by itself is a function that holds
  that part: `held(right, output.write, n)` is that one part.
- `held` gives each part as `{capability, part}`, two texts.
