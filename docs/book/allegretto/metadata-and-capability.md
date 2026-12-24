# Metadata and the capability to write it

> **Reader.** This chapter is the design truth for two
> [units](../units.md#def-unit), `metadata` and `capability`. You know
> [values](../concepts.md#def-value),
> [representation kinds](../concepts.md#def-representation-kind),
> [Structures](../concepts.md#def-structure),
> [bindings](../concepts.md#def-binding),
> [residuals](../concepts.md#def-resolved-unresolved-residual) and
> [partial evaluation](../concepts.md#def-partial-evaluation) from
> earlier chapters.
>
> **Authority.** Tier 1. The chapter executes five decisions of the
> register: annotation fields are extensible; writes are gated while reads
> are free; the capability is a delegable closure; trust needs no seal;
> metadata rides every kind. The chapter presents ten decisions about
> metadata in dependency order, each in a
> [decision section](../preface.md#def-decision-section). A final section
> holds the content of two chapters not yet written, on how metadata
> propagates and on installing a layer into the base.

## Metadata fields are independent

Each metadata field is handled by its own declaration, independently of
every other field. No operation may disturb a metadata field the
operation does not know about. The independence of metadata fields is a
[foundational decision](../preface.md#def-foundational-decision) about
language capability. A <a id="def-metadata-field"></a>**metadata field**
is a named piece of information that a value may carry about itself,
such as the value's type, an error, or a proof's discharge.

The problem is how many [layers](../layers.md#def-layer) can each attach
information to values without every operation knowing about every layer.
Without independence, every layer would thread the layer's own
information through every operation by hand. Layers compose only when an
operation's treatment of one field does not depend on which other fields
a value carries. The independence rests on the decision that
[the base does not know about the layers](../concepts.md#def-r6).

Statements saying only which fields survive an operation were the
alternative, and were merged into this decision. A survival-only
statement cannot say what matters under a `drop` rule: no operation may
drop a field the operation has never heard of. The reason for
independence, that layers compose, holds for any evaluator, partial or
not.

As a consequence, a layer can register a new field without a change to
any operation of the base. Where a value's fields are stored is a
separate decision, the next one in this chapter.

## Metadata is a field on every value

Every [representation kind](../concepts.md#def-representation-kind)
carries an optional metadata map, so a typed `42` is a Bits value with a
`type` field. Attaching metadata to a value yields a new value of the
original value's kind. The field on every kind is a foundational decision
about language capability, since every metadata read, every write and
every [residual](../concepts.md#def-resolved-unresolved-residual)'s
propagated fields rest on the field.

The problem is where a value's metadata lives, given that metadata
belongs to one occurrence of a value. One option wraps a non-composite
value in a transparent carrier [Structure](../concepts.md#def-structure)
that holds the fields. A carrier is a second value, so every operation
must tell the carrier from the value the carrier wraps. A side table
keyed by the host object fails, because one object can occur at two
positions with different metadata. The field on every kind was taken
because metadata then rides each occurrence of a value with no wrapper
to see through.

One consequence: attaching metadata to an interned
[Symbol](../concepts.md#def-symbol) clones the Symbol, which breaks the
Symbol's identity by fully-qualified name. The host warns when metadata
is attached to an interned Symbol, without refusing the attachment.

## A field is a name and one propagation rule

A field is declared by registering a name and one propagation rule. An
extension registers the fields the extension needs, and the base fixes
no set of fields. Registration by extensions is a foundational decision
about language capability, since every field registers this way.

The problem is who decides which fields exist. A fixed set of annotation
fields in the base was the alternative. A fixed set would have the base
know which layers exist, which the decision that the base does not know
about the layers forbids.

## Originating a field value needs the writer; reads and propagation need nothing

Allegro code originates a field value only through the field's writer.
Authority is the writer held, not the field's name. Host kernel modules
are trusted, and write fields through the accessor layer. Reading a field
needs no authority, and neither does propagation. The origination rule
and the free reads are foundational decisions about language capability.
A <a id="def-writer-capability"></a>**writer capability**, or writer, is
the closure, returned by a field's registration, that originates a value
of the field on a value. An <a id="def-integrity-field"></a>**integrity
field** is a field registered with `integrity`, whose origination
requires the field's writer and whose rule may not fabricate.

The problem is how a field can carry authority, such as a proof's
discharge, when any code can name the field. Metadata that anything can
write cannot be evidence. Introspection and the prover protocol need
every field readable by any code. Which fields need protection is a
layer's decision, so the base must not list the protected fields.

Carrying trust by a field's name fails, because any code that names the
field could then counterfeit the field's values. Authority carried by
holding the writer closure needs no list of protected fields. As a
consequence, a proof's `discharged` field is evidence, because only the
holder of the field's writer can originate the field.

The first example registers a field
named `audit`, writes the field on `42` and reads the field back with no
authority.

```
audit = channel_register("audit", "union")
v = audit(42, "checked")
print(channel_read(v, "audit"))
// expect: checked

// The field rides on the value; the value is still 42.
print(v)
// expect: 42

// A value that does not carry the field answers `none`.
print(channel_read(42, "audit"))
// expect: none

// `channel_list` names the fields a value carries. A plain typed literal
// carries only its `type`.
print(channel_list(42))
// expect: [type]
```

Whether kernel origination should also go through writers is an
[open decision](../preface.md#def-open-decision).

Whether a field may restrict the field's reads is a second open decision.

## A fixed vocabulary of propagation rules

A field's rule is one of four: `viral`, `union`, `computed` and `drop`.
Registration refuses any rule outside the four rules of the vocabulary.
An [integrity field](#def-integrity-field) may register only `drop` or
`computed`. The base applies a field's rule without knowing the field's
meaning. The semantics a rule needs, such as the merge for `union`, are
installed by the field's owner. The vocabulary is a foundational decision
about language capability.

<a id="def-propagation"></a>**Propagation** is what an operation does
with the metadata fields of the operation's operands when the operation
produces a result, as each field's rule says. Under `viral`, a result
carries the field when any operand carries the field, each viral field at
the field's first occurrence. Under `union`, the operands' values of the
field are combined by the merge the field's owner installed. Under
`computed`, the field's owner derives the field at the sites the owner
annotates. Under `drop`, a derived value never carries the field. A
<a id="def-fabricating-rule"></a>**fabricating rule** is a propagation
rule that places a field value on a result where no writer put the
value: `viral` or `union`.

The problem is how a field declares what operations do with the field,
in a form the base can check. Arbitrary propagation closures, one per
field, were the alternative. A closure is not inspectable, so
registration could not refuse a fabricating closure on an integrity
field. Over a fixed vocabulary, refusing a fabricating rule is a check of
one rule name against two names. A discipline the vocabulary cannot
express extends the vocabulary instead of opening the vocabulary to
closures.

As a consequence, the integrity check stays decidable whatever
fields the layers register.

## A writer is a closure

A [writer](#def-writer-capability) is a closure returned by
registration. Delegation is passing the writer, and attenuation is
wrapping the writer in a re-checking closure. A writer holds no data,
prints as the writer's field's name, and cannot be compared from Allegro.
The host's gates compare writers by identity. The writer's shape is a
foundational decision about language capability, since every gated
install checks a writer's identity.
<a id="def-attenuation"></a>**Attenuation** is wrapping a writer in a
closure that checks each write before passing the write on.

The problem is what form the authority to write a field takes. Authority
ambient in a scope was rejected, because ambient authority is recoverable
from tokens as a usage pattern, while a move from ambient authority to
tokens would break programs. A separate `channel_write` primitive was
rejected, because the writer is the write operation. A writer as a value
can be tracked through
[partial evaluation](../concepts.md#def-partial-evaluation) like any
other value.

Two consequences follow. An Allegro writer cannot install a merge, so a
user `union` field never merges. Module-private authority is a usage
pattern: a module keeps the writer in a private binding and never
exports the writer.

The attenuation example writes
through a writer that admits only `"ok"`.

```
ok_only = channel_attenuate(audit, x => x == "ok")
good = ok_only(5, "ok")
print(channel_read(good, "audit"))
// expect: ok
```

## Trust without a seal

No seal primitive or per-value brand marks a value as trusted. Trust in
a constructed value decomposes into three legs: write authority over the
value's [integrity field](#def-integrity-field), immutability of the
value's data, and a non-fabricating rule. Trust in a constructed value is
global and structural. Trust without a seal is a foundational decision
about language capability.

The problem is how a reader of a value knows the value came from a
trusted constructor. A `seal` operation was superseded, because the
operation was only ever conceptual. A provenance tag on each value was
rejected. Each of the three legs is needed for the leg's own reason, so a
seal would duplicate what the legs already give.

As a consequence, a value carrying `discharged` is trustworthy for three
reasons: no code without the writer originated the field; the data under
the field is immutable; `drop` never fabricates the field.

## Metadata supplied at construction, in a slot the metadata unit owns

Factories take an optional metadata argument, so a value never exists
without what the value must carry. `withMeta` is the one attachment
operation. `carryMeta` moves metadata onto a value derived from the
source value. The `meta` slot is not part of the contract every value
meets: the `metadata` unit adds the slot to every kind, and no kind unit
reads the slot. The construction surface and the slot's placement are
[swappable decisions](../preface.md#def-swappable-decision) about
implementation.

The problem is when metadata reaches a value, and which unit owns the
slot that holds the metadata. Constructing a value and then attaching
metadata is the alternative, in which the value exists for a moment
without the value's metadata. Four named operations, create, derive, map
and stamp, are a second alternative to one operation with two
conveniences. Supplying metadata at construction saves one allocation on
the residual path of PE Rule 1. Writing the slot in place is permitted
only while the value is provably unshared, during construction and before
the value escapes.

## Registration is one-shot within a pass

The first registrant of a field receives the field's
[writer](#def-writer-capability), and no one else can obtain the writer.
The exception to one-shot registration is Allegro re-registration with an
identical rule within one evaluation pass, which returns the held writer.
Kernel registrations never re-issue a writer. One-shot registration is a
swappable decision about language capability, held inside the
`capability` unit.

The problem is who can obtain a field's writer. One-shot registration
lets origination control hold without the base keeping a list of the
fields that matter. Re-issue within a pass exists because the evaluation
loop may re-evaluate a top-level binding within one pass. Any caller may
receive the held writer within a pass, since one pass is one program's
evaluation. Keying re-issue by registration site is the alternative.

The re-registration example gets
the held writer back within one pass.

```
again = channel_register("audit", "union")
print(channel_read(again(1, "x"), "audit"))
// expect: x
```

## A refused write aborts

A refused write, install or [fabricating rule](#def-fabricating-rule)
aborts evaluation instead of returning an error value. An
<a id="def-abort"></a>**abort** is a refusal that stops the program's
evaluation with no value returned. Denial as an abort is a swappable
decision about language capability.

The problem is what a refused write gives back to the code that
attempted the write. An error value was rejected, because an error value
would be forgeable: the forger chooses what to do with the error value.

## Propagation and installs, held until their chapters are written

This section is held in this chapter until the chapters on how metadata
propagates and on installing a layer into the base are written.

A <a id="def-channel"></a>**channel** is the apparatus by which one
capability of the language rides values through partial evaluation: one
or more [metadata fields](#def-metadata-field), the fields' rules, the
fields' writers and the layer code that interprets the fields. Typing,
effect analysis and proof discharge are channels. A channel may need
several fields, as knowledge needs three. No channel-level registration
exists: each layer registers the layer's fields one by one. Whether one
channel-level registration replaces registration field by field is an
open decision.

The base registers a field only if the concept the field serves survives
in Allegretto. `make_error` and `source of` both work under `--base`.
`error` is a `viral` field with a public writer, `make_error`, so an
error rides every result derived from an error-carrying value. An
error-carrying `if` condition propagates the error instead of taking a
branch. The error example carries
an error through primitives, a user function and a conditional's test.

```
e = make_error("boom")
print(channel_read((e + 1) * 2, "error"))
// expect: boom

sq = x => x * x
print(channel_read(sq(e), "error"))
// expect: boom

print(channel_read(if e then 1 else 2, "error"))
// expect: boom
```

`source` carries the
[Expression](../concepts.md#def-expression) a value was evaluated from,
with rule `drop`, because a derived value was not produced by the
recorded Expression. Only the evaluator attaches `source`, at calls of
source-aware primitives and on resolved top-level bindings. `source` is
an integrity field, so no doctored source can make a verdict display a
proposition other than the proposition checked. `source of x` reads the
field under the `observe` effect, rendering the Expression as text.

An
application with a user viral operand is not computed: the evaluator
returns the residual carrying the viral field.
The `drop` example reads a field on
`n` and finds nothing on `n + 1`.

```
note = channel_register("note", "drop")
n = note(7, 1)
print(channel_read(n, "note"))
// expect: 1

print(channel_read(n + 1, "note"))
// expect: none
```

A layer installs what a field means into the base, gated on the field's
writer, because an install is authority. Each installer compares the
installer's writer with the registered writer by identity.
`installFieldMerge` installs how two values of a
field combine under `union`. `installFieldCheck`
installs how an argument is checked against a declared constraint naming
the field, a check the evaluator runs at every typed call site. `installDispatch` installs how the
evaluator dispatches on a field, at a primitive application and at a
composed call.
`installProjection` installs how a field is computed on read when nothing
stores the field, as `shape` is computed from `type`.

`installAnalysis` lets a producer high in the unit order answer a
question about a field for a consumer lower in the order. Two questions
about `effects` are installed: `inferred`, by the type primitives, and
`diverges`, by the pipeline once per compilation. `installFactsMerge`
gates one install into the scope unit: how facts about a
name combine across scope layers.
