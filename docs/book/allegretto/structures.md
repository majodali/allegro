# Structures, Scopes & Channels — design decisions

> Tier 1 design doc. The full decision log D1–D46 with rationale is
> ARCHIVED (complete; every decision executed or pinned to a named owner —
> B-002); decision numbers below cite it, and Appendices A–C carry the
> three load-bearing tables. Status tags per `docs/book/README.md`.
> This document describes the post-unification model.

## 1. Overview [designed]

MultiValue (primary + named components) and Context (named bindings) are
both string-keyed slot collections serving three roles: data record,
annotated value, and evaluation environment. The unification replaces them
with two constructs sharing one substrate (D1, D19, D25):

- **Structure** — the data construct: one slot plane, plus the extensible
  **metadata plane** for annotations (type, error, effects, …) that B-121
  made universal — every representation kind carries it now, so it is no
  longer what distinguishes a Structure.
- **Scope** — the evaluation environment: bindings, lexical parent chain,
  the forward-chaining substrate, and a scope-held facts plane.

Roles shrink 3 → 2; value kinds do not grow (Context + MultiValue →
Structure + Scope; whether Scope is a channel-tagged Structure or a thin
distinct kind is an implementation call — the commitment is *shared
substrate, distinct protocol*).

The deeper consequence (D27): the rewrite relocates the **entire type
system and provability stack out of the base**. Allegretto keeps ~40
primitives; types, proofs, effects, contracts, totality, and grammar
tooling become Standard-layer extensions built on channels. That is the
layering proof the architecture demands — extensions are where the
language lives.

## 2. Structure [partial]

***The carrier is deleted** (2026-08, B-121).
Metadata is a field on every representation kind, not a privilege of
Structure. A typed `42` is a `Bits` carrying a `type` field — nothing wraps
it. Deleted with the carrier: `primary`, the **W1** non-nesting and **W5**
role-transparency invariants (both existed only to keep two roles sharing one
class from contaminating each other). The ruling and the measurement behind
it are D48(b)(c); the full record is `concepts.md` §10 (retired) and §11.*

*D46 (maintainer-ratified 2026-08) — the retirement design and the
definitional ladder.* The MultiValue kind retires by EXECUTING D15
(reaffirmed unchanged): the scalar/function/residual channel carrier is
a TRANSPARENT STRUCTURE — empty data plane + `primary` CHANNEL — the
same construct, not a distinct wrapper kind. The empty data plane is
what keeps a carrier unmistakable for a record with no reserved member
name. The competing design (a channel-plane field on every leaf
representation) was evaluated and rejected: it saves no allocation
(per-occurrence channels force copy-on-write clones of immutable
leaves), smears the channel machinery from one hidden class across six
object shapes, and re-opens function-identity hazards. The "MultiValue
interface" intuition survives as a HOST-LEVEL protocol — a value is
(representation, channel plane); non-Structure representations take the
transparent carrier when channels attach — named here, never reified in
the kind tower (the same reasoning that keeps Scope out of it).

*The definitional ladder* (the C6 vocabulary, recorded): host
REPRESENTATIONS — `Bits`, the two function representations, and
`Structure` as the one composite (the ValueKind taxonomy, BELOW the
type system) → VALUES (representation + channels) → TYPES
(language-level classifiers over representations: Int over Bits,
`Function[P,R]` over functions, record types over Structures) → KINDS
(types whose instances are type-values). `Scope` sits on a parallel
plane (D25): shared substrate, own protocol, barred from dispatch and
typing — neither type nor kind. None of Bits / Function / Structure /
Scope is a Kind, and that is correct: which representation a value has
is a host fact; which TYPE it has is a language fact on the channel
plane.

*`v.kind` is demoted to a host discriminant.* At the language level it
does not exist — no primitive exposes it; `type of`, when/is patterns,
data access, and channel reads answer every observable question — and
the language-level taxonomy is DATA vs COMPUTATION FORMS (Expression /
Symbol / Param). At the host level the discriminant is irreducible (the
evaluator must tell computation forms from self-evaluating data; the TS
union narrows on it), but it is an implementation detail, not spec. The
"seven value kinds" framing retires with chunk C7.1.

*C4.3 rulings (2026-08, maintainer-ratified — recorded in the
implementation plan §6): merge policies activate at C4.3a — error
virality survives residual chains (the first-hop-only loss was a bug),
an error-carrying `if` condition propagates the error rather than
silently taking the else branch, and union-rule channels (effects) merge
by union on MultiValue re-evaluation instead of inner-shadows-outer.
`primaryOf` strip retirement and the non-nesting reframe land at C4.3c
as planned. The host `ValueKind.MultiValue` tag stays through C4.3 but
is not expected to survive beyond C6 — retirement is an expected outcome
of the C6 kind-recipe work.*

**Slot plane.** Keys are `symbol | string | number` (D14). Channel keys are
always **namespaced symbols**, so user data (string/number keys) cannot
collide with channels — the transparency and duck-typing hazards of the old
`__*` convention disappear by key-sort partition.

**Transparency.** Scalar values (Bits etc.) are structures with an **empty
data plane** and a `primary` channel (D15). A structure can never have both
data slots and a `primary` channel (D17) — transparency is structural, not
a marker. The MultiValue wrapper is gone: channels attach directly, and a
function returning a structure annotates it in place with no nesting
(D10).

**Arrays** are numeric-keyed structures with an O(1) indexed host
implementation (D9, D18). There is no separate vector primitive and no
references inside Bits — Bits stays pure, reference-free data. Collection
types (`Array[T]`, `Map`, `Set`) are Standard-layer encapsulated types
choosing representations (packed Bits for primitive elements; dense
structure storage otherwise) — see §13/S4.

**Immutability.** Structures are **immutable by default** (D22) — born
immutable; there is no `seal` operation (D21; D13 retired). Deep
immutability holds: immutable values reference only immutable values,
**with one carve-out** — an unresolved
future cell counts as immutable (single-assignment/monotonic; the cell's
identity is its eventual value), so structures may hold pending futures
without violating the invariant (§10). Transient→immutable finalization is
deferred to the linear-types/mutability track.

**There is no immutable bit (B-134, 2026-09).** D22's text names an O(1)
construction check via a stored bit, and C4.1 landed one as *declared* state
with enforcement deferred. Nothing ever branched on it, and it was false on
every scope. The O(1) deep-immutability check D22
describes becomes load-bearing only when mutability lands, and building it is
**B-143**. The in-place rule's cross-module form is the owner-module invariant
of B-158 (in-place write through a library alias): a library's values are
immutable after load, and a module writes only into values it constructed
([modules.md](../extension/modules.md), "Loaded once per process").

**Base ops.** `struct_new`, `struct_get(key)`, `struct_with` (copy-on-write
derive), `struct_slots` (D27).

## 3. The channel plane [designed]

Channels are the annotation mechanism: named planes riding on values, each
with a **declared propagation rule** — `viral`, `union`, `computed`,
`positional`, or `drop` (D2). Per-channel propagation replaces the old
lazy/eager `primaryOf` stripping asymmetry (D3); the `*_attach` wrapper
family and the "register lazy to dodge `primaryOf`" workaround are deleted
wholesale (D28).

**Registration and writing** (D23, D24):

- `channel_register(symbol, rule, read_visibility?) → writer` — a base op
  returning the channel's **write operation as a closure** over private
  authority. There is **no** `channel_write` primitive; the writer IS the
  op.
- `channel_read(symbol, value)` and `channel_list(value)` are free —
  introspection and PCP need unrestricted reads.
- **Origination** (setting a channel from nothing) requires the writer.
  **Propagation** (deriving result channels through operations per the
  registered rule) is automatic, evaluator-performed, authority-free.

**The capability is a PrimitiveFunction closure** (D24): no new value
kind; unforgeable from Allegretto; **attenuation** = wrap the writer in a
re-checking closure (the proof kernel's canonical pattern); **delegation**
= pass it. Writers are non-serializable, print redacted, and identity-equal
only — so cross-process trust bottoms out in **re-verification** (PCP
hash-match), never transported authority. Scope-ambient ("module-private")
authority is recovered as a usage pattern: capture the writer in a private
binding and never export it.

**Integrity model** (D21): trust is global and structural — no per-value
brand bit. A value carrying `discharged: true` is trustworthy because the
system guarantees nobody without the capability could have originated it,
the data under it is immutable, and the channel's propagation rule is
**non-fabricating** (`drop` or `computed`-with-recheck; `viral`/`union` on
an authority channel would be a forgery vector). Verified against forgery
scenarios A–F (see the plan doc's B10 log).

**Standard channels** (registry to be specced under S6): `shape` and
`knowledge` (§6), `error` (public writer, **viral** — reproduces automatic
error propagation; D28), `warnings`, `source` (§3.1, D47 — the earlier
"(public)" sketch is superseded there), `effects`
(**gated** — a publicly writable effects channel would permit effect-erasure
forgery), `discharged` (kernel-private). Channel-removal/erasure rules
(e.g. error handling consumes the error channel) are S6 items.

### 3.1 The source channel — ASTs as channel payload [D47 RATIFIED 2026-08]

*Maintainer direction 2026-08: meta-functions (proofs first) should
receive the AST of an operand through a channel on the value, not
through dedicated grammar productions or lazy registration. Ratified
as proposed ("exactly how I saw this feature playing out").*

**Motivation.** Today exactly two mechanisms give a function access to
the expression that produced its argument: a dedicated grammar
production that captures the AST at parse time (`theorem`/`verify`
statement forms), and lazy primitive registration (the primitive
receives unevaluated args and evaluates them itself — `proof_check`,
the proof combinators). Both couple "I want the AST" to special forms:
user-level meta-functions — tactics, domain-specific proof surfaces,
DSL error renderers, symbolic reasoning — cannot get AST access
without host TypeScript or a grammar extension. The source channel
generalizes the capability: the AST rides on the value; an ordinary
eager function reads it.

**D47 (proposed) — the mechanism, six sub-decisions:**

- **(a) Payload.** The channel holds the unevaluated **Expression
  value itself** (the immutable DAG node the evaluator had in hand),
  plus its source span. Source *text* is a rendering derived from the
  node + span — not a second payload. Expressions already occupy value
  positions (residuals), so no new value kind and no quoting form:
  attachment is an O(1) reference capture.

- **(b) Attachment is demand-driven, declared by the consumer.**
  Universal attachment is rejected: it would carrier-wrap (D15) every
  scalar on every hot path. Instead a primitive/function registers as
  **source-aware** (the data-plane analogue of lazy registration); at
  call sites of a source-aware function the evaluator attaches each
  argument's originating AST to the evaluated argument value. Cost is
  zero everywhere except meta-function call sites. A near-free
  complement (follow-on): binding-level attachment — the RHS AST of a
  top-level binding is already retained by the runtime and can ride
  the binding's value for introspection/verdict use.

- **(c) Propagation rule: `drop`** (D2 vocabulary). A value derived
  from a source-carrying value (`x + 1`) is NOT produced by the
  recorded expression; propagating source would fabricate provenance.
  The channel means "the expression this value evaluated from, at this
  attachment boundary" — nothing more. Drop is also the cheap rule.

- **(d) Writer: kernel-private origination; reads free.** This
  supersedes the "(public)" sketch in the §3 registry, and it is the
  soundness-relevant call: the proof surface consumes source for
  *what claim is being stated* (proposition rendering, equality-shape
  detection). With a public writer, a doctored source channel could
  make the verdict display a different proposition than the one
  checked — a display/claim divergence, which is exactly a forgery
  vector under the D21 integrity model (`viral`/`union`/public
  origination on an authority-adjacent channel). User metaprogramming
  does not need to forge provenance: constructing an Expression value
  and passing it is already ordinary data flow. Reads stay free
  (D23).

- **(e) Observation is effectful.** Reading `source of x`
  distinguishes `4`-computed-as-`2+2` from `4`-written-as-`4` —
  extensionally equal values become distinguishable, the same
  referential-transparency breach as `certificate_peek` (C3.3). Same
  treatment, uniformly: source reads carry the `observe` effect
  label; `effects pure` code cannot read source. Structural equality
  ignores the channel (E1: equality reads data planes; the
  equality-ignores-knowledge battery extends to source). Theorem/
  verify statements sit at module top level, so no existing
  `effects pure` function body is affected by the kernel's own reads.

- **(f) Surface.** `source of x` — the existing `Y of x`
  component-access form; no new syntax. Absent channel → `none`,
  consistent with `error of`.

**What migrates — AMENDED at chunk 2 (2026-08).** The prediction that
`proof_check`/`proof_by_eval` would go eager+source-aware was wrong,
for a reason worth recording. The proof combinators had ALREADY
migrated to plain eager at C4.3c (the lazy-for-components workaround
died with the eager-boundary flip). The two remaining lazy proof
primitives are lazy for a DIFFERENT, load-bearing property: they are
**non-value interpreters** — a proposition that evaluates to a
residual or an error must become a FAILED PROOF ("could not be
discharged by evaluation"), and the eager path's Rule-1 residual
guard and error-virality would intercept before the impl runs,
silently weakening failure into an unresolved binding or a viral
error ("build safety in" broken). Lazy registration is today the only
guard-opt-out surface, and for these two that IS genuine control-flow
laziness: they give meaning to non-values. So the workaround class
D47 targets — lazy-for-AST-access — is empty in the kernel, and
D47's payoff is prospective: NEW meta-functions (domain-DSL error
surfaces, tactics, renderers) get AST access as ordinary eager
source-aware registrations. The reference consumer is `explain`
(chunk 2): `explain(x * 3)` → `"x * 3 = 12"` — one registration
line, no grammar production, no laziness, observe-tagged. Non-goals
unchanged: `requires`/`ensures`/`assert`/`proven` keep their
body-forms (hoisting, not AST access); PE residual semantics
unchanged.

**Open at ratification:** whether binding-level attachment (the (b)
complement) lands in chunk 1 or follows; whether `source of` on an
absent channel should instead attach lazily at statement level
(rejected tentatively — post-hoc attachment is impossible once the
evaluator has moved on, and magic-on-read violates (b)'s cost
model).

**Chunk 1 rulings (2026-08, B-094).** Three chunk-1 rulings recorded:

- **Reads render TEXT** (via a new canonical `renderExprSource`
  renderer — infix-aware, lexically faithful): a raw Expression
  returned as a user value reads as an unresolved residual to the
  completion machinery (print defers on it, forward chaining may
  re-evaluate it). A first-class inert AST value needs a QUOTE
  carrier — deferred until user-level meta-functions land; kernel
  meta-functions (chunk 2) read the AST host-side via `sourceOf`.
- **Binding-level attachment covers non-Structure data only**:
  Structures (types, records, proofs) carry channels directly and
  are identity-sensitive (memoized generics, law registries keyed by
  identity) — wrapping them at the binding boundary needs an identity
  audit, deferred to the chunk-2+ pass.
- **Residual bindings are skipped**: forward chaining REPLACES
  residuals on completion, so anything attached to them would drop;
  attachment on completion-replacement is a follow-on.

## 4. Scope [partial]

Scope is the evaluation-environment role split out of Context (D25):
name→value bindings, **lexical parent-chain layering** (today's
flatten-copy is replaced by a real chain), the unresolved-binding /
forward-chaining substrate, and the **facts plane**. Evaluation
environments are not user data: there is no type-dispatch on `scope.x`.

**Ops** (D26): `scope_new(parent?)`, `scope_extend(scope, name, value)`
(O(1) immutable layer), `scope_lookup(scope, name)`,
`scope_bindings(scope)`, `scope_assume(scope, name, fact)`.

**Resolution semantics — one path, residualising.** Bound → value with
merged facts. Unresolved → **residual, never a throw** (D11). A genuinely
absent name is a compile-time lexical-resolution error for source-level
symbols; the reflective runtime op returns an error value. The old split
(evaluator residualises / `ctx_resolve` throws) is unified on the
evaluator's semantics.

**Facts plane.** `scope_assume` layers a fact about a name onto a *child
scope*; branch/assert/requires push a child and discard it on exit — no
in-place mutation (replaces today's mutate-and-pop `scopePredicates`).
Fact payloads are **opaque to the base**: the base stores and layers;
interpreting facts (predicate lattices, implication) is Standard-layer.

**Retired**: `ctx_use` and `Binding.isUse`. An unresolved binding is a slot
holding an unresolved future cell (§10) — one representation for REPL
declarations, forward-chaining, and async futures alike.

## 5. Symbols [partial]

*C5.2 rulings (2026-08, maintainer-ratified — recorded in the
implementation plan §6): R1 — typeShape's member-transparency test stays
member-set OBJECT IDENTITY (the sharing invariant is preserved across
the re-keying; the two implicit sharers become explicit). R2 — only
`__members`/`__extends` dissolve here; descriptor internals and the
remaining D39 table wait for C6; instance field storage stays
string-keyed and pattern matching stays on the loose base-name path by
design. R3 — sub-chunk order a→b→c with the declared-conformance flip
LAST (draw-from must exist first); the flip's test/doc migration is
pre-approved; `~T` is the duck-typing path for core types until partial
type declarations. R4 — the `x[ns.name]` qualification syntax is
DEFERRED (collides with bracket indexing); ambiguity is a detected
error. R5 — kernel member names register under one kernel scope FQN.
R6 — unions stay outside member storage and re-derive at C6.*

Symbols are the existing value kind **redefined** as first-class runtime
values (D20, D29):

- **Identity = FQN** (defining Scope's fully-qualified name + base name;
  default FQN is the module file path). Same FQN = same symbol (interned).
  Symbols are *registered* in a scope, never constructed into foreign
  namespaces.
- Each symbol carries a **canonical base-name string projection** — used
  for printing, serialization (FQN on the wire, base name when
  unambiguous), and the loose structural-matching path (§8).
- **One governing rule**: the base name is a convenience projection, the
  symbol is identity; wherever a base name is ambiguous, **explicit
  qualification (`x[ns.name]`) is required, else error**. Ambiguity means
  multiple distinct *targets* — a single member multi-bound to several
  symbols (§8) is one target and stays unambiguous. The rule recurs
  identically at import resolution, member binding, and dot access.
- Scope *binding* keys may remain strings; only channels and type members
  must be symbols (D14).

## 6. Shape and knowledge [partial]

The old `type` channel conflated two things; they split (D36):

- **`shape`** — the declared type: layout, member set, nominal identity.
  Fixed at construction, immutable, part of value identity. The dispatch
  member source and the hidden class (§12/I1).
- **`knowledge`** — everything established *about* a value: the imputed
  type bound, abstract domains, and predicates, unified into **one
  monotonic lattice**. Excluded from value identity and equality.

Knowledge has **two carriers**, same lattice: **intrinsic** (certified at
construction — `PositiveInt(5)`'s `> 0` — rides the value across scope
boundaries) and **occurrence** (flow-derived facts in the scope facts
plane, §4). Effective knowledge at a use site is the **meet** of the two.

**Dispatch.** Runtime dispatch is **virtual on the actual shape** —
overrides run (Liskov). Knowledge is the **static availability gate** and
PE-resolution enabler: `x.method()` resolves at compile time when knowledge
suffices, else residualises. Type annotations are **knowledge
upper-bounds** — `x: Animal` over a Dog hides Dog's members until narrowed
(`when x is Dog`); crossing an abstraction boundary sets the new
occurrence's starting knowledge.

**Availability** (terminology ratified 2026-07). What C3.2 gates is
AVAILABILITY — an epistemic notion, distinct from S3's access control
("visibility" is reserved for S3): *which members may this occurrence
refer to, given its effective knowledge?* Availability is a **resolution
outcome, not a property**. `a.m` in source is a base-name projection
(§5's governing rule) — the text alone determines neither *which* symbol
`m` is nor whether it is a symbol at all rather than a string data key.
Resolution is a function of (text, knowledge), with four outcomes:

1. **Member symbol** — knowledge names a closed (nominal) type whose
   declared members project exactly one match. Inputs: text + knowledge —
   never shape, never the instance's actual slots.
2. **String key / fallback policy** — knowledge says the value is an OPEN
   structure (Object, module): data-plane access under the structure's
   own policy. Same text, different key sort — decided by knowledge.
3. **Unavailable** — a closed type with no matching declaration (the
   C3.2 refusal). Multiple distinct matches → the §5 qualification error.
4. **Undetermined** — knowledge incomplete → **residual**, never a
   premature error (D11); the determination fires when knowledge lands.

**PE is the sole resolver.** There is no name table, no second checker:
availability IS what partial evaluation does with a member access under
current knowledge. "Compile time" vs "runtime" is not two mechanisms but
*when the inputs land* — phases are PE steps, so the same determination
may fire at precompile, at module load, or mid-execution after a future
resolves. **Confluence invariant** (falsifiable): resolution is confluent
over knowledge arrival — for fixed eventual knowledge, early (static) and
late (residual-then-completed) resolution agree.

**The full pipeline** (D41, one PE act, four stages): **project** (text →
symbol, §5 base-name rules — only the base resolver does name
resolution) → **availability** (knowledge gates reference, this section)
→ **mediate** (the shape's `getMember(symbol, instance, context)` maps
symbol → accessor per the member's declared modifiers; evidence is
possession, D42/D43) → **dispatch** (the accessor runs against the
shape — overrides run). Static inputs fold the whole pipeline away;
non-pure mediation is effectful and surfaces in the effect calculus. The
confluence invariant covers all four stages.

**Observation is effectful; re-checking is pure.** `x instanceof
PositiveInt` means **pure predicate re-check** (recomputes from data —
congruence-safe). Asking whether a value was *constructed* as a
PositiveInt (certificate-peeking) is a separate, **effectful**
introspection op — knowledge-observation would otherwise break congruence
(§7).

## 7. Equality [follow-ons B-089]

Equality **dispatches on shape, never knowledge** (D37) — required for a
globally stable equivalence relation. Consequently refinements are excluded:
`PositiveInt(5) == Int(5)` (same shape, same data; the certificate rides
along; sound because a bare value passed where the refinement is expected
is simply re-checked).

**Resolution:**
1. Same shape → that shape's `equals`.
2. Different shapes → coerce **both** operands to the **least common
   type** via *declared* coercions and run its `equals` — symmetric by
   construction, hence commutative.
3. No common type → **not equal**. A `distinct` type is unequal to
   everything until it declares a coherent coercion.

*E1 implementation notes (2026-08): steps 1+3 live at one chokepoint
(`protocolEquals`), shared by the evaluator's
`bits_eq`/`bits_neq` dispatch and the `typed_eq` path; the E2 coercion
lookup slots between them. The equality shape (`equalityShape`) walks the FULL `__refines` chain — past preserve-lifted
layers too, unlike dispatch's `typeShape` — so operator-lifting
refinements never separate equal values; `distinct` mints no refines
edge and so falls to step 3. Kernel structural equals is the same-shape
default when no custom `eq` member exists: dense elements + non-meta
fields, recursing through the protocol. Type values (member-set or
construct-authority holders) are identity-only — minted once/memoized,
identity IS their equality. `!=` is the derived negation. Untyped
source functions still fall to base `bits_eq` (no type channel) — a
known limit, revisit with E3's `Equatable`.*

*E2 implementation notes (2026-08): step 2 lands in the seam — a
declared-coercion registry keyed by equality-shape identity, BFS
reachability with composed edge paths (first-found shortest wins;
coherence is what makes path choice semantically irrelevant), least =
the common candidate from which every other is reachable; no unique
least → error demanding an explicit declaration. Surface:
`Coercion.declare(From, To, fn)` (the standalone form — pairs stay
first-class, define specs stay closed). The kernel Int→Float edge
ships with both obligations discharged at tier "kernel"
(`1 == 1.0` true); user declarations instantiate
preservation+coherence PENDING (`coercionObligationRecords()`; PCP
routing arrives with E3). Same-shape containers coerce their
components through the protocol recursion; differently-parameterized
generic concretes are distinct shapes with no edge (element coercion
only under a common container shape).*

**Laws** (discharged per §8):
- Reflexivity/symmetry/transitivity of a custom `equals`: per-type
  theorems. The kernel-supplied structural `equals` is proven lawful once,
  parametrically.
- Each declared coercion carries **equality-preservation**
  (`x ==_A y ⟹ coerce(x) ==_B coerce(y)`) and **pairwise coherence**
  (composition triangles commute) obligations — the *new* declaration
  bears the proof; existing types never re-verify (open-world).
- **Monotonicity is structural, not a theorem**: `equals` must be pure and
  knowledge-independent (free of the §6 observation effect), checked
  mechanically at definition — so equality can never vary with refinement,
  and equality proofs cannot rot as knowledge accumulates.

**Value-equality is not Leibniz substitutivity**: equal values may differ
in knowledge; `proof_cong` applies only to knowledge-independent functions
(guaranteed by the effect check). Capability writers are identity-equal
only (§3). Proofs record **which equality and which law tier** they
discharged under — a `proof_trans` chain resting on an *admitted*
transitivity is verdict-visibly weaker than one resting on a proven one
(extends D8).

## 8. Conformance and lawful interfaces [follow-ons B-089]

**Member identity** (D30): type members are symbol-keyed. Types **draw
member symbols from declared contexts** (interfaces, base types, mixins): a
member whose base name matches a drawn context's symbol binds to that
imported symbol; non-matching members get type-local symbols. One member
definition may bind to **multiple symbols** (the diamond: independent
interfaces both declaring `toString`); multiple *distinct* matches error by
default, forcing explicit resolution.

**Conformance is declared, not accidental**: `instanceof`/interface checks
are symbol-identity membership over the type's members. Retroactive
conformance is via mixins / partial type declarations. The **loose
structural path** — `~T` and anonymous `{…}` pattern destructuring —
matches by base-name string projection and is aimed at data values, not
types. (Duck-typing earns its place only where declared conformance is
clumsy — a standing watch item for syntax design.)

*The loose path's long-term charter (maintainer discussion, 2026-08):
declared conformance is for ABSTRACTIONS (semantics, laws, provability);
structural matching is for DATA — the same axis as reference equality vs
deep equality. The loose path earns permanent residence exactly where no
authority could have declared anything: (1) data at boundaries — ingested
JSON, parse trees, config records, wire payloads, values that arrive
without declarations; (2) pattern matching and anonymous annotations —
`is {x, y}` and `f(p: {x: Int})` are shape DESCRIPTIONS, not abstraction
references; (3) the marked escape hatch (`~T`) that makes the strict
default liveable — bridging independently-declared lookalike interfaces,
using members of types that predate an interface; every occurrence is
greppable and means either "promote me to a declaration" or "genuinely
boundary data"; (4) the negotiation gradient — the project's thesis has
humans and agents sketching shapes before codifying abstractions, and
the loose path is the rung between untyped and declared. It is never the
tool for law-bearing abstractions, proof obligations, or access control.
Expectation: its share of ABSTRACTION checks trends toward zero as
declaration surfaces mature; its data half is permanent.*

*D44 (maintainer-ratified 2026-08): declared
INHERITANCE dissolves — symbol-identity conformance is exactly as
declared as a subtype edge, so the `__extends` chain between concrete
types is redundant. The remaining relations: conformance (this
section), refinement (§6 knowledge layers — the base link narrows to
refinement structure, renamed `Type.refines` (ratified)), composition
(member-bundle inclusion — the one construction operation), and
instance-of = shape-of (§9). Transitivity holds by member-set inclusion;
diamonds dedupe by symbol identity or error explicitly; widening is a
knowledge bound, not a representation change. Migration is decisive (no
`extend` sugar). Full case analysis + call-site audit in the decision
log D44.*

**Lawful interfaces** (D38) — the mechanism D8 promised. Interfaces may
carry **law members**: named theorem templates quantified over the
implementing type —

```
Equatable = interface({
  equals: (T, T) => Bool [pure],
  law refl:  for_all (a: T)       => equals(a, a),
  law sym:   for_all (a, b: T)    => equals(a, b) == equals(b, a),
  law trans: for_all (a, b, c: T) => equals(a,b) && equals(b,c) => equals(a,c)
})
```

Binding an implementation instantiates each law into a pending
**Obligation** (PCP H1 schema) at definition time; coercion declarations
generate their §7 obligations the same way. **Discharge follows the
completion-effect spectrum** (D34): kernel-auto (PE / finite-domain
enumeration; parametric generic proofs for kernel-supplied defaults) →
witnessed (`by` proof term) → **sampled-falsification** (a counterexample
halts compilation with concrete inputs; a clean pass is survival, *not*
proof) → admitted (`assume law` / project-level pattern axioms;
verdict-visible) → pending (exported via `allegro obligations` to PCP
workers — law obligations are exactly the well-posed tasks the LLM-prover
loop targets).

**Strict by default**: unproven + unadmitted = pending, and law-dependent
contexts refuse it (`proof_trans` demands the equality's transitivity; a
sort demands `Ordered` totality). **Amortization**: unchanged inherited
implementations inherit their proofs; refinement subtypes are free; only
custom implementations and overrides bear fresh obligations.

Equality is instance #1. The same mechanism gives `Ordered`
(antisymmetry/totality/consistency-with-equals), `Monoid`, `Semiring`
(**distributivity — a cross-operation law lives on the interface declaring
all participating members**), and Functor laws for `map` — discharged laws
license PE rewrites, feeding compilation. Laws require effect-bounded
(`pure`) members for proposition stability.

*Generality (maintainer Q&A at B-027 ratification, 2026-08): "lawful
interfaces" names the flagship home, not a restriction. A law is an
ordinary member descriptor in a member SET, so every member-set-minting
surface can carry laws — interfaces, concrete `Type.define` types
(laws about their own members), methods-only bundles/mixins (laws drawn
along with the methods they constrain), refinement specs. Laws attach
to scopes rather than to individual members because a law may reference
several members (distributivity above); the referenced members need not
be abstract — kernel-supplied defaults carry their parametric
certificates — but must be pure.*

*E3 implementation notes (2026-08): the surface is `law_`-prefixed spec
keys + `for_all(fn)` (an eager primitive, host-side marker — no new
slot, no new statement grammar; the §8 sketch's `law refl:` statement
form remains available as later sugar). Law descriptors are ordinary
members (`LawType`) drawn like any other; refinement-spec laws
instantiate against the refined type WITHOUT descriptor storage (the
shared member set IS shape transparency — laws live at the obligation
layer there). Discharge tiers at instantiation: kernel (parametric
certificate + kernel-supplied equality resolution), enumerated (Bool
domain), sampled (interval/Int domains — survival recorded as its own
status, never "discharged"; counterexamples halt with concrete
inputs), witnessed (`Law.witness`/`Coercion.witness` + discharged
Proof; quantified-proposition matching deferred to E4/H), pending
(H2 export). `Equatable` is instance #1 — its law propositions run
through the `protocolEquals` chokepoint; kernel scalars draw it
retroactively (eq multi-bound under Equatable's symbol, obligations
kernel-tier). The E-R5 gate is live (empty inferred effect set incl.
`observe`, definition-time error). Verdict carries law + coercion
obligations scoped to the compilation unit.*

*E4 implementation notes (2026-08 — arc complete): the admitted tier
is `Law.assume(T, "name")` / `Coercion.assume(From, To, obligation)`
(statement sugar deferred) — flips pending/sampled to admitted, or
registers an admitted entry for a never-instantiated law; proven beats
admitted; rendered loudly in the Verdict, excluded from the
pendingOnly obligations export. The first strict gate is live:
`proof_trans` refuses a custom equality whose `trans` law is neither
proven, sampled, nor admitted (kernel equalities auto-prove through
the parametric certificate — existing programs stay green); the
refusal names both escape hatches. E-R6 executed: equality proofs
carry `equality`/`lawName`/`lawTier` as declared Proof fields;
`proof_check`'s relabel preserves them; a theorem resting on
admitted/sampled backing renders verdict-visibly weaker. Follow-ons
(Ordered/Monoid/Semiring, quantified-proposition matching for the
witnessed tier, further gates) live on BACKLOG B-089.*

## 9. Kinds are just types [designed]

*D45 (maintainer-ratified 2026-08) extends this section — one
construction surface, uniform at every meta-level: `define` IS the kind
recipe's instance construction for Type (no separate `define_kind`; one
implementation reading policy from the kind it is called on). Interface
and Refinement become KINDS, related to Type by D44's own relations —
Interface = a refinement of Type (restriction: declaration-only, no
constructor authority), Refinement = a sub-kind of Type (extension:
draws Type's kind-members, adds `refines` + `constraints`). Instance-of
sharpens to SHAPE CONFORMS TO KIND (not shape identity) — required for
the tower: the ratified "half-lotus" matrix is `Type : Type`,
`Refinement : Type`, `Interface : Refinement : Type`, and `Refinement :
Interface` is FALSE (Refinement holds constructor authority); the
matrix is a C6.1b battery test. Constructor model: `construct` is the
standardized per-kind minting-authority member (D39's `Type.construct`;
the R2 capability); call-as-function invokes it at every level
(`Int(42)`, `Effect("net")`, `Type({…})`); named constructors are
static factories — own-members of the type value with NO independent
minting power, delegating to `construct`; `Type.define` is Type's
canonical named factory. Every `construct` bottoms out in `struct_new`
plus the GATED shape stamp — the stamp is the mint, and Proof
unforgeability becomes an ordinary capability instance (C6.3). The
fluent API (`extend`/`interface`/`where`/`invariant`/`mixin`/
`preserveOps`) is removed decisively in favor of `define` +
kind-specific specs; the `&` operator survives as the R3 operator mint
(`Int & _ > 0` mints an anonymous Refinement exactly as `io & time`
mints an anonymous Effect — one conjunction story); `distinct`'s
sub-kind spec is a C6.1b design item.*

*The fluent API is REMOVED: `where`/`invariant` are
the `&` mint (chained `&` = per-clause layers; record predicates reach
fields via `_`); `interface` is `Interface.define(spec, ...bundles)`;
`mixin` is method-valued `define` spec entries (same-name = override
binding the drawn symbol) plus methods-only BUNDLE types drawn like any
bundle; `preserveOps` is the Refinement spec's `preserve` option
(`Refinement.define({refines, where, preserve: [...]|"all",
...methods})`). The `&` operator IS `Refinement.construct`'s operator
form — one conjunction story (Effect's `&` unifies through the same
mint when C6.2 re-derives it). Both in-chunk spec decisions
maintainer-ratified (2026-08): (1) override-on-draw supersedes mixin's
refuse-same-name, WITH the order ruling — bundle order in a define call
is NOT significant. A spec declaration binds ALL keys of a multi-bound
drawn target (no order-dependent pick); two bundles providing different
descriptors for one symbol is a define-time explicit-conflict error in
either order, resolved by declaring the member in the spec (the spec
declaration owns its keys). (2) the Refinement spec's reserved keys are
`refines`/`where`/`preserve`, all other entries method implementations.
Kind-hood ruling: there is NO reified `Kind` (D7 — no universe above
Type) and it is not left as convention either — a kind is exactly a
type holding Type's kind-member symbols (Type by identity, Refinement
by drawing, Interface by transparency; the meta filter keeps ordinary
types from acquiring them), so `K subtypeof Type` IS the kind test,
answerable from Allegro.
`distinct` and `constructor` remain as Type members pending their own
kind-spec designs — `distinct`'s sketch: a Distinct kind whose
instances share the base's member set with fresh identity
(`UserId = Distinct.define({base: Int})`); deferred until a consumer
demands it (C6.2's Effect re-derivation may inform the spec).*

*§6 deltas ruled (2026-08, C6.2): `pure subtypeof Effect` is
FALSE (instances do not CONFORM to their kind; `instanceof` is the
relation) and `pure subtypeof opaque` stays false (instances of an
order-carrying kind relate by the KIND'S ORDER — label-set inclusion
via `subset_of`/`implies` — never by conformance). Lattice ops are label-set ops:
subset = inclusion, union/intersect = set join/meet with pure/opaque as
bottom/top.*

*GenericType holds no
construct authority yet — per ruling R1 as maintainer-amended, this is a
DEFERRED PUBLIC SURFACE, not kernel-privacy-by-design: unlike Proof
(whose privacy IS the soundness mechanism), nothing breaks if users mint
generic types; exposure waits on surface design (per-generic gensym'd
member scopes — the kernel mint keys them by name — plus a spec form),
and the refactor is additive.
`distinct` re-derived as the SYMBOL-FRESH newtype mint (ruling R2):
members re-declared under a gensym'd scope, so non-conformance falls out
of C5.2 symbol-identity membership by construction. The post-hoc
`constructor` meta-method removed; construction authority is the
reserved `construct` define-spec key (ruling R3). Rulings R1–R3 maintainer-ratified 2026-08, R1 as amended.*

**Instance-of = shape-of** (D40; sharpened by D45 to shape-CONFORMS-TO):
a kind is a type whose instances are
type-values. `io : Effect`, `Int : Type`, `Effect : Type`, and `Type :
Type` is the fixed point (D7 — no `Kind` above `Type`, no universe tower;
stratification is handled by translation at the proof-export boundary).
**The `refines` relation (D44) is orthogonal** to instance-of.

**Members live once, on the kind.** `io.union(time)` dispatches through
io's shape (Effect) exactly as `42.toString()` dispatches through Int — at
every meta-level, uniformly. The old per-instance member copying
(`buildEffect`) is deleted. Effect bounds in parameter positions are
**knowledge** (§6), never a function value's shape, so no member-merge
pressure exists and the multiple-inheritance revisit trigger is dissolved
(draw-from covers member composition; the MI memo needs updating).

**The define-a-kind recipe** — a Standard-layer, lawful-interface-driven
type definition (no host code), parameterized by:
- **name** and **instance-member declarations** (ordinary member
  declarations on the kind);
- **instance order** — a declared kind parameter: Type's is `subtypeof`,
  Effect's is lattice subset (join/meet, `pure` bottom / `opaque` top),
  Proof's is none. The checker consults *the kind's order* when instances
  appear in bound positions; lattice/order laws attach here via §8;
- **constructor authority** — minting an instance = stamping shape K,
  gated per kind by the ordinary channel capability (§3): Type and Effect
  public; **Proof kernel-private** — proof unforgeability becomes an
  ordinary capability instance, not a special arrangement;
- **operator-minted anonymous instances** — kinds may declare operators
  returning new instances (`io & time` → an anonymous Effect carrying the
  label set, closing the deferred conjunction debt); anonymous-instance
  equality falls out of §7 (same shape → the kind's `equals`);
- **kind-level laws** quantifying over instances, with §8 amortization
  (fixed kind-supplied ops proven once parametrically; new named atoms
  bear no fresh obligations; only overrides do).

**Slot disposition** (D39, completing D6): every `__*` slot becomes a
declared symbol-keyed member on its owning kind — `Type.name`,
`Type.members`, `Type.parent`, `Type.construct`, `Type.fallbackMember`,
`Type.structural`, `Type.invariants`, `Type.wraps`, `Type.variants`;
refinement types get `predicate`/`domain`; GenericType gets
`params`/`args`/back-link (`__isGeneric` deleted — the kind IS the flag);
Proof gets `proposition`/`reason`/`counterexample`/`lhs`/`rhs`; Effect gets
`kind` — **or** a channel (`__type` → shape, `__discharged` → discharged,
`__inferredEffects` → effects, value-side predicate sets → knowledge) —
**or** a base concept (`__length` → numeric-structure slot count: an array's length is its
entry count;
`__future_N` → real future cells). Host-engine internals stay host-side.
**No new `__*` slot may be introduced**; new meta-slots are declared
members or registered channels from day one. The full disposition table is
in the plan doc (D39).

*D39 addendum (maintainer-ratified 2026-07)* — three slots present in code
but absent from D39's original table: **`effectBound`** → member on the
Effect instance for now; dissolves into the instance's canonical label-set
representation when Effect re-derives through the kind recipe (C6.2), the
annotation-bound reading becoming derived. **`exported`** → scope-binding
visibility metadata (S3), a base concept of the Scope protocol; the current
value-plane marker is a stopgap with a known aliasing wart (`y = x`
silently exports `y`) and dissolves at the Phase 2 scope split / module
rework. **`arity`** → deleted; it was write-only metadata never read
anywhere, and arity is derivable from `Function[ParamTypes, ReturnType]`.

**Validation criterion**: the recipe is done when **Effect and Proof are
re-derived through it with zero hand-rolled residue** (D39's field tables
are the checklist); GenericType and module-types are stretch targets.

## 10. Incompleteness, async, and completion [D35 deferred by its own terms]

**Ground rules** (D11, D12): structures are always structurally complete —
incompleteness is a *value* (an unresolved future occupying a slot), never
a structure state. No operation errors on an incomplete value: "blocking"
always means **residual production**, never a throw.

**Futures** (D33): a future is the sole external locus of incompleteness —
a pending async result at the I/O boundary or an explicit `Future[T]` slot
— represented as a **write-once monotonic cell** (single-assignment ⇒
confluent; Oz/IVar precedent). `Future[Future[T]]` flattens; equality on an
unresolved future is a residual. Forward-chaining (the `FutureManager` /
`applyPhase` cascade) is retained as base evaluator machinery.
**Detection** (`is_resolved`, non-blocking select) is scheduling-dependent
and therefore **an effect** — extension-level, quarantining nondeterminism
from the confluent core.

**Completion = totality ∧ liveness** (D31). Two completion effects:
**blocking-read** (external — reading a value that may never resolve, D16)
and **divergence `div`** (internal — calling a function that may never
return). `div` is a first-class **computed** effect whose inference *is*
the termination analysis; it is discharge-only (no runtime handler).
Discharge is **strict by default** (D34): auto-proven total → witnessed
(`decreases`, kernel-checked) → admitted (`assume terminates`; liveness
axioms for external sources — irreducibly external) → undischarged
(`partial` always means this tier; only an explicit axiom lifts it).
**Project-level axiom patterns** (`fetch <url-pattern>`; "trust
`lib/legacy/` as total") provide blanket defaults for low-assurance
projects; every admitted axiom is **verdict-visible**.

**The triggered construction guard** (D32): fires only when a structure
carries a **value-inspecting invariant**. Without one, partial access is
free — resolved slots read, future slots residual (preserving PE
pipelining). With one, construction is held as a residual until the
referenced fields resolve, so the invariant is checked before the value
exists. Projections of fields untouched by a pending invariant are
admissible but stay **guarded by construction success**. Invariant
predicates must be total (`div`-free) or the guard could hang. The guard is
plausibly **emergent** from D11 + PE Rule 1 (the predicate's read of a
future residualises, so `construct` residualises) — only guarded
projection needs new machinery.

**Resource complexity is not a core effect** (D35): asymptotic bounds are
a deferred proof-genre extension over a cost measure; **resource budgets**
(fuel/space ceilings) are capabilities whose overflow is a catchable
`ResourceExhausted` outcome. Fuel is a `decreases` witness — budgeted code
is total by construction, converting unbounded `div` into bounded,
catchable failure.

## 11. The minimal base surface [designed]

Allegretto's irreducible base is ~40 primitives in five groups (D27):

| Group | Ops |
|---|---|
| Bits | `bits_*` (21: construct/inspect, bit-ops, arithmetic, comparison) |
| Expression | `expr_*` (8: DAG construct/introspect/eval) |
| Structure | `struct_new` / `struct_get` / `struct_with` / `struct_slots` |
| Channels | `channel_register → writer` / `channel_read` / `channel_list` (+ evaluator propagation) |
| Scope | `scope_new` / `scope_extend` / `scope_lookup` / `scope_bindings` / `scope_assume` |

plus core control (`eval_if`, `seq`, `id`), `Param`/`Symbol`, `immutable?`,
and the future-cell/forward-chaining machinery (evaluator-internal, not
primitives).

Everything else is **not base**: the type
system, logical ops, proofs, refinements, effects, contracts, totality, and
pattern-matching are Standard-layer extensions; grammar tooling is a
library; `print`/`fetch`/`delay` are environment-provided capabilities
(which is why they carry effect labels). The full per-primitive audit
(keep / refactor / subsume / extension / env / delete) is in the plan doc
(B8). Notable subsumptions: `mv_*` → channel ops; `make_error` → the error
channel's public writer; the `*_attach` family → channel-writer
invocations; `ctx_use` deleted.

## 12. Migration [designed]

**Sequencing** (I2): (1) typed accessor layer + slot registry over the
current representation → (2) visibility/enforcement through accessors →
(3) representation swap. Steps 1–2 are valuable standalone; the channel
plane can land as the accessor layer's read/write shim.

**Representation** (I1): instance = (shape ref, an ordered sequence of
optionally-keyed entries, channel storage) — the *optional dense region* this
line used to name was deleted at B-120 E4 (D48(a)), because an array is that
sequence with every key null; typed structures use the type AS the
shape; untyped structures get transitional inferred shapes. Propagation
rules live on the shape. PE payoff: known type ⇒ known shape ⇒ slot access
compiles to offsets (feeds codegen).

**Conscious behavior deltas** (test-condition changes discussed per
PROCESS §6 before modification, I3):
- `pure subtypeof Effect` (true today via the `__extends` hack) becomes
  **false**; `pure instanceof Effect` is the correct check (D40).
- `MultiValue(MultiValue(...))` nesting tests and `primaryOf` behaviors
  change meaning (D15/D3).
- Proof/typed primitives drop their lazy-registration workaround (D28).
- `buildEffect`'s member copying is deleted (D40); `GenericType` reframes
  as the kind of type constructors.

## 13. Deferred and open [designed]

- **S3 visibility / access control — SETTLED 2026-07 (D41–D43,
  maintainer-ratified).** Member access is a mediated protocol: the
  shape's `getMember(symbol, instance, context)` maps a resolved symbol
  to an accessor, consulting the member declaration's MODIFIERS (D43:
  declared attributes — private/protected/readonly/custom — defined per
  kind at the Standard layer, extensible for one's own kinds only).
  Evidence is POSSESSION (D42): the context is evaluator-supplied and a
  reachability capsule; the default test is symbol reachability
  (private = symbol stays in the defining scope; wire rule —
  deserialized foreign FQNs rebind against exported registries only);
  D24 closures remain the stronger tier for authority-bearing ops.
  Denial is an availability outcome, static when scope + knowledge are
  static. Non-pure mediation is allowed but EFFECTFUL (covered by the
  effect calculus); the expected vast majority of resolvers are pure
  possession checks that PE folds away. Reflection surfaces enumerate
  only reachable symbols; names public by default (proposed).
  Implementation rides C5 (symbols) + C6 (default mediator from
  type_dispatch; modifier vocabulary in the kind recipe).
- **S4 collections** (representation choices, persistent structures),
  **S5 variance/constraints** (`where T: Comparable` — note: constraints
  are knowledge on type-values, per §6/§9), **S6 channel registry**
  (standard set, gated `effects`, channel-removal/erasure rules) —
  mechanical specs, absorbed during promotion/implementation.
- **Transient mutation / linear types** — including transient→immutable
  finalization (the only seal-shaped operation).
- **Static asymptotic complexity** as a proof genre (D35).
- **Productive corecursion** (streams) — `div` is *unproductive*
  non-termination; the boundary is noted for when codata lands.
- **Syntax design track**: kind/interface/mixin surface keywords (one
  member-set-composition semantics underneath, D30/D40); the duck-typing
  ergonomics watch (§8); `use X in { block }` per-scope grammar activation
  (Phase 8).


---

## Appendix A — D39 slot disposition

Post-C7.1 state of the original D39 inventory:

- **Executed (row removed or rewritten)**: `__effect_kind` → the `kind`
  field declared on Effect (C6.2); the five Proof fields → plain
  instance-data bindings declared on the Proof kind (C6.3);
  `__invariantsList` → swept, no writer since C6.1b; `arity` → deleted
  (D39 addendum); `__extends` → `__refines`, writers narrowed to
  refinement (C6.1a); the MultiValue component plane → the carrier's
  channel plane (C7.1); `__isGeneric` → DELETED, generic-ness IS the
  kind (shape = GenericType, C7.2a); `__params` → the `params` declared
  binding on generic types (C7.2a); `__constructor` → collapsed into
  `construct` (D45 one-surface, C7.2a); `__effectvar:` markers +
  `__effectVarParams` side table → `Param.effectVar` declared reference
  into `genericParams` (C7.2c; the side table had no functional
  reader since the F1-F3 walker deletion).
- **Registered, pinned to a future owner**: `__args`/`__generic`
  (host-read instance data on applied concretes; the language-level
  member surface for applied generic types is consciously deferred —
  C7.2 ruling R1), `exported` (S3 scope-binding visibility),
  `__predicate`/`__abstractDomain` (Refinement members — physical
  rename pending the same treatment Proof's fields got).
- **Channels (stay)**: `__type` (shape), `__discharged` (integrity,
  kernel-private writer), effects/knowledge host carriers.
- **Host internals (stay, renamed freely)**: the engine-side `__*`
  properties (grammar machinery, compile flags, tail-call sentinel,
  memo caches, member-scope markers).

## Appendix B — B8 minimal-base primitive audit (D27/D28; design target)

The layering proof: Allegretto's irreducible base is **~40 primitives**;
everything else is Standard-layer extension or
environment capability. This is the D27 DESIGN TARGET — the physical
relocation of extension primitives out of the base registry is future
work (it rides the M2/M3 formalization), but every subsequent design
decision has been made against this table. Disposition legend: KEEP
(base) · REFACTOR (base, reshaped) · SUBSUME (folds into channel/slot
ops) · EXTENSION (Standard/lib) · ENV (environment capability) ·
DELETE.

| Primitives | Disposition | Target |
|---|---|---|
| `bits_*` (21) | KEEP | base Bits ops |
| `expr_*` (8) | KEEP | base Expression ops |
| `eval_if`, `seq`, `id` | KEEP | base control / util |
| `ctx_new/bind/resolve/bindings` | REFACTOR | `scope_new/extend/lookup/bindings` (D26) |
| `ctx_use` | DELETE | — |
| `mv_new/primary/get/set/components`, `component_get` | SUBSUME | `channel_read` / channel writers / `channel_list` (D28a) |
| `make_error` | SUBSUME | the public viral error channel's writer (D28b) |
| `eval_when` + `when_*` | EXTENSION | pattern-matching lib over `eval_if` + struct reads |
| `typed_*`, `type_*`, `structural_wrap` | EXTENSION | Standard type system (owns the gated `type` channel) |
| `export` | EXTENSION | module system |
| contract/invariant prims (`assert_stmt`, `requires_stmt`, `ensures_*`, …) | EXTENSION | contracts lib; checks = predicate-channel writes + `scope_assume` |
| `*_decl_marker` + `*_attach` families | SUBSUME / EXTENSION | collapsed at C1.5b (metadata as host fn properties); markers → grammar templates |
| proof prims (`proof_*`, `prove_*`) | EXTENSION | proof kernel (canonical `discharged`-writer holder) |
| `grammar_*` / `grammar2_*` / `register_*` bundles | EXTENSION | grammar-tooling lib (engine stays host code) |
| `print` (io), `fetch` (net), `delay` (time) | ENV | environment capabilities, effect-labelled |

Findings that shaped the arc: the bulk of `primitives.ts` is EXTENSION
(D4's mechanism-in-base line, concretely); the `*_attach` zoo existed
only to smuggle metadata past the pre-C4.3c stripping boundary and is
gone; IO is not base.

## Appendix C — B10 forgery scenarios A–F (the soundness battery)

The verification D21 cites:

| # | Attack | Verdict | Mechanism |
|---|---|---|---|
| A | Forge `discharged` from nothing (object literal) | BLOCKED | origination requires the writer closure, held privately by the proof kernel; the construction gate THROWS |
| B | Swap a real proof's proposition, keep `discharged` | BLOCKED | data-immutability (D22) — write-authority alone is insufficient; immutability is the second leg |
| C | Combine a real proof with a fake operand hoping `discharged` propagates | BLOCKED | integrity channels use non-fabricating propagation (`drop`/recheck) — a `viral`/`union` rule here WOULD forge, hence D23's registration-time constraint |
| D | Read a real `discharged`, write it onto a fake | BLOCKED | reads are free; the WRITE needs the capability — read-freedom is safe |
| E | Capability leak through an export surface | BLOCKED | the ocap discipline is language-enforced for module-shaped holders: an unexported writer is refused through dot access (module mediator), flat `use`-injection (export-set filter, B-097 V1), and the wire (D42 export partition) — the archive's "assumption, not a base flaw" is now an enforced guarantee |
| F | Forge the capability itself | BLOCKED | the writer is a PrimitiveFunction closure (D24), unconstructible from Allegretto |

C6.3 additions: forge-through-every-kind-surface (`Proof.define`
refused, call-as-function inert, bundle-draw lookalikes non-conforming
and channel-less).
