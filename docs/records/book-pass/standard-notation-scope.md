# The standard language's notation: what it needs

> **Status: ruled** — written 2026-12-02 by the review session, the
> first step the maintainer asked for on that day. It sets out what
> "the standard language's notation as something the engine reads"
> holds, and proposes an order. The maintainer took all four asks of
> §6 as recommended, the same day, on PR #376: "we'll only test it by
> trying it". The build follows §5.
>
> **Reader**: the maintainer ruling on §6. Assumed known: §11.1 of
> `docs/plans/book-pass.md`, and the chapters "Parsing", "Changing
> the grammar" and "The surface language" of
> `docs/plans/book-pass-inventory.md`.
>
> **What it rests on**: the texts of `next/ext/lib/`, the form list
> `next/ext/allegretto/forms.md`, `docs/book/language-reference.md`
> and the corpus `next/corpus/cases.json`, read on 2026-12-02. No
> experiment was run.

## 1. What the new tree has

The engine reads Allegretto: bindings, functions written with `=>`,
application, `if then else`, the operators, structures and lists,
blocks by indentation, `import`, `export`, `use`, and claims.

A text changes the grammar it is read in by `use`, which brings a
notation: a list of changes to a grammar, exported by a module like
any value (`next/ext/examples/ratio.alg`). A notation's form gives a
part of the tree, and may name a function of its own module. Whoever
begins a reading may also hand it a notation.

What an operator or a literal stands for is fixed in one text,
`next/ext/lib/meaning.alg`: `+` is `int.add`, and `42` is bits.

## 2. What the standard language's notation adds

By `next/ext/allegretto/forms.md` §5, Allegretto is the present
tree's base grammar with the standard language's productions taken
out. Those productions, with the cases of the corpus that name the
decision behind each and the milestone the cases are due at:

| Form | Example | Cases, by milestone |
|---|---|---|
| Type annotations, generics | `add(x: Int): Int => …`, `Array[Int]`, `x: T = v` | 70 at 4, 6 at 5 |
| Matching | `when x is P then e` | 79 at 4, 19 at 5, 3 at 6 |
| A field read | `type of x` | 14 at 4 |
| Text interpolation | `"hello {name}"` | 8 at 4 |
| Conformance signs | `instanceof`, `subtypeof`, `~T` | with types, 4 |
| A refinement | `Int & _ > 0` | 8 at 5 |
| Body clauses | `requires`, `ensures`, `effects`, `decreases`, `total` | 21 at 5 |
| A bound of capabilities | `effects pure`, `f: pure` | 70 at 5 |
| `error`, `none` | `error "…"` | with failures, 4 |
| The grammar block | `grammar { infix "**" … }` | 31 at 6 |
| Blocks in braces | | 20 at 8 |

Two things are not forms and change all the others:

- **What an operator stands for.** In the standard language `+`
  joins two texts and adds two numbers, by the types of its
  operands. Allegretto's `+` is `int.add`.
- **What a literal stands for.** "In the standard language every
  value has a type": `42` is a number that carries its type.

## 3. The first question: what the standard language is to the engine

"A notation a text uses can only add." The standard language does
more than add: it changes what `+` and `42` give. Two ways to hold
that.

- **(a) One notation, handed by whoever begins the reading.** The
  standard language is a notation over Allegretto's grammar that
  replaces what the rows of operators and the literals give: a call
  of a function of the standard language's module, in place of
  Allegretto's node. A launcher's configuration names the notation a
  text is read in. No text writes `changing`; the one who begins the
  reading owns the grammar it hands over. No new mechanism:
  `meaning.alg` stays Allegretto's, and reads the calls the notation
  wrote.
- **(b) A second meaning.** A text beside `meaning.alg` that gives
  the same tree the standard language's meaning.

Recommended: (a). It is one concept doing more, where (b) is a
second way to say what a tree means. Not yet verified: that a
notation can replace what a literal gives. The first chunk finds out.

## 4. The second question: what a form stands for

"Every notation stands for an expression." Each form of §2 gives a
call of a function: an annotation a claim that a value conforms to a
type, a `when` a chain of the kernel's conditional over tests of a
pattern. Those functions are the types extension, which is milestone
4 and does not exist.

So the notation cannot be finished before the types it stands for
are decided. What can be built first is each form reading to a tree
that names the function it calls, tested with a stand-in for the
function. The names and arguments of those functions are the seam
between the notation and the types extension, and they come out of
the decision review for milestone 4's types. The two go together.

## 5. An order proposed

1. **N1: the standard language as a notation handed to a reading.**
   The questions of §3 settled by building the smallest case: `+`
   and a number literal that give calls of a stand-in module, in a
   text the launcher reads as the standard language. No form of §2.
2. **N2: the forms milestone 4 needs**, each to a tree that names
   its function: annotations and generics, `when`, `Y of x`,
   interpolation, the conformance signs, `error` and `none`. Written
   with the combinators notations are written with today.
3. **The decision review for milestone 4's types**, beside N1 and
   N2: it names the functions N2's forms call.
4. **N3: the forms milestone 5 needs**: the refinement, body
   clauses, the bound of capabilities, which stands for the claim of
   chunk K18 (the bound of capabilities as a claim).
5. **The grammar block, at milestone 6**, where its 31 cases are
   due. Until then a notation is written with combinators, as the
   examples are.
6. **Blocks in braces, at milestone 8**, with their 20 cases.

§11.1 of the plan put the grammar block with the notation. This
order moves it later: no case before milestone 6 needs it, and the
forms of milestone 4 are the ones the 653 cases wait behind.

## 6. Asks

1. **The standard language is one notation, handed by whoever
   begins the reading** (§3, (a)), verified by chunk N1.
2. **The order of §5**, with the grammar block at milestone 6.
3. **The notation and the decision review go together** (§4): the
   review of milestone 4's types begins now, and its first output is
   the list of functions the forms call.
4. **Where the standard language's texts live**:
   `next/ext/standard/`, in the kernel stream's lane, until
   milestone 4 says who writes which extension.

## 7. Chunk N1, as built

Added 2026-12-03.

- §3's open point is answered: a notation can replace what a literal
  gives, and what a sign gives, with `meaning.alg` unchanged. The
  stand-in is `next/ext/standard/standard.alg`.
- §1 said whoever begins a reading may hand it a notation. That was
  not so before this chunk: the loader took a notation only where a
  `use` line named one. `reader.begun` and the loader's `language`
  are new.
- The notation's own module is read as Allegretto, with what it
  needs. A text beside the program is read as the program is.
- Two things for N2: the changed grammar is prepared again at each
  loading, about three times the steps; and a number written out is
  no rule of its own, which a minus before a number shows.
- The maintainer confirmed the chunk on PR #378, 2026-12-03, with
  both findings as work for N2.
