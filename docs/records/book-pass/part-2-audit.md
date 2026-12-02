# Part II against the new kernel: an audit

> **Status: a record** — taken 2026-12-12 by the review session, at
> the maintainer's instruction to go on with the rest of Part II. It
> reads the new tree at `main` after chunk K17 (metadata fields and
> their rules). Tests named here were located and read, not run for
> this record.
>
> **Reader**: the maintainer choosing what the kernel stream builds
> next, and the kernel stream. Assumed known: the inventory's Part II
> and `next/decisions.json`.

## 1. What was asked

Of the 64 decisions of Part II, 39 read "none" in the decision map
when the audit began. Each was read in the inventory and looked for
in `next/kernel/` and beside it, and put in one of four classes:

- *built*: the behaviour is in the code, and a test was found that
  shows it;
- *partly*: some sentence of what it decides is built, and some is
  not;
- *not built*;
- *no behaviour of the new tree*: the decision says how the present
  tree's host code is organised, and has nothing to build here.

No decision was found built with no test.

## 2. The count

| Class | Decisions |
|---|---|
| built | 22 |
| partly | 6 |
| not built | 3 |
| no behaviour of the new tree | 8 |

The 22 built move to "written" in the decision map with this record.
No fault the inventory holds against the present tree was found
again in the new one, in the entries read.

## 3. Partly built

| Decision | Built | Not built | Cases that name it |
|---|---|---|---|
| A branch that may not be taken is evaluated without capabilities | under `specialize` and in a check, both branches are evaluated and nothing is performed | in a run, neither branch is evaluated while the condition waits; the reference kernel lists it as left | 20 |
| The same program and the same information give the same result | what follows from it is tested | its status is "to prove": no proof, and no test gives one program its information in two orders | 4 |
| Symbols interned by spelling | one symbol for a spelling | "metadata on a symbol warns": by ruling of chunk K17 a symbol carries no field, and writing one is refused | 4 |
| A capability is granted, never acquired | a capability reaches code only as an argument; a module is closed; the launcher holds a ceiling | host code loaded from a pinned list | 2 |
| A stream is a value | its shape, and reading by need, with an operation made by hand for the test | a capability whose definition gives a stream | 0 |
| Need and `then` order effects, and nothing else does | the ordering | the patterns of use, a claim of an order over what is left, a tool's warnings | 0 |

## 4. Not built

| Decision | What is missing | Cases that name it |
|---|---|---|
| What code may do is bounded by the capabilities it is given, and that bound is a claim | a function cannot state the bound, and the kernel decides no such claim; the launcher refuses by a module's declarations only | 39, all of milestone 5 |
| A value's origin is a description | `originOf` gives nothing | 8 |
| A capability is supplied per target | targets supply implementations to a run only; there is no export | 0 |

## 5. No behaviour of the new tree

Each says how the present tree's TypeScript is laid out. The new
tree meets the intent of all but the first in another form.

- Value as a contract, seven kind units and an assembly: the new
  tree has one closed union of values, and no kind units.
- The composite is one sequence of optionally-keyed entries.
- Construction only through factories, one host class.
- Binding state belongs to the binding, not the value.
- Expressions memoize per evaluation context: the entry's own note
  says it has no meaning in the rebuild.
- Scopes layer by parent chain.
- Metadata supplied at construction, one attachment operation.
- Metadata slot mixed in from the metadata unit.

What the decision map should say of these is the maintainer's: it has
no state for "nothing to build".

## 6. Rows already written that want a second look

- "An extension registers its own fields" says the kernel registers
  three fields. Two are shown through the interface; the origin is
  not built.
- "Metadata is a field on every value" says every kind. Bits,
  structures and functions carry fields, by ruling.
- Thirteen rows name `next/kernel/kernel.ts`, the reference kernel,
  as their unit, where the code is now shared in
  `next/kernel/core.ts` or `next/kernel/values.ts`. The pointers are
  imprecise, not wrong.

## 7. Owed by the kernel stream and held by no row

- A session at a prompt: four cases of the corpus wait on it.
- Capabilities that offer streams, of which the row above is half.
- The gate that keeps an effect from a value whose claims are not
  decided; a field on a value not yet known.
- From the acceptance plan: that a guard treats an explanation as
  not true; a way to write general solvers over what is left, for
  milestone 7; loading host code.

## 8. An order, by how many cases name each

1. A branch that may not be taken, evaluated in a run without
   capabilities: 20 cases, 2 of them of milestone 1 and 11 of
   milestone 4.
2. The bound of capabilities as a claim: 39 cases, all of milestone
   5.
3. Origins: 8 cases.
4. A session at a prompt: 4 cases.
5. The rest, which no case names yet.

The counts are of cases that name a decision. The corpus does not say
which cases wait, so they measure demand and not what is blocked.
