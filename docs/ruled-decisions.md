# The ruled decisions

Every decision ruled for Allegro, in the order of the book: 256 decisions in 6 parts and 38 chapters. A decision comes after the decisions it depends on. The code under `next/` is built to these decisions, and a chapter of the book states them in full once it is written.

Each decision has:

- **Decides**: the decision.
- **Depends on**: the decisions it rests on, by title.
- **Options recorded**: the alternatives that were not taken.
- **Type**: `capability`, what a user can rely on, or `implementation`, how it is realised.
- **Significance**: 1 to 5, where 5 is a decision that defines Allegro.
- **State**: where the code under `next/` stands on it: `none`, `carried`, `adapted`, `written`, `proved`, or `not needed` for a decision with nothing to build there.
- **Unit**: the file under `next/` that realises it, or `none`.
- **Formerly**: a title the decision had before it was renamed, one line for each.

A decision may also give a use case or a worked example.

`npm run lint:decisions` (`next/tools/decision-map.ts`) checks this file: every decision has each field, a state is one of the six, and a unit exists. A decision's state moves in the pull request that earns the move. The acceptance corpus cites decisions by title, so a decision is renamed with `npx tsx next/tools/decision-map.ts --rename "<old>" "<new>"`, which keeps the old title in a Formerly line.

**Entries not to build from as written.** Five entries decide "open": they are questions kept at their place in the book, and no decision yet. They are "The user-facing generics surface and parameter kinds", "Unification in patterns", "Conversion sugar with `in`", "How extensions are distributed" and "A trace is read from origins". Seven entries are written in the vocabulary of the present tree's host code and say how it does a thing, where the rebuild has not yet said how it will: "Structures immutable by default; derive, never mutate", "Value as a contract, seven kind units and an assembly", "Construction only through factories, one host class", "Metadata supplied at construction, one attachment operation", "Metadata slot mixed in from the metadata unit", "Kinds are types, and Type is its own type" and "One construction surface". Each is restated when its chapter is written.

## Part I: The bet

> **Why a new language, now.** Writing code was never the hard part of building a system. The hard part is building a shared understanding of what the system is and should do, and keeping that understanding true as it changes. That is a theory, worked out in discourse among people, and now between people and machines. When machines write the code, the theory is what remains. A programming language is where a theory is written down precisely enough to be checked. Allegro is built for that job.

### Why a new language

Why Allegro exists, and the platform that follows from it: trust from the kernel, domain languages that grow, one way to extend, a kernel with no language.

#### Trust comes from the kernel, not the author

- Decides: a program states its intent as claims. The kernel decides those claims by evaluation, whoever or whatever wrote the code. A reviewer reads what was claimed and what was decided, not every line.
- Depends on: none
- Options recorded: trust placed in the author, or in tests the author chose (the industry's default)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### A system is described in the language of its domain, and that language grows with the understanding

- Decides: code and claims are written in the terms of a domain model, which people and agents can read far more easily than general-purpose code. Nothing is lost by this: a statement in a domain language is checked exactly as strictly as any other. No prewritten domain language is enough. As the people and agents building a system understand it better, they extend its language, and each new concept becomes vocabulary that the kernel checks from then on.
- Depends on: Trust comes from the kernel, not the author
- Options recorded: fixed, prewritten domain languages (rejected: system development is theory building and discourse building, among people as much as between people and agents); general-purpose code with claims beside it
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### Everything above the kernel is an extension, and there is one way to extend

- Decides: an extension adds values, functions, syntax, metadata fields and the rules that govern them through one interface. That interface is the same for the standard language and for a library a user writes. An extension is written in Allegro and checked like any other program. The standard language is a set of extensions selected by configuration. Nothing in the kernel names it.
- Depends on: none
- Options recorded: two tiers, privileged host layers for the standard language and Allegro modules for users (what the code does today, adopted for want of an alternative; rejected); extensions containing host-language code behind an admitted tier (rejected: host code in the process can forge any analysis, so the label cannot be enforced)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### The kernel contains only what no extension could supply

- Decides: something belongs in the kernel only if the platform could not exist without it and no extension could provide it. Everything else is an extension.
- Depends on: Everything above the kernel is an extension, and there is one way to extend
- Options recorded: a richer kernel for convenience (rejected)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Meaning comes before notation

- Decides: a program's meaning is the structure of values and expressions it denotes. A syntax is a mapping onto that structure, and two notations that map to the same structure are the same program. Semantics are designed and decided without reference to any notation. A notation can therefore change without changing what any program means.
- Depends on: Everything above the kernel is an extension, and there is one way to extend
- Options recorded: a language defined by its syntax, semantics following (the common practice)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### The kernel holds no language

- Decides: the kernel is values, pure primitives, the evaluator, metadata with its capabilities, and the extension interface. It has no syntax. Every concrete syntax, the first grammar included, is an extension.
- Depends on: Everything above the kernel is an extension, and there is one way to extend; The kernel contains only what no extension could supply; Meaning comes before notation
- Options recorded: some syntax as part of the bootstrap (rejected: no language in the kernel)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Bindings and extensions may be written in any order

- Decides: the order in which bindings and extensions are written or loaded changes nothing. Two definitions that conflict are an error, reported before either is used. Replacing a definition is an explicit operation. Three things have an order: the statements of a body are started in the order written; a grammar change acts from the place where it is written; and at a prompt a later entry may bind a name an earlier entry bound.
- Depends on: Everything above the kernel is an extension, and there is one way to extend
- Options recorded: ordered choice in the parser (shipped as an expedient, to be removed); a silent later-wins rule for a name bound twice (rejected: binding a name twice in one scope is an error, in function bodies as at the top level); an explicit ordering construct for top-level effects (rejected by the maintainer: any other mechanism for ordering effects would itself be a declaration)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Formerly: Order of definition carries no meaning

#### A language inherits every check of what it is built on

- Decides: every language on the platform is a set of extensions, the standard language included. A small domain language is therefore checked as strictly as the language it was built from. General-purpose and domain-specific languages differ only in breadth.
- Depends on: Everything above the kernel is an extension, and there is one way to extend; Trust comes from the kernel, not the author; A system is described in the language of its domain, and that language grows with the understanding
- Options recorded: domain languages as separate tools with their own, weaker checks (rejected)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### A mapping between models is itself a checked value

- Decides: a domain model is a language. A mapping from one model to another is written declaratively and is itself a value, so the kernel checks what a mapping produces as it checks anything else. Examples: from a grammar to the values it denotes, from a data model to an interface, from data to an analysis.
- Depends on: A language inherits every check of what it is built on; Meaning comes before notation
- Options recorded: mappings as generators outside the language, unchecked (the practice that stalled)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### A paradigm is a library

- Decides: a declarative style of programming, such as queries, logic or constraints, is supplied by an extension, not by another language or runtime. Every paradigm shares the one kernel, its checks and its tools, and paradigms can be mixed in one program.
- Depends on: A language inherits every check of what it is built on; Bindings and extensions may be written in any order
- Options recorded: several languages on one runtime; mapping libraries between languages (both need a language builder's investment)
- Type: capability
- Significance: 4
- State: none
- Unit: none

### Keep it simple

Partial evaluation as the one operation; phases, claims, effects and trust stated in its terms; host code and optimization; the code's units.

#### One operation: partial evaluation

- Decides: Allegro does one thing with a program: it evaluates whatever the available information determines and leaves the rest as a smaller program, the residual. Checking a type, proving a claim, compiling, optimizing and running are all this one operation, given more or less information. An analysis of a program is itself a function, evaluated over the program's expression, which every value carries as metadata.
- Depends on: Everything above the kernel is an extension, and there is one way to extend
- Options recorded: separate checking passes over a separate IR (rejected); analyses as privileged host passes (what the code does today for termination and exhaustiveness, held below)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### Phases are configuration

- Decides: Allegro has no fixed compile time or run time. A phase is one evaluation, defined by the information and the capabilities available to it. An effect is a call on a capability, such as writing output. Where the capability is absent, the call cannot be evaluated and stays in the residual. Building, validating and executing a program are phases a project configures. A configuration may state what a phase must leave decided.
- Depends on: One operation: partial evaluation
- Options recorded: fixed compile-time and run-time phases built into the language (what the code does today, adopted for want of an alternative; rejected); `print` and other effects as base primitives (rejected: every primitive is pure)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### Claims are evaluated like everything else

- Decides: a claim about a program (a type, a contract, a theorem) is an expression, and a phase evaluates it. If it comes out true, the claim is discharged and disappears from the residual. If it comes out false, the claim is refuted and its phase halts ("A refuted value never reaches an effect" says what that means). If the phase's information cannot decide it, the claim stays in the residual, visibly undecided, for a later phase. A claim is never reported as refuted because it could not be decided. A claim is written in whichever language on the platform suits it best: the language of the program it is about, or another, such as one with logical quantifiers that the program's own language lacks; it needs no separate specification system.
- Depends on: One operation: partial evaluation; Phases are configuration
- Options recorded: halting as configuration (rejected: a refuted claim always halts its phase; what a configuration chooses is how much may stay undecided); halting at the first refutation only (rejected: a halted phase may go on evaluating independent expressions, without effects, to report every refutation); warnings as claims (no: warnings are informational metadata)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### A refuted value never reaches an effect

- Decides: a value carrying a refuted claim never reaches an effect. A strength short of decided (assumed, sampled, undecided) prevents no effect unless a policy or a configuration requires it. A value carries only what was claimed of it and what its computation used, never its type's laws wholesale. A refuted claim halts its phase, and that word has one meaning: the phase's result is refuted; nothing that needs the refuted value is performed, and nothing written after the refuted statement in its block; the launcher performs no further effect in that phase; and evaluation goes on, with no effect, to report every refutation that does not rest on an earlier one. A refutation comes before every effect only where a phase that holds no capability decided the claim first. In one run with late information, an effect written earlier, or one whose answer arrived earlier, is performed before a later claim is refuted. The result holds every undecided claim; whether a tool shows them is configuration.
- Depends on: Claims are evaluated like everything else; Phases are configuration
- Options recorded: a rule that a phase decides every decidable claim before any effect (rejected: the dependency rule and the default configuration, validating in a phase with no output capability before executing, do the work); gating `print` alone (rejected: the rule holds for every effect)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Formerly: An effect consumes only values whose claims are decided

#### Correctness and safety are one kind of claim

- Decides: what a program computes and what it is allowed to do are both stated as claims and decided by the same evaluation. No kind of claim has a checker of its own: not a type, an effect, a permission or a termination measure. A feature that could only be checked by separate machinery is evidence against the design, and is raised as such, not built.
- Depends on: Claims are evaluated like everything else
- Options recorded: a lattice and a checker per kind of claim (rejected); wording that lets a kind of claim keep its own entailment procedure (rejected: it would excuse the separate effects checker)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### The kernel trusts only what it has evaluated

- Decides: a claim that no kernel evaluated is never reported as decided. A statement about a claim, such as an outside solver's verdict or an author's assertion, makes the claim assumed, and every claim that rests on it says so. A claim the kernel evaluated on an answer that came from a capability is decided, about that answer, and names the capability.
- Depends on: Claims are evaluated like everything else; Trust comes from the kernel, not the author
- Options recorded: three legs with an SMT solver as a trusted fallback (rejected: a solver is one more proposer, checked or assumed)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### Anyone may propose, and the record shows who

- Decides: people, agents and tools propose code and proofs in the same way. The kernel checks every proposal identically. Who proposed what is kept with the result.
- Depends on: The kernel trusts only what it has evaluated
- Options recorded: separate paths for human and machine provers (rejected)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### A decided claim can be translated into a proof an outside checker accepts

- Decides: Allegro does not keep proofs in another system's format. It can replay the evaluation that decided a claim as a sequence of named steps, and a translator turns those steps into a proof for an independent checker. Trusting Allegro's kernel is then a choice, not a requirement.
- Depends on: The kernel trusts only what it has evaluated
- Options recorded: proofs stored in a directly exportable form (rejected by the maintainer: translation, not direct export)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Host code reaches a program only as primitive functions

- Decides: code in the host's language cannot be checked by the kernel, so it enters in one form: as a primitive function, a function whose body is host code. A primitive function is effectful or pure. A capability is a named set of effectful ones: an extension may declare it, and a configuration supplies it. A primitive function takes data and returns data. It cannot write metadata, so it cannot forge a type, a proof or the result of any analysis. Its purity is declared and assumed, where a composed function's is decided from what it holds. A claim about what a primitive returns is either checked when the data arrives or reported as assumed.
- Depends on: Everything above the kernel is an extension, and there is one way to extend; Phases are configuration; Claims are evaluated like everything else
- Options recorded: a foreign-function interface inside extensions (rejected with the admitted-tier option above); the maintainer's note: this is a second mechanism beside extensions, with a cleaner distinction than before, and no alternative is seen
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### No interface limits optimization

- Decides: partial evaluation sees through every extension. An expression that crosses from a program into an extension, or from one extension into another, is evaluated as one expression, so the extension interface costs nothing a program can measure. Optimizations that partial evaluation does not find are functions over a program's expression, open to every extension. The one opaque point is the body of a capability.
- Depends on: One operation: partial evaluation; Everything above the kernel is an extension, and there is one way to extend; Host code reaches a program only as primitive functions
- Options recorded: an extension interface of opaque calls (rejected: it would bound optimization and likely give unacceptable performance)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### Every result says how strongly it holds

- Decides: a claim's result is reported in one vocabulary, used everywhere: decided (the kernel evaluated it in full, which includes checking every case of a finite set), sampled (evaluated on some cases), assumed (accepted without evaluation) or undecided (still in the residual). The four are ordered, strongest first, as listed here: decided, sampled, assumed, undecided. Refuted is an outcome and no strength: a refuted claim holds at none. The word says how the claim itself was settled. A claim that rests on a weaker claim is itself reported at the weaker strength; nothing else lowers it. What a result rests on is recorded beside the word and never changes it: the kernel variant, the primitive functions that ran, the capabilities whose answers were read, the extensions, the builders of restored outcomes. No keyword, grade or report uses a stronger word than the result earned. A cheaper check is allowed only under its own name, never silently.
- Depends on: The kernel trusts only what it has evaluated; Host code reaches a program only as primitive functions
- Options recorded: one vocabulary per kind of claim with a published mapping (rejected); the three lists in use today (rejected)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### From experiment to proof without rewriting

- Decides: a program need state no claims. What can be inferred is inferred, and shown. Its authors add claims as their understanding grows, and the same program moves from a quick experiment to a fully decided system without being rewritten.
- Depends on: Claims are evaluated like everything else; Every result says how strongly it holds
- Options recorded: every claim decided before a program may run (the formal-methods default); no claims at all (the scripting default)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Each decision lives in one replaceable unit of code

- Decides: the code is divided into the smallest units that each hold one decision. A unit depends only on units it names, and can be replaced without editing the others. A unit is split when its parts could be revised independently, never for size alone.
- Depends on: Everything above the kernel is an extension, and there is one way to extend
- Options recorded: division by layer (rejected: a layer is too coarse to hold one decision)
- Type: implementation
- Significance: 3
- State: none
- Unit: none

## Part II: The kernel

### Values

What exists in the kernel: one universe of values in seven kinds, bits the kernel does not compute on, one composite, names.

#### One value universe

- Decides: everything the evaluator can meet is a value; there are no statements, declarations or types that are not values.
- Depends on: The kernel contains only what no extension could supply; Everything above the kernel is an extension, and there is one way to extend
- Options recorded: none (requirement)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/values.ts`

#### Seven representation kinds

- Decides: a value takes exactly one of seven kinds, fixed at construction: Bits, Symbol, Param, Expression, ComposedFunction, PrimitiveFunction, Structure. A kind says how a value is represented; types come from extensions, so a structure in the kernel carries no type.
- Depends on: One value universe; The kernel contains only what no extension could supply
- Options recorded: fold Param into Symbol; no separate PrimitiveFunction; a distinct sequence kind beside Structure; MultiValue and Context as separate kinds (the original)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`

#### The kernel's plain data is a sequence of bits, and it gives them no meaning but a count

- Decides: the kernel's one kind of plain data is a sequence of bits. The kernel can tell two sequences apart, join two, measure one and take a part of one. It reads bits as a number in one case only: where one of its primitives takes a count or a place, as a whole number with the most significant bit first. A place outside what it is a place in is a refutation. The kernel gives bits no other meaning: what they mean, and arithmetic on them, comes from extensions and from capabilities.
- Depends on: Seven representation kinds
- Options recorded: machine arithmetic and comparison as kernel primitives (the review session's first draft; rejected by the maintainer: specific scalar representations and operations could, and some should, belong in extensions, and some operations will always be defined there); an integer, a float and a text encoding fixed in the kernel (what the code does today)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`
- Formerly: The kernel's plain data is a sequence of bits, and it computes nothing on them

#### One composite kind: Structure

- Decides: the kernel has one composite kind, Structure, the only kind with internal parts, used for records, arrays, types, proofs and module objects.
- Depends on: The kernel contains only what no extension could supply; Seven representation kinds
- Options recorded: two kinds (the original, explicit about carrier versus record); three kinds (add a sequence kind)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/values.ts`

#### The kernel shares what an operation does not change

- Decides: a value never changes, so the kernel need never copy one. Putting an entry on a structure, taking a part of a bits value and joining two share whatever they leave as it was. Building a structure entry by entry therefore costs about its size, and taking a part of a bits value costs about the same whatever the size of the part. How the kernel keeps its values to do so is its own choice, and the steps it charges follow the work it does. Data too large to hold stays behind a capability, which hands it over in parts as a stream or by position; the kernel never needs it whole. A parser reads a whole text, so parsing a text larger than memory is not provided for.
- Depends on: One composite kind: Structure; The kernel's plain data is a sequence of bits, and it gives them no meaning but a count
- Options recorded: values that can be changed in place (rejected: a value is shared, and whoever else holds it would see the change)
- Type: capability
- Significance: 3
- State: written
- Unit: `next/kernel/values.ts`
- Use case: a parser builds a tree of a hundred thousand nodes with a hundred thousand puts, not ten thousand million copies.

#### Structures immutable by default; derive, never mutate

- Decides: data structures are born immutable with deep immutability, a value is written in place only while provably unshared during construction, an unresolved future cell counts as immutable, and transient-to-immutable finalisation waits for the mutability track.
- Depends on: One composite kind: Structure
- Options recorded: a stored O(1) immutable bit (landed as declared state, never read, then deleted); a `seal` operation (retired, see next entry)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`

#### Arrays are structures with unkeyed entries

- Decides: an array is a Structure whose entries all carry a null key, with no separate vector kind and no references inside Bits. Nothing in the kernel tells an empty array from an empty record; that is a type's question.
- Depends on: One composite kind: Structure; The kernel's plain data is a sequence of bits, and it gives them no meaning but a count
- Options recorded: a vector primitive (rejected); references inside Bits (rejected); a dense region as sole storage plus a lazily materialised legacy view (built, then deleted)
- Type: capability
- Significance: 2
- State: written
- Unit: `next/kernel/values.ts`

#### A symbol names something, and the same spelling is the same symbol

- Decides: a symbol is a value that carries nothing but which symbol it is. Code can do two things with one: ask whether it is the same as another, and read its spelling. So a symbol is what code names things with, and it names three kinds of thing. As a name in an expression it names a binding. As the key of a structure's entry it names the entry, and is not evaluated. As data it names one case among several, such as which failure this is. The same spelling is the same symbol. A fully-qualified name is a spelling that includes where the symbol was defined, and it is a language's reader that writes it so: Allegretto does not qualify, and the standard language qualifies the symbols a module defines, so that two modules' members are told apart. Anyone can make a symbol of any spelling, so symbols keep things apart by accident only. What must not be read or forged from outside takes a key: a key is made by the kernel for one module, an entry under it is read only with it, and a count or a place passes over it.
- Depends on: Seven representation kinds
- Options recorded: name-string comparison (rejected: it gave false positives); opaque gensym identity (loses the readable projection)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/core.ts`
- Formerly: Symbol identity is a fully-qualified name

#### Value as a contract, seven kind units and an assembly

- Decides: `Value` is an open registry contract naming no kind; each kind registers itself by declaration merging with its tag, interface, factories, guard and ops; one assembly closes the set per build, holds the ops table and the walkers, and is the fork point.
- Depends on: Seven representation kinds; Each decision lives in one replaceable unit of code
- Options recorded: an open extension point for kinds (rejected: the language has its extension points elsewhere); container kinds generic over the value type with the union tied in the assembly (rejected: guards would live in the assembly and hide the edge)
- Type: implementation
- Significance: 4
- State: none
- Unit: none

#### The composite is one sequence of optionally-keyed entries

- Decides: a Structure stores an ordered sequence of optionally-keyed entries, with the by-name map a derived view and a lazy index built on first lookup past eight entries, whatever the structure's role.
- Depends on: One composite kind: Structure; Arrays are structures with unkeyed entries
- Options recorded: A map-first (the prior implementation); B sequence-first with no index; C two representations; E one entry sequence (taken)
- Type: implementation
- Significance: 3
- State: none
- Unit: none

#### Construction only through factories, one host class

- Decides: every Structure is an instance of one host class with one declared hidden class, constructed only through the factory functions, so a stray object literal fails the boundary invariant.
- Depends on: One composite kind: Structure
- Options recorded: per-shape object literals (replaced; measured slower)
- Type: implementation
- Significance: 2
- State: none
- Unit: none

#### Binding state belongs to the binding, not the value

- Decides: export-ness, cell origin, completion state and pending dependencies are attributes of a binding in its scope, so copying a value never copies them.
- Depends on: The composite is one sequence of optionally-keyed entries
- Options recorded: export-ness on the value plane (the `exported` field, deleted); state encoded in synthetic binding names (`__future_N`, to be replaced)
- Type: implementation
- Significance: 2
- State: none
- Unit: none

#### Symbols interned by spelling

- Decides: the same spelling is the same object, across re-evaluation, module reload and loader instances, so identity comparison is a pointer compare; metadata on an interned symbol warns rather than errors.
- Depends on: A symbol names something, and the same spelling is the same symbol
- Options recorded: compare FQN strings at each site; for metadata on a Symbol, error versus warn (warn ruled, removable later)
- Type: implementation
- Significance: 2
- State: none
- Unit: none
- Formerly: Symbols interned by FQN

### Programs as values

Expressions and functions are ordinary values, so a program can be built, read and partly evaluated like any other data.

#### An expression is the kernel's value, and a program holds a description of one

- Decides: an unevaluated application, a function value with its arguments, is a value of the kernel, so a partially evaluated program is one too. The kernel holds expressions, and so does host code through the interface. No program holds one: there is no quotation. What a program holds is a description of an expression, which is plain data, or a function. Two places that share one part mean no more than two equal parts would: what says "once" is a parameter or a block's binding.
- Depends on: One value universe; One operation: partial evaluation
- Options recorded: a separate IR for unevaluated code (rejected: residuals could not share machinery)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/values.ts`
- Formerly: Expressions are values, forming a DAG

#### Positional parameters owned by membership

- Decides: a Param is a positional placeholder, and a function owns a Param by its membership in the function's parameter list rather than through a back-pointer's identity.
- Depends on: Seven representation kinds
- Options recorded: named parameters (would need a name environment for substitution); ownership by back-pointer identity (dissolved 2026-08)
- Type: capability
- Significance: 2
- State: written
- Unit: `next/kernel/core.ts`

#### A composed function is parameters and a body

- Decides: a composed function is a list of declared parameters and a body. The kernel builds, specializes and describes a function from these two parts and needs nothing else. Code outside the kernel reaches them only by describing the function, under a right.
- Depends on: An expression is the kernel's value, and a program holds a description of one; Positional parameters owned by membership
- Options recorded: none recorded
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`
- Formerly: Functions are data: params plus body

#### An answer is kept with the facts it used

- Decides: while the kernel evaluates with an unknown that does not arrive, a value is evaluated at most once for each thing known that its answer used. An answer that used nothing is the value's one answer. An answer that used what a branch or a claim taught is kept with those facts and serves wherever they hold.
- Depends on: An expression is the kernel's value, and a program holds a description of one
- Options recorded: no memo, re-evaluate per reference (exponential under PE)
- Type: implementation
- Significance: 2
- State: written
- Unit: `next/kernel/machine.ts`
- Formerly: Expressions memoize per evaluation context

### Authority

The right to do what not all code may do is an unforgeable value that reading never yields; capabilities are granted, bounded by claims and supplied per target.

#### Authority is an unforgeable value

- Decides: the right to do something that not all code may do is a value that cannot be forged or guessed: writing a metadata field, reading a private member, performing an effect. Any code that holds the value can use it, pass it on, or wrap it in a narrower one. Nothing is granted by name, or by the identity of whoever asks.
- Depends on: Host code reaches a program only as primitive functions
- Options recorded: authority by name or by the identity of the requester (rejected); three separate mechanisms for field writers, effects and member privacy (what the inventory listed)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/values.ts`

#### Reading an expression never yields authority

- Decides: a value and its description are two things. A description is plain data that says what an expression looks like; where the expression holds an unforgeable value, the description holds only its public identity. So reading never yields authority, and a function that wraps a capability in a narrower one cannot be taken apart.
- Depends on: Authority is an unforgeable value; An expression is the kernel's value, and a program holds a description of one; A composed function is parameters and a body
- Options recorded: a function's body closed to readers, opened by a key from its owner (rejected: analyses in extensions are functions evaluated over a program's expression)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/machine.ts`

#### A description is plain data in a fixed set of forms

- Decides: a description is a structure whose entries are keyed by symbols; the entry `form` is a symbol naming its form, and the other entries are that form's parts by name. It is close in shape to the expression it describes: some parts may be left out as opaque, and a part may carry more, such as its place. Code that builds from a description passes over an entry it does not know. Nine forms say what a part is, and can be built again: bits; a symbol as data; a name; a parameter, by which function around it owns it and its place among that function's parameters; an application of a function to arguments; a function, by the number of its parameters and its body; a structure, by its entries; one of the kernel's primitives, by name; a shipped primitive, by content hash. Four say only what was there, and cannot be built: a capability, by its name and part; a key, by its module and its place among that module's keys; a part another module wrote, with the parameters it mentions; and something unknown. One more writes no part by itself: `keyed`, with a `key` and a `value`, is an entry of a structure whose key is a module's key or a parameter that stands for one. It is written among the structure's entries with no key, since a description's own keys are symbols; an entry keyed by a symbol is written under that symbol as it is. The description of a function that reads names of a block, or holds an argument used more than once and not yet evaluated, is a block around the function that binds them. A parser returns descriptions. For the text of a module it returns three things: the description of the module's function, the module's declarations in order, and the number of its keys, which is what the kernel takes to make a module. Where a part was written is an entry of its description, `at`: a place, which is the name of the text and two locations, the start and the end, each an index, a line and a column. An application, a function and a structure may have a place. A copy keeps it, and so does what an evaluation leaves of the part. A place is no part of a module's identity or of a claim's key, so the same text laid out otherwise is the same module. A claim's record says where the claim was written.
- Depends on: Reading an expression never yields authority; One composite kind: Structure
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: written
- Unit: `next/kernel/core.ts`
- Use case: a parser written in Allegretto returns the description of a module's function; the loader builds the function from it and hands the kernel the declarations.

#### Describing a function requires authority

- Decides: a function is opaque: ordinary code can call it and do nothing else with it. Describing one requires authority, held through the key of the module that made the function or through an inspection right that a configuration grants. Opening a call copies the callee's body into the residual; each part of a residual stays marked with the module whose function it came from, and a description shows a part only under a right that covers that module. The mark belongs to the expression and is no metadata field: the kernel writes it on every part when a module is made, every copy the kernel makes while evaluating keeps it, and no program reads or writes it except through what a description shows. So an argument is its writer's wherever it is passed. A function built from a description takes the mark of the code that built it; a part host code made has none and is described only under the inspection right. A part that is not shown appears as opaque, with the parameters of the described function that it mentions and nothing else. Plain data is a value, like bits, and is shown.
- Depends on: Reading an expression never yields authority; Authority is an unforgeable value; A composed function is parameters and a body
- Options recorded: any code can read an expression's structure (the ruling of 2026-11-11, reversed: a reader could take the part of a function that applies a capability and evaluate it without the guard around it); describing by the inspection right alone, with no key of a module describing anything (considered 2026-11-17 and not taken: it removes the marks, the opaque form and marks in the data form, at the price that a solver or an optimiser must be trusted to read all code; the maintainer kept per-module describing for integrations between a notation's library and the code that uses it)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/core.ts`

#### A live expression is built only from live values

- Decides: a description can be turned back into a function when it holds no unforgeable value, or when whoever builds it supplies the live value for each one it holds. Nothing else makes a function from data. A parser's output is a description, and a loader builds the module function from it.
- Depends on: Reading an expression never yields authority; Authority is an unforgeable value; An expression is the kernel's value, and a program holds a description of one
- Options recorded: rebuilding a changed expression against the original under rules the kernel checks (rejected: a rebuilt part can leave out the guard that the original put around a capability)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`

#### A capability is granted, never acquired

- Decides: host code enters only through the configuration of a phase, which may name host code to load from a pinned list. An extension receives a capability only when the code using that extension passes it one. An extension cannot bring host code of its own, and cannot obtain a capability it was not handed.
- Depends on: Authority is an unforgeable value; Host code reaches a program only as primitive functions
- Options recorded: capabilities available to any code by name (rejected)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### What code may do is bounded by the capabilities it is given, and that bound is a claim

- Decides: a program, a function or an extension can state which capabilities it uses. The kernel decides that claim like any other.
- Depends on: A capability is granted, never acquired; Claims are evaluated like everything else
- Options recorded: effect labels as a separate system (to be re-read in Part IV: an effect label is the name of a capability that code can reach)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/ext/lib/bounds.alg`

#### A capability is supplied per target

- Decides: for each kind of phase, whoever supplies a capability gives either an implementation to run or code to emit. Exporting a program is a phase in which capabilities are emitted, not performed. The kernel's own primitives are translated in the same way.
- Depends on: A capability is granted, never acquired; Phases are configuration
- Options recorded: capabilities that exist only in the interpreter (rejected)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Machine arithmetic is a set of pure primitives that ships with the platform

- Decides: arithmetic and comparison on machine integers and floating-point numbers are pure primitive functions that ship with the platform and are supplied in every standard configuration, build phases included, so known values still fold. Being pure, they need no grant. A claim decided with their help names them.
- Depends on: A capability is supplied per target; The kernel's plain data is a sequence of bits, and it gives them no meaning but a count
- Options recorded: machine arithmetic in the kernel (rejected, see the bits decision)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/prims/index.ts`

### Metadata

Every value carries independent fields, each registered by its owner with a pure, bounded rule; every value keeps its origin.

#### Metadata fields are independent

- Decides: each piece of named information about a value is handled by its own declaration, independently of every other, and no operation may disturb a field it does not know about.
- Depends on: One operation: partial evaluation; Everything above the kernel is an extension, and there is one way to extend
- Options recorded: survival-only statements (merged into this one); where channels are stored is left to specification
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/core.ts`

#### Metadata is a field on every value

- Decides: every representation kind carries an optional `meta` map, so a typed `42` is a Bits with a `type` field, and attaching metadata yields a new value of the same kind.
- Depends on: Metadata fields are independent; Seven representation kinds
- Options recorded: a transparent carrier Structure wrapping a non-composite value (ratified, then retired by measurement: 74% of structures were carriers, 98.5% with one field); a side table keyed by object (fails: metadata is per position, 33.6% of attachments target an already-annotated object); the case recorded against this option (no allocation saved, machinery smeared across shapes, function-identity hazards) is recorded and was overturned by the measurement
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/values.ts`

#### An extension registers its own fields

- Decides: a metadata field is registered by the extension whose concept it holds, with the rule for how it travels. Only a field's owner can write it; any code can read it. A field has one owner: a second registration is a conflict. The kernel registers three: the outcome of a claim, a value's origin, and the mark on a key. A field belongs to a module's identity: a second instance of the module is the same owner and registers nothing new.
- Depends on: Metadata fields are independent
- Options recorded: a fixed set of fields in the kernel (rejected); one registration for a group of fields, a channel (dropped with the term)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/core.ts`
- Formerly: An extension registers its own fields; the kernel has two

#### A field's rule is a pure, bounded function

- Decides: a rule computes a field's value on a result from the field's values on the function applied and on its arguments. It sees nothing else, performs no effect, and always finishes. For now a rule may not recurse, which the kernel can check by itself.
- Depends on: An extension registers its own fields; Authority is an unforgeable value
- Options recorded: a fixed vocabulary of five rules with owner-installed semantics (what the code does today; it becomes a library of common rules); general callbacks that take part in the evaluator's own work, with state or events (rejected: "a vampire is at the door asking to come in")
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/core.ts`

#### A value's origin is a description

- Decides: the result of evaluating an expression can carry a description of that expression, and each residual a reference to the one before it, so a result can be traced back to what was first written or built. An origin is a description, read under the same authority as any description. A phase may drop origins that nobody with the right will ask for: a run keeps none unless its configuration says so, and tools hold the inspection right.
- Depends on: An expression is the kernel's value, and a program holds a description of one; An extension registers its own fields
- Options recorded: attaching the expression on demand, at calls of functions that ask for it, and reading it under an `observe` effect (what the code does today; rejected: attach always and let partial evaluation drop what nothing reads)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Formerly: Every value keeps its origin

#### Trust in a value needs no seal

- Decides: a value built by trusted code is trusted for three reasons already in the kernel: only the owner can write the field that marks it, values never change, and the field's rule cannot invent the mark on a new value. No separate sealing operation exists.
- Depends on: Structures immutable by default; derive, never mutate; An extension registers its own fields; A field's rule is a pure, bounded function
- Options recorded: a kernel operation that seals or brands a value (rejected)
- Type: capability
- Significance: 3
- State: written
- Unit: `next/kernel/core.ts`

#### Metadata supplied at construction, one attachment operation

- Decides: factories take an optional metadata argument so a value never exists without what it must carry, `withMeta` is the one attachment operation, and `carryMeta` moves metadata onto a derived value.
- Depends on: Metadata is a field on every value; Structures immutable by default; derive, never mutate
- Options recorded: construct then attach (the prior shape); four named operations create, derive, map, stamp (an earlier wording; corrected to one operation plus two conveniences)
- Type: implementation
- Significance: 3
- State: none
- Unit: none

#### Metadata slot mixed in from the metadata unit

- Decides: the `meta` slot is not part of the `Value` contract; the `metadata` unit adds it by augmenting the base interface and stamps it in place while the value is unshared, so no kind unit reads it.
- Depends on: Value as a contract, seven kind units and an assembly; Metadata is a field on every value
- Options recorded: none beyond the two storage alternatives above
- Type: implementation
- Significance: 3
- State: none
- Unit: none

### Evaluation

How the one operation proceeds: calls, recursion, branches, missing values, arriving information, determinism, the environment.

#### Evaluation is total over unresolved information

- Decides: the evaluator has a rule for every value it can meet, and an unresolved input produces a residual, never a failure to proceed; no operation errors on an incomplete value.
- Depends on: One operation: partial evaluation; An expression is the kernel's value, and a program holds a description of one
- Options recorded: none (requirement)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/machine.ts`

#### The environment is not a value

- Decides: names are resolved in an environment that the evaluator keeps and no program can hold, inspect or pass on. A program reaches only what it can name.
- Depends on: Authority is an unforgeable value; One value universe
- Options recorded: the environment as a first-class value a program can hold (rejected for now: it would let a program enumerate and hand on by name everything bound in it)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/values.ts`

#### An expression is evaluated when its value is needed

- Decides: an expression is evaluated when something needs its value. A primitive function needs its arguments, left to right; a conditional needs its condition; a claim its expression; a sequence its first part and then its second; a caller the result it asked for. A structure does not need its entries: each is evaluated when something reads it. A statement needs its value and no more, so an effect inside an entry nothing reads does not happen. The kernel may evaluate more than is needed only where no one can tell: it performs no effect there, and a refutation stays where it arose.
- Depends on: One operation: partial evaluation; Evaluation is total over unresolved information
- Options recorded: evaluating whatever the available information determines, needed or not (what "One operation: partial evaluation" could be read to say: it would perform effects nobody asked for)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/machine.ts`

#### Sequence is one kernel primitive

- Decides: the kernel primitive `then(first, second)` needs its first argument to be over, and then its value is the second. Over means that the first's value is known and that nothing which evaluating it started still goes on: a caller who writes `then` cannot see what a function it calls left going. A refutation in that work refutes the `then`. It is the one way a text says that one thing is over before another starts. A body of statements is not a chain of it: its statements do not wait for each other. A notation offers a form whose statements are a chain of `then`; Allegretto writes it `sync`. While the first waits, the second is evaluated ahead with no effect performed, so a refutation in it is found at once.
- Depends on: An expression is evaluated when its value is needed; The kernel contains only what no extension could supply
- Options recorded: a body written as a structure, relying on the order of its entries (what the reference kernel did; it stops working when entries are evaluated when needed); a function of one unused parameter applied to the first statement (an unused argument is never evaluated); a shipped pure primitive that returns its second argument (its reference definition, a composed function, would not need the first)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`

#### A statement does not wait for the one before it

- Decides: the kernel primitive `also(first, second)` starts its first argument, then starts its second, and its value is the second's. A block's statements are a chain of it. The second does not wait for the first to be over: where the first waits on a late answer, an effect in the second is performed all the same. Where the second's value is known it is given at once, and what the first started goes on as work of the evaluation; a refutation in that work is reported when it is met. Two things hold the second back: a first that is refuted, and a first that is itself a claim that waits, so a claim holds what is written after it in its block. The arguments of a primitive function and the entries of a structure needed in full are started the same way, in the order written, and none waits for one before it. With nothing late, effects happen in the order written, and the same program with the same information performs the same effects in the same order. A notation writes a statement whose value is dropped as a claim that the value is no failure. So such a statement holds what is written after it until its answer is known, and what runs at once is a statement whose value is bound, and the arguments of a call.
- Depends on: Sequence is one kernel primitive; An expression is evaluated when its value is needed
- Options recorded: statements in sequence by default, with running at once asked for (weighed on 2026-11-19 and not taken "until we've seen evidence it's necessarily better"; forgetting an order is then a fault, where the other way round forgetting costs speed); a block that is over only when everything it started is over (not taken: a function may give its value and leave work going)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`
- Use case: `price(fetch(a)) + price(fetch(b))` has both requests in flight; a handler gives its reply and then checks whether to close its socket.

#### The first of two answers is one kernel primitive

- Decides: the kernel primitive `first(a, b)` starts both of its arguments, and its value is that of whichever is known first; where both are known at once, the first written. Of the other, `first` cancels only what nothing else can need: the work of the losing argument itself is dropped, and effects it had already performed stay performed. A refutation of either argument refutes `first` at once: a refutation is that argument's outcome, and a program that means to survive it writes an attempt. A value that has a name, or is an entry of a structure, may be read by something else. When it loses, no work is done for it unless something reads it, and an answer it waits for is kept. So a request written inside `first` is cancelled when it loses, and one bound to a name before is kept; and a timeout on a stream loses no item, since the item arrives and the next reader of that part of the stream gets it. The kernel reports the cells that are waited on, and apart from them the cells that are only kept. A run is over when nothing is waited on. A launcher may abort the operation behind a cell that is in neither list, and not one behind a kept cell while its run goes on. A kept cell is dropped when nothing can reach the value any more; when the kernel learns that is the host's business, and nothing a program does depends on it. A task can therefore be cancelled, and the evaluator is built so.
- Depends on: A statement does not wait for the one before it; Sequence is one kernel primitive; The kernel contains only what no extension could supply
- Options recorded: a capability that waits for two answers (not possible: a primitive function's host code is called only when its arguments are known, so it cannot wait for whichever comes first); the one that lost going on as work left going (rejected: a request that timed out would keep spending)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`
- Use case: `first(http.get(url), timers.after(5000))`: the page, or the timer's answer if five seconds pass first.

#### A stream is a value: an item, and a rest that is evaluated when read

- Decides: a stream is a structure of two entries, `item` and `rest`; the empty structure where it ends; or a failure in place of either. `rest` is the stream that follows, and like every entry it is evaluated when read and at most once. So a stream is a value: read twice it gives the same items. A stream computed by code and one that comes from a file or a connection have this one shape, and what consumes one consumes the other. Host code cannot hand over a stream, since a late answer is plain data: it offers an operation that answers the next item, the end or a failure, and serves the calls in the order they were made; the capability's definition, in Allegro, wraps the operation as a stream. Reads stay in order by need, because a part of a stream is reached only through the part before it; one read is in flight, and the next is asked for when something reads further. Writing needs nothing more: a write whose value is dropped holds the next until it has answered. A loop that carries only the rest holds one item at a time; a program that keeps the first part of a stream keeps everything read since.
- Depends on: An expression is evaluated when its value is needed; A statement does not wait for the one before it
- Options recorded: an operation that answers the next item, used directly by programs (it is what host code offers, but a stream is then no value: two reads give different answers, and pure code needs another shape); a kind of its own in the kernel, or a cell that is filled more than once (rejected: an entry evaluated when read already does it)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: the lines of a file larger than memory are read one at a time by a loop that carries only the rest; the same loop runs over a list of numbers computed in the program.

#### A block of bindings is one kernel primitive

- Decides: the kernel primitive `block(bindings, body)` binds a group of names and gives its body's value. The bindings are one group in a scope of their own: each may use any other, and itself, so a recursive function is one value with one identity. A binding's value is evaluated when something needs it, at most once. A name means the innermost block's binding. No value of the language is a scope or holds one.
- Depends on: An expression is evaluated when its value is needed; The environment is not a value; The kernel contains only what no extension could supply
- Options recorded: recursion by handing a function to itself as an argument (the acceptance stream's first emitter: the public function is a wrapper, so a repeated call cannot be recognised and the function has two identities); a primitive that makes a scope as a value (removed by the rulings on values and descriptions); a node of its own in the saved-program data form (not needed: a block is an application of the primitive to a structure keyed by names)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`

#### A free name never gets a value

- Decides: a name no block around it binds is free, and nothing gives a free name a value: no call of the interface binds a name, and no code is evaluated in a scope that holds one. So what a function can name is fixed by its own text: its parameters, and the blocks written around the name. A module's function has no free names, and the kernel refuses to make a module from one that has. A function built from a description takes a value for each name the description leaves free from whoever builds it, and is refused if one is missing. A free name in an expression handed to the kernel is a refutation when it is needed.
- Depends on: A block of bindings is one kernel primitive; The environment is not a value; Authority is an unforgeable value; A live expression is built only from live values
- Options recorded: a free name resolved where the code is evaluated (what the reference kernel did: a saved program used a capability it never declared, and a built function read its caller's bindings); a free name as a residual that waits to be bound (the ruling of 2026-11-14 on issue 15 of the first review: once nothing can bind it, it waits for ever and a mistake looks like a program still running)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/machine.ts`
- Formerly: Transient reference symbols resolved by base name

#### Need and `then` order effects, and nothing else does

- Decides: two effects are ordered where one needs the other's value, or where `then` orders them, and by nothing else: not by the capability they are on, and not by the text beyond the order in which its statements are started. A rewrite may swap two effects that neither orders, and never two that one of them orders. A capability's definition does not mark itself ordered. It offers patterns of use that order what must be ordered, written in Allegro with `then`: a prompt that writes and then reads, a block that takes a lock, does its work and releases it, a transaction, a timer or a log entry that waits for the work it times or reports. An operation that must follow another takes something the other returns. A project may claim an order over the description of a residual, read from the residual of a phase that holds no capability, and a tool may warn where nothing orders a combination of effects. A phase that holds one capability and lacks another performs what need and `then` allow. Two chains that each wait on a different late answer act in the order the answers arrive, which is information like any other.
- Depends on: Sequence is one kernel primitive; An expression is evaluated when its value is needed; Authority is an unforgeable value; Phases are configuration
- Options recorded: one total order over all effects (no phase could perform some and leave others, and nothing could run in parallel); holding back every chain behind the first late answer (one slow answer blocks everything); effects on one capability ordered and effects on different ones not, unless declared (the ruling of 2026-11-16, replaced: no one default fits inside a capability, where a console is ordered whole, a file store by path and web requests not at all); a capability marked ordered whole, by a key, or not at all (not taken: patterns of use say more and need no mark)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Formerly: Effects on one capability keep their order

#### No argument can be inspected

- Decides: no argument can be inspected. A composed function's arguments go into its body as written, and each is evaluated when something in the body needs its value. An argument is evaluated at most once, however often the body uses it, and in the scope where it was written. A function never holds a value of an expression's kind that it can look into; the one way to look inside a function is to describe it, under a right. A form that must give a branch more knowledge makes the branch a function of the names its condition tested, and applies it to values that carry the extra fact.
- Depends on: An expression is evaluated when its value is needed; An expression is the kernel's value, and a program holds a description of one; The environment is not a value; Authority is an unforgeable value
- Options recorded: laziness as a privilege of kernel primitives (what the code does today); passing a partly evaluated form (not needed: the function asks the kernel to evaluate what it wants evaluated)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`
- Formerly: A function may take an argument unevaluated

#### A call is evaluated by evaluating the function's body

- Decides: applying a function to arguments means evaluating its body with whatever is known about those arguments. The call survives into the residual only where the body cannot be reduced further. This holds across every boundary: a program's own functions, an extension's, another extension's.
- Depends on: Evaluation is total over unresolved information; A composed function is parameters and a body; No interface limits optimization
- Options recorded: leaving a call as a residual behind its signature (rejected: it hides everything inside the callee); the two exceptions of the former rule, a recursion cycle during a typed compilation and a call inside a speculated `when` arm (replaced by the next decision and by sharing)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/machine.ts`

#### A function can be specialized with its parameters unknown

- Decides: a kernel primitive evaluates a function's body with its parameters unknown, under a budget, and returns a function of the same parameters whose body is the residual. The evaluation is speculative: it evaluates both branches of a conditional whose condition is unknown. It performs no effect; an effect stays in the residual. A refutation inside a branch stays in that branch, and a body refuted whatever its parameters is a refutation of the whole. The result is a function of the module that made the original. What follows a claim is evaluated knowing the claim, as a branch knows its condition, and an assumption is known in the same way. A function made in the body is specialized where it is made, with its own parameters unknown and under a budget of its own; one that does not fit stays as written.
- Depends on: A call is evaluated by evaluating the function's body; Evaluation is total over unresolved information; Describing a function requires authority
- Options recorded: an argument a function can inspect, restored for solvers (rejected: the reasons it was removed stand); a primitive that asks whether a value is resolved (removed in the Part IV review)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`

#### A recursive call is evaluated once for each state of knowledge

- Decides: while evaluating a function's body, the evaluator may meet a call to the same function with the same information known about its arguments. It does not open that call again. The call stays in the residual, as a call to the function being evaluated. The kernel assumes nothing about that call: a claim on it is undecided. Where the kernel evaluates ahead of what is done, it does not open a function it is already opening, whatever the call is given.
- Depends on: A call is evaluated by evaluating the function's body; Claims are evaluated like everything else
- Options recorded: residualising every call into a recursion cycle during a typed compilation (what the code does today); unfolding to a depth limit
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/machine.ts`

#### A branch that may not be taken is evaluated without capabilities

- Decides: when a condition cannot be decided in a phase, both branches are still evaluated, so that what is true on either path is still discovered. Neither branch is given any capability, so any effect it reaches stays in the residual. The kernel has one conditional; every other branching form is built on it by an extension.
- Depends on: A call is evaluated by evaluating the function's body; Phases are configuration; Authority is an unforgeable value
- Options recorded: a scope marked as compile mode (what the code does today); several lazy primitives in the kernel, `eval_when`, `&&` and `||` among them (rejected: one conditional, the rest by extension)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`

#### A missing value is a cell that is filled once

- Decides: a structure is always complete in shape. What may be missing is a value in one of its places: a cell, filled exactly once and never changed. A value a name will have later is a cell too: a block binds the name to the cell. A capability or an input a phase is not given is a parameter left unknown, which is no cell: nothing stands in for it.
- Depends on: Evaluation is total over unresolved information; Phases are configuration
- Options recorded: incompleteness as a state of a structure (rejected)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`

#### When information arrives, what waited on it is evaluated again

- Decides: everything left in the residual because of a missing value is evaluated again when the value arrives, within a phase or in a later one. The step from one phase to the next is the same event.
- Depends on: A missing value is a cell that is filled once
- Options recorded: a single pass, leaving anything unknown permanently residual (rejected)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`

#### The same program and the same information give the same result

- Decides: neither the order in which information arrives nor the order in which independent parts are evaluated can change the outcome of an evaluation. A claim is never decided one way in one evaluation and the other way in another; a limit can only leave it not yet decided.
- Depends on: When information arrives, what waited on it is evaluated again; Bindings and extensions may be written in any order
- Options recorded: leaving it open (rejected: determinism is built in)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### Scopes layer by parent chain

- Decides: extending a scope is O(1) and does not copy; lookup walks the parent chain.
- Depends on: The environment is not a value
- Options recorded: flatten-copy on extend (the prior implementation)
- Type: implementation
- Significance: 2
- State: none
- Unit: none

#### Substitution of params into bodies

- Decides: applying a composed function substitutes each owned Param by position, leaves Symbols to resolve by name through the scope, shares unchanged subtrees, and copies an inner function whose body changed with fresh Params and its metadata carried.
- Depends on: Positional parameters owned by membership; A composed function is parameters and a body
- Options recorded: none recorded
- Type: implementation
- Significance: 3
- State: written
- Unit: `next/kernel/core.ts`

#### A loop written as a recursion runs in constant space

- Decides: recursion is the only loop, and iteration over a list or a stream is a function written with it; none is a primitive. A call that is the value of its function's body, through `if`, `then` and `block`, replaces the call that made it, so a loop written that way runs in space that does not grow with its turns. A recursion's depth is bounded by the step budget and by memory, never by the host's stack. An argument that is a pure primitive function applied to values already known is evaluated when the call is made, so a counter or a total does not grow into a chain of work put off; a value carried by a composed function is needed with `then` where it must not be put off.
- Depends on: Substitution of params into bodies
- Options recorded: none recorded
- Type: implementation
- Significance: 3
- State: written
- Unit: `next/kernel/machine.ts`
- Formerly: Tail calls by sentinel and loop

### Extensions

Functions and metadata fields, the few pure primitives beneath them, and what the kernel requires of an extension.

#### An extension is made of functions and metadata fields

- Decides: the kernel gives an extension two things to build with: ordinary functions, and metadata fields, each with a rule the extension supplies for how the field travels through evaluation. Every feature above the kernel is built from these: a typed call, an operator on typed values, a check on a member.
- Depends on: Everything above the kernel is an extension, and there is one way to extend; No interface limits optimization; A field's rule is a pure, bounded function
- Options recorded: a kernel with a purpose-built extension point for each feature, checks, dispatch, projections and analyses installed at fixed points of the evaluator (what the code does today; rejected: the maintainer always had concerns about how such points would be handled by partial evaluation)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/core.ts`

#### The kernel's primitives are pure and few

- Decides: the kernel's primitives cover eleven things: telling bits apart, joining two, measuring one and taking a part of one; making and reading structures, an entry at a time, with their keys and the kind of a value; one conditional; one sequence; one block of bindings; describing a function and building one from a description; specializing a function with its parameters unknown; evaluating a claim; evaluating a function and returning the result as data, under a budget; registering, reading and writing metadata fields; and asking about keys. None performs an effect. An effect is always a capability. A condition is one of the kernel's two truth values: the conditional refutes anything else, a number that is not zero included.
- Depends on: The kernel contains only what no extension could supply; Seven representation kinds
- Options recorded: a target of about forty primitives (dropped: the criterion decides the count); primitives that declare the effects they produce (rejected: every primitive is pure)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/values.ts`

#### What the kernel requires of an extension

- Decides: an extension reaches the kernel as expressions and named values; the kernel reads no text and no files. A configuration names the extensions an evaluation starts with and the capabilities it supplies. At startup the kernel has its primitives and nothing else; it evaluates the configuration's extensions in the order their dependencies require. An extension is evaluated once in a configuration, and everything that names it gets the same values. Parsing, loading and every other service come from those extensions.
- Depends on: An extension is made of functions and metadata fields; The kernel's primitives are pure and few; A capability is granted, never acquired; An extension registers its own fields; The kernel holds no language
- Options recorded: a kernel that reads text or files itself (rejected: the kernel holds no language, and the mechanism is kept as simple as possible so that more sophisticated mechanisms are loaded as extensions); evaluating an extension once for each module that names it (rejected: a field is registered once and unforgeable values are told apart by identity)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/interface.ts`

### Correctness

The kernel's record of a claim, refutation and how it spreads, failing paths, failures a program handles, and the two reasons evaluation stops early.

#### Only the kernel records the outcome of a claim

- Decides: evaluating an expression as a claim, and recording on the value whether it was decided, refuted or left undecided, is an operation of the kernel. No extension can write that record. Code may ask the kernel for a weaker outcome and never for a stronger. The kernel records "assumed" for a claim without evaluating it, and names who assumed it from the mark on the code that asked. What decides a claim may answer that it cannot tell, and the kernel then records "undecided" with the reason; such a claim is done and holds back nothing. The kernel records "sampled" by evaluating the claim itself on the cases it is given. A claim that waits for a value is another matter: it is not done, and what follows it waits.
- Depends on: Claims are evaluated like everything else; The kernel trusts only what it has evaluated; Authority is an unforgeable value
- Options recorded: a claim as an ordinary function of some extension, writing the outcome into its own field (rejected: it does not remove the trusted operation, it moves it into that extension)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/machine.ts`

#### A refutation marks everything computed from it

- Decides: when a program is wrong, the kernel records a refutation on the value concerned. A program can be wrong through a false claim, a call on something that is not a function, or two definitions that conflict. Every value computed from a refuted value is refuted too. No code can remove the mark or write it itself. One primitive lets code find out: evaluating a function and returning how it ended as data ("An evaluation can be returned as data").
- Depends on: Only the kernel records the outcome of a claim; A field's rule is a pure, bounded function; A refuted value never reaches an effect
- Options recorded: an abort at the first failure (rejected: a phase reports every refutation); a program-visible error value for a program's own mistakes (rejected: it could be forged, tested and laundered)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/values.ts`

#### A refutation on a path that may be taken refutes the program

- Decides: the kernel keeps a refutation in the branch where it arose. That no branch which may be taken is refuted is a claim the check phase makes of a program: refuted where a refuted branch cannot be ruled out by what is known, and undecided where the branch's condition met a limit. A program that means to handle the bad case uses a handled failure.
- Depends on: A branch that may not be taken is evaluated without capabilities; A refutation marks everything computed from it
- Options recorded: leaving the refutation conditional until the condition is known (rejected: a function with a failing path would pass until run on the bad input)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`

#### An evaluation can be returned as data

- Decides: one kernel primitive evaluates a function under a step budget and returns how the evaluation ended, as data: a value, a refutation with its reason, or a limit reached. A refutation inside does not mark what is outside. The answer "limit" is information from outside the program, as a capability's answer is: a result that went on from it rests on a limit and says so, holds for this evaluation, and is never stored, restored or compared between kernels. Effects performed inside an evaluation that reaches its limit stay performed. The primitive is available to all code, so how many steps a call takes can be observed.
- Depends on: A refutation marks everything computed from it; The same program and the same information give the same result
- Options recorded: no way to test for a refutation (the earlier wording; rejected: every checker of candidates written in the language needs a boundary at which a refutation becomes an outcome it can read)
- Type: capability
- Significance: 3
- State: written
- Unit: `next/kernel/machine.ts`

#### A failure a program can handle is plain data of one shape

- Decides: a failure that a program raises, inspects and recovers from is not a refutation: the program is not wrong, it is reporting an outcome. It is plain data of one shape, which every capability's definition and every notation uses: a structure whose first entry is keyed `failure` and holds a symbol naming what failed, with details after it. The kernel has nothing for it: telling a failure and handling one are functions written in Allegro. Nothing carries a failure along: handed to a primitive function it is outside the function's domain, which is a refutation. A notation claims of a statement whose value is dropped that the value is no failure, so a failure nothing handled is refuted, and where a check decides the claim from the statement's type it is decided before the program runs. How a language writes and handles a failure is that language's choice; the shape is shared.
- Depends on: An extension is made of functions and metadata fields; A refutation marks everything computed from it
- Options recorded: an `error` field and `make_error` in the kernel (what the code does today; rejected by the kernel's own criterion: an extension can supply it); a field an extension owns, carried to every result computed from the failure (the ruling of 2026-11-11, replaced: the field has to be kept at run time and in an exported program, and it lets code go on computing with a failed value); a mark only the kernel can write, told by the kernel (weighed on 2026-11-19 and not taken: a primitive and a mark that must be kept at run time, where an agreed shape needs neither)
- Type: capability
- Significance: 3
- State: written
- Unit: `next/kernel/core.ts`
- Formerly: A failure a program can handle is supplied by an extension

#### Evaluation stops early for two reasons only

- Decides: the kernel stops an evaluation midway when one of its own invariants is broken, which is a fault in the kernel, or when a resource limit is reached. Nothing a program does makes the kernel stop midway. A claim whose evaluation hits a limit is left undecided, not refuted. An evaluation that hits a limit elsewhere ends with the limit named and everything unfinished reported as undecided.
- Depends on: A refutation marks everything computed from it; Evaluation is total over unresolved information
- Options recorded: five classes of abort, capability denial and ill-formed application among them (what the inventory listed; three of the five are refutations or cannot arise)
- Type: capability
- Significance: 3
- State: written
- Unit: `next/kernel/machine.ts`

## Part III: Syntax and modules

### Parsing

A parser is a function, a grammar is a value, and a notation stands for an expression; how grammars read characters, layout and precedence, and what ambiguity is.

#### Parsing is evaluation

- Decides: a parser is a function from a grammar and a text to a description ("A description is plain data in a fixed set of forms"). A text that does not parse is a failure the parser answers, as plain data in the shape every failure has, so a program that parses a text it was sent may handle bad input. The loader claims that a program's own text parsed, so there a text that does not parse is a refutation.
- Depends on: One operation: partial evaluation; The kernel holds no language; An expression is the kernel's value, and a program holds a description of one; A refutation marks everything computed from it
- Options recorded: parsing as a stage before evaluation, outside it (what the code does; rejected: the kernel holds no language and has one operation)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/ext/lib/engine.alg`
- Worked example: `next/ext/lib/examples_forms.test.alg` — a reading is a call that gives every reading as data, or a failure with the farthest byte reached. The index is `next/ext/examples.md`.

#### No parser is privileged

- Decides: a parser is an ordinary extension. A configuration may hold several and may replace the one the platform ships.
- Depends on: Parsing is evaluation; What the kernel requires of an extension; Everything above the kernel is an extension, and there is one way to extend
- Options recorded: one parser built into the platform (what the code does)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Grammars are values

- Decides: a grammar is an ordinary structure: named productions over a small set of rule forms (terminal, reference, sequence, alternatives, repetition, option, guard) and a start symbol. It is built, combined and analysed like any other value, and the kernel knows nothing about it.
- Depends on: One composite kind: Structure; The kernel holds no language; An extension is made of functions and metadata fields
- Options recorded: none recorded (the Pratt and Earley hybrid it replaced is noted as superseded); a grammar as a third kind of extension item beside functions and fields (rejected 2026-11-12: to the kernel a grammar definition is a value)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/ext/lib/grammar.alg`
- Worked example: `next/ext/lib/examples_forms.test.alg` — a grammar made by a function; a grammar made from another leaves the first as it was. The index is `next/ext/examples.md`.

#### Every notation stands for an expression

- Decides: a grammar form maps what it matched to the description of an expression and does nothing else. Free names in it mean what they meant where the form was defined, never what they mean where the form is used.
- Depends on: Meaning comes before notation; Grammars are values; A symbol names something, and the same spelling is the same symbol
- Options recorded: builder functions that run arbitrary code during the parse (deferred in the sources); names captured where the form is used (an earlier state, replaced)
- Type: capability
- Significance: 5
- State: none
- Unit: none
- Worked example: `next/ext/lib/examples_forms.test.alg`; `next/ext/examples/ratio.alg` — a sum whose form gives its total; a notation's sign that gives a call of its module's function, read through `from`. The index is `next/ext/examples.md`.

#### A language checks the names it cares about

- Decides: the extension that reads a text decides which names must be bound, and when. It computes, from the expression it built, the names the expression uses and the names it binds, and states the result as a claim on that constant: true, or the names left over. A utility for this is defined outside the kernel, for parsers and loaders to use. The standard language checks at the end of a text, so a name may be used before it is defined. The kernel is the backstop: it gives a free name no value.
- Depends on: Every notation stands for an expression; Claims are evaluated like everything else; A missing value is a cell that is filled once; The kernel holds no language
- Options recorded: a name bound to nothing is a refutation by the kernel (the review's first recommendation; rejected: a name may be used before it is defined, and the rule differs by language and even by symbol); a name left unbound when its scope is closed is a refutation (rejected: it adds a notion to the kernel and treats every name of a scope alike); a property on symbols that sets how each is declared and bound (adds a language's concept to the kernel); a kernel primitive in expressions that checks a symbol is bound (it would need to know that no binding can still come); the loader asking the kernel to check bindings (the loader would answer for what only the grammar knows); a claim that depends on the name's value (it waits for ever and is never refuted)
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a module calls a function defined further down the file, and misspells another; the first is fine, and the check at the end of the text refutes the second by name.

#### The `grammar { … }` block

- Decides: a grammar is written declaratively: operator clauses (`infix`, `prefix`, `postfix`), rule clauses that define, extend or remove a production, and form clauses whose body names the parts it matches and gives the expression they stand for. Whitespace is allowed between the items of a sequence unless a rule says otherwise, and the text a named part matched is available as a string.
- Depends on: Every notation stands for an expression; Grammars are values
- Options recorded: arbitrary builder functions (deferred); an offside form of the block; splicing a new expression form after the identifier fallthrough (rejected: number-led forms were dead code); a named part's match as a length-typed bits value (rejected: an eight-byte match read as an integer)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### A parser records where each expression came from in its text

- Decides: the place of an expression in its source text is an entry of its description, `at`, which the parser writes: the text's name, and where the part starts and ends, each a location of index, line and column. The kernel keeps a place on what is built from a description and gives it no meaning. The parse tree stays internal to the parser.
- Depends on: Parsing is evaluation; An extension registers its own fields; A value's origin is a description
- Options recorded: the kernel recording source positions in its own origin field (rejected: "Source attachment is not a promise the kernel needs to know about")
- Type: capability
- Significance: 3
- State: written
- Unit: `next/ext/lib/engine.alg`
- Worked example: `next/ext/lib/examples_forms.test.alg` — the place of a number on the second line of a text. The index is `next/ext/examples.md`.

#### Scannerless parsing

- Decides: a grammar reads characters directly; there is no tokenizer. Whitespace is written in the grammar, and keywords and identifiers share one character space.
- Depends on: Grammars are values
- Options recorded: a tokenizer layer, kept as the known optimization "if larger files demand it" (benchmark first); an external LL(k) and Pratt experiment, deferred
- Type: capability
- Significance: 3
- State: written
- Unit: `next/ext/lib/engine.alg`
- Worked example: `next/ext/lib/examples_forms.test.alg` — a number and a quoted text in one grammar, with no pass that cuts words first; space as a terminal. The index is `next/ext/examples.md`.

#### A terminal is a function, so a grammar can define its own

- Decides: a terminal is a function from the parser's position and state to a match or a failure. The terminals the engine's package ships, those for indentation among them, have no special standing. The state has an equality, and the engine keeps what it has tried by rule, position and state. A rule that recurses on the left and is entered again at the same position with a changed state is refused by the engine, since such a recursion need not end.
- Depends on: Grammars are values; No parser is privileged; A composed function is parameters and a body
- Options recorded: terminals built into the engine, with no way for an extension to add one that carries state (what the code does; simpler, and it gives the shipped engine a standing no extension has)
- Type: capability
- Significance: 3
- State: written
- Unit: `next/ext/lib/engine.alg`
- Worked example: `next/ext/lib/examples_forms.test.alg` — a terminal that reads the letter a an even number of times. The index is `next/ext/examples.md`.

#### Offside rule through stateful indent terminals

- Decides: indentation is expressed by four terminals, `NEWLINE`, `INDENT`, `DEDENT` and `SAMELINE`, over a parser state of the columns of the blocks being read. `NEWLINE` matches only when the next content is at the block's column; a line less deep is `DEDENT`'s alone, and a line deeper carries on the line before it, so a continuation line needs no construct of its own. A tab counts as one column, like a space.
- Depends on: A terminal is a function, so a grammar can define its own; Scannerless parsing
- Options recorded: a dedicated continuation construct (rejected); tab handling proposals (tabs forbidden by default, `tab_width` opt-in)
- Type: capability
- Significance: 3
- State: written
- Unit: `next/ext/lib/offside.alg`
- Worked example: `next/ext/lib/examples_layout.test.alg` — brackets balanced by a state and no recursion; blocks by indentation, however deep. The index is `next/ext/examples.md`.

#### Guards and reserved words separate keywords from identifiers

- Decides: zero-width guards (not followed by, followed by, reserved) and named, cumulative sets of reserved words keep keywords out of identifiers.
- Depends on: Scannerless parsing
- Options recorded: reserving `left`, `right` and `none` only inside a `grammar { … }` block, to revisit if the global reservation breaks user code
- Type: capability
- Significance: 2
- State: none
- Unit: none
- Worked example: `next/ext/lib/examples_forms.test.alg` — `if` is no name and `iffy` is; a name with no bracket after it. The index is `next/ext/examples.md`.

#### Named, partially ordered precedence levels

- Decides: precedence levels are named and related by before and after constraints. A constraint on one side is enough wherever it settles every case that arises, and no numbers appear.
- Depends on: Grammars are values; Bindings and extensions may be written in any order
- Options recorded: integer precedence (rejected); requiring a total order (rejected in favour of "specify what you know")
- Type: capability
- Significance: 3
- State: written
- Unit: `next/ext/lib/levels.alg`
- Worked example: `next/ext/lib/examples_rows.test.alg` — three levels each placed by the one it names; two with no order between them, read apart and refused side by side. The index is `next/ext/examples.md`.

#### Ambiguity is a claim

- Decides: "this grammar is unambiguous" is a claim, decided, refuted or left undecided like any other. A text with two parses is a refutation. Precedence levels and longest match are the author's means of removing ambiguity; the order of alternatives is not one. A production may be marked `unambiguous`: where a parse of it is complete it must be the only reading of the text so far. The analyses of a grammar (what can match nothing, what is unreachable, what recurses on the left) are ordinary functions over the grammar value.
- Depends on: Claims are evaluated like everything else; Grammars are values; Bindings and extensions may be written in any order; Named, partially ordered precedence levels
- Options recorded: ordered choice as shipped (the order of alternatives decides); ambiguity as an error of a compile step (the sources' wording; there is no such step, and the general question is undecidable, so a claim with three outcomes is the honest form)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Worked example: `next/ext/lib/examples_forms.test.alg` — `parses` gives both readings of a text that reads two ways; `parse` claims there is one. The index is `next/ext/examples.md`.

#### Parse failure reporting and recovery

- Decides: a failed parse reports the farthest point reached, with what was expected and what was found. Error productions and declared recovery points let one parse report several failures.
- Depends on: Parsing is evaluation; Claims are evaluated like everything else
- Options recorded: recovery as optional (rejected: "core feature, not optional")
- Type: capability
- Significance: 2
- State: none
- Unit: none

### Changing the grammar

How a text changes the language it is written in, how changes combine, and how far one reaches.

#### A text can change the grammar it is read in

- Decides: a form can replace or augment the grammar at the point where it appears, and the text after it is read in the new grammar. Such a form is a production marked `unambiguous`: where a parse of it is complete, it must be the only reading of the text so far, and another reading still open there is a refutation that names both, also where later text would have closed it, because the parser must act at that point. The form stands for an expression that calls `parser.extend`; the parser evaluates it at once, and the engine changes the grammar only from a production so marked, so parsing and evaluation interleave. The right to call `parser.extend` is a capability. Whoever starts a parse hands it to the language's own grammar; a notation brought in with `use` is instantiated with no capability, so no form it adds can change the grammar unless a configuration hands it the right. Such a form is defined by a grammar like any other, so a self-contained language defines its own. No text is scanned ahead of its parse. The parser engine does not change within a text; the grammar it reads the text in may change for each module and in mid-file. Reading a text loads and instantiates each module it uses before the text after that line is read, and evaluates that module's notation; the instance is made with no capability and no input, so a notation depends on neither.
- Depends on: Parsing is evaluation; Every notation stands for an expression; Grammars are values; A system is described in the language of its domain, and that language grows with the understanding
- Options recorded: scanning the text for declarations before parsing it (what the code does, so that it can use a simple parser; rejected: a declaration may appear part way through, and grammars define their own forms of the kind); a declaration naming a grammar expression from a fixed list of combinators (never shipped)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/ext/lib/change.alg`
- Worked example: `next/ext/lib/examples_turns.test.alg`; `next/ext/examples/uses.main.alg`; `next/ext/examples/before.main.alg` — a line that adds a letter to its language, from the next line on; `use` in Allegretto. The index is `next/ext/examples.md`.

#### Every production can be extended

- Decides: a change to a grammar is a set of operations on named productions: add one, append an alternative, replace, remove, wrap. Every production is open to them; none must be marked extensible.
- Depends on: Grammars are values; A text can change the grammar it is read in
- Options recorded: a gate marking which productions may be extended (rejected); a future opt-out to freeze whitespace and core terminals; selecting an alternative by position (allowed, discouraged)
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Worked example: `next/ext/lib/examples_changes.test.alg` — each of the operations on a small grammar of sums. The index is `next/ext/examples.md`.

#### Grammars combine without regard to order

- Decides: two changes to a grammar give the same language in either order, or they conflict, and a conflict is a refutation raised before any text is read in the combined grammar. Adding a form is always allowed. Replacing or removing another grammar's form is explicit and names what it replaces.
- Depends on: Bindings and extensions may be written in any order; Every production can be extended; Ambiguity is a claim
- Options recorded: replacement as an error (rejected in the sources: replacement is a legitimate technique); replacement with a warning (what the code does; rejected under "Bindings and extensions may be written in any order", where replacing is explicit); grammars that combine only when one's chain of bases is a prefix of the other's (what the code requires today)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Worked example: `next/ext/lib/examples_changes.test.alg` — two changes in either order; two that conflict, refused before any text is read. The index is `next/ext/examples.md`.

#### A grammar change reaches to the end of its block

- Decides: a change made inside a block ends with the block; a change at the top of a text ends with the text. It never reaches another text. Two acts have two words: `import` brings a module's bindings only; `use` brings a notation only, to the end of the block it is written in, because the text asks for it. A notation is a value a module exports, a list of changes to a grammar, and `use` names it by a path from the module: `use m.a`. So a module holds as many notations as it exports, and no name is set apart for one. `use` takes no `with` and no `without`; it may name, after `changing`, rules the notation may do more to than add. It is the one declaration a block may hold. A module does not pass a notation on to those that import it.
- Depends on: A text can change the grammar it is read in
- Options recorded: a change reaching always to the end of the text; modules passing a grammar on explicitly
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Worked example: `next/ext/lib/examples_turns.test.alg`; `next/ext/examples/block.main.alg`; `next/ext/examples/after-block.main.alg` — a change made between brackets holds there and not after them; `use` in a block. The index is `next/ext/examples.md`.

#### A notation a text uses can only add

- Decides: a notation that a text brings in with `use` may add productions and append alternatives. It replaces, removes or wraps a production it does not own only where the using text names that production after `changing`. So bringing in a notation never changes the meaning of text that parsed before: it gives meaning only to text that did not parse, and an added alternative that matches what an existing form matches makes two parses, which is a refutation. For a notation that only adds, this is held by the text and not by the grammar: each line after the `use`, to the end of its block, is also read in the grammar as it was before the `use`, and where a reading the line had there is no longer among its readings to the same end, the text is refused, with both readings shown. Three things are checked on the grammar when the notation is brought in, with no text parsed. No word is added to a set of reserved words that a rule in force keeps out, unless the using text names the word. An added terminal writes only the part of the parser's state that its own grammar declares. And no form a notation brings changes the grammar again. A `use` with `changing` is meant to change what the named rules read: its lines are not compared, and what it adds to a rule that a rule in force tests cannot be read is then refused on the grammar unless that rule is named.
- Depends on: A grammar change reaches to the end of its block; Grammars combine without regard to order; Every production can be extended; Ambiguity is a claim
- Options recorded: using a notation as trust in its author, like any dependency, with a tool that shows the expression a text stands for (kept as a tool, not relied on); a change that is explicit only in the library's own grammar (the earlier wording: the user's text says only `use`, so a library could replace the form for `requires` with one that drops the claim, and nothing would be refuted)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Worked example: `next/ext/lib/examples_turns.test.alg`; `next/ext/examples/carried.main.alg`; `next/ext/examples/changing.main.alg`; `next/ext/examples/two-ways.main.alg` — what a notation may do, checked on the grammar; a line that no longer reads as it did, refused with both readings; what is alike; a reading added beside one that stays. The index is `next/ext/examples.md`.

### The parser engine

What any parsing algorithm must do, and how the first engine arrives.

#### Any parsing algorithm will do that meets five conditions

- Decides: the algorithm is free. It must accept left recursion; give no meaning to the order of alternatives; report every parse of a text; settle the parse up to each change of grammar; and carry a state through the parse beside the position.
- Depends on: Ambiguity is a claim; A text can change the grammar it is read in; A terminal is a function, so a grammar can define its own; Scannerless parsing
- Options recorded: GLL (the specification's stated choice); the shipped engine: recursive descent with memoization, ordered choice and left recursion by growing a seed (Warth, Douglass and Millstein 2008); the retired Pratt and Earley hybrid
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Worked example: `next/ext/lib/examples_rows.test.alg` — a rule that begins with itself groups from the left, one that ends with itself from the right; one that reads itself and nothing between is refused. The index is `next/ext/examples.md`.

#### The platform's parser engine ships already built

- Decides: the engine the platform ships is written in Allegro and delivered as expressions, with its inbuilt grammar definitions as data, so that nothing has to be parsed before a parser exists. There is no parser generator: a parser for one grammar is the engine partially evaluated over that grammar.
- Depends on: No parser is privileged; What the kernel requires of an extension; No interface limits optimization; Any parsing algorithm will do that meets five conditions
- Options recorded: a host-code parser supplied as a capability, used to parse an engine written in Allegro (considered 2026-11-12; set aside for expressions built ahead of time); a separate parser generator (not needed: partial evaluation of the engine over a grammar is one)
- Type: implementation
- Significance: 3
- State: written
- Unit: `next/ext/built.ts`

### Modules and programs

Modules as extensions that arrive as files, running a program, and the one evaluation every program gets.

#### A module is an extension that arrives as a file

- Decides: the module loader is itself an extension: it finds a file, has it parsed, evaluates it and yields an extension. A module refers to another module's bindings by naming the module; the values are handed to it, never fetched at the place of use. Importing bindings and changing the grammar a text is read in are two separate things a file can ask for. A program's main file is loaded as a module, by the same loader.
- Depends on: What the kernel requires of an extension; Parsing is evaluation; A capability is granted, never acquired; A text can change the grammar it is read in
- Options recorded: the keywords for the two cases (`use` and `import` today; the choice of keywords is implementation only); loading at the place of use (rejected in the sources)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Allegretto is a small language for the kernel and nothing else

- Decides: Allegretto is the language of the bare kernel. Each of its forms stands for something the kernel has, and it adds nothing of its own: no types, no checks beyond the kernel's claim. It is a usable language, with blocks, bindings, operator expressions and function definitions. A check that the standard language writes as an annotation is written out in Allegretto as a call. It ships with the platform: the kernel's tests, the seed of the standard language and the first extensions are written in it, and so is the work of anyone who builds a language from the bare kernel.
- Depends on: The kernel holds no language; Every notation stands for an expression; Everything above the kernel is an extension, and there is one way to extend
- Options recorded: no text form at all, the first extensions built by host code calling the interface (authoring a parser engine that way costs more than the language does); a text form of a description and no more, fully bracketed, with no operators or blocks (the review session's proposal: the maintainer wants a language usable for tests and the seed); a subset of the standard language's surface without its types (the acceptance stream's first proposal: an operator's meaning there depends on a type the subset does not have)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### The parser engine and the module loader are written in Allegretto

- Decides: the platform's parser engine and its module loader are written in Allegretto, test first and in small steps, with their type checks and other claims written out as calls. They rest on nothing of the standard language.
- Depends on: Allegretto is a small language for the kernel and nothing else; The platform's parser engine ships already built; A module is an extension that arrives as a file
- Options recorded: the standard language, compiled by the previous build as a self-hosted compiler is (rejected by the maintainer: "too risky, and the effort is an investment in the wrong place"); host code (not possible: a parser for one grammar is obtained by evaluating the engine, which must therefore be expressions)
- Type: implementation
- Significance: 3
- State: written
- Unit: `next/ext/lib/loader.alg`

#### A key is made with the module that holds it

- Decides: when a module is made, the kernel derives the module's identity from its content, and makes the module's keys from that identity. A key is a structure that says which module and which slot, carrying a mark that only the kernel writes and that is never carried onto another value. Anyone can build a structure with the same entries; it is not a key. Whether a value is a key, and whether two are the same key, are questions for the kernel, never answered by comparing content. The same module has the same keys in every kernel and every phase, and after it is saved and loaded. No other content has them. A holder of a key can derive further keys from data. A module's identity covers its code and what it declares: each parameter's role and name, and for an import the identity of the module imported. So it covers, through its imports, everything the module depends on, and the same code connected otherwise is another module with other keys.
- Depends on: A module is an extension that arrives as a file; Authority is an unforgeable value; The same program and the same information give the same result; Reading an expression never yields authority; Trust in a value needs no seal
- Options recorded: making a key as an effect, performed once (rejected: it breaks determinism and the rule that only the module being run performs effects, and a saved program's keys would be restored on trust); a key identified by the place in the text where it is made (rejected: another party can read that expression and evaluate it again); a key as bits or a structure with no mark (it could be forged: its content is derived from a hash of public code); a key as an eighth kind of value (the first build; safe with nothing to get right, but a special case where the design already has the mechanism: "Trust in a value needs no seal"); a key as marked bits (would work; a structure's parts are readable, and a derived key has a natural shape); a key as a function made by the kernel
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`
- Use case: a library defines a type with a private member; a program saved on a build server and loaded on a laptop reaches the member with the same key, and no other library can make that key.

#### The loader reaches files through a capability

- Decides: reading a file is an effect. The configuration grants the loader the capability to read; the loader acquires nothing. It looks in the program's own library directory, then the platform's, and a cycle of modules is an error. A browser supplies a different capability to the same loader.
- Depends on: A module is an extension that arrives as a file; A capability is granted, never acquired; A capability is supplied per target; Host code reaches a program only as primitive functions
- Options recorded: one cache per loader (replaced); a missing runtime for asynchronous values treated as an incomplete value (rejected: it is a configuration error)
- Type: capability
- Significance: 3
- State: written
- Unit: `next/ext/lib/loader.alg`

#### There is no separate act of running, and a session at a prompt is a module

- Decides: there is no separate act of running. A session at a prompt is a module whose text arrives one entry at a time: each entry is read in the grammar the earlier entries left and sees the bindings they made. At a prompt a name may be bound again; the new binding holds for the entries that follow, and what earlier entries computed is unchanged. Each entry at a prompt is a module that imports the session so far, so a session has an identity like any module.
- Depends on: A module is an extension that arrives as a file; Phases are configuration; A text can change the grammar it is read in; Bindings and extensions may be written in any order
- Options recorded: a prompt that forbids rebinding, as a file does (rejected 2026-11-12: a prompt needs to allow it)
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Formerly: Running a program is evaluating its main module with a configuration's capabilities

#### Every program is evaluated the same way, however it arrives

- Decides: a program may arrive as an extension in the configuration, as parsed text, as an imported module, as a script or a prompt entry, or as a function that a running program built from a description. The same evaluation and the same checks apply to all: a library is checked exactly as the program that uses it, and a program built by a program is checked like any other.
- Depends on: What the kernel requires of an extension; Parsing is evaluation; A module is an extension that arrives as a file; There is no separate act of running, and a session at a prompt is a module; Claims are evaluated like everything else; Trust comes from the kernel, not the author
- Options recorded: a separate loading path for libraries (the earlier state whose failures motivated the rule)
- Type: capability
- Significance: 5
- State: none
- Unit: none

## Part IV: Allegro Standard

### Types as values

Types are ordinary values that constrain values; every value of the language has one; kinds, conformance by member symbol, the core types over bits, exceptions, generics and typed functions.

#### Types are values that constrain values

- Decides: a type is an ordinary structure, carried in a value's type field, which the type extension owns. Types are built by ordinary calls. A type is a predicate over values, and a type check is a claim.
- Depends on: One operation: partial evaluation; Metadata is a field on every value; One value universe; An extension registers its own fields; Claims are evaluated like everything else
- Options recorded: a privileged type layer (rejected)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### In the standard language every value has a type

- Decides: the language's notation gives every literal and every constructed value a type. An operator applied to a value with no type is a refutation; nothing falls back to an untyped operation. A function from outside the language enters it wrapped in a type that says so.
- Depends on: Types are values that constrain values; Every notation stands for an expression; A refutation marks everything computed from it
- Options recorded: a mode of the platform in which values are typed (the sources' wording; rejected: the standard language is a set of extensions, and a type is a field its notation supplies)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Kinds are types, and Type is its own type

- Decides: a kind is a type whose instances are types (`Type`, `Refinement`, `Interface`, `GenericType`, `Proof`), instance-of is shape-of, members live once on the kind, and `Type : Type` is kept with universe stratification left to the proof-export boundary.
- Depends on: Types are values that constrain values
- Options recorded: a reified Kind tower (rejected); a privileged root (rejected)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Members are keyed by symbol and conformance is membership

- Decides: type members are interned fully-qualified member symbols; a type conforms by drawing another type's member symbols, so two types that each spell `size` do not conform by accident.
- Depends on: A symbol names something, and the same spelling is the same symbol; Types are values that constrain values
- Options recorded: spelling-based nominal chain-walk (replaced); diamonds dedupe by symbol identity or error
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### One meta-type with an optional name

- Decides: `NominalType` collapsed into `Type` with an optional name; named versus anonymous is a value-shape distinction, not a type-of-types distinction.
- Depends on: Types are values that constrain values
- Options recorded: separate nominal and structural meta-types (retired, C7.1); nominal-vs-structural as a mixin (parked)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### One construction surface

- Decides: `define` is uniform at every meta-level, Interface is a refinement of Type and Refinement a sub-kind of Type, and the reserved `construct` define-spec key is the per-kind minting authority (bottoming out in `struct_new`).
- Depends on: Kinds are types, and Type is its own type
- Options recorded: post-hoc `.constructor()` (replaced); the `Type.invariant` fluent API (deleted)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Loose conformance for data, selected by anonymity

- Decides: an anonymous expected type (`~T`, inline `{…}`) matches by base name (duck typing for data at boundaries, patterns and the marked escape hatch); a named expected type takes the declared path; anonymity alone is the switch.
- Depends on: Members are keyed by symbol and conformance is membership; One meta-type with an optional name
- Options recorded: a separate marker for the loose world (rejected); replacing the `__interface` test with a meta-type test (rejected: it would send `~Printable` down the declared path)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### The standard language's handled failure is an exception

- Decides: an exception is a value a program raises and handles explicitly. Until it is handled it is carried to every result computed from it, in a field the standard extension owns. It is not a refutation: the program is reporting an outcome.
- Depends on: A failure a program can handle is plain data of one shape; Types are values that constrain values; Metadata fields are independent
- Options recorded: an error value in a field of the kernel (what the code does; rejected in the Part II review)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### The core types are built over bits

- Decides: the standard language ships Int, Float, String, Bool, Array, Object, Function, None, Any, a type for functions from outside the language, and the exception type. Integers and floats compute through the machine arithmetic primitives the platform ships; a string is bits with a type; Bool is the kernel's two truth values with a type. Array's map, filter and reduce are written in the language, so partial evaluation sees through them. An operator is a method of its operand's type.
- Depends on: In the standard language every value has a type; The kernel's plain data is a sequence of bits, and it gives them no meaning but a count; Machine arithmetic is a set of pure primitives that ships with the platform; The standard language's handled failure is an exception
- Options recorded: host-loop HOFs (rejected: effect and type inference must see through them)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Generics are memoized type constructors

- Decides: a generic is a function from parameters to concrete types; applied concretes are memoized (identity is physical), parameters may be values (`Vector[3]`), and a bare generic in annotation position applies `Any`.
- Depends on: Kinds are types, and Type is its own type
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Function types with bidirectional call-site unification

- Decides: a typed function carries `Function[ParamTypes, ReturnType]`; type variables bind progressively at a call, with information flowing both ways, and a contradiction is a refutation at that call.
- Depends on: Generics are memoized type constructors
- Options recorded: `type_check` wrappers inside bodies (rejected)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### A typed function claims its parameter types on entry and its return type on exit

- Decides: the claims are part of the function's body, so they are evaluated wherever a call is evaluated, with whatever is known there. A parameter claim means the same at every phase. A failed one is a refutation and cannot be caught; a program that takes outside values guards them with the same predicate. The policy "every parameter claim is decided before the run begins" is on by default, and a user may turn it off for a script. Claiming a parameter's type needs the argument: a function that claims one evaluates that argument on entry, where its untyped form would evaluate it only if the body used it.
- Depends on: Function types with bidirectional call-site unification; Claims are evaluated like everything else; A call is evaluated by evaluating the function's body; An extension is made of functions and metadata fields
- Options recorded: a check made by the evaluator before it substitutes arguments (what the code does; rejected in the Part II review: the evaluator calls into no extension)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### `distinct` mints a fresh-symbol newtype

- Decides: `distinct` re-declares members under a fresh scope, so a newtype does not conform to or equal its parent unless a coercion is declared.
- Depends on: Members are keyed by symbol and conformance is membership
- Options recorded: a `distinct` that shares the parent's eq impl (the pre-E1 state; `UserId(42) == 42` was true)
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### The user-facing generics surface and parameter kinds

- Decides: open — which kinds of parameter the language offers and how users define generics; GenericType's missing construct authority is a deferred public surface, not kernel privacy.
- Depends on: Generics are memoized type constructors
- Options recorded: kernel-private construct authority (rejected as amended)
- Type: capability
- Significance: 2
- State: none
- Unit: none

### Refinement types

A refinement is a type plus a predicate; what the extension can decide without search; shape and knowledge; no declared inheritance; construction as a claim.

#### Abstract domains as sound approximations

- Decides: the standard extension recognises a predicate as an interval, an equality, an inequality or opaque, and each recognised form answers a question about a value as decided or undecided. An opaque predicate stays a residual claim. No search runs.
- Depends on: One operation: partial evaluation; Claims are evaluated like everything else
- Options recorded: canonical predicate sets with online reasoning (rejected: "carry the facts, let the prover use what it needs")
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Refinement types

- Decides: a refinement is a type plus a predicate (`Int & _ > 0`) that shares its parent's member set, carries an abstract domain for entailment, and is chained left-associatively one layer per clause; its constructor wraps and checks the parent's.
- Depends on: Types are values that constrain values; Abstract domains as sound approximations
- Options recorded: sized types (rejected in favour of abstract domains, totality.md §6)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### Shape and knowledge are separate

- Decides: a value's shape (its type with member-transparent refinement layers walked off) drives dispatch, while knowledge (refinement bounds, domains, predicate sets) is a monotonic lattice excluded from identity, equality and dispatch; a refinement that mints its own members is a shape.
- Depends on: Refinement types
- Options recorded: fusing type and knowledge (rejected: every annotation would be a coercion); "refinements never add behaviour" (corrected)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Declared inheritance dissolves into conformance, refinement and composition

- Decides: there is no declared is-a edge between concrete types; the relations are member-symbol conformance, refinement (`Type.refines`) and composition (member bundles), with no `extend` sugar.
- Depends on: Members are keyed by symbol and conformance is membership; Refinement types
- Options recorded: `__extends` chain with explicit-error-on-conflict multiple inheritance (dissolved); `extend` sugar (rejected: migration decisive)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Invariants are refinements

- Decides: a lifecycle invariant is a refinement layer (`T & pred`, records reaching fields through `_`), and it persists down a chain because the layer is structurally present, not because of an inheritance policy.
- Depends on: Refinement types; Declared inheritance dissolves into conformance, refinement and composition
- Options recorded: a fluent `Type.invariant` with an `__invariantsList` and inheritance through `extend` (deleted)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Constructing a refined value claims its predicate

- Decides: `Positive(-1)` is a refutation. A program that wants to test a value calls the predicate. Where the argument is not yet known the claim is residual, and so is the construction.
- Depends on: Refinement types; Claims are evaluated like everything else; A refutation marks everything computed from it; Invariants are refinements
- Options recorded: a failed construction as an error value the program may handle (what the code does, by an earlier ruling that reserved the promotion for the maintainer; promoted 2026-11-12)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### An interface is a type drawn from, not instantiated

- Decides: an interface is a declaration-only type, recognised by `InterfaceKind`'s predicate (no construct); conformance to it is symbol membership, and Allegro has no abstract types. An interface refuses a method body.
- Depends on: Declared inheritance dissolves into conformance, refinement and composition; One construction surface
- Options recorded: "all members are signature-only" as the definition (rejected: every plain record would qualify)
- Type: capability
- Significance: 2
- State: none
- Unit: none

### Reaching a member

A key for secrecy, a claim about origins for discipline, and what a module hands out.

#### A private member is one whose key not all code holds

- Decides: a private member is an entry of a structure keyed by a key: one of the keys of the module that defines the type. Reading the structure with that key gives the member. No other code reaches it, by any name or place: such an entry has no place, is not counted among the structure's entries, and is not handed to a primitive function, so nothing without the key can tell that it is there. A saved program records key slots, never keys. Printing a value omits what the printer cannot reach, and conformance counts only the members the asking code can reach.
- Depends on: Authority is an unforgeable value; Reading an expression never yields authority; Members are keyed by symbol and conformance is membership; A key is made with the module that holds it
- Options recorded: a mediated lookup in four stages with one policy hook for user code, and a kernel-made capsule that answers whether a scope holds a name (what the code does; dissolved: the kernel calls into no extension, and the environment is not a value); a member symbol identified by a name, which can be guessed
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Who may use a member is a claim about where the access was written

- Decides: private, protected, read-only and caller-based rules are claims about where an access was written. Each part of an expression carries a mark the kernel writes: the function it was written in, and through that the module. The mark stays with the part when a call is opened, and what a notation's form supplies carries the notation's mark while what the user wrote inside the form keeps the user's. No phase drops it and nothing can forge it. Such a claim is refuted like any other; where a phase that holds no capability decides it, that is before any effect. For strict control the two mechanisms combine: the type's module keeps the key and hands out an accessor whose body makes the claim.
- Depends on: A private member is one whose key not all code holds; A value's origin is a description; Claims are evaluated like everything else; A refuted value never reaches an effect; No argument can be inspected
- Options recorded: access decided by who is asking at the moment of access (rejected in Part II with authority by identity); a third mechanism for caller-based control (not needed: a key and a claim about origins combine)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Export marks the binding, and a module with no exports is open

- Decides: `export NAME = …` marks the binding, never the value. A module hands out what it exports, and what it does not hand out cannot be reached. A module that declares no exports hands out everything. Everything means its bindings: a module's keys and the capabilities it was given are its parameters, and are never handed out.
- Depends on: A module is an extension that arrives as a file; A capability is granted, never acquired
- Options recorded: an `exported` value-plane channel (deleted: `y = x` copied export-ness)
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Imported modules are typed objects whose type encapsulates

- Decides: an imported module is a typed object whose members are the module's exports and nothing else.
- Depends on: Export marks the binding, and a module with no exports is open; In the standard language every value has a type
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none

### The surface language

The spellings a programmer writes: blocks, declarations, conditionals, annotations, pattern matching.

#### Indentation blocks, with brace and offside both as the goal

- Decides: the base surface opens blocks by indentation (offside rule) and an expression continues across lines when the next line is indented deeper; Allegro should support both brace-delimited and indentation syntax, and until then every new construct must work in both modes.
- Depends on: Offside rule through stateful indent terminals
- Options recorded: Scala 3 / F# dual-mode precedent; block idiom as `@longest` Alt of braced and offside forms; brace-delimited blocks; both modes in one grammar (`@longest` over braced and offside alternatives)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Refinement types written `T & predicate` with `_` as the value

- Decides: a refinement is written `Base & predicate` where `_` names the value, and `ensures` uses the same `_` for the return value.
- Depends on: Refinement types
- Options recorded: `Refinement.define({refines, where, preserve})` as the combinator form beside the operator
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Function declarations with `=>`

- Decides: a function is declared `name(params) => body`, a lambda is `x => body` or `(x, y) => body`, and closures are ordinary nested lambdas.
- Depends on: Meaning comes before notation
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Expression-valued `if then else`

- Decides: `if c then a else b` is an expression built on the kernel's one conditional. A branch that may not be taken is evaluated without capabilities.
- Depends on: A branch that may not be taken is evaluated without capabilities; Every notation stands for an expression
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### The `Y of x` component-access form

- Decides: a metadata field of a value is read by the expression form `Y of x`, as in `type of x`. Reading a field an extension registered is free to any code. `source of x` reads a value's origin, which is a description: it is read under the right the reading code holds, shows only what that right covers, and gives nothing where the phase kept no origin.
- Depends on: Metadata is a field on every value; An extension registers its own fields; A value's origin is a description
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Type annotations on parameters and returns

- Decides: parameters and returns carry `: Type` annotations, and generics are written `Array[Int]`. Each annotation stands for a claim.
- Depends on: A typed function claims its parameter types on entry and its return type on exit; Every notation stands for an expression
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Statement forms that declare a binding

- Decides: a library's `stmt_form` may expand to `binding_decl(name, value[, type])`, which becomes a binding checked like `name: type = value`, so a declaration statement is refuted when its check fails.
- Depends on: Every production can be extended; Type annotations on parameters and returns
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### `when / is / then` pattern matching

- Decides: matching uses `when x is P then e` with nominal, structural and nested destructuring and `and`/`or` guards; a type pattern resolves first (value pattern matches the primary, type pattern matches the input's type, or either for a type input). It is built on the kernel's one conditional.
- Depends on: The `grammar { … }` block; Types are values that constrain values; Expression-valued `if then else`
- Options recorded: ML-style, Rust-style and arrow-style syntax (rejected: `when/is/then` matches `if/then/else`); ML-style, Rust-style, arrow-style matches (rejected: `when/is/then` matches `if/then/else` and reads without verbosity); a `match … with | …` form shipped as an extension demo
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Combinators before keyword declaration syntax

- Decides: types, interfaces, refinements and member modifiers are declared through combinator calls (`Type.define`, `Interface.define`, `private(...)`), and keyword declaration syntax waits until the API patterns settle, lowering to the same attributes when it lands.
- Depends on: One construction surface; A private member is one whose key not all code holds
- Options recorded: keyword type-declaration syntax now (deferred); keyword syntax (`private x: Int`); `readonly(...)` reserved and inert
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### String interpolation with braces

- Decides: a string literal interpolates `{expr}`, with `\{` and `\}` as escapes.
- Depends on: Meaning comes before notation
- Options recorded: none recorded
- Type: capability
- Significance: 1
- State: none
- Unit: none

### Claims and proofs

Nothing is a claim until someone makes it; claims about every value, proof terms as proposals, deciding without search, sampling, and the four strengths.

#### Nothing is a claim until someone makes it

- Decides: a type annotation, a refinement, a contract, an assertion, a law, a theorem, a bound on capabilities and a declaration that a function terminates are all claims, and a refuted one halts its phase. A finding about code that claimed nothing is a report. A project may make claims wholesale, such as "every function terminates". It may not soften a refutation.
- Depends on: Claims are evaluated like everything else; Correctness and safety are one kind of claim
- Options recorded: three severities (halt, error value, information) and a per-project configuration that promotes or demotes each finding (what the sources design; rejected: a refuted claim halts and that is not configurable)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### A claim is needed where it is made

- Decides: every form of the standard language that makes a claim places it among the statements of the block it is written in: a type on a binding, a contract, a theorem, `verify`. A statement is always needed, in written order, so the claim is always evaluated. What the claim is about is needed there too: a binding with a type is evaluated at its line, not when it is first used. Where a text writes the kernel's claim as a value, it is evaluated only if something needs it, and the check at the end of the text reports a claim nothing needs.
- Depends on: Nothing is a claim until someone makes it; An expression is evaluated when its value is needed; Sequence is one kernel primitive; A language checks the names it cares about
- Options recorded: a claim evaluated when its value is needed, like any expression (a claim written on a binding nothing uses would never be evaluated, where the tools promise every claim); a check phase that needs every binding of a module (it would find claims on bindings and miss those inside values)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### A claim about every value is decided by evaluating it with the value unknown

- Decides: a proposition is an expression that evaluates to true or false. A claim about every value is decided by evaluating it with the value unknown: if the residual is true, the claim holds for all values. Enumerating a finite type decides it too. Deciding is reduction, never search, and a refuted claim carries its counterexample.
- Depends on: One operation: partial evaluation; Claims are evaluated like everything else; Only the kernel records the outcome of a claim; Evaluation is total over unresolved information
- Options recorded: an SMT fallback (future, "per the thesis"); SMT, structural type checking, symbolic execution (each the pick of an existing system; evaluation named as the underexplored position)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### A proof term is a proposal

- Decides: a theorem is a named claim, and `verify` makes an anonymous one. `by <term>` offers an expression whose evaluation decides the claim; the kernel checks that it establishes exactly what was stated. A refused proposal never refutes its claim: the claim's outcome is what evaluation gives, and the refusal is recorded with the proposal and the rule's explanation. Binding a proof value makes no claim. Rules such as reflexivity, symmetry, transitivity and congruence are functions of the standard extension, and a result decided with their help names that extension.
- Depends on: A claim about every value is decided by evaluating it with the value unknown; Anyone may propose, and the record shows who; Every result says how strongly it holds
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### The standard extension decides without search, and a proposer searches

- Decides: the standard extension decides claims without search, in order of preference: evaluation; entailment from a refinement's domain; equational rules through `by`; enumeration of a finite type. Search belongs to a proposer. The platform ships one, the standard deriver, which a build runs on each claim still undecided after evaluation: it evaluates with the value unknown, then samples, then derives, within budgets counted in steps that the build configures. A counterexample refutes; none found leaves the claim sampled; a derivation decides it, as strongly as what it rests on. The kernel checks every proposal. Found proofs are stored where the configuration says and checked again at every build. The deriver holds no capability.
- Depends on: A claim about every value is decided by evaluating it with the value unknown; A proof term is a proposal; Abstract domains as sound approximations
- Options recorded: full symbolic induction and symbolic-input `proven` (follow-ons); SMT (future); SMT (deferred to the fallback leg)
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Formerly: Discharge mechanisms without search

#### Bounded sampling for universal claims

- Decides: sampling has a configurable allowance: a count of samples with a cap of steps for each, over a fixed sequence that takes small values first. A failure is a refutation with the counterexample. The result's strength is sampled. Full symbolic induction is a follow-on.
- Depends on: The standard extension decides without search, and a proposer searches; Every result says how strongly it holds
- Options recorded: full symbolic induction; symbolic-input verification (both deferred)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Four strengths, one vocabulary

- Decides: every claim of the standard language carries one of the four strengths: decided, sampled, assumed, undecided. How a claim was decided is found in its origin.
- Depends on: Every result says how strongly it holds; Bounded sampling for universal claims; A value's origin is a description
- Options recorded: six tiers for laws and four for termination (what the code has)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Tactics as a pure Allegro library

- Decides: reusable proof strategies (`same`, `flip`, `step`, `chain`, `rewrite`) are a library of plain Allegro over the kernel's combinators, adding no primitive.
- Depends on: A proof term is a proposal; Everything above the kernel is an extension, and there is one way to extend
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none

### Equality and laws

Equality by shape, the default equality, lawful interfaces and the strength of a law.

#### Lawful interfaces

- Decides: any member set may carry laws: members whose propositions over all values are schemas at declaration, and become one claim per law when a type draws the set. Until decided, each is undecided. Laws attach to the set because a law may reference several members.
- Depends on: Members are keyed by symbol and conformance is membership; A claim about every value is decided by evaluating it with the value unknown
- Options recorded: `law refl:` statement sugar (later); laws only on interfaces (rejected: member-set-general)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Equality dispatches on shape, then coerces, else not-equal

- Decides: `==` compares same-shape values with the shape's `equals`; for different shapes it coerces both operands to a least common type over declared coercions (`Coercion.declare(A, B, fn)` on the pair, with preservation and coherence obligations); with no path the answer is false, never an error.
- Depends on: Shape and knowledge are separate; Lawful interfaces
- Options recorded: a reserved `coerce` key on the target type (rejected for the standalone pair form); erroring on unrelated shapes (rejected)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Default equality belongs to the standard extension

- Decides: every structure-backed type gets the standard extension's structural equality: same shape, then field by field or element by element. Bool's equality laws are decided by enumeration. Those of Int, Float and String are assumed, and named with the platform, until proved against the primitives' reference definitions. A law derived from the laws of a type's fields carries their strength. An override carries the three law claims. None and exceptions compare by identity, and Bool is not equal to Int. It compares the members it can reach: two values that differ only in a private member are equal to code without the key.
- Depends on: Equality dispatches on shape, then coerces, else not-equal
- Options recorded: declaring a Bool→Int coercion (recommended against: Bool is not a number)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Law strengths and the transitivity gate

- Decides: each law claim carries one of the four strengths, and a proof records the equality and the strength it rests on. The transitivity rule refuses a custom equality whose transitivity is neither decided nor assumed.
- Depends on: Lawful interfaces; Four strengths, one vocabulary; A proof term is a proposal
- Options recorded: gating everything at once (rejected: would halt existing programs; strictness ships incrementally)
- Type: capability
- Significance: 3
- State: none
- Unit: none

### Effects

An effect is the use of a capability; parts and narrowed forms; how a bound is written.

#### An effect is the use of a capability

- Decides: what a function may do is read from the capabilities it holds: those it is given and those in its body. A function that holds none is pure. A function that takes a function can do what its own capabilities and its argument's allow. An operation the platform cannot analyse is a capability a configuration supplies.
- Depends on: A capability is granted, never acquired; What code may do is bounded by the capabilities it is given, and that bound is a claim; Reading an expression never yields authority; Host code reaches a program only as primitive functions
- Options recorded: effect labels as values in a lattice, inferred by propagation, with effect variables for polymorphism, `opaque` for the unknown and an `unsafe` hierarchy accepted on the author's word (what the sources design and the code partly builds; dissolved: an effect is a capability call, and capabilities are granted); asking whether a value is resolved yet (`is_resolved`; removed 2026-11-12: no use case, and behaviour that differs by phase can be had by other means)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### A capability has named parts and narrowed forms

- Decides: `files.read` is a part of the `files` capability, and reading one path is a narrowed form of `files.read`. Holding a capability means holding its parts; holding a part or a narrowed form gives nothing wider.
- Depends on: An effect is the use of a capability; Authority is an unforgeable value
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### A bound on capabilities is written in an `effects` clause or a type slot

- Decides: a function states its bound with an `effects` clause; a parameter's bound is written in its type slot (`f: pure`). Each stands for the claim Part II defines. A function-typed parameter with no bound makes no claim.
- Depends on: An effect is the use of a capability; What code may do is bounded by the capabilities it is given, and that bound is a claim; Every notation stands for an expression
- Options recorded: auto-promoting each unannotated parameter to a fresh effect variable (the first plan; rejected: a bare lowercase name would silently capture a binding)
- Type: capability
- Significance: 2
- State: none
- Unit: none

### Contracts

A contract becomes knowledge that travels with the value; clauses as notation; matches that cannot fall through.

#### A contract is a predicate that becomes knowledge, discharged by PE

- Decides: `assert`, `requires` and `ensures` are claims, and a claim that holds becomes knowledge of the value, so a later claim of the same property is decided by what is known. There is no separate contract checker.
- Depends on: Shape and knowledge are separate; One operation: partial evaluation; Nothing is a claim until someone makes it
- Options recorded: a standalone contract checker (rejected)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### What is known about a value travels with the value

- Decides: knowledge is a field of the standard extension. Inside a branch, the names tested are rebound to values that carry the extra fact; after `assert` or `requires`, for the rest of the scope. The arms of a pattern match narrow knowledge as the branches of `if` do.
- Depends on: A contract is a predicate that becomes knowledge, discharged by PE; An extension registers its own fields; Expression-valued `if then else`; `when / is / then` pattern matching
- Options recorded: two carriers, the value and a set of facts on the scope (what the code does; dissolved in the Part II review); arms of a pattern match that do not narrow (one source says so, another says they do; ruled 2026-11-12: they narrow)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### A match where no arm matches is a refutation

- Decides: falling through a pattern match is a wrong program, so a match that can fall through refutes the program, and exhaustiveness needs no analysis of its own. An `else`, a wildcard or a pattern that binds anything covers a match. Where the subject's possible values are not known, the claim is undecided.
- Depends on: `when / is / then` pattern matching; A refutation on a path that may be taken refutes the program; What is known about a value travels with the value
- Options recorded: a separate analysis reporting at the level of information until a project promotes it (what the code does, by an earlier ruling that reserved the promotion for the maintainer; promoted 2026-11-12)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### A body clause is a notation

- Decides: `requires`, `ensures`, a bound on capabilities, `decreases` and `total` are leading statements of a function's body, and each stands for a claim placed in the body.
- Depends on: The `grammar { … }` block; Every notation stands for an expression; Claims are evaluated like everything else
- Options recorded: `assert`-at-entry plus a let-binding wrapper (v1, reshaped); an eval-time magic `_` (rejected for a parse-time lambda); bespoke peelers per analyser (forbidden); none recorded for the position; a misplaced `ensures` is a no-op, not an error (the `effects_decl_marker` precedent)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Contract checks sit at function entry and return

- Decides: `requires` is claimed on entry and `ensures` on return. Both are part of the body, so each is evaluated wherever a call is evaluated, with what is known there.
- Depends on: A contract is a predicate that becomes knowledge, discharged by PE; A body clause is a notation; A call is evaluated by evaluating the function's body
- Options recorded: v1's sink-based relocation to each call site (open)
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Unification in patterns

- Decides: open — full unification in pattern mode.
- Depends on: `when / is / then` pattern matching
- Options recorded: none recorded
- Type: capability
- Significance: 1
- State: none
- Unit: none

### Termination and completion

Termination as a claim, completion as termination plus arrival, and how a decrease is recognised.

#### Termination is a claim

- Decides: that a function terminates is a claim, made by `total` or wholesale by a project. It is decided by a function of the standard extension evaluated over the function's expression. `decreases` offers a measure; `assume terminates` gives the strength assumed; `partial` makes no claim. A function that takes a function terminates if its argument does, and says so. A claim about every value of a recursive function's result is as strong as the function's termination claim and no stronger: decided with a decided one, assumed with `assume terminates`, and assumed, naming the function, where no termination claim is made.
- Depends on: Nothing is a claim until someone makes it; One operation: partial evaluation; A body clause is a notation; Four strengths, one vocabulary
- Options recorded: possible non-termination as an effect, `div`, so that totality reuses the effect calculus (what the code does; rejected: an effect is the use of a capability, and not terminating is not one)
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Completion is totality and liveness

- Decides: a program completes if it terminates and every value it waits for arrives. A capability's supplier declares whether its values arrive (a delay does; a fetch is assumed to), and that is never inferred.
- Depends on: Termination is a claim; A missing value is a cell that is filled once; Four strengths, one vocabulary
- Options recorded: inferring liveness (rejected)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Termination by bounded decrease

- Decides: a recursive call decreases when an argument is `param - K` (literal K > 0) and the callee's parameter type has a non-negative lower bound read from refinement domains; a detected decrease on an untyped parameter stays silent.
- Depends on: Abstract domains as sound approximations; Termination is a claim
- Options recorded: always requiring `decreases`/`partial`; auto-detect structural with everything else `partial`; sized types (rejected for abstract domains)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Mutual recursion requires every edge to decrease

- Decides: over Tarjan SCCs, every in-cycle call must decrease individually; per-function `decreases` covers what the structural test cannot.
- Depends on: Termination by bounded decrease
- Options recorded: a common lexicographic measure per cycle (replaced; kept as the fallback)
- Type: capability
- Significance: 2
- State: none
- Unit: none

### When a check fails

Purity of equality and invariants, assumptions on the record, counterexamples, and predicates that explain a refusal.

#### Equality, coercion and invariant predicates hold no capability and terminate

- Decides: the implementation of an equality or a coercion, and an invariant predicate that inspects its value, hold no capability and carry a termination claim. A violation is a refutation that names what was held.
- Depends on: An effect is the use of a capability; Termination is a claim
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### An assumption is always on the record

- Decides: a trust boundary is a recorded assumption, with the strength assumed: `Law.assume`, `assume terminates`. A form that attaches a fact without recording it is retired. What rests on an assumption names the module whose code made it and the assumption itself, as written, so everything that rests on one assumption can be listed. A configuration may withdraw an assumption, one by one or every one a module makes: a withdrawn assumption is not taken on trust but evaluated as a claim, and comes out decided, refuted or undecided. Nothing assumes a claim false: the kernel derives nothing from an assumption, so there would be nothing to see; whoever doubts a claim withdraws it, or supplies a value that makes it false.
- Depends on: Four strengths, one vocabulary
- Options recorded: rejecting `assume` (v1, superseded); surfacing `assume_invariant` as-is (rejected)
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Every failure carries a legible counterexample

- Decides: termination and exhaustiveness findings carry one-line executable witnesses, contract and refinement failures render the violated constraint and the actual Int value, a refinement predicate may return an error value whose text becomes the message, and an in-body `assert` over parameters is suggested as a `requires`.
- Depends on: Abstract domains as sound approximations; Termination by bounded decrease; A refutation marks everything computed from it
- Options recorded: silently promoting asserts to the interface (rejected: suggestion only)
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### A predicate can explain its refusal

- Decides: a predicate may answer an explanation in place of false. Anything other than true refutes the claim, and the refutation carries what the predicate answered, so a model's failures are reported in the model's own terms with no registry of renderers.
- Depends on: Refinement types; Constructing a refined value claims its predicate; Every failure carries a legible counterexample
- Options recorded: a renderer hook `T.onFailure` (the v1 sketch, archived); a registered slot or renderer registry (rejected); deferring rendering until the primitive version ran (the 2026-10-25 ruling, lifted at C1)
- Type: capability
- Significance: 3
- State: none
- Unit: none

## Part V: Vivace

> **What Vivace is for.** A model is a description of a system, written in a language made for its domain and precise enough to be checked. A meta-model is that language: its types, its notation and its claims. Modelling is the practice of building a shared understanding of a system by writing, checking and revising models of it. Allegro is a platform for checked languages. Vivace is narrower: it supplies the meta-models and the tools for constructing models, inspecting them, transforming them, relating them and searching them.
>
> Two things are already decided by earlier parts. A model is checked with the same rigour as any other program. Checking a model and running it are the same evaluation, without and with the capability to act.
>
> The goal: declarations and rules, findings and failures are each written in the language that expresses them most clearly and efficiently. A language is extended so that it corresponds more closely to a model, never because a rule could not otherwise be said.
>
> Two observations. Real problems need several models that interact in subtle ways, which is a central difficulty of model-driven engineering. Many domains need search and optimization, which are hard to state in traditional programming languages.
>
> Beyond modelling, Vivace brings meta-modelling: the discipline and the means of building and evolving models. It supplies tools to analyse a model, logically and empirically; it does not supply the answers.

### Models

A model is a value; transformations are models; models relate only through declared mappings.

#### A model is a value

- Decides: a model is a value built from a meta-model: the language it is written in, with its types, notation and claims. Ordinary functions construct it, inspect it, transform it and compare it, and Vivace supplies the meta-models and tools for doing so.
- Depends on: A system is described in the language of its domain, and that language grows with the understanding; A language inherits every check of what it is built on; One value universe; Types are values that constrain values
- Options recorded: a model that exists only as program text, or only as a set of types (not chosen: neither can be searched, compared or mapped by ordinary functions)
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### A transformation is a model

- Decides: a transformation from one model to another is written declaratively, as a model that defines a function, and is never only an imperative function. It can therefore be inspected, compared and checked like the models it relates.
- Depends on: A model is a value; A mapping between models is itself a checked value
- Options recorded: transformations as imperative functions, opaque to everything but a call
- Type: capability
- Significance: 4
- State: none
- Unit: none

#### Two models relate only through a declared mapping

- Decides: every relation between two models is a mapping that is declared, formally defined and checked. Vivace defines each kind of mapping through which models can relate.
- Depends on: A transformation is a model; A mapping between models is itself a checked value
- Options recorded: models coupled implicitly, through shared names or code that reads both
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### A change to a model is a mapping from the old one

- Decides: evolving a model uses the mechanism that relates two models: the new version is related to the old by a declared mapping, with claims about what it preserves.
- Depends on: Two models relate only through a declared mapping
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none

### Search and optimization

Solving as proposing, a solver that sees its problem unevaluated, and the difference between feasible and best.

#### Solving is proposing a value for an unknown, and the kernel checks it

- Decides: a model with parts not yet supplied is a claim waiting for values. A search routine, an outside solver, a person or an AI may supply them. None needs to be trusted, because the candidate is evaluated.
- Depends on: A model is a value; Anyone may propose, and the record shows who; When information arrives, what waited on it is evaluated again; The kernel trusts only what it has evaluated
- Options recorded: a solver whose answer is accepted on its word
- Type: capability
- Significance: 5
- State: none
- Unit: none

#### A solver reads the residual of its problem

- Decides: a solver's problem is a function of its unknowns. The solver specializes it and reads the residual by describing it: which unknowns each remaining constraint mentions gives the order of search and the sub-problems that are independent. A candidate is tried by calling the specialized function. Fixing some unknowns is a second specialization. The caller grants the right to describe as an ordinary function that closes over its key, so the key never leaves its module. A candidate the solver works out from the residual's form, by inverting part of it, is proposed as plain data and checked by the call. How a notation writes an unknown is the notation's choice.
- Depends on: Solving is proposing a value for an unknown, and the kernel checks it; A function can be specialized with its parameters unknown; No argument can be inspected; Evaluation is total over unresolved information; Reading an expression never yields authority; Describing a function requires authority
- Options recorded: a primitive that asks of any value whether it is resolved (`is_resolved`, removed in the Part IV review: it makes any function's behaviour depend on the phase; here only a function that declares an unevaluated argument sees a residual, and it sees it by reading an expression)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Formerly: A solver sees its problem unevaluated

#### Feasible is decided; best says how strongly it holds

- Decides: that a candidate satisfies a model is decided by evaluation. That no better candidate exists is a claim over all candidates: decided only by exhausting them, and otherwise sampled or assumed. Search finds a feasible answer; optimization claims the best.
- Depends on: Solving is proposing a value for an unknown, and the kernel checks it; Every result says how strongly it holds; A claim about every value is decided by evaluating it with the value unknown
- Options recorded: one verdict for a solution, with no distinction between satisfying the model and being the best
- Type: capability
- Significance: 4
- State: none
- Unit: none

### Analysing models

Meta-modelling as analysis with tools, and the questions left open.

#### A model's quality is a question for analysis

- Decides: whether a model is effective, efficient or correct, and when it should be split in several, are questions Vivace gives the tools to analyse, logically and empirically. It does not give the answers. A logical finding is a claim about a model or its meta-model; an empirical one is a measurement over the model's uses, and says so in its strength.
- Depends on: A model is a value; Every result says how strongly it holds
- Options recorded: rules that pronounce a model good or bad
- Type: capability
- Significance: 3
- State: none
- Unit: none

### Units of measure

A worked language: evidence for the decisions of this part, not a set of book decisions in its own right.

#### Dimensions as data, named dimensions as refinements over one Quantity

- Decides: a dimension is structural data (the full seven-vector of SI base dimensions) and each named dimension is a refinement over one `Quantity` record, so dimensional soundness is refinement discharge, with a mechanics-focused shipped unit set.
- Depends on: Refinement types; Default equality belongs to the standard extension; A module is an extension that arrives as a file; A language inherits every check of what it is built on; Correctness and safety are one kind of claim
- Options recorded: dynamically minted nominal dimension types (rejected: would push to host code; revisitable at the user-generics surface); a reduced base dimension set (rejected); dynamically minted nominal dimension types (rejected: pushes toward host code and memo identity; a smaller base-dimension set
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Quantity laws at honest tiers

- Decides: the quantity laws are shown at their real strengths (sampled, assumed, undecided), loudly, rather than restricting the demonstration to laws that are decided.
- Depends on: Law strengths and the transitivity gate; Every result says how strongly it holds; Dimensions as data, named dimensions as refinements over one Quantity
- Options recorded: kernel-dischargeable laws only (rejected)
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Number-anchored quantity literals

- Decides: the units DSL works with zero grammar through typed operators; `use units` adds only number-anchored literals (`3 m/s^2`, `^` inside unit expressions only, horizontal whitespace between number and unit), and every computed value goes through the ordinary operator algebra.
- Depends on: Dimensions as data, named dimensions as refinements over one Quantity; The `grammar { … }` block
- Options recorded: bare-identifier juxtaposition (rejected: ambiguity); a global `^` operator (rejected); `in` conversion keyword (deferred: it interacts with the syntax track)
- Type: capability
- Significance: 1
- State: none
- Unit: none

#### Conversion sugar with `in`

- Decides: open — `5 km in m` sugar is deferred; `.to(m)` is the surface.
- Depends on: Number-anchored quantity literals
- Options recorded: including `in` in U2 (rejected for now: collides with a future `use X in {…}`)
- Type: capability
- Significance: 1
- State: none
- Unit: none

### Plans as outcome graphs

**Held, not ruled.** A worked language is evidence for the decisions of this part, and its internal design is largely arbitrary. The maintainer set the pilots aside until the foundational decisions are clear. These entries keep their first-proposal wording, apart from dependency names. Known conflicts with the ruled parts, for when the pilot is taken up: "Two enforcement shapes for a well-formed plan" has a constructor that yields an error value, where a failed construction is now a refutation and an open plan is one that claims nothing yet.

#### A plan is an outcome graph with derived wiring

- Decides: a plan is a DAG of nodes with typed inputs and outcomes, whose edges are derived from wiring an outcome into every input of the same type in scope, with names assigned only where a match is ambiguous; the performer is metadata, never structure.
- Depends on: A model is a value
- Options recorded: a task-focused model (rejected); explicit dependency edges (rejected: they duplicate the types and drift)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Leaf and composite nodes, with `uses` to borrow a plan

- Decides: a node is a leaf (estimate, instructions) or a composite with its own internal graph whose declared outcomes must be what that graph produces, and `Name: uses Other` makes a separately declared plan a node's graph, across files through `import`.
- Depends on: A plan is an outcome graph with derived wiring; A module is an extension that arrives as a file
- Options recorded: a separate sub-plan notion (avoided)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Failure handlers over outcomes

- Decides: a node declares the failure types it can raise (`fails:`); `on F:` inside a composite is an alternate graph that must produce the composite's outcomes from the scope's inputs and the outcomes upstream of every raiser; a failure propagates to the nearest matching handler, an unhandled one escalates to the plan's caller without a finding, and a handler for an undeclared failure is refused.
- Depends on: Leaf and composite nodes, with `uses` to borrow a plan
- Options recorded: re-escalation on an unreachable outcome as an accepted shape (the archived default, replaced by refusal at A4)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Two enforcement shapes for a well-formed plan

- Decides: the plan constructor yields an error value in domain terms when a check fails (guarded construction, weaker than a refutation), while a binding annotated `WellFormedPlan`, which the `plan` statement expands to, is refuted where its check fails.
- Depends on: Claims are evaluated like everything else; Statement forms that declare a binding
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Planning surface conventions

- Decides: one declaration keyword `plan`; no keyword for sub-units, a capitalised name with `:` and an indented block being a node; reserved lowercase configuration keys (`inputs`, `outcomes`, `estimate`, `instructions`, `budget`, `on`, `retry`, `uses`, `fails`, `options`).
- Depends on: Indentation blocks, with brace and offside both as the goal; A plan is an outcome graph with derived wiring
- Options recorded: `process`, `procedure`, `project` as declaration keywords (rejected until a distinction earns one); `node`, `step`, `action`, `sub-plan` for sub-units (rejected: each implied a performer or a granularity)
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Bracket constraints as refinements, named as predicate fixtures

- Decides: `[predicate]` after an input or outcome is a refinement over the port's type, the predicate a snake_case fixture in the manner of behaviour-driven tests; a fixture on an outcome is a promise, on an input a requirement its producer must carry, and every node outcome must be consumed or declared.
- Depends on: Refinement types written `T & predicate` with `_` as the value; A plan is an outcome graph with derived wiring
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Planning-local effort and money, durations from the units DSL

- Decides: effort and money are planning-local record types with their own arithmetic, so a mismatch is an error in planning vocabulary, while durations reuse the units DSL's time dimension.
- Depends on: Dimensions as data, named dimensions as refinements over one Quantity
- Options recorded: generalise `lib/units.alg` to named non-SI base dimensions (left to the units design); plain numbers (rejected: loses the dimensional error); planning-local `Duration` (rejected for durations)
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Estimates roll up, budgets are proved

- Decides: estimates are leaf costs in measures (duration, effort, money) that roll up as an upper bound (serial durations, a missing measure contributing nothing, a retry multiplying by its maximum attempts, handlers included in `rollup_bound`), and a budget is a constraint the rollup must not exceed, checked dimensionally.
- Depends on: A plan is an outcome graph with derived wiring; Planning-local effort and money, durations from the units DSL
- Options recorded: budgets reported rather than proved (rejected); handlers outside the bound (the A3 reading, replaced at A4)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Scheduling, resources, performers and latitude

- Decides: whether and how plans carry scheduling, resource management, performer assignment and latitude grading; all are absent from a valid plan today, performer probably metadata.
- Depends on: A plan is an outcome graph with derived wiring
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none

#### Fan-in through an explicit aggregator node

- Decides: several outcomes join only through an explicit aggregator node (or a branch or a handler), and a universal fan-in shorthand is deferred.
- Depends on: A plan is an outcome graph with derived wiring
- Options recorded: universal fan-in shorthand (deferred)
- Type: capability
- Significance: 1
- State: none
- Unit: none

#### Explicit `raise` and failure context in handlers

- Decides: whether a handler gets an explicit "cannot recover, propagate" directive and whether its graph may read what failed.
- Depends on: Failure handlers over outcomes
- Options recorded: auto-escalation (today)
- Type: capability
- Significance: 1
- State: none
- Unit: none

### Finding solutions to a plan

**Held, not ruled.** A worked language is evidence for the decisions of this part, and its internal design is largely arbitrary. The maintainer set the pilots aside until the foundational decisions are clear. These entries keep their first-proposal wording, apart from dependency names. Known conflict: "Library search over kernel residuals" computes a plan's bound in library code, where evaluating the plan with its choices unknown should give it; an expedient, with "A solver reads the residual of its problem" as the target.

#### Choices, templates and solution finding by enumeration

- Decides: a node with `options:` is a choice, a plan with choices is a template, and `solve` enumerates resolutions, keeps the well-formed ones and answers the best by the bound's effort and then its duration, naming the cheapest failing resolution when none fits.
- Depends on: Estimates roll up, budgets are proved; A model is a value
- Options recorded: scheduling under a resource limit; completion from a catalog; retry tuning (weighed and deferred); inference rather than choice
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Completion from a catalog

- Decides: a gap is what the wiring and outcome checks already report, a catalog is a list of nodes and plans, and `solve_from` fills the plan's own scope's gaps by chaining catalog nodes backward to a depth, then resolves, with no syntax marking a gap.
- Depends on: Choices, templates and solution finding by enumeration
- Options recorded: completion inside composites (kept a finding); a surface form for catalogs (waits)
- Type: capability
- Significance: 3
- State: none
- Unit: none

#### Library search over kernel residuals

- Decides: the planning search computes its bound directly in the library rather than leaving choices unresolved and reading an interval off the kernel's residual rollup; revisit when a model's constraint is a predicate the kernel already reasons about.
- Depends on: Completion from a catalog; A claim about every value is decided by evaluating it with the value unknown
- Options recorded: kernel residuals with interval domains (rejected: needs interval arithmetic over quantities, predicate propagation onto residuals and a read-back surface, and yields a bound, not a selection)
- Type: implementation
- Significance: 3
- State: none
- Unit: none

#### Search beyond enumeration

- Decides: whether to add branch-and-bound over partial resolutions when a template outgrows enumeration.
- Depends on: Choices, templates and solution finding by enumeration
- Options recorded: branch-and-bound (named as the next step)
- Type: capability
- Significance: 2
- State: none
- Unit: none

## Part VI: Building and running programs

> **Who does what.** The kernel evaluates, and records the outcome of claims. A launcher is host code that creates a kernel, gives it its first extensions and capabilities, and starts an evaluation. A primitive function is a function whose body is host code; it is effectful or pure, and a capability is a named set of effectful ones. An extension is Allegro code: the parser engine, the module loader, the standard language, a domain language. A saved program rebuilds a program in a kernel without parsing. A configuration is all the information that determines an execution.
>
> **How the platform is used.** Running a script. Checking a project. A session at a prompt. Building in one place and running in another. Exporting to a target platform. Embedding a kernel in an application. A page in a browser. A tool reading a phase's result. A person or an agent answering obligations.

### The kernel's interface

A passive kernel, what its interface offers and never exposes, limits, and the hook for diagnostics.

#### The kernel is passive

- Decides: the kernel acts only on calls of its interface. It starts nothing, reads nothing and knows nothing of configuration or phases.
- Depends on: What the kernel requires of an extension; The kernel's primitives are pure and few
- Options recorded: a kernel that reads its configuration and loads its extensions itself
- Type: capability
- Significance: 4
- State: written
- Unit: `next/kernel/machine.ts`
- Use case: a test harness creates a kernel, makes three calls and discards it; nothing else has happened.

#### What the kernel's interface offers

- Decides: a caller can construct values (bits, symbols, structures, expressions, primitive functions, composed functions); bind a symbol to a value in a scope; create a scope, as a child of another or sharing nothing with any other; evaluate an expression in a scope; fill a cell when a value arrives; read a result with its metadata; obtain a residual; set limits; and receive kernel faults.
- Depends on: The kernel is passive; One value universe; The environment is not a value; A missing value is a cell that is filled once; Evaluation stops early for two reasons only
- Options recorded: no stated interface, each host reaching into the evaluator (what the code does)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: an application embeds a kernel, binds its own data as values, evaluates a rule and reads back the result and what it rests on.

#### No interface call writes a bare claim outcome

- Decides: the outcome of a claim enters a kernel in two ways only: the kernel decides it, or it is restored with its builder's name. A field an extension owns is never written through the interface; the extension's constructors are replayed.
- Depends on: What the kernel's interface offers; Only the kernel records the outcome of a claim; An extension registers its own fields
- Options recorded: an interface call that sets any field of any value
- Type: capability
- Significance: 5
- State: written
- Unit: `next/kernel/machine.ts`
- Use case: a host-code extension tries to hand the kernel a value marked as proven; no call exists that would do it.

#### Limits are step budgets

- Decides: a count of steps limits two things, and they are kept apart. A budget bounds the whole work of one evaluation, or of one attempt inside it; it is never filled up again, and when it is spent the evaluation is over, at its limit. A slice bounds how long one call into the kernel runs before it returns; when it is spent nothing is over: the work is paused, and the next call goes on with it, with a slice of its own. A limit by the clock belongs to the launcher, which turns time into slices. An evaluation with a budget is also available to code inside the kernel, for evaluating what it does not trust. A limit leaves claims undecided, and never decides one differently: where the steps run out may vary with the order in which values arrive, with sharing and with the kernel variant. Nothing else bounds an evaluation but memory: a recursion may be as deep as its budget allows. A step is a bounded amount of work: the kernel charges its primitives on bits by the bits they handle, and a structure handed to a primitive function by its entries, so a budget bounds memory as well as time, up to a constant. A refutation outranks a limit: an evaluation that has met a refutation and then spends its budget ends refuted, and its result says that looking for further refutations was cut short. When a budget is spent, what the evaluation had paused or waiting is dropped, and an answer that arrives for it later is ignored; effects already performed stay performed. An evaluation made for a text nobody trusts yet, to read its notation or to try a proposal, runs under a budget the configuration sets.
- Depends on: What the kernel's interface offers; Evaluation stops early for two reasons only; The same program and the same information give the same result
- Options recorded: limits by the clock inside the kernel (rejected: the same program would give different results)
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a solver gives each candidate ten thousand steps; a candidate that runs out is undecided, and is so on every machine.

#### One task runs at a time, and a slice never changes what happens

- Decides: a task is one piece of work the kernel can run, pause and take up again: an evaluation, or work that an `also` left going. The kernel runs one task at a time. Inside one evaluation the tasks that are ready are taken in the order their answers arrived, and each runs until it finishes or waits; none is interrupted for another. A slice that runs out pauses the task that was running, and that task is the first to go on. So the order of effects follows from the program and its information and never from how a launcher cut the time, as it never follows from how many answers were filled before the kernel was called. Among separate evaluations the launcher chooses which goes on. Computing on several processors at once is a capability's business: a worker that runs another kernel.
- Depends on: Limits are step budgets; The same program and the same information give the same result; The kernel is passive
- Options recorded: tasks taking turns of a fixed number of steps set in the configuration (not taken now; it would stay the same on every run, because steps are counted and not timed, and can be added when a program needs it: without it a task that computes for long holds back the others of its evaluation); a paused task going to the back of the line (rejected: the order of effects would follow from the size of a slice)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: a page gives the kernel five milliseconds at a time; a server with a thousand requests in flight performs the same effects in the same order as it would with no slicing at all.

#### Diagnostics are a hook the kernel offers its host

- Decides: which branches a run took, a trace of an evaluation, and stopping at a place are built on one hook that the kernel offers its host and never Allegro code. The hook reports what the kernel does (a branch taken, a call opened, a claim decided) with the place of the part. The holder of the kernel is trusted as the launcher is and already reads every body, so the hook gives no new authority. A capability for diagnostics, where there is one, is the launcher's, made on the hook.
- Depends on: What the kernel's interface offers; A description is plain data in a fixed set of forms
- Options recorded: instrumenting a program with calls to a diagnostic capability (rejected: a module's identity is its content, so the instrumented module is another module and its stored outcomes no longer match; counts of steps shift; a function built again is its builder's; and it cannot see what is not in the text, such as what waits and what was evaluated ahead); building each diagnostic into the kernel (rejected: it grows what is trusted)
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a coverage report lists the branches no test took, each by file and line, for a program that ran exactly as it does without the report.

### Configuration

What configuration is, where it is read from, and configuration as a model.

#### Configuration is all the information that determines an execution

- Decides: it includes which kernel to use; the definitions of capabilities, phases and pipelines; which implementation each capability maps to; the parser engine and the module loader; information about the environment; and the parameters of the invocation. How much of it the launcher manages and how much Allegro code manages is left open on purpose.
- Depends on: The kernel is passive; Phases are configuration; A capability is supplied per target
- Options recorded: a fixed split between a launcher's configuration and a program's inputs (the review's first proposal; withdrawn: a launcher may be minimal, and what Allegro code manages is open to partial evaluation and to claims)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: the same program is checked on a laptop and run on a server; only the configuration differs.

#### Configuration sources have a priority, and a result says which supplied each value

- Decides: configuration is read from sources in a stated order, the highest first: the command line, files, the environment, what is built into the launcher. A value a higher source sets replaces the same value from a lower one, and a value missing from one source is taken from the next below it. Each value has a rule for which sources may set it, and the launcher holds those rules: the kernel, the accepted keys and the ceiling of capabilities are set only by the launcher and the command line, and so are granting the inspection right, allowing restore, keeping origins and turning off a default policy; a project's file may choose its parser and its loader. A loader a project chose runs under the ceiling the launcher set, as any code of that project does. The result of an execution records which source supplied each value.
- Depends on: Configuration is all the information that determines an execution; Every result says how strongly it holds
- Options recorded: silent override by the highest source
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a flag on the command line replaces a value from the project's file, and the report shows that it did.

#### A full configuration is a model, evaluated in a first phase

- Decides: a configuration is written in a language of its own and evaluated like any model, in a phase that runs before the others. Only the minimum needed to start stays in host form.
- Depends on: Configuration is all the information that determines an execution; A model is a value
- Options recorded: configuration as files in a host format, read by the launcher only
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a project's configuration claims that no phase is given network access; the claim is checked before anything runs.

### Launching

The launcher's criterion, the ceiling, startup step by step, and many invocations.

#### The launcher does only what cannot be done in Allegro

- Decides: a launcher is host code invoked on a system to create a kernel and have it evaluate a program. It must load a kernel, give it the first extensions and capabilities, and start the evaluation. Anything more a launcher does is an earlier phase, run ahead of time and saved, so a minimal launcher and a fully loaded one are the same design at different points.
- Depends on: The kernel is passive; What the kernel's interface offers; The kernel contains only what no extension could supply
- Options recorded: a launcher with duties fixed by the platform
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: an exported program's launcher holds every extension it needs already built; a development launcher holds a parser and a loader and finds the rest.

#### Only the launcher sets the ceiling

- Decides: the capabilities a launcher gives an execution are a ceiling: no code inside can exceed it. Within it, code still has to be handed a capability, by value.
- Depends on: The launcher does only what cannot be done in Allegro; A capability is granted, never acquired; What code may do is bounded by the capabilities it is given, and that bound is a claim
- Options recorded: capabilities bound by name where all code can reach them (rejected: nothing is granted by name)
- Type: capability
- Significance: 5
- State: written
- Unit: `next/launch/launcher.ts`
- Use case: a check phase is launched with no capability to act; nothing the program loads can write a file.

#### Startup, step by step

- Decides: (1) a launcher is invoked with a configuration and a phase. (2) It creates a kernel, which has its kernel primitives and nothing else. (3) It loads the first extensions, each once and in the order their dependencies require; the first are saved programs, since no text can be read before a parser exists. (4) It creates the capabilities of the ceiling and hands each to the code the configuration names. (5) It builds the main program's expression, usually by asking the loader for the main module, and has the kernel evaluate it. (6) It delivers values that arrive later. (7) When nothing waited for is outstanding it handles the result, or the program has done so through a capability.
- Depends on: The launcher does only what cannot be done in Allegro; Only the launcher sets the ceiling; What the kernel requires of an extension; A module is an extension that arrives as a file; There is no separate act of running, and a session at a prompt is a module
- Options recorded: none recorded
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: `allegro check project.alg`: the seven steps, with an empty ceiling at step 4.

#### One kernel serves many invocations

- Decides: a launcher may have one kernel evaluate a stream of commands, events or requests, each with the capabilities it is handed. The stream may equally be handled by Allegro code through a capability.
- Depends on: What the kernel's interface offers; Only the launcher sets the ceiling; There is no separate act of running, and a session at a prompt is a module
- Options recorded: a new kernel for every invocation
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a server answers each request in a fresh scope that holds only that request's capabilities.

### Capabilities and primitive functions

Capabilities defined once and implemented per target, modules as functions of them, three strengths of loading, reference definitions.

#### A capability is a named set of effectful primitives

- Decides: a capability is defined once, in Allegro, by its name and its parts, so that a bound on capabilities can name it. It is implemented per target by primitive functions, and it is what gets granted. A primitive function that performs no effect needs no grant.
- Depends on: Host code reaches a program only as primitive functions; A capability is supplied per target; A capability has named parts and narrowed forms; An effect is the use of a capability
- Options recorded: capability definitions held in configuration only (not chosen: a program's bounds must be able to name them)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: `files` is defined once with the parts read and write; the terminal and the browser each implement it.

#### A module is a function of its capabilities, inputs and imports

- Decides: a module is a function. Its parameters are the capabilities and inputs it declares, and the modules it imports. Its body holds its bindings and its top-level statements, in written order. Loading a module from a record constructs that function and evaluates nothing. Instantiating it is a call, with one argument for each capability and input. Nobody passes an import: the kernel supplies the module made under the identity declared, and the importing module instantiates it in its own body, as a binding. By default an import hands the imported module each capability and input it declares that the importing module holds under the same name; the import may hand another value for a name, or withhold one, and a withheld one is a refusal that happens when it is used. One that the imported module declares and nothing hands it is a finding when the importing text is read. A module is instantiated once for each distinct set of arguments, and instances that differ only in their capabilities and inputs have the module's identity and its keys. An input is a named value of plain data: the configuration supplies it to the module being run, and an importing module to a module it imports. An input not supplied is unknown, so a phase evaluates the module with it unknown and a later phase supplies it.
- Depends on: A module is an extension that arrives as a file; Only the launcher sets the ceiling; A capability is granted, never acquired; The loader reaches files through a capability
- Options recorded: capabilities passed only as arguments to an entry function (a narrower form of the same thing)
- Type: capability
- Significance: 4
- State: written
- Unit: `next/launch/launcher.ts`
- Use case: a logging module declares output; the module that imports it hands over a narrowed form that can only append to one file.
- Formerly: A module is a function of the capabilities it declares

#### A module's top-level statements happen when it is instantiated

- Decides: a module's top-level statements happen when it is instantiated, in written order. The launcher instantiates the module being run. Any other module is instantiated when a module that imports it first needs it, and never if nothing does. Loading performs nothing. That a library's top level performs no effect is a claim a project or a language may make, checked like any bound on capabilities.
- Depends on: A module is a function of its capabilities, inputs and imports; Bindings and extensions may be written in any order; The same program and the same information give the same result
- Options recorded: any module may perform top-level effects, in dependency order, with the order among independent modules unspecified (rejected: that order would be observable); a saved program that evaluates at load (rejected: the loader loses control of when effects happen); top-level effects gathered into a function under a reserved name (the maintainer's suggestion; the module as one function is the same idea without the name)
- Type: capability
- Significance: 3
- State: written
- Unit: `next/launch/launcher.ts`
- Use case: a library's author leaves a `print` at its top level; the check phase refutes it, where another platform would print on every import.
- Formerly: Only the module being run performs effects when instantiated

#### Loading is three capabilities of rising strength

- Decides: loading a module from text, loading a saved program in data form, and loading host code are three capabilities. Text is checked like any program. Data is confined to the kernel's interface. Host code can do anything, so its capability is given only to trusted code and is narrowed to a list of files pinned by content hash. A configuration can claim that no host code is loaded after startup.
- Depends on: A module is a function of its capabilities, inputs and imports; The loader reaches files through a capability; A capability has named parts and narrowed forms; Host code reaches a program only as primitive functions
- Options recorded: host code loaded by the launcher only (safer; it stops a program choosing its drivers); a list of allowed paths (weaker: a file can change between the check and the load)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: a program that connects to several databases loads only the drivers it needs, from a pinned list.

#### Every pure primitive the platform ships has a reference definition

- Decides: the meaning of a pure primitive is a composed function. The host code is an optimisation claimed equal to it, and anyone can run on the definitions alone, trusting only the kernel.
- Depends on: Host code reaches a program only as primitive functions; Machine arithmetic is a set of pure primitives that ships with the platform; No interface limits optimization
- Options recorded: purity and meaning of a primitive taken on its author's word (the default until a definition exists)
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: integer addition is defined on bits in Allegro; the machine's adder is used, and a doubtful result can be recomputed without it.

### Phases

The three shipped phases, residuals handed on, and defining or extending a phase.

#### The platform ships three phases: check, run and export

- Decides: a phase is one evaluation, defined by the information and the capabilities available to it. Check evaluates a program with no capability but the loader's, which reads files in the project's and the platform's directories and nowhere else, and reports on every claim. Run supplies capabilities. Export emits code for a target in place of performing capabilities.
- Depends on: Phases are configuration; Only the launcher sets the ceiling; A capability is supplied per target
- Options recorded: seven phases (invocation, configuration, compile, emit, package, deploy, execute; the sources' list, kept as phases a project may define); a fixed pipeline of stages (what the code does)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: a commit hook runs check; a deploy script runs export and then, on the target, run.

#### A phase hands its residual to the next

- Decides: the residual of a phase is a program, and the next phase evaluates it further in the same execution, as the kernel holds it. A sequence of phases is a pipeline. A phase may state what it must leave decided before the next begins. A later execution runs the phases again, from the saved programs and with stored outcomes restored: no residual is saved between executions. A residual leaves the kernel by export.
- Depends on: The platform ships three phases: check, run and export; Evaluation is total over unresolved information; A refuted value never reaches an effect
- Options recorded: phases that each start from source; a residual saved as a record and loaded in a later execution (not taken on 2026-11-18: the record would hold marks, other modules' keys and values with fields, which only a kernel can vouch for, so it would load only on its builder's word; taken up again with export, which has to carry a residual out of the kernel)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: a build phase resolves everything but the request data; the server's run phase starts from that residual.

#### A project defines a phase or extends one

- Decides: a phase is defined by naming its extensions, its capabilities, what it must leave decided and what happens to its result. A project extends a shipped phase by adding to any of these.
- Depends on: A phase hands its residual to the next; Nothing is a claim until someone makes it; Configuration is all the information that determines an execution
- Options recorded: a fixed set of phases
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a project extends check with the claim that every function terminates, and adds a package phase after export.

### Saved programs and export

Saved programs, restoring outcomes, target platforms, when a kernel is needed, rewrites by laws, distribution.

#### A saved program is a recorded sequence of interface calls

- Decides: a saved program rebuilds a program in a kernel without parsing. Its data form is a record that constructs values and can do nothing else: it cannot evaluate, fill a cell, set a limit or reach any scope. What it yields is a module function. It names the pure primitives it needs by content hash and never names a capability; a capability reaches it only as an argument when the module is instantiated. A host-code form is also offered: it can hold primitive functions and even implement a capability, and is loaded as host code is.
- Depends on: What the kernel's interface offers; A phase hands its residual to the next; Loading is three capabilities of rising strength
- Options recorded: host code only (the maintainer's first definition: efficient, but loading it is running arbitrary code); data only (cannot hold a primitive function)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: the standard language is built once and saved; every later start replays the record.

#### A saved program names what it needs by content hash

- Decides: a saved program names each primitive function and each extension it depends on by a hash of its content. A mismatch at load is a refutation.
- Depends on: A saved program is a recorded sequence of interface calls; Bindings and extensions may be written in any order
- Options recorded: trusting that the loading execution has the same versions; version numbers
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a saved library built against one arithmetic implementation refuses to load beside another.

#### A stored outcome is restored with its builder's name

- Decides: because evaluation is deterministic, a stored outcome is what the loading kernel would compute. Restoring one stamps it with the identity of whoever built the saved program, and nothing removes the stamp. The kernel computes the claim's key itself, from the claim and what it rests on, so an outcome cannot be attached to another claim. Restore is a capability narrowed to one builder, and a configuration may withhold it. An outcome that rests on a capability's answer is never stored: it is decided again when the program is loaded. Deciding again is always available. Only a claim with nothing unknown under it is restored: no parameter but the module's key slots and imports, which its identity fixes, and no cell. A claim over an input or over a function's parameter is decided where it is evaluated and is never stored.
- Depends on: No interface call writes a bare claim outcome; A saved program names what it needs by content hash; The same program and the same information give the same result; Every result says how strongly it holds
- Options recorded: deciding everything again at every load (nothing trusted, nothing saved; kept as an option); restored outcomes that drop to assumed; restore as a call only a launcher can make (safer, and it stops loaders written in Allegro)
- Type: capability
- Significance: 5
- State: none
- Unit: none
- Use case: a team's build server saves a library with its laws decided; a developer's kernel restores them stamped with the server's name, and an auditor decides them again.

#### A target platform is a model, and export is a transformation into it

- Decides: export maps a residual expression to a target's code. The target platform is a model, and the mapping is declared as every transformation is. Export includes the target's own capabilities for the phases that follow there: deploy, load, run, invoke. JavaScript is the first target.
- Depends on: A phase hands its residual to the next; A transformation is a model; Two models relate only through a declared mapping; A capability is supplied per target
- Options recorded: a code generator outside the language (the sources' plan; it named continuations and algebraic effects, which go: an effect is the use of a capability)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: a service is exported to JavaScript with the target's own implementation of HTTP for its run phase.

#### Saving is export to a target whose model is the kernel's interface

- Decides: a saved program needs no mechanism of its own: it is what export produces when the target is the kernel's interface.
- Depends on: A saved program is a recorded sequence of interface calls; A target platform is a model, and export is a transformation into it
- Options recorded: a serialiser of its own
- Type: implementation
- Significance: 2
- State: none
- Unit: none
- Use case: the tool that saves the parser engine is the export phase with one more target.

#### An exported program needs a kernel only if it handles expressions at run time

- Decides: most exported programs are graphs of functions turned into target code and carry no kernel. A claim over an input that arrives at run time becomes an ordinary check. A program that evaluates constructed code, loads modules, changes grammar over text it receives or reads residuals needs a kernel: it carries one, loads one as a library, or carries one specialised to it once the platform hosts itself.
- Depends on: A target platform is a model, and export is a transformation into it; One operation: partial evaluation
- Options recorded: a kernel in every exported program
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a command-line tool exports to a few hundred lines with no kernel; a notebook server exports with one.

#### An exported program behaves as the program does in a kernel

- Decides: an exported program, run with its target's capabilities bound, behaves exactly as the same program evaluated in a kernel with the same capabilities bound. This holds for an executable whose wrapper binds the console, the file system and the network, and for a deployed artifact that has its environment and resources attached at deployment. Tests hold the two paths together for every target.
- Depends on: A target platform is a model, and export is a transformation into it; A phase hands its residual to the next; The same program and the same information give the same result
- Options recorded: none
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: a service passes its tests in a kernel with a stand-in network; the exported service, with the target's network bound, gives the same answers.

#### A law licenses a rewrite, and the rewritten program carries the law's strength

- Decides: an optimiser may rewrite a program by a law. The result is as strong as the law: a rewrite by a decided law changes nothing in what the program rests on; a rewrite by a sampled or assumed law says so. A capability's supplier may declare laws about it; those are assumed.
- Depends on: Lawful interfaces; Four strengths, one vocabulary; No interface limits optimization; A target platform is a model, and export is a transformation into it
- Options recorded: an optimiser with rules of its own, trusted
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a library proves that mapping twice equals mapping once with the composed function; the optimiser fuses the two loops.

#### How extensions are distributed

- Decides: open — as text or as saved programs, with a manifest (the hashes of the program, the kernel, its dependencies and its configuration), a signature, and versions; and how the platform itself is packaged for a browser.
- Depends on: A saved program names what it needs by content hash; A stored outcome is restored with its builder's name
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a team publishes a domain language; another team loads it and sees whose build its results rest on.

### Trust

What is trusted, what a result names, policies, builders, the kernel's identity, purity.

#### Three things are trusted: the kernel, the launcher and primitive functions

- Decides: everything else is checked. Allegro code from any source is evaluated like any program; a proposal is never trusted; a saved program is trusted as far as its builder and can be decided again. Two pieces of Allegro code are checked and still relied on, because of what they are handed: the loader is handed every capability a program gets, and the parser gives every text its meaning. Neither can do more than it is handed, and a result names both. Host code that holds the kernel object is trusted as the launcher is: Allegro code never holds it, and reaches restoring, inspecting and loading only through capabilities the launcher makes from it, each as narrow as its decision says. A primitive function's content hash is the statement of whoever registered it, and so is "pure"; a pure primitive is available to all code, so reviewing a primitive includes reviewing that word.
- Depends on: Trust comes from the kernel, not the author; The launcher does only what cannot be done in Allegro; Host code reaches a program only as primitive functions; Every program is evaluated the same way, however it arrives
- Options recorded: none recorded
- Type: capability
- Significance: 5
- State: none
- Unit: none
- Use case: an organization reviews one kernel, one launcher and a dozen primitive functions, and nothing of the four hundred libraries it uses.

#### A result names everything it rests on

- Decides: beside the extensions and capabilities Part I names, a result names the kernel variant, the configuration and its sources, the loader and the parser by module identity with the source that chose each, the primitive functions by their stated hashes, the builders of saved programs and the target. A result lists its claims: one record for each claim as written, with how many of its evaluations came out decided, assumed, undecided and refuted, how many wait, the reasons given and what the outcomes rest on.
- Depends on: Every result says how strongly it holds; Three things are trusted: the kernel, the launcher and primitive functions; A stored outcome is restored with its builder's name; Configuration sources have a priority, and a result says which supplied each value
- Options recorded: none recorded
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: a report says a property is decided, by this kernel, with these two primitives, on outcomes restored from one named builder.

#### A policy is a claim over what a result rests on

- Decides: a policy is stated on a phase, as what it must leave decided; on a capability, as a requirement on what its inputs rest on; or as a profile, a named set of such claims that an organization adopts whole. A policy can only add requirements, and policies combine by conjunction: code inside can be stricter than its configuration and never looser.
- Depends on: A result names everything it rests on; Nothing is a claim until someone makes it; Only the launcher sets the ceiling
- Options recorded: policy as settings of a tool, outside the language
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: a profile lets the deploy capability accept only values that rest on no sampled claim and on builders the organization lists.

#### A builder is identified by hash, then manifest, then signature

- Decides: in stages: content hashes for every artifact; a manifest for each saved program; a signature on the manifest, verified by a pure primitive, with the accepted keys in the configuration. Because evaluation is deterministic, anyone can rebuild a saved program and compare.
- Depends on: A stored outcome is restored with its builder's name; The same program and the same information give the same result
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a user who trusts no builder rebuilds a library from its text and finds the same hash.

#### A kernel is identified by hash, and there is one

- Decides: a kernel is identified by hash, and there is one. A result names the kernel it rests on by that hash.
- Depends on: Three things are trusted: the kernel, the launcher and primitive functions; A result names everything it rests on
- Options recorded: every variant trusted alike; one variant, small and slow, as the reference, with any other trusted as far as it agrees with it (the ruling "One reference kernel is the root of trust", reversed 2026-12-13: the reference had fallen behind the kernel in use, and keeping it ran the tests twice)
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a result decided last month names the kernel that decided it; a reader compares that hash with the kernel they run.

#### A primitive's purity is assumed and named unless something stronger is shown

- Decides: by default a pure primitive is taken as pure on its declaration, and results name it. Three things are stronger: sampling it; a target that runs it with no access to the outside, which enforces purity; and its reference definition.
- Depends on: Host code reaches a program only as primitive functions; Every pure primitive the platform ships has a reference definition; The same program and the same information give the same result
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a string library ships as a WebAssembly module with no imports; it cannot read the clock.

### Tools

Tools that read results, what check reaches, a capability a phase leaves out, commands, summaries, the tools for proposing, tracing.

#### A tool reads a phase's result and adds no analysis of its own

- Decides: everything a tool shows was computed by evaluation and is in the result: types, claims and their strengths, what each rests on.
- Depends on: Phases are configuration; Every result says how strongly it holds
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: an editor plug-in and the command line show the same strength for the same theorem.

#### Check reaches every claim

- Decides: an early phase such as check does not have a program's inputs or the answers of its effects. A claim it evaluates comes out one of three ways: decided, because it did not depend on what is unknown or is true whatever that is; refuted, because it is false whatever that is; or it waits, and the result names what it waits for. Check evaluates speculatively: it performs nothing, and takes both branches of a conditional whose condition is unknown. So it reaches every claim a run could reach. What it does not go into is told, and not passed over in silence: a function with its parameters unknown, called or not, a binding nothing reads, an argument nothing needs, an entry nothing reads. The phase chooses which of those are evaluated too, by the project's configuration; the kernel has no default for it. A claim says the program is right, and a refuted claim halts; a value a right program must cope with, such as bad input, is failure data that the program handles, and not a claim. A test is a claim, and its result is the claim's record. A configuration may require more, such as that no claim is left waiting.
- Depends on: A function can be specialized with its parameters unknown; A tool reads a phase's result and adds no analysis of its own; Every result says how strongly it holds
- Options recorded: a claim on an unknown value is skipped (rejected: silently); check runs tests only (rejected: a claim in a function no test calls is never seen)
- Type: capability
- Significance: 4
- State: none
- Unit: none
- Use case: a module claims `n > 0` under `if mode == \`strict`. Check does not know `mode` or `n`. The claim is reached and reported as waiting for the input `n`.

#### A phase leaves a capability out as not yet given or as not needed

- Decides: a phase may run without a capability in two ways, and which is the phase's choice alone; a capability's definition says nothing about it. Not yet given: a later phase supplies it. A call on it waits, what depends on its answer waits, and the result says so. Not needed: no call on it is to happen in this phase. A call is removed, and with it the work of its arguments; a program that reads its answer gets the empty structure, so leaving out a capability whose answers are read is the mistake of whoever configured the phase. A capability a run needs is not yet given at check; a capability only an early phase uses is not needed at run. Which capabilities an early phase has for itself, and what their effects are, is decided later.
- Depends on: A missing value is a cell that is filled once; Phases are configuration
- Options recorded: the capability's definition marks the parts that may be left out (rejected by the maintainer: it is the phase's responsibility only); a third kind of primitive for a report that is performed while evaluating ahead (not taken: what an early phase reports from code it only reaches speculatively is read from what specialization leaves, or from the kernel's hook)
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a module writes a note through a capability check gives it. At run the launcher leaves that capability out as not needed, and the statement after the note is not held.

#### A command is a configuration

- Decides: each command of the platform names a phase and a way of presenting its result. `allegro` with a file runs it; with no argument it starts a prompt.
- Depends on: A project defines a phase or extends one; A tool reads a phase's result and adds no analysis of its own
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none
- Use case: a project adds its own command by naming a phase and a report.

#### A module's summary is the weakest strength among its claims

- Decides: the first thing a user sees about a module is one word: refuted, undecided, assumed, sampled or decided. The detail is one step away.
- Depends on: A tool reads a phase's result and adds no analysis of its own; Four strengths, one vocabulary; From experiment to proof without rewriting
- Options recorded: a proof transcript as the default surface (rejected by principle 7)
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a reviewer scans forty modules, sees three marked sampled, and opens those.

#### Open obligations are listed for any proposer

- Decides: a tool lists every claim that waits for a value: a theorem without a proof, a gap in a model, a law not yet decided. An obligation is named by its module and the claim's name. The default list shows the project's own claims, and the libraries' when asked. The list has a form for programs and a form for people, with the last failure and what is in scope.
- Depends on: Anyone may propose, and the record shows who; Solving is proposing a value for an unknown, and the kernel checks it; A tool reads a phase's result and adds no analysis of its own
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: an agent reads the list, proposes a catalog entry for a plan's gap, and check is run again.

#### One primer for every proposer

- Decides: the guide to answering obligations is one document, and it is what a tool sends to a language model.
- Depends on: Anyone may propose, and the record shows who
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none
- Use case: a new contributor and a model start from the same page.

#### A proposer answers with only the missing value

- Decides: a proposal is the value an obligation waits for and nothing else: a proof term, a catalog entry. A tool places it, has the claim evaluated again, and keeps it only if the claim is decided, for a bounded number of attempts. A proposal is a description, so it holds no capability. An obligation states what its unknown may be handed when it is used, and by default that is nothing.
- Depends on: Open obligations are listed for any proposer; One primer for every proposer; A proof term is a proposal
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a model answers a theorem with a term; the tool splices it and the kernel decides.

#### A trace is read from origins

- Decides: open — tracing, inspecting the graph and stepping through an evaluation are to be built on the origin every value keeps, through a utility for querying origins.
- Depends on: A value's origin is a description; A tool reads a phase's result and adds no analysis of its own
- Options recorded: none recorded
- Type: capability
- Significance: 2
- State: none
- Unit: none
- Use case: a user asks why a claim is undecided and is shown the unresolved name it waits on.

### The launchers we ship

The default configuration, the shipped capabilities, values that arrive later, the browser.

#### The platform's default configuration is the standard language

- Decides: every entry of the platform (file runner, prompt, subcommands, sandbox) starts, unless told otherwise, with the configuration that is the standard language. A configuration with no extension is the bare kernel.
- Depends on: Everything above the kernel is an extension, and there is one way to extend; Configuration is all the information that determines an execution
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: `allegro file.alg` runs the file in the standard language.

#### The terminal and the browser ship output, timers and HTTP

- Decides: the launchers the platform ships supply capabilities for writing output, waiting and making HTTP requests. Files beyond module loading, processes and sockets are open.
- Depends on: A capability is a named set of effectful primitives; Only the launcher sets the ceiling
- Options recorded: IO as base primitives (rejected in the audit)
- Type: capability
- Significance: 3
- State: none
- Unit: none
- Use case: a script prints a line, waits a second and fetches a page, in a terminal or on a page.

#### A late answer or its failure fills a cell as plain data

- Decides: a capability whose answer takes time returns a cell, which the launcher fills when the answer arrives. The launcher fills a cell with plain data: the answer, or a description of the failure, in the form the capability's definition states. A capability's definition gives the failure the shape every failure has ("A failure a program can handle is plain data of one shape"), so the launcher may fill the cell with it as it stands. A call on a capability the phase lacks stays residual; it does not fail.
- Depends on: A missing value is a cell that is filled once; The standard language's handled failure is an exception; What the kernel's interface offers; Completion is totality and liveness
- Options recorded: none recorded
- Type: capability
- Significance: 3
- State: written
- Unit: `next/launch/launcher.ts`
- Use case: a request times out; the program handles the exception and tries a second address.
- Formerly: A value that arrives later fills a cell, and a failure fills it with an exception

#### The browser launcher is one bundle

- Decides: the browser launcher is a single script that sets one global object with calls to evaluate, reset, format a value, register a library and inspect. It keeps its scope between calls and resolves modules only against libraries the page registered.
- Depends on: The launcher does only what cannot be done in Allegro; The loader reaches files through a capability
- Options recorded: none recorded
- Type: implementation
- Significance: 2
- State: none
- Unit: none
- Use case: the documentation site runs every example on the page.

#### The core runs in a browser

- Decides: the kernel and the extensions use only what both Node and browsers provide, and read Node's globals only behind a test.
- Depends on: The browser launcher is one bundle
- Options recorded: none recorded
- Type: implementation
- Significance: 2
- State: none
- Unit: none
- Use case: the same kernel file is loaded by the command line and by a page.
