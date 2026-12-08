# Prior work on partial evaluation and specialization — a review

Whose: the kernel stream (lane R). Written 2026-12-08, on the
maintainer's word: "We should avoid spending time on problems that
have been solved elsewhere." A record of what was found, condensed
from a longer report made in the session. Nothing here is built
and nothing here is ruled.

The question: which of the project's problems are solved in
research or in other tools and languages, and what should the
project adopt, avoid, or keep as its own.

## 1. The answer

Four problems are solved elsewhere. One part of the bet has no
precedent.

| Problem here | Elsewhere | What to do |
|---|---|---|
| The number of specialized instances is not bounded | Solved: a finite key, generalization at a recursive call | Adopt |
| A step budget as what ends specializing | Named ad hoc; gives many copies of one loop | Keep a budget only as a cap on cost |
| Deciding what to specialize | Automatic rules were taken out of two production systems | Adopt control the author can see |
| A claim that does not answer a question of another shape | Solved: a fact is held on the value it describes | Adopt |
| Facts that grow along a recursion | Solved: merge per value, forget at the call | Adopt |
| Finding a method with only a conforming type | Solved: a test for the exact type and a search otherwise; or knowledge of every type | Adopt; choose between them in part 3 of `claim-knowledge.md` |
| Discharging contracts by evaluation alone | Open: each comparable system added a solver or tactics | Keep, and measure |
| A type system that is library code run by its own evaluator | No precedent found | Keep |
| Grammar extensions that compose, with infix operators | Open | Keep |

## 2. Size and termination

Source: Jones, Gomard and Sestoft, *Partial Evaluation and
Automatic Program Generation* (1993); Ruf and Weise (1993);
Leuschel and Bruynooghe (2002).

- **Two halves.** Each instance must be finite, and there must be
  finitely many instances. A budget of steps bounds the first
  only.
- **The rule.** The specialized program is finite exactly where
  the set of keys that tell instances apart is finite. A value
  that is known at each step and not bounded, such as a counter or
  a growing list of facts, must be left out of the key. The
  textbook calls this generalization.
- **Three cures.** Leave out of the key what the instance never
  reads. At a recursive call, keep what the first call and this
  one have in common and treat the rest as unknown. Use an
  instance again where the new arguments fall within what it
  read.
- **Supercompilers** test each new state against the states that
  led to it, and generalize where the test fires. Bolingbroke's
  thesis (2013) had a proved test and still needed a count of
  steps; compile time rose twentyfold on average.
- **Duplicated work** is kept apart from duplicated code by
  binding a value once before it is used twice.

The fault mended on 2026-12-08 (`claim-knowledge.md` §9) is the
textbook case with a list of facts as the carrier. The mend closes
that route. It does not bound the key.

## 3. What production systems do

Source: Würthinger and others on Truffle (2017); Leißa and others
on AnyDSL (2018); reports on Julia and Rust.

- Truffle and AnyDSL both began with automatic rules for what to
  unfold and replaced them with marks the author writes.
- AnyDSL specializes ahead of time with an evaluator of about 500
  lines and comes within about a tenth of libraries tuned by
  hand, with specialization off unless asked.
- Julia specializes for each exact type of each argument. That
  once doubled the size of its system image.
- No source compares the size of specialized code with code
  written by hand. The project's three figures for each function
  (as written, specialized, by hand) have no counterpart found.

## 4. Knowledge along a path

Source: Consel and Khoo on facets (1993); Tobin-Hochstadt and
Felleisen on occurrence typing (2010); the LLVM project's notes on
its assume operation; Willsey and others on e-graphs (2021); Vazou
and others on Liquid Haskell (2018).

- **A fact is held on its subject.** Every system surveyed
  attaches knowledge to the unknown value, not to the expression
  that tested it. The project's store is keyed by the expression.
- **The predicate says what it teaches.** The kernel does not
  know. A library declares, for each test, what holds on each
  branch.
- **One fact follows from another** by an order on a small
  lattice, or by a rule a library supplies. That an exact type
  implies a conforming type fits either.
- **Growth is bounded** by keeping one merged fact for each value
  and by forgetting at recursion. Verifiers carry across a call
  only what the callee's signature states.
- **A warning.** Keeping the expression of a claim alive in the
  code distorted other decisions in LLVM. Its fix was to hold the
  fact as a property and a subject.
- **Nearest to discharge by evaluation** is Liquid Haskell's
  proof by logical evaluation: a function is unfolded only where
  a guard is already known from the hypotheses.

About half of these findings were recalled and not read again in
the session. The rules of occurrence typing and of proof by
logical evaluation are among them.

## 5. Finding a method

- **With only a bound on the type**, the standard answer is a test
  for the exact type before the unfolded body, and the search
  otherwise. The .NET runtime's figure: the guess pays where it is
  right between a tenth and three tenths of the time, for about a
  twentieth more code.
- **With every type known**, a method no type overrides is called
  directly, with no test. That holds only while the set of types
  is complete.
- **No system found** lets a type that refines a machine integer
  override `+` and keep the fast path. Refinements in Ada, Liquid
  Haskell and F* are their base type at run time and override
  nothing.

The maintainer's ruling stands: a constrained type may override
its base's methods (`claim-knowledge.md` §8). The two answers
above are compared in the design for part 3 of that record.

## 6. Discharge and extension

- "Prove it, or leave a check to run" is established (Flanagan
  2006; Xu 2009 and 2012; ACL2's guards).
- No system reached useful rates of discharge by evaluation
  alone. Claims over closed values, claims decided by known
  inputs and finite splits are within reach. A claim that needs
  induction needs a proof supplied.
- Provers that evaluate while checking each needed a way for the
  author to say what unfolds.
- A typed language delivered as libraries exists: Typed Racket,
  Lean 4. Composing grammar extensions written apart is not
  solved; the one guarantee found forbids new infix operators.

## 7. Terms of the literature

Not terms of the project; given here so the sources can be read.

- **Generalization** — treating a known value as unknown so that
  instances stay finitely many.
- **Whistle** — a test over the states that led here, which says
  specializing may not end.
- **Facet** — a small lattice of properties, defined by a
  library, held for one value.
- **Local control and global control** — bounding each instance,
  and bounding the number of instances.

## 8. Limits of this review

- Several sources were read as abstracts only: Ruf and Weise
  (1991), Sørensen and Glück (1995), Glenstrup and Jones (2005).
- The measurements in Xu's two papers were not read. They are the
  nearest evidence of how far simplification alone goes.
- Not examined: constraint propagation in later online partial
  evaluators, set-theoretic occurrence typing, the trait solvers
  of Rust, and conditional elimination in Graal.

## 9. The maintainer's reading, 2026-12-08

Direction given while reading the review; not rulings.

- **Controls and facts an author can see sit badly with a purely
  declarative language.** They exist to help the machinery, and
  ask the author to know it. The answer is the one the pair of an
  implementation and its proof already gives: such controls and
  facts are written, for the most part, by an assistant, in the
  code it authors or as annotations added while working with a
  person. A claim left undischarged in exported code starts a
  round that looks for the simplest fact or declaration that
  removes it.
- **Specialization also happens at deployment and at launch.**
  Some parts of a system are known only then, as a class loaded
  into a running Java machine is; that machine keeps the code as
  written for the case. So deployment and launch are steps that
  compile and check, and each needs a way to report what it
  finds.

What follows for the design, to be taken up in part 3 of
`docs/records/book-pass/claim-knowledge.md`:

- A control or a fact may change what a program costs and what is
  discharged, and never what it answers. A fact is a claim, and
  is checked.
- What is specialized on the ground that no type overrides a
  member holds only while the set of types is complete. It says
  what it assumed, and a later step that adds a type specializes
  it again from the code as written, which is kept. What is
  specialized behind a test for the exact type needs neither.
