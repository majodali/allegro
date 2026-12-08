# A value's origin: a proposal

> **Status: held** — written 2026-12-02 by the review session for
> chunk K19 (a value's origin) of `docs/plans/book-pass.md`, the
> third item of the order in `docs/records/book-pass/part-2-audit.md`.
> The maintainer held the chunk the same day: one notation, `source
> of x` of milestone 4, reads what this builds, and the other
> dependents are met another way or need the path of calls, which
> this leaves out. It is taken up when a case shows what a reader
> asks. Nothing in it is built, and no ask of §8 is ruled.
>
> **Reader**: the maintainer ruling on §8. Assumed known: the
> decision "A value's origin is a description" of
> `docs/plans/book-pass-inventory.md`, with its notes, and chunk
> K17 (metadata fields and their rules).

## 1. What is ruled, and is built as it stands

From the inventory. The proposal asks nothing about these.

- A value can carry its origin. A phase may drop origins: a run
  keeps none unless its configuration says so.
- An origin is a description, read under the inspection right. It is
  not a field any code reads freely.
- Only the kernel writes it. It is one of the kernel's three fields.
- Telling two values apart ignores it.
- No primitive is handed an argument's expression.

## 2. What the new tree has today

`originOf` of the interface gives nothing. Nothing else of origins
exists.

What exists beside it: a part written in a text has a place, the
entry `at` of its description. A copy of the part keeps the place,
and so does what an evaluation leaves of it. So what is *left* can
already be traced to the text. What is *computed* cannot: the bits
`12` say nothing of the `x * 3` that made them.

## 3. Three assumptions the decision asks to be verified

The decision's note, in the maintainer's words "all assumption":

1. Keeping the origin is cheap apart from memory.
2. Partial evaluation eliminates an origin nothing reads.
3. Every evaluation step preserves the link.

This proposal does not rest on the second. The new kernel has no
means of removing a field nothing reads, and the decision as
reworded on 2026-11-15 no longer needs one: keeping is a setting,
and a run does not set it. The first and third are for the build to
measure and test (§7).

## 4. The design proposed

### 4.1 What an origin is

The origin of a value is the application that computed it: a
primitive function and the arguments it was applied to, as they
were then.

```
x = 2 + 2
y = x * 3      // the origin of 12 is the application of int.mul to 4 and 3
               //   the origin of that 4 is the application of int.add to 2 and 2
```

Each argument is a value, and carries its own origin. So an origin
is the first link of a chain that ends at values nothing computed:
what was written, and what was handed in.

- What passes a value on does not change its origin: a call of a
  composed function, a conditional, reading an entry, reading a name.
  The value they give is the value some application made.
- A value nothing computed carries none. Where origins are kept, its
  origin reads as its own description: `7` came from `7`.
- An origin has a place where the application was written in a
  text, as any part has.

### 4.2 What it is not: the path of calls

The chain says how a datum was computed. It does not say which calls
were open when it was. "A trace is read from origins" is an open
decision, and this proposal does not close it. The decision's "each
residual a reference to the one before it" is met for what is left
by the place it keeps (§2), and for what is computed by the chain. A
further link, from an opened body to the call that opened it, is
not built.

### 4.3 How it is kept

By a setting of the evaluation, `origins`, off unless given. A check
or a tool sets it; a run does not.

- Off: nothing is kept, and each application costs one test. The
  steps of every program stay what they are.
- On: the value an application gives is a new value of the same
  kind that holds a reference to the application. No description is
  made until one is read.

Bits, structures and functions carry an origin: the values that
carry fields, by the ruling of chunk K17 (metadata fields and their
rules).

### 4.4 How it is read

One kernel primitive.

```
origin(right, value)     // [] where the value carries none, or [description]
```

`right` is the inspection right, as for `describe`. The description
is of the application: the form `apply`, with its function, its
arguments and its place.

An argument that carries an origin of its own is described with one
more entry, `origin`, which is that argument's origin, read the same
way. It is made when it is read, as any entry of a structure is. So
a reader walks as far back as it wants and pays for what it walks.

A description is data and yields no authority: an argument that is a
capability's part is described, not handed over.

### 4.5 The kernel's field

- A host reads it through `originOf`, and `fieldsOf` lists it as
  `kernel.origin`, beside `kernel.outcome` and `kernel.key`.
- A program reads it only through `origin`, with the right.
  `carried` gives nothing for it.
- No program registers a field of that name.

### 4.6 What two values with different origins are

Telling apart ignores an origin: `x == 4` is true however `x` was
made. Where the kernel treats two values as one to save work, an
origin kept is information one of them would lose. The rule
proposed: with origins kept, two values with different origins are
not joined. With origins off there is nothing to lose.

## 5. What it costs

- Off: one test at each application.
- On: one value made at each application, and each value keeps
  alive the arguments that made it. Memory grows with the steps
  taken. That is the cost the review of 2026-11-15 named, and why a
  run keeps none.

## 6. What is not in this chunk

- The path of calls, and the open decision on traces (§4.2).
- A notation: `source of x` is the standard language's, milestone 4.
- A library for querying origins, which the decision foresees.
- Origins in a saved program.
- An origin on a symbol.

## 7. How it is known to be right

- Tests on both kernels for each sentence of §4.
- The decision's third assumption, as a test: a value made through
  each kind of step (a call, a conditional, an entry read, a name
  read, a specialized function, a claim) still reads its origin.
- The first assumption, measured: the steps of the corpus unchanged
  with origins off, and the time and memory of the fixed reading
  with origins on, beside off.
- Fault probes on a copy of the tree.
- The four cases of the corpus that can be said without the
  notation are named in the pull request for the acceptance stream.

## 8. Asks

Each is recommended as §4 writes it.

1. **What an origin is** (§4.1): the application that computed the
   value, with arguments that carry their own.
2. **The path of calls is not built** (§4.2), and the open decision
   on traces stays open.
3. **Kept by a setting of the evaluation, off unless given**
   (§4.3), and the second assumption is set aside (§3).
4. **Read by one primitive, `origin(right, value)`**, with an
   argument's own origin made when read (§4.4). The name is yours.
5. **A value nothing computed reads as its own description** where
   origins are kept (§4.1).
6. **Values with different origins are not joined** while origins
   are kept (§4.6).
