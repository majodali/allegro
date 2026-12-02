# Metadata fields and their rules in the kernel: a proposal

> **Status: ruled** — written 2026-12-12 by the review session for
> chunk K17 (metadata fields and their rules) of
> `docs/plans/book-pass.md`, at the maintainer's instruction of the
> same day. The maintainer took all eight asks of §6 as recommended,
> the same day, on PR #354; the rulings are recorded in the plan's
> §7. The build follows this text.
>
> **Reader**: the maintainer ruling on §6. Assumed known: the eight
> decisions of the chapter "Metadata" of
> `docs/plans/book-pass-inventory.md`, and the kernel's interface,
> `next/kernel/interface.ts`.

## 1. What is ruled, and is built as it stands

These are taken from the inventory and the record of the second
decision review (`dr2-part-2-the-kernel.md`). The proposal asks
nothing about them.

- A value of any kind may carry fields. Attaching one gives a new
  value of the same kind. A value that carries none pays nothing.
- No operation disturbs a field it does not know. Every field
  carried is carried, not the first one found.
- A field is registered by the extension whose concept it holds,
  with its rule. It has one owner. A second registration by another
  owner is a conflict. A second instance of the same module is the
  same owner and registers nothing new.
- Registering gives the writer: a function. Whoever holds it can
  write the field; handing it on delegates, wrapping it attenuates.
  Any code can read a field.
- A rule is a function the owner supplies. It computes the field on
  a result from the field on the function applied and on its
  arguments. It sees nothing else, performs nothing, always ends, and
  does not recurse. The kernel refuses a rule that holds a
  capability.
- There are no other hooks: no merge, check, dispatch or projection
  installed in the evaluator.
- The kernel has three fields of its own: the outcome of a claim, a
  value's origin, the mark on a key.
- A host reads fields and never writes them (`fieldsOf`, `field`,
  `outcomeOf`, `originOf` of the interface).
- A place is not a field: it is the entry `at` of a description. The
  module mark on a part of an expression is not a field.
- A type is a structure carried in a field the type extension owns.

## 2. What the new tree has today

Nothing of fields. `fieldsOf` gives an empty list, `field` and
`originOf` give nothing. The outcome of a claim is a wrapper the
kernel strips (`Decided`), a refutation is a class of its own, and a
key is known by its class. Allegretto has no form for a field, and no
kernel primitive concerns one. A saved program has no place for a
value's fields: by its own header they are "rebuilt when the module's
body is evaluated, by the extension's own constructors".

The acceptance stream has eleven cases of milestone 1 and two of
milestone 3 that wait for fields and their writers, and milestone 4's
types ride on them.

## 3. The design proposed

### 3.1 The surface: two kernel primitives

```
write = register(`unit, rule)       // the owner registers, and holds the writer
metres(x) => write(x, `m)           // a constructor of the extension
carried(metres(3), `unit, `none)    // `m
carried(3, `unit, `none)            // `none
```

- `register(name, rule)` takes a symbol and a function, and gives the
  writer.
- The writer, `write(value, x)`, gives `value` carrying the field
  with the value `x`. The value given is not changed.
- `carried(value, name, otherwise)` gives the field's value on
  `value`, or `otherwise` where it carries none. Reading is free.

A field is named by its symbol. A second `register` of a name by
another module is refused. By another instance of the same module it
gives the same writer.

### 3.2 A rule's arguments: what is carried, and what is not

A rule takes one structure and gives one. Something carried is a
structure of one entry, `[x]`; nothing carried is `[]`.

```
// The field on a result, where the first argument that carries it has it.
first_carried(on) =>
  if count(on.args) == 0 then []
  else if count(on.args[0]) == 1 then on.args[0]
  else first_carried({fn: on.fn, args: rest(on.args)})   // not allowed: a rule does not recurse
```

`on.fn` is the field on the function applied, `on.args` the field on
each argument in order. The rule gives `[y]` for a result that
carries `y`, and `[]` for one that carries nothing. No value stands
for "absent", so no value is forbidden as a field's value.

The example calls itself to show the limit: it is refused. A rule
over a list of unknown length is written with the kernel's own means
for a list, or the limit is raised with evidence, as the decision
says.

### 3.3 When the kernel applies a rule

At the application of a primitive function to its arguments, and
nowhere else. A primitive function here is a pure primitive, a
capability's operation, and each of the kernel's primitives that
compute on data: joining, measuring, slicing, telling apart,
counting, and the ones that read a kind, a key, a symbol and a
spelling.

- A call of a composed function is evaluated by evaluating its body,
  so the fields of its result are whatever the body's primitives
  gave it. No rule runs for the call itself.
- `if` gives the value of the branch taken, with that value's
  fields. Reading an entry gives the entry, with its fields. A
  structure built does not take on the fields of its entries.
- **A rule runs only where the function or one of the arguments
  carries its field.** A rule is never asked about a result none of
  whose inputs carry the field. So a rule cannot put its field on a
  value made from values that had none: "Trust in a value needs no
  seal" holds by how rules are called, with no check of what a rule
  does.
- A value that carries nothing costs one test at each primitive
  application. That is measured: the steps of every program of the
  corpus are to stay what they are.

```
metres(3) + metres(4)      // int.add is applied to two values that carry `unit:
                           // the rule of `unit is asked, with on.args = [[`m], [`m]]
3 + 4                      // no argument carries a field: no rule is asked
```

### 3.4 What the kernel checks of a rule

At `register`: the rule is a composed function; it holds no
capability and no value not yet known; and no function it holds
calls itself, directly or through another. At each run of a rule: a
budget of steps. A rule that outruns it gives a refutation, which is
how "always ends" is held where a rule applies a function it was
given as a field's value.

### 3.5 What is refused, and how

A second registration by another owner, a rule that fails §3.4, and
a rule that gives neither `[]` nor a structure of one entry: each is
a refutation, as any wrong use of a primitive is. Nothing stops the
evaluation early.

### 3.6 Which values carry a field in this chunk

Bits, structures and functions. Those are what a typed number, a
typed text, a typed record and a typed function are. A symbol, a
parameter and an expression carry none yet: a symbol is one value
for each spelling, and what a symbol with a field is, and whether it
is still that symbol, wants its own ruling when something needs it.

Telling two values apart compares what they are and not what they
carry: `metres(3) == 3` is true. Whether the truth value that gives
carries `unit` is the rule's to say, as for any primitive.

### 3.7 The kernel's own fields

In this chunk they stay as they are held: the wrapper, the class,
the class. `fieldsOf` and `field` show them to a host under the
kernel's names, so a host reads all fields one way. Making the
outcome and the refutation fields with rules of their own changes
how every claim is evaluated, and is proposed as a later chunk, with
its own measures. Origins are open by their own decision, with three
assumptions to verify, and are a later chunk too.

### 3.8 What a primitive's host code sees

Nothing of fields: the interface's statement stands. The inventory's
"a primitive receives its arguments with their metadata intact" is
read as: the kernel strips nothing before it asks the rules. The
host code computes on the data; the rules compute the fields.

### 3.9 Common rules

A text of the extensions' library, `next/ext/lib/rules.alg`, not the
kernel: a rule that carries nothing, and one that carries what the
first argument carries. More are added by the extension that first
needs each.

## 4. What is not in this chunk

- A field on a value that is not yet known. The present tree carries
  fields on what partial evaluation leaves, so a type is known before
  a number is. Here a rule runs when its primitive does. Milestone
  4's checking ahead of a run will want the other; it is the next
  chunk after this one, proposed when the standard language's first
  cases show what it must do.
- The outcome and the refutation as fields; origins (§3.7).
- Fields in a description or a saved program: left to export, as
  ruled.
- Fields on symbols, parameters and expressions (§3.6).

## 5. How it is known to be right

- Tests on both kernels for each sentence of §3: register, write,
  read, hand on, wrap; a second owner refused; a rule asked only
  where a field is carried; two fields on one value both carried
  through one primitive, which is the present tree's fault of the
  second field erasing the first; each refusal of §3.4 and §3.5.
- Fault probes on a copy of the tree, as for every chunk.
- The steps of the corpus unchanged, and the time of the fixed
  reading within a few in a hundred of what it is.
- The acceptance stream's eleven waiting cases are theirs to restate
  and run. This chunk names them in its pull request.

## 6. Asks

Each is recommended as §3 writes it.

1. **The surface** (§3.1): `register` and `carried`, a field named
   by a symbol, the writer a function of the value and the field's
   value. The names are yours.
2. **A rule's arguments** (§3.2): one structure in, one out, with
   `[x]` for carried and `[]` for not.
3. **When a rule is applied** (§3.3): at primitive applications
   only, and only where an input carries the field.
4. **The checks of a rule** (§3.4): the static ones at
   registration, and a budget of steps at each run.
5. **Which values carry fields now** (§3.6): bits, structures and
   functions; and that telling apart ignores fields.
6. **The kernel's own fields stay as held, shown through the
   interface** (§3.7), with the outcome, the refutation and origins
   as later chunks.
7. **Fields on what is not yet known wait** (§4) for the standard
   language's first cases.
8. **The term** *carried*, for a field a value has, in place of the
   several words the present tree uses.
