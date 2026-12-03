# A function applied to a list of arguments — a kernel primitive proposed, and the kernel's other calls reviewed

> **Status: ruled (§7) and built (§8)** — written 2026-12-03 by the review session,
> at the maintainer's word of that day on pull request #392: a
> kernel primitive that makes a function call from arguments whose
> number is not fixed, and a review of which of the kernel's calls a
> program should reach.
>
> **Reader**: the maintainer, who rules §5, and the acceptance
> stream, whose kernel shares the list of primitives.

## 1. What is missing

The kernel's interface (`next/kernel/interface.ts`) has
`expression(fn, args)`: an application of a function to a list of
arguments, not yet evaluated. A host calls it. A program cannot: a
program writes `f(a, b)`, with the number of arguments fixed in the
text.

The standard language met this twice in
chunk N2b (the standard language's forms that have no pattern).

- An application is a form: `f(a, b)` was ruled to give
  ``applied(f, [a, b])``, so that what is applied can be a function
  or a type. `applied` cannot be written: it holds a list and has
  nothing to apply to it. The build gives `applied(f)(a, b)`.
- A sign is a method of its first operand's type. One function for
  every sign was ruled. The build has two, `operated_1` and
  `operated_2`, because a function takes a fixed number of
  arguments.

Tried on 2026-12-03: `build` refuses the description of an
application ("only the description of a function can be built"). A
program could build a function that takes the list and applies each
entry, and would build one at every application.

## 2. The proposal

**One kernel primitive, `apply(f, args)`, of two arguments.** `args`
is a structure. It gives what `f(args[0], …, args[n-1])` gives, for
the `n` entries of `args` that have no key.

- It is `expression(fn, args)` of the interface, reached by a
  program. Nothing new is evaluated: the application made is
  evaluated as one written in a text is.
- An entry of `args` is evaluated only where `f` needs it, as an
  argument is. So ``applied(`both, [a, b])`` keeps what `a && b`
  does.
- `f` given too few or too many refuses as it does today: "a
  function of 3 parameter(s) was given 2 argument(s)".
- Where `args` is not yet known the application waits, as any
  primitive does on an argument it needs.

**Why a list and not a primitive of any number of arguments.** The
maintainer's words were "a variable number of arguments". Every
primitive of the kernel has a fixed number
(`KERNEL_PRIMITIVES` of `next/kernel/values.ts` holds each with its
count), and so has every function. A primitive with no fixed number
would be the first, and the check that counts arguments would need
an exception for it. A list gives the same reach with what the
kernel has. The cost is the list: one step where it is written out.

**What the standard language's forms become.**

| Form | Chunk N2b | With `apply` |
|---|---|---|
| `f(a, b)` | `applied(f)(a, b)` | ``applied(f, [a, b])``, as first ruled |
| `a + b` | ``operated_2(`add, a, b)`` | ``applied(`add, [a, b])``: where what is applied is a symbol, the method of that name on the first argument's type |
| `-a` | ``operated_1(`neg, a)`` | ``applied(`neg, [a])`` |
| `a \|> f` | `applied(f)(a)` | `applied(f, [a])` |

One function of the standard module then stands behind every
application and every sign.

**What the specializer must do.** Open `apply(f, args)` where `f`
is known and `args` is a structure whose number of entries is
known, whatever is known of each entry. Without that, every
application of a program stays a call of `apply` in the function
made. This belongs with
B-208 (specialization and partial evaluation made one).

**Steps, expected and not measured.** An application costs one
step for the list and one for `apply` more than today's 6. A sign
loses nothing and gains the list.
Hand-written ideal: not written.

## 3. The kernel's other calls, reviewed

What the interface offers a host, and how a program reaches it.

| The interface's call | A program reaches it by | Proposed |
|---|---|---|
| `bits`, `symbol`, `structure` | a value written out; `symbol(text)`; a list or a record | nothing |
| `expression(fn, args)` | an application with its arguments written out | `apply`, §2 |
| `composedFunction`, `param` | `build(description, names)` | nothing: ruled |
| `cell`, `fill`, `filled`, `waiting`, `kept` | no way | nothing until a use case: ruled |
| `evaluate`, `advance` with limits | `attempt(x, steps)` | nothing |
| `kind`, `bitsOf`, `symbolName`, `entriesOf` | `kind`; `bits.length` and `bits.slice`; `spelling`; `count`, `key`, `p[i]` | nothing |
| `expressionOf`, `composedFunctionOf` | `describe` | nothing |
| `fieldsOf`, `field` | `carried(v, name, otherwise)`, one field by its name | nothing: no program has needed the list of a value's fields |
| `primitiveFunction` | no way | nothing: a primitive is the host's to hand over, and an effectful one is authority |
| `module`, `moduleOf`, keys | header lines of a text | nothing |
| `placeOf`, `originOf` | `d.at` of a description | nothing |
| `outcomeOf`, `reasonOf`, `restsOn`, claims | `attempt`, `is_failure`, the failure's entries | nothing here: B-214 (the kernel names a run the host ended) is the open part |
| `observe`, `withdraw`, `restore`, `claimKey`, `inspectionRight` | no way | nothing: these are the host's side of a build |

So one call is proposed, and the review finds no other a program
has asked for.

## 4. What this changes outside the kernel

- `next/kernel/values.ts` gains a row; both kernels take the list
  from it. The test that holds the list of names
  (`next/kernel/kernel.test.ts`) gains the name. The interface's
  types do not change, and its version is the maintainer's to rule.
- Allegretto binds the name: `next/ext/lib/meaning.alg`,
  `kernel_names`, and `next/ext/allegretto/forms.md`.
- A text that binds `apply` itself is not broken: a text's own
  binding of a name is read before the kernel's.
- The acceptance stream: whatever of its tree lists the kernel's
  primitives by name.

## 5. Asks

1. **The primitive `apply(f, args)`** (§2), taking a list in place
   of any number of arguments.
2. **Its name.** `apply` is also the name of a form of a
   description (``d.form == `apply``). Say if another is wanted.
3. **The standard language's forms go back to one function**
   (§2's table) once it is built: `applied(f, args)` for an
   application and for a sign, and `operated_1` and `operated_2`
   are taken out.
4. **No other call is added** (§3).
5. **Whether the interface's version changes** with a primitive
   added (§4).
6. **When.** Proposed: its own chunk in the kernel, before
   N2d (the standard language's forms that add a rule), so that chunk is written once.

## 6. Terms introduced

No terms introduced.

## 7. Rulings

The maintainer, 2026-12-03, on PR #393. All six asks confirmed.

- **Ask 2, the name, with a question: is the description's form
  of an application like this primitive? The two are to be
  aligned.** They are. A description of an application is
  ``{form: `apply, function, arguments}``: a function and a list of
  arguments. The primitive takes the same two, in that order, and
  its parameters are named for them: `apply(function, arguments)`.
  So ``build`` of a function whose body is that form, and the
  primitive handed the same two values, apply the same thing.
  The maintainer wants one representation for an expression and
  its description in time, so that two structures need not be kept
  in step. Filed:
  B-217 (one representation for an expression and its description).
- **Ask 5, the version.** The interface's version is one whole
  number, 2 today. It changes to 3 with the primitive. The
  maintainer noted that a version in two parts would let an
  addition change the lesser part only; that is not asked for now.

## 8. As built

Chunk K20 (a function applied to a list of arguments), 2026-12-03. The primitive is as §2 and §7 have it,
in both kernels; `next/kernel/apply.test.ts` holds each sentence of
§2 on both.

- The specializer needed no change: the application made is opened
  as one written out is.
- Steps, measured where §2 expected two more for an application: an
  application takes 4 more than `applied(f)(a, b)` took, and a sign
  5 more than `operated_2` took. The table is in
  `docs/plans/book-pass.md` §7.
- The bootstrap's emitter does not bind the name. No text it reads
  uses it.
