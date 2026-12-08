# Milestone 4's types: the functions the forms call

> **Status: ruled** (§7, §8; two points open by use case, §8) — written 2026-12-03 by the review session.
> It is the first output of the decision review for milestone 4's
> types, which the maintainer asked for on 2026-12-02 (PR #376, ask
> 3). It names the function each form of the standard language's
> notation calls, with what the function is handed.
> Chunk N2 (the forms milestone 4 needs) writes the forms against
> these names. The types extension, milestone 4, writes the
> functions.
>
> **Reader**: the maintainer ruling on §5. Assumed known: the scope
> document `docs/records/book-pass/standard-notation-scope.md`, and
> the chapters "Types as values" and "Reaching a member" of
> `docs/plans/book-pass-inventory.md`.
>
> **What it rests on**: the 653 cases due at milestone 4 in
> `next/corpus/cases.json`, the seventeen demos under `tests/` they
> pin, `docs/book/language-reference.md`, and the stand-in of
> chunk N1 (a reading that begins in a notation handed to it), read
> on 2026-12-03. No experiment was run. Nothing here is built.

## 1. The rule the list follows

"Every notation stands for an expression." A form of the standard
language gives a call of a function of the standard language's
module, as chunk N1's stand-in does. The notation decides nothing
about types: it hands the function the parts the user wrote.

Three consequences.

- A form names one function, whatever the types of its parts. The
  function finds the type. Where the type is known before the run,
  specialization opens the call, so the choice costs nothing then.
- A part is handed as it is written. The kernel evaluates an
  argument when it is needed, so a part that may not be needed is
  an argument like any other. Only a part that reads names the form
  binds is handed as a function, of those names. (Corrected at the
  ruling, §7: the proposal handed such a part as a function of no
  arguments, which nothing needs.)
- A name the user writes is handed as a symbol. Which member it
  names is the function's to find ("Members are keyed by symbol and
  conformance is membership").

## 2. The list

The left column is what the user writes. The middle is the call the
form gives. Names of functions are proposals; their arguments are
the substance.

### Values

| Form | Gives | Decision |
|---|---|---|
| `42`, `1.5`, `"a"`, `true` | `literal(`\``int, bits)`, and so for `float`, `text`, `bool` | In the standard language every value has a type |
| `[a, b]` | `array([a, b])` | The core types are built over bits |
| `{x: a, y: b}` | `object({x: a, y: b})` | the same |
| `x => e` with no annotation | `function(x => e)` | the same |
| `"hello {name}"` | `joined([literal(`\``text, "hello "), shown(name)])` | An operator is a method of its operand's type: `shown` asks the type for its text |
| `none` | no form: a name the module binds | |

### Operators and reaching a member

| Form | Gives | Decision |
|---|---|---|
| `a + b`, and each sign between two operands | `operated(`\``add, a, b)`: the sign's name, the operands | An operator is a method of its operand's type |
| `-a`, `!a` | `operated(`\``neg, a)`, `operated(`\``not, a)` | the same |
| `a && b`, `a \|\| b` | `both(a, b)`, `either(a, b)` | the right operand is an argument, and an argument is evaluated only where it is needed |
| `a == b`, `a != b` | `operated(`\``eq, a, b)`, and its negation | the same as `+` |
| `p.a` | `member(p, `\``a)` | Members are keyed by symbol; a private member is one whose key not all code holds |
| `p.a(x)` | `member(p, `\``a)(x)`: no form of its own | where `a` is a method, `member` gives it bound to `p`. So `b(p.a)` hands `b` a bound method |
| `p[i]` | `at(p, i)` | an array's entry, and a generic applied: `Array[Int]` is `at(Array, Int)`. Generics are memoized type constructors |

### Types written beside a value

| Form | Gives | Decision |
|---|---|---|
| `x: T = v` | `x = conforming(v, T)`: `v` where the claim that it conforms holds | A type check is a claim |
| `(x: T, y: U): R => e` | `function_of([T, U], R, (x, y) => returning(R, then(claim(conforms(x, T)), then(claim(conforms(y, U)), e))))` | A typed function claims its parameter types on entry and its return type on exit; the claims are part of the function's body |
| `v instanceof T` | `conforms(v, T)` | Types are values that constrain values |
| `A subtypeof B` | `subtype(A, B)` | the same |
| `~T` | `loose(T)` | Loose conformance for data, selected by anonymity |
| `F of v` | `field(`\``F, v)`: `type of v`, `error of v` | a field is read by the name its extension registered it under (K17 (metadata fields and their rules)) |

### Matching

| Form | Gives |
|---|---|
| `when v is P then e else f` | `matched(v, P', b => e', f)` |
| `when v` with several `is P then e` lines | the same, nested: each `else` is the next line. With no line left, `unmatched(v)` |
| `is P and c` | the pattern `guarded(P', b => c')` |

`P'` is the pattern as data, built by five functions: `exactly(e)`
for an expression, `any` for `_`, `bound(`\``n)` for a name,
`shaped({x: P, y: Q})` for `{x, y}`, and `made_by(T, [P, Q])`
for `T(a, b)`. `e'` is `e` with each name the pattern binds read
from `b`.

### Failure

| Form | Gives | Decision |
|---|---|---|
| `error "…"` | `raised(message)` | The standard language's handled failure is an exception, carried in a field the standard extension owns |

### Not forms

`Type.define`, `Interface.define`, `Refinement.define`, `private`,
`print`, and the methods (`map`, `filter`, `length`) are names and
members. The notation does nothing for them. They are the types
extension's own surface, and the next output of this review lists
them.

## 3. Three places the list is not obvious

**A name in a pattern.** The demos hold both of these:

```
b = when 10 is n then n + 5 else 0        // n is bound: 15
known = 42
r = when 42 is known then 1 else 0        // known is compared: 1
```

The same form binds a name no block binds and compares one a block
binds. A notation's form does not know which names are bound. Three
ways:

- (a) The form asks. The reader would hand a form the names bound
  where it is written. That is a new thing for a form to know.
- (b) The form is told. A name in a pattern always binds; a value
  to compare is written apart from it, for instance `is (known)`
  or `is == known`. One demo changes.
- (c) The meaning rules decide. The form gives `bound_or_exactly`
  and `meaning.alg` settles it, which knows the names. That puts a
  form of the standard language into Allegretto's meaning rules.

Recommended: (b). It is the only one where a pattern reads the same
whatever is around it. A binding added far above a `when` cannot
then change what the `when` does.

**One function for every sign.** `operated(`\``add, a, b)` in place
of a function for each sign. A notation that adds a sign then adds
no function: it names a member. The cost is one lookup, which
specialization removes where the type is known. Chunk N1's stand-in
has a function for each sign; N2 would replace it.

**`p[i]` and `Array[Int]` are one form.** The grammar cannot tell
them apart, so one function serves both and goes by what `p` is.

## 4. What this leaves open

- What `literal` writes and where: the field the type is carried in,
  its rule under each primitive. That is the next output, with the
  functions of "Not forms".
- Whether `function(x => e)` is needed, or a function with no
  annotation carries its type by another road. A call for every
  `=>` in a program is a cost to measure.
- Steps: chunk N1 found a reading in a handed notation takes about
  three times the steps. Every form here adds a call. Chunk N2
  measures each program against its Allegretto equivalent.
  Hand-written ideal: not written.
- B-208 (specialization and partial evaluation made one) is due at
  the start of milestone 4. This list leans on it wherever it says
  "specialization opens the call".

## 5. Asks

1. **The rule of §1**: a form names one function and hands it the
   parts; the notation decides nothing about types.
2. **The list of §2**, as the names and arguments chunk N2 writes
   the forms against. Names may change at the ruling.
3. **A name in a pattern always binds** (§3, (b)), with a value to
   compare written apart. Which spelling is asked when N2 builds
   `when`.
4. **One function for every sign** (§3), in place of one per sign.

## 6. Terms introduced

- **seam**: the names and arguments of the functions the notation's
  forms call; what chunk N2 and the types extension both write
  against.

## 7. Rulings

The maintainer, 2026-12-03, on PR #379.

1. **The rule of §1: agreed.**
2. **The list of §2: agreed for most, with two changes made above
   and the rest open to discussion.**
   - `a && b` gives `both(a, b)`. No function is written around
     `b`: the kernel evaluates an argument when it is needed. The
     review session checked it: `both(false, refuse("…"))` gives
     false and refuses nothing. The same holds for the last part of
     `matched`.
   - `member(p, a)` gives a method bound to `p`, so `b(p.a)` hands
     `b` a bound method.
3. **A name in a pattern: ruled as a mechanism, §8.** The three
   ways of §3 are all set aside. `when` waits on the two points §8
   leaves open.
4. **One function for every sign: agreed.**
5. **The term *seam*: ratified.**

## 8. Names a form binds or reads

The maintainer, 2026-12-03, in the session, after §7. This replaces
the three ways of §3.

A form is not handed the names bound where it is written: a binding
may come later in the block or in a block around it. A form says
instead what it wants of a name, and the meaning rules
(`next/ext/lib/meaning.alg`) answer when the scope has been read.

**Ruled.**

1. A notation has functions that say what a form wants of a name:
   one that binds a name to an expression in the scope, one that
   reads a name and gives a finding where nothing binds it, and one
   that reads a name where something binds it and binds it
   otherwise. Each gives a node of the tree. The meaning rules
   resolve the nodes. Nothing is done to a scope while a text is
   parsed: the engine is Allegretto with no effects, and the reader
   holds readings it later drops.
2. For the third function, the kernel's names and the namespaces
   `int`, `float`, `text` and `bits` do not count as bound. They are
   not bound to typed values. Modules will give typed versions, and
   a text that needs one imports it.
3. A name is bound inside its own definition, with no exception.
   Whether a construction that reads itself is sound is for the
   program to settle, not the parse. The kernel does this today:
   `ones = [1, ones]` runs and `ones[1][1][0]` gives 1, while
   `n = n + 1` is refuted as "a value that needs itself to be
   known" (run 2026-12-03). So `n = when v is n then …` compares
   `v` with the `n` being defined.
4. A name written twice in one pattern is one binding and one node,
   whether or not something binds it elsewhere. `{x: n, y: n}`
   holds where both places agree. `matched` compares them with the
   type's own equality, through `operated`, so a pattern and `==`
   never disagree.
5. The first function used twice for one name in one scope stays a
   finding, as a name bound twice in a block is today.
6. That a binding added far away turns a pattern that binds into
   one that compares is a risk the user owns. A warning may be
   added for some cases. Every use of the third function is to be
   examined as it is written.
7. No function for a program to make or fill a missing value's
   place is added. The nodes do that work here.
8. The word "cell" keeps the meaning it has everywhere else: a place
   in an expression for a value that is missing and filled later.
   It is not a word for the use of a name.

**Ruled next, the same day.**

9. A form learns which of its names turned out bound through
   `use_bindings(symbols, (bound, unbound) => …)`. It gives a node
   holding the symbols and the function. When the scope has been
   read, the meaning rules call the function and take what it gives
   as standing in the node's place.
10. The reader's comparison of two readings passes over the entry
    that holds the function, as it passes over a place today. Two
    readings of the same bytes by the same form hold the same
    function.
11. What the function gives may bind names only inside functions it
    writes, never into the scope just resolved. Otherwise an answer
    of "unbound" already given could become wrong.
12. The functions that read a name, and that read or bind one, are
    written with `use_bindings`. The meaning rules have one kind of
    node for all three. The function may give a finding.
13. A form that must hold a value once across several bindings of
    the block it is written in (`[a, b] = e`) binds several names to
    one expression. The meaning rules write the binding that holds
    the value, under a name no text can spell. No notation invents
    a name.
    The form gives one node: the names, the expression, and a
    function saying how the i-th name is taken from the value
    held. The rules write the holding binding under a symbol made
    from the node's place between characters no name may hold, as
    `<3:1>`, and one binding for each name. A place is unique in
    its text and a block's names are looked up in that block, so
    the name collides with nothing. The expression is evaluated
    once, as any binding of a block is.

**Open.**

- Whether a form may give a name a narrower scope than the function
  it writes. Not needed for `when`; decided by use case, and it may
  differ by form.
- Other cases of a name no text may collide with, examined as the
  forms are written.

## 9. Changed at the build

Chunk N2b (the standard language's forms that have no pattern) built the forms of §2 that change what a rule of
Allegretto's grammar gives. The maintainer ruled three changes to
the list on PR #392, 2026-12-03. §2 above is as first ruled.

| Form | §2 | As built and ruled |
|---|---|---|
| `f(a, b)` | no form of its own; then ``applied(f, [a, b])`` by the ruling on the types surface | `applied(f)(a, b)`: Allegretto has no way to apply a function to a list of arguments |
| `a \|> f` | not listed | `applied(f)(a)` |
| `a + b` | ``operated(`add, a, b)`` | ``operated_2(`add, a, b)`` |
| `-a`, `!a` | ``operated(`neg, a)`` | ``operated_1(`neg, a)``: a function takes a fixed number of arguments, so each number of operands has a function |
| `a != b` | the negation of `eq` | ``operated_1(`not, operated_2(`eq, a, b))`` |
| `p.a` | `member(p, `\``a)` | the same, and `member` reads an entry of a structure that carries no type: a module, a capability |
| `x => e` | `function(x => e)` | no call, by the ruling on the types surface |

**Chunk N2c (matching in the standard language)**, 2026-12-06, built
`when`. Three things differ from §2, and are asked on its pull
request.

| Form | §2 | As built |
|---|---|---|
| `when v is P then e else f` | `matched(v, P', b => e', f)` | `matched(v, [clause(P', names, (names) => e)], f)` |
| several `is` lines | nested, each `else` the next line; `unmatched(v)` where none is left | one call with a clause for each line; with no `else`, `matched_only(v, [...])` |
| `is P and c` | `guarded(P', b => c')` | `guarded(P', names, (names) => c)` |
| `T(a, b)` | `made_by(T, [P, Q])` | not built |

- *One call for all the lines.* Nested, the value's expression would
  be written once for each line and evaluated as often. One call
  evaluates it once.
- *The names by position.* §2 has `e` rewritten to read each name from
  `b`. Then `b` is a name the form invents, and it hides a `b` of the
  text inside `e`. A clause's function takes the names its pattern
  binds as its own parameters, in the order the pattern writes them.
  Nothing is invented and `e` is not rewritten.
- *`T(a, b)` is not built.* No ruling says how a type takes a value
  apart: by place, or by the names written. The demo is
  `Object(width, height)`, which reads the entries of those names.

**Ruled, 2026-12-06**, by the maintainer on pull request #451:

1. One call for all the lines: "Ratified".
2. The names by position: "That is best for now, but we may find a
   better form later."
3. `T(a, b)`: not ruled. The maintainer asked for it to be explained
   in more detail. It stays not built.
4. The present tree's binding of a field's own name beside the name
   given is not copied: "Confirmed - px and py only."
5. Next: `and` and `or` between conditions, and `if` with `then` on
   the next line. "Agreed".
6. The term clause: "Ratified".

**Conditions**, 2026-12-06, by ruling 5 above. §2 has no row for
them.

| Form | Gives |
|---|---|
| `a and b` | `both(a, b)`, as `a && b` |
| `a or b` | `either(a, b)`, as `a \|\| b` |

- *Looser than every sign.* The two words are a row of their own
  above the row of signs: `a == b and c || d` is
  `(a == b) and (c || d)`. `or` is looser than `and`. In the present
  tree they are other spellings of `&&` and `||`, at those levels.
  The texts read so far give the same either way.
- *Why a row of their own.* A pattern is read as a row of signs. Were
  `and` a sign of that row, `is n and n < 5` would be one expression
  and no pattern with a condition. With the words above the row, a
  pattern ends at `and` with nothing said about it.
- *`if` with `then` on the next line.* Nothing was built: Allegretto's
  `if` reads it. A form added for it made the text read two ways.

**A pattern that names a type**, 2026-12-06. Ruling 3 above left
`T(a, b)` open. The maintainer then ruled, the same day:

1. Both ways are kept. By name: "let's go with the braces only syntax
   for by name." So `T{x, y: P}` is by name and `T(P, Q)` is by place.
   Which it is follows from what is written, never from what a name
   is bound to.
2. By place, a type gives its parts by a method, here `parts`, which
   gives a list. `Type.define` will supply it from the fields in the
   order declared, and a type may write its own. "Agreed, support
   both."
3. "If a type has no parts, then the pattern should refuse." On a
   pattern that writes a different number of places: "Let's be strict
   for now and worry about the edge case later." The edge is a type
   whose makers take different numbers of arguments, or optional ones.
4. The present tree's `is Object(width, height)` is by place here and
   refused, since an object has no order. It is written
   `is Object{width, height}`. "Confirmed".
5. The term parts: "Ratified".

Ruled further on pull request #453, the same day. The maintainer
proposed that the pattern invert what makes the value: "perhaps
`f(x)` could call a `parts` method on the function `f` which
effectively inverts the function - if the function is invertible and
defines `parts`. `invert` would be a better name for that method in
this case."

6. The method is `invert`, in place of `parts`. Handed a value, it
   gives the arguments that would make it, or nothing where there are
   none. The patterns written are matched against those arguments,
   each in its place. "Confirmed". The term invert: "Ratified"; the
   term parts is replaced by it.
7. A type carries `invert` among its methods. A function carries it
   among the methods of what it carries as its type. The lookup is
   built now; the way a text writes an `invert` for a function waits
   on the record of how a form is written. "Confirmed".
8. `T{}`, with no name, asks the type alone: "That's ok, it's a
   consistent version of the form."
9. `is T`, a bare name that holds a type, stays a comparison with the
   type as a value; `is T{}` is the test of a type. The reading of a
   pattern never depends on what a name holds. "Agreed - we need a
   type comparison". Said again on pull request #454: "Yes `is T` is
   a comparison, `is T{}` is the type check. We also have
   `instanceof T` as a type check."

| Form | Gives |
|---|---|
| `T{x, y: P}` | `of_type(T, {x: bound(`\`x), y: P'})` |
| `f(P, Q)` | `made_by(f, [P', Q'])`, where `f` is a type or a function |

As built:

- *By name.* The value fits where its type fits `T` and it has each
  name as an entry. A field is an entry; a computed member and a
  method are not read. With no name, `T{}` asks the type alone.
- *By place.* What has no `invert` is refused whatever the value. A
  type's `invert` is asked only of a value of the type; a value of
  another type does not fit. A function's `invert` is asked of every
  value. Where `invert` gives `none` the value does not fit. Where it
  gives arguments that are not as many as the places written, the
  pattern is refused.
- *A call is no longer a compared pattern.* Under pull request #451,
  `is f(x)` called `f` and compared the value with the result. It now
  asks the `invert` of `f`. A call to compare with is written in
  brackets of its own: `is (f(x))`.
- *Nothing of the standard language has `invert` yet.* The tests of
  by place use a type and a function written out by hand, in
  Allegretto. From a text of the standard language only the refusal
  can be reached until `Type.define` is built.
- *Found, not mended.* `when 5 is Int` is refused, not unfitted: the
  comparison asks the type of `Int`, and a type carries none until
  the types extension gives it one.

**Optional arguments**, 2026-12-06. Ruled by the maintainer on pull
request #454: "some number of parameters at the end of the parameter
list (possibly all of them) can have a default value defined, which
can be an expression of the previous parameters (also including
`this` for methods). If that is true, then yes we should build it."

| Form | Gives |
|---|---|
| `(x, y = d): R => e` | `function_with([[], []], R, [[], x => d], (x, y) => …)` |

- *Where the defaults are.* In what the function carries as its type,
  beside its parameters' types: an entry for each parameter, nothing
  or a function of the parameters before it.
- *Who fills them in.* The call. `applied` hands the function and the
  arguments written to `called`, which works out each argument not
  written from those before it, those filled in among them. A
  function applied by the kernel's own `apply`, with no `called`, is
  given no default.
- *A method.* Its first parameter is the value, so a default reads the
  value as any earlier parameter.

**After chunk K20 (a function applied to a list of arguments)**, 2026-12-03, by the rulings on PR #393: the
kernel has `apply(function, arguments)`, and the forms have one
function. `f(a, b)` gives ``applied(f, [a, b])``; `a + b` gives
``applied(`add, [a, b])``; `-a` gives ``applied(`neg, [a])``; a pipe
gives `applied(f, [a])`. `operated_1` and `operated_2` are gone.
