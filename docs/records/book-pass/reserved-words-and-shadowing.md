# Reserved words, shadowing, and what a form may read

> **Status: ruled (§7, §10, §11)** — written
> 2026-12-04 by the review session,
> at the maintainer's request on PR #415: "we should discuss reserved
> words as well as shadowing in general and come up with a principled
> position." Nothing here is built. §3 point 2 is widened by the
> ruling in §7: read §7 before §3.
>
> **Reader**: the maintainer, who rules §5. Assumed known:
> `next/ext/allegretto/forms.md`, and the seam,
> `docs/records/book-pass/m4-types-seam.md`.
>
> **What it rests on**: `next/ext/lib/allegretto.alg`,
> `next/ext/lib/meaning.alg` and `next/ext/standard/standard.alg` as
> of chunk N2d (the standard language's forms that add a rule), read
> on 2026-12-04, and one run of that day, in §1.

## 1. What is there today

**Words.** Allegretto reserves fourteen words: `if`, `else`, `when`,
`is`, `of`, `and`, `import`, `export`, `true`, `false`, `error`,
`instanceof`, `subtypeof`, `use`. Its own grammar uses seven of
them. The other seven, `when`, `is`, `of`, `and`, `error`,
`instanceof` and `subtypeof`, are used only by the standard
language. `none` was a fifteenth until the ruling of 2026-12-04.

Allegretto's grammar also uses eight words it does not reserve:
`then`, `sync`, `with`, `without`, `changing`, `capability`, `input`,
`key`. Each stands only where no name can, so a text may bind any of
them. `then` is both: the word of `if … then … else`, and the name
of a kernel function.

A notation can reserve a word of its own, with `change.reserve`.
The standard notation does so for `none`.

**Names.** A text may bind any name that is not reserved, and the
nearest binding is the one read. `forms.md` says so of `int`,
`float`, `text` and `bits`: "a block that binds one of these four
names hides it, as with any name." The same holds for a kernel name
and for a name a text is handed (chunk N3 (what a text is handed)).
A binding reaches the module that holds it and no other.

**What a form reads.** A form of a notation gives a part of the
tree. Where that part calls a function of the notation's module, it
names the module itself, whatever the text has bound: `p.a` gives a
call of the standard module's `member` even in a text that binds
`member`. One form breaks this. A function with types gives
`then(claim(…), e)` with `then` and `claim` written as names, and
they are looked up where the function stands.

Run on 2026-12-04, on the branch of PR #415:

```
half(n: Int): Int => n / 2
half(10)                       // writes 5
```

```
then(a, b) => a
half(n: Int): Int => n / 2
half(10)                       // refuted: a claim that is not true
```

A module that imports `half` from another text, and binds `then`
itself, writes 5. So nothing crosses an import. The trouble is
inside one module: nothing in its text shows that a typed function
uses `then`.

## 2. Three questions, kept apart

The maintainer named three things to think about. They have
different answers, and reserving a word answers only the first.

**Ambiguity in the grammar.** A word must be kept from being a name
only where a text could otherwise be read two ways: `if (a) …` as a
form, or as a call of a function named `if`. That is a property of
one grammar. A word that stands only where no name can needs no
reserving, as `then` and `with` show.

**Ambiguity in meaning.** A text means something other than its
author can see. Reserving words does not cure it: `then` could be
reserved, and the next form would read some other name. The cure is
a rule about forms: a form reads no name the author did not write.

**Ergonomics.** How easy each road is to build and to live with.
Every reserved word is a name taken from every program, and a word
reserved by a language below takes it from every language above.
Against that, a word that is sometimes a name is harder to read.

## 3. The position proposed

1. **A language reserves the words its own forms need, and no
   other.** A word is reserved where its form begins at a place a
   name could stand. Allegretto gives up the seven words it does not
   use; the standard notation reserves them, as it now reserves
   `none`. A language built above may then use a word the language
   below never knew, and may leave a word of the language below
   alone.
2. **A form reads no name the author did not write.** What a form
   needs it names directly: a function of its own module, as today,
   or a kernel function by a part of the tree that says "the
   kernel's", whatever the text binds. The parts of a form that the
   author wrote are read where they stand, as ever.
3. **A text may bind any name that is not reserved**, a kernel name
   and a name it is handed included. The nearest binding is read.
   With point 2 this is safe: a binding changes only what the
   author's own text says.
4. **A term is redefined by a language, not by accident.** A
   language changes what a form gives through its notation, and what
   a name stands for through its module and the lines a text is
   handed. That is how the standard language makes `+` a method and
   `none` a value. A program redefines a name for itself by binding
   it, and then every use of it is in its own text.

## 4. What it would take

- *Point 1*: seven words out of one list in
  `next/ext/lib/allegretto.alg` and into one line of
  `next/ext/standard/standard.alg`. Whether each of the seven needs
  reserving by the standard notation is checked word by word at the
  build: `instanceof` stands between two operands, where no name
  can. Not checked here. The bootstrap's grammar is the acceptance
  stream's and reserves words of its own.
- *Point 2*: the meaning rules already know a kernel name, as what a
  name stands for when nothing binds it. A form needs a part of the
  tree that says so outright. The typed function's form then gives
  the same `then(claim(…), e)` the seam writes, and no text can
  change it. The other road, a function of the module that makes
  the claim, needs nothing new but moves the claim out of the
  function's body.
- *Points 3 and 4* are as built.

## 5. Asks

1. **Each language reserves only the words its own forms need**
   (§3, point 1), and Allegretto gives up the seven.
2. **A form reads no name the author did not write** (§3, point 2),
   by a part of the tree that names a kernel function. Recommended
   over a function of the module, because the claim stays in the
   function's body, where the seam's list and the decision "A typed
   function claims its parameter types on entry and its return type
   on exit" put it.
3. **A text may bind any name that is not reserved** (§3, point 3),
   with no notice where it hides a kernel name or a name it is
   handed. A notice can be added later; the ruling on names in a
   pattern left the same door open.
4. **A term is redefined by a language through its notation, its
   module and the lines handed** (§3, point 4).

## 6. Terms introduced

No terms introduced.

## 7. Rulings

The maintainer, 2026-12-04, in the review session's conversation.

1. **Each language reserves only the words it needs: agreed.**
2. **A form reads no name the author did not write: agreed, and made
   general.** The maintainer: the names a form's definition uses are
   resolved in the scope where the form is defined, not where it is
   used. A form's definition is then like a function's: its body is
   scoped where it is written. This holds for a form of any module,
   not only the standard language's. A part of the tree that names
   only the kernel's functions (§3, point 2) is too narrow and is not
   built. What is built instead: a part of the tree that says "this
   name, as bound in the module that defined the form". A kernel name
   is then one of the names that module sees.
3. **A text may bind any name that is not reserved: agreed for now.**
   The maintainer does not favour silent shadowing. To be considered,
   and not ruled: a notice where a binding hides a kernel name or a
   name the text is handed, and a written form that says the hiding
   is meant.
4. **Open.** The maintainer asked for more detail; it is in §8.

## 8. Asks open after the rulings

1. **Point 4, in more detail.** A language changes what a text means
   in three places and no other. Its notation changes what a piece of
   syntax gives: `a + b` is a call of a method in the standard
   language. Its module changes what a name stands for: `none` is the
   standard module's value. The lines a text is handed change what
   the text has without writing it: `print` with no import. A program
   redefines a name only by binding it in its own text. With ruling 2
   every name in a program is then resolved in the program's text or
   in the module that defined a form.
2. **Terms for the parts of a form's definition** (§9).
3. **A name a form binds.** Ruling 2 covers a name the definition
   reads. The other half: a name the definition binds, such as a
   parameter it makes up, must not be seen by the parts the author
   wrote. No form built needs it. Recommended: the rule is recorded
   now and built when a form needs it.

## 9. Terms proposed

Not ratified. §6 stands for the record as first written.

- **shape**: the part of a form's definition that says what text the
  form reads.
- **meaning** (of a form): the part that says what tree the form
  gives; a function of the form's parts.
- **part** (of a form): a piece of the text the author wrote, handed
  to the meaning.
- **supplied name**: a name the meaning writes that the author did
  not.

With them ruling 2 reads: a supplied name is resolved where the form
is defined; a part is resolved where it stands.

## 10. Rulings, second round

The maintainer, 2026-12-04, in the review session's conversation.

- **The model.** A form behaves like a function, not like a macro.
  The maintainer: macros have a long history of failing silently.
- **Point 4 (§8, ask 1): confirmed.**
- **A name a form binds (§8, ask 3): the rule is correct.** A binding
  within a form's meaning is private, unless the meaning makes it
  with one of the binding functions. Building it waits for a form
  that needs it.
- **The terms (§9).** *Shape*, *meaning* and *supplied name* work.
  Each is a common word, so each is written with its owner: "a
  form's shape", "a form's meaning". *Part* is not taken: "a form's
  part" is not clear.

**Open: the word for what a form's meaning is handed.** Proposed in
place of *part*, from the model of a function:

- **a form's parameter**: a named place in a form's shape, which the
  form's meaning takes.
- **a form's argument**: the text an author wrote at that place in
  one use of the form.

Ruling 2 of §7 then reads: a supplied name is resolved where the
form is defined; an argument is resolved where it stands.

## 11. Rulings, third round

The maintainer, 2026-12-04, in the review session's conversation.

- **A form's parameter** and **a form's argument** are ratified, as
  §10 defines them. *Part* is struck.
- **A form's parameter is bound to a name, and to a type as well.**
  The maintainer: a nonterminal is in effect a type, in the model of
  a grammar. So a form's shape reads like a function's parameters:
  each place has a name, by which the form's meaning takes its
  argument, and a nonterminal, which says what an argument there
  may be.

The terms this record leaves ratified: *a form's shape*, *a form's
meaning*, *a form's parameter*, *a form's argument*, *supplied name*.
Not built: the scoping of supplied names, the seven words moved, and
parameters written with a name and a nonterminal. Each is a chunk of
`docs/plans/book-pass.md`.
