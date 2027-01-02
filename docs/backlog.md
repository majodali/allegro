# Allegro — Backlog

> Tier 2. **The open items, in implementation order.** An item carries a
> stable id (`B-###`) whose meaning never changes. The head is
> sequenced; the tail is banded by layer and track.
>
> The clean-up cut this file to its open
> items on 2026-12-14: 150 closed items and the account of the lanes
> were removed, and are in the repository's history. An id a document
> or a comment cites and this file no longer holds is a closed item.
>
> The lanes are suspended (deviation D-3 (one session, no lanes) of
> `docs/classification.md`). A lane named in an item says who filed
> it, and nothing about who may work it. Every item was classed under
> the freeze of `docs/plans/rebuild.md` §4 on 2026-11-17: an item
> about the present tree's code alone is not worked.

## Sequenced head

- [ ] **B-089** · L2 · Lawful-interface follow-ons (B-027 residue):
  `Ordered` as law-mechanism instance #2
  (antisymmetry/totality/consistency-with-equals — mechanism generality
  already validated by Equatable + user laws + refinement laws, so this
  is a consumer, not a validation gate); `Monoid`/`Semiring`
  (cross-operation distributivity); witnessed-tier structural
  proposition-matching for quantified propositions; `assume law` /
  `law NAME:` statement sugar; sampled tier for record-domain
  quantifiers (instance construction); `distinct` newtype law
  obligations; proof-plane `proofValEqual` unification with protocol
  equality; further strict gates from the §6 pre-approved queue
  (`Ordered` totality for sorts)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Equality and laws" of `docs/ruled-decisions.md`.
## Banded tail (not yet sequenced)

### L1 — extension substrate (M2)

### L2 — Standard (M3)

- [ ] **B-040** · Qualified import (`import math.round`); re-exports
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Reaching a member" of `docs/ruled-decisions.md`.
- [ ] **B-041** · Collections: Map/Set as typed generic structures;
  persistent representations (S4)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Types as values" of `docs/ruled-decisions.md`.
- [ ] **B-042** · Scalar type builder (`Scalar(bitLength)`) + packed Bits
  structures (S4)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Types as values" of `docs/ruled-decisions.md`.
- [ ] **B-043** · User-defined type declaration syntax (sugar for
  extend/where/distinct/interface — deferred until API patterns settle)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "The surface language" of `docs/ruled-decisions.md`.
- [ ] **B-044** · Error handling surface (try/catch or channel-consuming
  equivalent — design with S6 error-channel removal rules)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "The surface language" of `docs/ruled-decisions.md`.
- [ ] **B-045** · Regular expressions (stdlib + literal syntax)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "The surface language" of `docs/ruled-decisions.md`.
- [ ] **B-046** · Configurable mutability: linear types, transient
  mutation, transient→immutable finalization (structures.md §13)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Values" of `docs/ruled-decisions.md`.
- [ ] **B-048** · Algebraic effects (`perform`/`handle`/`resume`; needs
  continuations — see B-072)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Effects" of `docs/ruled-decisions.md`.
- [ ] **B-049** · Patterns as boolean expressions with unification
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Contracts" of `docs/ruled-decisions.md`.
- [ ] **B-050** · Variance + type constraints (`where T: Comparable`) —
  absorbed conceptually by knowledge-on-type-values (S5); surface design
  remains
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Types as values" of `docs/ruled-decisions.md`.
- **See also B-180** (recursion handling under partial evaluation), filed after B-179: a review of the inline cutoff and of the unfolding of recursive calls; B-100 (soundness review of the cutoff) holds the soundness thread.

### L2 — provability capability (M4)

- [ ] **B-051** · `[reval]` Roadmap remainder revalidation: D2 parametric
  capabilities, D3 information flow, D4 behavioral budgets, D5 declared
  intent (source: `docs/plans/archive/crystal-proving-curry.md`) —
  revalidate against v2 before scheduling
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Effects" of `docs/ruled-decisions.md`.
- [ ] **B-053** · Phase G expansion: provable stdlib rewrite (sort/search
  + algebraic theorems on map/filter/reduce)
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Claims and proofs" of `docs/ruled-decisions.md`.
- [ ] **B-054** · PCP H5 proof catalog (`proofs.json` per project).
  v1 implementation preserved at branch `archive/v1-references`
  (parent 0546daa, `allegro catalog`) — pre-rework, reference only
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/ruled-decisions.md`.
- [ ] **B-055** · PCP H6 multi-strategy parallel prover orchestration
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/ruled-decisions.md`.
- [ ] **B-056** · PCP H7 effort budgets, escalation, reproducibility
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/ruled-decisions.md`.
- [ ] **B-057** · Phase C polish. **Scope SETTLED at B-014 (2026-08,
  CT-R gate passed)** — `docs/book/standard/contracts.md` §10:
  (a) relocate an UNDISCHARGED `requires` check to the call site, which
  also supplies the call-site origin missing from counterexamples
  (CT-R1 — discharge itself is already call-site-sensitive via PE, so
  this is codegen + diagnostics, not semantics); (b) relational
  predicates (`a < b`) so a two-binding condition narrows rather than
  merely checking; (c) an `assumes` trust-boundary form minted against
  D34's admitted tier with mandatory ledger visibility (CT-R3);
  (d) contracts in the verdict / `obligations` / assumption ledger — an
  undischarged `requires` is a pending obligation and today reaches
  `inspect` only (CT-R6); (e) `ensures` referencing params, not just `_`
  **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Contracts" of `docs/ruled-decisions.md`.
### T-build (M6)

- [ ] **B-059** · Project root file (structure, phases, deps)
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Configuration" of `docs/ruled-decisions.md`.
- [ ] **B-063** · Tree shaking via partial evaluation
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Saved programs and export" of `docs/ruled-decisions.md`.
- **See also B-181** (the hard-coded precompile and compile-time phases), filed after B-179: the evaluator and the runtime fix two phases, where B-061 designs a configurable pipeline.

### T-tooling (M7)

- [ ] **B-064** · Execution tracing + step-through debugging
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/ruled-decisions.md`.
- [ ] **B-065** · REPL improvements (multi-line, error display, completion)
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/ruled-decisions.md`.
- **See also B-175** (the tooling chapter's findings), filed after B-172: eleven defects in the CLI and its documentation, among them the REPL's missing continuation (B-065 owns that fix).
- [ ] **B-066** · Expression-graph processing (query/transform/rewrite)
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/ruled-decisions.md`.
- [ ] **B-067** · LSP / IDE integration
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/ruled-decisions.md`.
- [ ] **B-068** · Review UX (v1 "Phase J"): semantic summary as the primary
  reviewable artifact, drill-down to code
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/ruled-decisions.md`.
### T-host

- [ ] **B-070** · Browser runtime packaging (core is browser-compatible)
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "The launchers we ship" of `docs/ruled-decisions.md`.
- [ ] **B-071** · Async I/O capabilities: filesystem, networking, process,
  WebSocket, timers (env-provided, effect-labeled)
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "The launchers we ship" of `docs/ruled-decisions.md`.
- **See also B-176** (the host chapter's findings), filed after B-175: five defects in the web bundle, the sandbox and the host rules, among them a web bundle that fails to load in a browser (B-070 packages the browser runtime).

### T-backend (M8)

### T-perf

### T-bootstrap (M9)

### T-ecosystem (M10)

- [ ] **B-078** · Module versioning + compatibility; dependency
  resolution; registry
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Saved programs and export" of `docs/ruled-decisions.md`.

### Track R — public release

### Track M — methodology (2026-08)

### L3 — Vivace (M5)

- [ ] **B-151** · L3 · **The planning pilot (rung 3): build the DSL,
  library first.** Plan `docs/plans/planning-pilot.md`. Stage A
  (`lib/planning.alg`: types, wiring and graph checks, estimates and
  budgets with durations from the units DSL, failure handlers; demos
  suite-pinned), stage B (the `plan NAME:` offside-rule grammar — the
  first such fragment in `lib/`; cross-file `uses`), stage C (B-081
  renderer hook, delayed by ruling until A has run), stage D (solution
  finding, defined from A's constraints), stage E (B-093 packaging).
  Rulings R1 to R4 taken as recommended 2026-10-25. Sequenced ahead of
  B-146 (knowledge propagation), B-145 (type vocabulary), B-111 (field
  versus channel) and B-136 (scope leaves `Value`) (maintainer, 2026-10-25).
  - **Progress.** A1 (2026-10-25): `lib/planning.alg` types,
    constructors, builders, queries, renderings; `tests/planning-core-demo.alg`
    suite-pinned. Substrate finding fixed on the way: `Array.length` was
    an untyped number.
  - **Progress.** A2 (2026-10-25): wiring derivation and the four graph
    checks, applied into composites and borrowed plans; `validate` (error
    value) and `WellFormedPlan` (annotation halt);
    `tests/planning-checks-demo.alg` suite-pinned. Findings: `&&`/`||`
    wrong with a call on the right (fixed); a kernel fault on one call
    shape (**B-152**, worked around; fixed 2026-10-26).
  - **Progress.** A3 (2026-10-26): typed measures (`Effort`, `Money`
    planning-local per R1; durations from `lib/units.alg` per R2), the
    rollup with retry upper bounds, the budget check at the plan and at
    composites; `tests/planning-budget-demo.alg` suite-pinned. Finding
    fixed: a local binding of an `if`/`when` whose chosen branch was a
    call held the tail-call sentinel (`src/evaluator.ts`).
  - **Progress.** A4 (2026-10-26): failures declared on nodes
    (`with_failure`), escalation as a graph property (`escalations`,
    `unhandled_failures`), handler validity (`check_handlers`), the bound
    with handlers (`rollup_bound`) verified by the budget check;
    `tests/planning-handlers-demo.alg` suite-pinned. Stage A complete.
  - **Progress.** B1 (2026-10-26): the surface, `planning_grammar` in
    `lib/planning.alg`, the first offside-rule fragment in `lib/`;
    `tests/planning-release-demo.alg` is the chapter's worked example
    verbatim. Four engine gaps closed in the chunk (layout terminals in
    user EBNF; `binding_decl` for statement forms; matched text as a
    string literal; pre-typed template literals).
  - **Progress.** B2 (2026-10-26): cross-file `uses` through `import`;
    `tests/planning-split-demo.alg` borrows `tests/lib/build_pipeline.alg`.
    Stage B complete; the primitive version of the pilot has run end to
    end.
  - **Progress.** D1 (2026-10-26): choices with options (convention
    13), templates, `solve` by enumeration with the bound as objective,
    counterexamples naming the cheapest resolution;
    `tests/planning-solve-demo.alg` suite-pinned. Two kernel findings
    fixed: a library's `when` pattern variable captured by the calling
    file's binding of the same name; a local binding's expression shared
    across its use sites leaking a tail-call sentinel.
  - **Progress.** D2 (2026-10-27): completion from a catalog (chapter
    §2.8, convention 14): the gap is the wiring or outcome finding, the
    catalog a library value, `solve_from` completes to a depth and then
    resolves; the enumeration checks the template once;
    `tests/planning-complete-demo.alg` suite-pinned. The kernel's
    residuals weighed and not taken (chapter §7). Finding filed, not
    fixed: a library is loaded once per importing module, **B-155**
    (library load per module).
  - **Progress.** C1 (2026-10-27): the refusals explain themselves.
    `well_formed` answers an error value with the plan's name and every
    finding; the kernel carries it into the `plan` statement's halt and
    every other refinement refusal (B-081 progress above). Finding filed:
    `||` does not pass an error value through, **B-156** (short-circuit
    over an error value).
  - **Progress.** E1 (2026-10-27): packaging slice 1 — `demos/rung3/`,
    the register re-graded, the messaging story and claim, README and
    getting-started (B-093 progress above). Next: E2 (the website
    loop), then C2 or D3 as a pilot plan demands, for the maintainer to
    say
  - **Progress.** E2 (2026-11-06): packaging slice 2, the website loop —
    `planning` and `totality` in the web library registry, a library's
    own `use` resolved by the browser runtime, the landing section and
    the sandbox preset, `use planning` plus the plan in 0.62 to 0.73 s
    in the vm-loaded bundle (B-093 progress above; plan §8). The deploy
    is the maintainer's. Next: C2 or D3 as a pilot plan demands, for the
    maintainer to say
  - **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Plans as outcome graphs" of `docs/ruled-decisions.md`.
- [ ] **B-080** · Vivace DSL candidates (post-pilot roster): logic
  programming, constraint programming, data modeling, numerical methods,
  software-systems modeling, workflow/process, automatic reasoning, UI
  modeling, data/analytics; semantic-model variants (functional/
  imperative/mixed) as extensions
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Models" of `docs/ruled-decisions.md`.
- [ ] **B-082** · Model composition patterns (cross-domain predicates,
  arbitration, multi-domain [impl, proof] explosion risk), as described in
  Vision §4 (the Vivace hypothesis; one of the seven gaps)
  - **Next slice.** The planning-loop stream (B-187, plan
    `docs/plans/planning-loop.md`, draft 2026-11-06) stages the software
    system model composed with the planning model (row SY1) and a
    documentation model composed with both (row DC1), each admitted by a
    ruling after the loop has run.
  - **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Models" of `docs/ruled-decisions.md`.
- [ ] **B-083** · AI iteration loop — usable failure modes (residuals the
  agent can't discharge; surfacing; time-boxing; shared artifact with
  B-081), as described in Vision §4 (one of the seven gaps)
  - **Next slice.** The planning-loop stream (B-187, plan
    `docs/plans/planning-loop.md`, draft 2026-11-06) takes the loop over
    the planning model: plan obligations from the checks, proposals
    verified by the kernel, an LLM-free path and the LLM worker,
    authorship and the ledger; first slice delivered by the
    planning-loop stream at L7, PR #192.
  - **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/ruled-decisions.md`.
- [ ] **B-084** · Constraint-set completeness — organizational process
  research (external interviews; longest critical path), as described in
  Vision §4 (one of the seven gaps)
  **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [ ] **B-085** · Bootstrap economics — Vivace value vs. domain-model
  maturity (roadmap question), as described in Vision §4 (one of the seven
  gaps)
  **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
- [ ] **B-086** · Escape-hatch awareness tooling ("you're cycling on this
  rule — options"); posture per `docs/book/vision.md` §5 principle 4
  **Under the freeze (2026-11-17)**: still needed, acceptance stream, chapter "Tools" of `docs/ruled-decisions.md`.
- [ ] **B-105** · L2 · **Union types — redesign or leave retired.**
  *(Note added 2026-08: whatever the redesign, it lands on the D48(a)
  entry-sequence composite, not on the map-plus-dense-region one — the
  original "if a union type is implemented as an array, why isn't it dense?"
  question dissolves with the dense role. Wait for B-120.)*
  Removed wholesale at B-104 chunk 2 (maintainer ruling: "if not used
  outside tests, remove it"). Usage at removal: **four test assertions,
  nothing else** — no `lib/`, no `tests/*.alg`, no demo, no bench, no
  entry in `language-reference.md` or `getting-started.md`. What was
  removed: the `A | B` production in `grammar2/base-grammar.ts` and its
  `grammar-ext.ts` Earley twin, the `type_union` tree-builder case and
  primitive, and `makeUnionType`. What was wrong with it, and what any
  redesign has to answer:
  - **It was array-shaped but not DENSE.** `makeUnionType` stored
    alternatives with `addBinding(union, String(i), …)` — the
    string-keyed path — and so needed an explicit `__length`. It predates
    the C4.2 dense region and was never migrated. A redesign should use
    the dense region, at which point the length member is derived and
    disappears (maintainer's question at ratification: *"if a union type
    is implemented as an array, why isn't it dense?"*)
  - **Its marker held the wrong thing.** `__union` stored `makeInt(1)`
    while the D39 registry named `Type.variants` as its target. The
    is-a-union test should be answered by a UnionType KIND (the
    `__isGeneric` ruling: the flag IS the kind), not a marker slot
  - **It was the only genuinely mixed Context in the system** — engine
    slots (`__name`, `__type`, `__length`, `__union`) beside plain names
    (`instanceof`, `subtypeof`) beside numeric element keys
  - **C6 carved it out and never came back.** The structures plan's
    ruling R6 kept `makeUnionType` outside member storage with dispatch
    via direct bindings, deferring `__union` → `Type.variants` to a
    re-derivation that never happened
  - `docs/book/grammar-formalism.md` already noted the feature's real problem
    in passing: "`Int | String` style unions, but pattern-matching
    ergonomics are awkward". Whether unions come back at all is open —
    variant types reached through `define` may be the better surface
  - **(h) Chunk 3 — `__type` to the component plane. ✅ DONE (2026-08).**
    Maintainer-ratified with the in-place-mutation constraint. Shape storage
    is now uniform: every value carries it as the `type` component, and
    `channelReadRaw` loses its binding-plane special case. The gated
    question — does this disturb shape declaration vs type knowledge? — is
    answered no: the C3.1/D36 split is a READ-time computation (`typeShape`
    walks `__refines`/`__members`/`__predicate`, all still binding-plane)
    over ONE stored value, so where that value lives is irrelevant to it.
    `writeShape` mutates `ctx.components` directly rather than routing
    through the registered channel writer, which derives a new value via
    `makeMultiValue` — type Contexts are identity-sensitive (memoized
    generics, law registries, and the `typeShape(stored) === typeShape(expected)`
    reference test in `applyBoundaryBound`). **The real hazard was not the
    read path**: `structuralWrap`, `preserveOps` and `buildMethodLayer`
    build derived types by copying bindings, and so had been inheriting the
    meta-type implicitly for free. Post-move those clones would have come out
    untyped with nothing in the types to say so; a `carryShape` helper makes
    the inheritance explicit at all three. Paths that re-stamp their own shape
    (`buildRefinedType`, `buildDistinctType`) needed nothing. Gate green at
    1197 on the first run
  - **Under the freeze (2026-11-17)**: still needed, kernel stream, chapter "Types as values" of `docs/ruled-decisions.md`.

- [~] **B-107** · L0 · **Naming and declaration debt found by the concept
  spine (S1, T0–T1).** **(a)(b)(c)(e)(f) LANDED at campaign chunk C9,
  2026-08; (d) held for discussion, and delta 30's ENFORCEMENT half moved to
  B-104(f). The residue the pass measured is B-119.** Ruling-3 scope (maintainer-ratified 2026-08): the
  renames pulled forward ahead of the S5 triage, extended beyond the type
  name to the other **clear** cases — where the decision is already ratified
  and executed in the runtime and only the surface name lags. Anything whose
  right name is still an open question waits for its spine entry.
  - **(a) One concept, three names.** `Structure` (the class),
    `StructureValue` (the interface — **2** occurrences, its own declaration
    and the alias), and `ContextValue` (**701** occurrences), which exists
    only as `export type ContextValue = StructureValue`. The constructor is
    `makeContext` (**101**); `makeStructure` does not exist. D1 and D46 are
    recorded EXECUTED: the runtime unification was, the renaming was done by
    alias. Rename `ContextValue` → `StructureValue` and `makeContext` →
    `makeStructure`. **DONE C9**: alias deleted; 703 + 101 sites, plus
    `asContext`→`asStructure` (30), `makeDenseArrayCtx`→`makeDenseArray`,
    `makeRawArrayCtx`→`makeRawArray`, `makeCtxWith`→`makeStructureWith`,
    `newContextStructure`→`newRecordStructure`,
    `extensionToContext`→`extensionToStructure`, and primitives-local
    `asCtx`→`asStructureArg`. Green at 1197 on the first run
  - **(b) `MultiValueType`** (**25** uses) names the kind D46 retired; its
    own comment says it survives "so existing casts keep compiling". The
    concept is the CARRIER (`isCarrier` is already the host test), so the
    static shape should be named for it. **DONE C9**: → `CarrierStructure`,
    and `makeMultiValue` → **`withMetadata`** (68), named for what it does —
    the one metadata-attachment chokepoint — since only one of its three
    paths actually builds a carrier. Which surfaced a defect the rename was
    not looking for: **the function DECLARED a carrier return** while the
    derive path returns a non-carrier. Corrected to `StructureValue`;
    **exactly one site** — a test cast — depended on the fiction, which is
    the evidence it was never load-bearing
  - **(c) Stale file headers.** `src/types.ts` opens "Five value kinds +
    Param placeholder" — there are seven, and Param is one of them. The
    header predates both `Symbol` and the Context→Structure renaming.
    `src/structure.ts` describes **two** planes; there are four, and it says
    `__*` meta-slots "remain here until C5 re-keys them" — C5 did not, B-104
    is doing it two milestones later. **DONE C9**: both headers rewritten;
    `structure.ts` now names all four planes and points the host-plane row at
    `StructureHostFields`
  - **(d) `ParamValue.predicates`** — declared, documented "reserved",
    **no runtime reader**, and a test asserts it stays empty. A reservation
    nothing reads or writes is indistinguishable from dead code; move the
    reservation into prose and delete the field, or give it a reader.
    **A SECOND INSTANCE found at B-121 C1**: `grammar2/types.ts`'s
    `grammarMeta` (was `meta`) is declared on two grammar records, initialized
    in both constructors, and **read nowhere** — the same shape, in a
    different subsystem. Two instances make it a pattern: a reserved slot with
    no reader is indistinguishable from dead code, and the project has no rule
    about it. Worth one ruling covering both rather than two.
    **HELD at C9 — needs a ruling.** Deleting the field requires deleting the
    test that asserts it stays empty, and PROCESS §6 makes removing a test
    condition a discussion, not a judgement call. The alternative (give it a
    reader) is a feature, not a naming fix. Either way it is out of a naming
    chunk's scope
  - **(e) Binding write disciplines.** `slotWrite` writes map + list,
    `slotSet` writes the map only (deliberately — the proof-kernel
    origination idiom), `removeName` deletes from the map and leaves the
    list entry, `removeConstruct` deletes from both. The
    leave-the-list-entry behaviour is documented on `renameInPlace` and
    nowhere else. Four disciplines, one comment, no stated rule for
    choosing. Needs a rule, not necessarily a change. **DONE C9 — and
    writing the rule found its CAUSE.** `slotWrite` and `addBinding` each
    construct **two separate `Binding` objects** for one key, so the map and
    the list are **not aliases** and an in-place mutation reaches exactly one
    view. All four disciplines follow from that one fact, which was
    documented nowhere. The rule is now stated above `slotWrite`, including
    why the map-only paths are safe today (nothing enumerates a type
    structure's `bindingList` as fields — the same measurement that found
    `isMetaSlotKey` fires on one key) and that the exemption is
    circumstantial, so B-104's partition retirement must preserve it. Note
    the item's own text was approximate: there is no `slotSet`
  - **(f) Host-plane fields declared on the value interface.** `parent`,
    `isScope` and `scopePredicates` sit on `StructureValue` while their own
    comments say they are "host-plane fields, never value slots". The plane
    distinction is asserted in prose and contradicted by the declaration.
    ~~Blocked on T2 §9~~ — **unblocked**: `concepts.md` §18 declares the
    planes. Scope confirmed by the S5 triage: these three are correctly
    PLACED and wrongly DECLARED, so the fix is declaration-side only.
    Host-plane data that is wrongly *placed* is **B-118**, a different item.
    **DONE C9**: `StructureHostFields` declares the three, and
    `StructureValue extends` it — the plane is legible in the type instead of
    only in per-field comments the declaration contradicted

- [~] **B-109** · L0 · **R6 and R12 are violated in the channel substrate.**
  **(b) and (c) LANDED 2026-08, and (a) landed for the ONE field where the gap
  was live — `type`.** Pulled ahead of B-121's C2 by maintainer ruling, because
  B-125 found the `type` capability unclaimed and exploitable today. The
  remaining ten registrations move at the concept campaign's C3.
  - **What landed.** `type` is registered by `types-std.ts` — its owning layer,
    not the base — as `{ rule: "computed", integrity: true }`, so
    `channel_register("type", …)` is now refused. `source` gained the
    `integrity: true` it was missing while sitting in the hardcoded list.
    `assertNotIntegrityKey` reads the REGISTRY, and both hardcoded sets are
    deleted
  - **A finding the fix depended on.** The old guard checked BARE FIELD NAMES,
    which conflated two planes: an object literal writes the BINDING plane and
    cannot originate a metadata field at all — `{type: "widget"}` gives the
    record a `type` slot while `type of` it still answers `Object`. So the
    bare-name check defended nothing and cost users the field names
    `discharged` and `source`, both of which were **refused outright** in a
    record literal. The guard now checks binding-plane STORAGE keys
    (`__discharged`), derived from the registry — a real origination path.
    Verified: `{type: …, source: …, discharged: …}` is accepted,
    `{__discharged: 1}` is still refused
  - **Behaviour loosened, stated rather than slipped in**: `{discharged: 1}`
    and `{source: 1}` were errors and are now ordinary records. No test pinned
    the old refusal — the two forgery tests pin the `__discharged` form — so
    nothing was weakened, but it is a user-visible change and *forgery G* now
    pins the new behaviour in both directions
  Found by the concept spine (S2b) while resolving two objections to the
  requirement set. Both turned out to be **implementation** violations rather
  than design contradictions — the mechanism is layer-ignorant, the wiring is
  not — which is the good outcome: a contradiction would need a redesign.
  - **(a) The base registers the layers' channels (R6, R11).** `src/slots.ts`
    registers **eleven L2 channel names** itself at module init: `shape`,
    `error`, `effects`, `predicates`, `domain`, `knowledge`, `bound`,
    `discharged`, `warnings`, `source`, `exported`. It also special-cases
    `shape` / `type` / `discharged` **by name** in `channelReadRaw` and
    `buildWriter`. R11's whole point is that the base owns a fixed
    *vocabulary* of propagation disciplines over an opaque payload, and the
    LAYER registers `(name, rule)`. The base knowing "some channels are
    viral" is layer-ignorant; the base knowing "the error channel is viral"
    is not
  - **The correct pattern already exists and is used exactly once**:
    `src/effects.ts` calls `installChannelMerge("effects", …)` — the layer
    supplying its own merge to a base that cannot import the encoding without
    a cycle. That is R11 working, and it is the template for the other ten
  - **(b) Integrity is enforced by name, not by capability (R12).**
    `INTEGRITY_CHANNEL_NAMES = ["discharged", "source"]` is a hardcoded set in
    `slots.ts` consulted by `assertNotIntegrityKey`. R12 says authority is the
    **capability** — registration is one-shot and returns the writer closure,
    so whoever registers first holds it — under which the base never needs to
    enumerate sensitive channels. Protection by name is precisely the form
    that cannot survive externalising registration, which is the objection
    that surfaced this
  - **(c) The two sources of truth disagree.** `source` is in
    `INTEGRITY_CHANNEL_NAMES` but is registered as
    `{ name: "source", rule: "drop" }` — **without `integrity: true`**. The
    guard and the registry hold different beliefs about the same channel.
    Harmless today (its rule is `drop` either way), but it is two mechanisms
    where there should be one
  - **Fix direction** (small, and it removes (b) and (c) together): consult
    `channelSpec(name)?.integrity` instead of the hardcoded set, and mark
    `source` integrity at registration. (a) is larger — moving eleven
    registrations out of the base — and should follow the T2 planes entry
    rather than precede it
  - **Gated on**: R6, R11 and R12 surviving ratification in their current
    form. If any is amended these findings must be re-read
  - **(a) COMPLETE 2026-08 (C3).** The base now registers **five** fields, not
    eleven, and the split was decided by running the code rather than by
    reading the layer diagram: **a field belongs to the base if the concept it
    serves survives in Allegretto**. `make_error("boom")` and `source of x`
    both work under `--base`, so `error` and `source` are Allegretto's own and
    stay. Six moved to their owners — `type`, `shape`, `discharged` →
    `types-std.ts`; `effects` → `effects.ts`; `predicates`, `domain`, `bound`
    → `refinements.ts`. Three have **no owner to move to** and stay in the
    base, wrongly, until B-111 rules on what they are: `knowledge` (a
    capability whose storage is other fields; nothing ever writes it),
    `warnings` (registered `union`, unused — B-117 intends to reach for it),
    `exported` (retired at B-097 V1 when visibility became a Binding property)
  - **Three findings from doing it**, none of which were visible from the
    plan:
    - **`discharged` could not go to `proofs.ts`.** Module init threw
      immediately: `types-std.ts` acquires the discharged writer at ITS init,
      and `proofs.ts` imports `types-std.ts`. Looking at why, `proofs.ts` only
      REPORTS (`isFailedProof`, `checkProofs`, `describeFailedProof`) — the
      origination site, `makeProof`, is in `types-std.ts`. **The proof kernel
      lives inside the type system**, which is a layering smell of B-110's
      family and was invisible until ownership had to be named
    - **Registration by module side effect is a load-order dependency.** It
      works here only because `runtime.ts` imports the owners eagerly. An
      integrity field registered too late would leave its gate unarmed rather
      than fail loudly. This is an argument for B-112(d) — registration as an
      explicit interface with an init step — rather than as a module side
      effect. Pinned meanwhile by a boundary test asserting the gate is armed
      at evaluation time
    - **The boundary lint caught the move dragging debt out of the accessor
      layer**: `discharged`'s registration carries `bindingKey: "__discharged"`,
      and a dunder string literal outside `slots.ts` is a hard-fail (B-104).
      Fixed by using `SLOT_KEYS.discharged` — the lint working exactly as
      designed on a change it had never seen

- [ ] **B-129** · T-docs · **Editorial pass: bring the registers to P-006
  (registers hold uniform rows).**
  - **What**: rewrite `docs/backlog.md`, `docs/decisions.md` and
    `docs/CHANGELOG.md` entries to the declared row shape — what, when,
    status, pointer — moving reasoning into linked documents.
  - **Why**: P-006 binds registers from the v1.4.0 migration
    (2026-09-01). Existing entries predate it: many run 100–250 words with
    nested parentheticals, which the methodology's 2026-08-30 documentation
    review cites as the portfolio-wide anti-pattern this rule corrects.
  - **When**: scheduled work, not a migration duty — the v1.4.0 release note
    says editorial passes run on the project's own schedule.
  - **Owner note**: the technical-writer session takes the rewrites once the
    rules have been tested in ordinary work (owner ruling, 2026-09-01).
  - **Pointer**: methodology [P-006 (registers hold uniform rows)](https://github.com/majodali/methodology/blob/main/docs/rules/prose.md#p-006--registers-hold-uniform-rows)
    and its [style guide](https://github.com/majodali/methodology/blob/main/docs/style.md).
  - **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [ ] **B-130** · T-docs · **Editorial pass: P-001–P-005 across the Tier-1
  design corpus.**
  - **What**: `docs/book/concepts.md`, `docs/book/layers.md` and the
    area docs — headers that state their contents (P-005), citations
    carrying names (P-004), bold as structure only (P-003), one idea per
    sentence (P-002), sections readable from a link (P-001).
  - **Why**: same adoption; the P- rules bind new and edited prose from
    2026-09-01 and existing documents migrate on schedule.
  - **When**: after B-129, and after the rules have been exercised.
  - **Pointer**: methodology [style guide](https://github.com/majodali/methodology/blob/main/docs/style.md)
    and [P-001–P-005 (prose \& presentation)](https://github.com/majodali/methodology/blob/main/docs/rules/prose.md).
  - **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [ ] **B-177** (the demo ladder chapter's findings) · Track R · T-docs ·
  lane D (`src/test/`; `docs/book/` lies in lanes A and D, and `demos/`
  in no lane of `scripts/analyze/lanes.json`) · **Eight defects in the
  demos, their documentation and their pins that the demo ladder
  chapter's IR records and no item owned.** Found by chunk A5 of B-170
  (the book, Part II and III chapters writable now), the demo ladder
  chapter `docs/book/demo-ladder.ir.md`, while running every scene
  against its README and transcripts; filed here under the default of PR
  #145, approved on 2026-11-02. Each line names the defect, its file and
  lines, the IR claims that state it and the evidence:
  1. The break-it comment of `demos/rung2/03-laws.alg` (lines 19–26) does
     not reproduce `demos/rung2/transcripts/03-gate.txt`: with the
     `Law.assume` removed and `theorem bad` uncommented, the run halts
     first on "type_dispatch: 'lawTier' not found on Proof", not on the
     strict gate that the transcript records (lines 1–5); claims C119,
     C120; evidence E6, E18, E38.
  2. The rung 1 README (`demos/rung1/README.md` lines 21–22) and
     `docs/book/getting-started.md` lines 91 to 93 say that every rung 1
     scene has a break-it block with captured transcripts, but
     `demos/rung1/01-discharge.alg` has none, and scenes 1 and 5 have no
     transcript under `demos/rung1/transcripts/`; claims C121, C122,
     C123, C144; evidence E1, E2, E36, E37.
  3. Lines 8 to 9 of `demos/rung1/03-effects.alg` say that `inspect`
     prints `effects: pure (inferred)` for `square`, which `inspect`
     does not print; claims C124, C125; evidence E7, E8.
  4. The rung 1 and rung 2 transcripts begin each halt with "Error:",
     where the file runner now prints "Error in" followed by the file's
     path (`demos/rung1/transcripts/02-broken.txt` line 4,
     `03-broken.txt` line 4, `04-gate.txt` line 5,
     `demos/rung2/transcripts/01-halt.txt` line 4, `03-gate.txt` line
     4); claim C126; evidence E6, E38.
  5. The suite reads no file under a rung's `transcripts/` directory and
     nothing of `demos/rung1/05-prover-loop.md`, so the halts those files
     record are reproduced only by hand and can drift unseen
     (`src/test/proofs.ts` line 759 and `src/test/language.ts` line 689
     name the transcripts without reading them); claims C116, C117;
     evidence E30. Rung 4's transcripts are reproduced by a test since
     chunk L7 of B-187 (the planning loop, the next validating demo), in
     `src/test/pcp.ts`.
  6. `docs/book/implementation-map.md` line 114 lists `demos/rung1` and
     `demos/rung2` with no row for `demos/rung3`, and the `language.ts`
     row (line 67) does not name the rung 3 demos it registers; claim
     C143; evidence E22, E35.
  7. No backlog item owns Shape 2, in which Allegro would run a model;
     `docs/backlog.md`; claim C133; evidence E33.
  8. No chapter defines *pinned demo*; the demo ladder chapter describes
     the pins in plain words (claims C137 to C141); evidence E21, E22,
     E23.

  Re-checked 2026-11-02 on the branch: the files still show every defect
  (items 1 to 4 and 6 by re-reading the cited lines of the demos, the
  transcripts, `getting-started.md` and `implementation-map.md`; items 5,
  7 and 8 by searching `src/`, `scripts/`, `bench/`, `docs/backlog.md`
  and `docs/book/`; no scene or command was re-run). Each fix re-proposes the claim that
  states the defect; the chapter's reasoning role edits the IR when the
  code changes. **Pointer**: `docs/book/demo-ladder.ir.md`; the plan's §7
  A5 bullet, `docs/plans/book-chapters-now.md`
  - **Under the freeze (2026-11-17)**: corpus case, milestones 5 and 6 of `docs/plans/rebuild.md` §5.
- [ ] **B-182** (unit tidy-ups from the book pass) · T-docs · L0 ·
  lane D or lane K by file (lane P for `src/grammar2/`, lane C for
  `src/index.ts`, `src/introspect.ts` and `src/pcp.ts`) · **The hand-off
  item between the book pass and the tidy-up stream.** Filed 2026-11-03
  at the maintainer's instruction, with the stream plan of B-174 (the
  book's existing chapters retrofitted to IR). Each merged chapter edit
  of the book pass appends its unit tidy-ups below as numbered lines:
  the unit (from `scripts/analyze/units.json`), the file, what to change,
  and the chapter review under `docs/records/book-pass/` as the pointer.
  A tidy-up changes no behaviour: a move, a rename, a comment pointer to
  the chapter, or dead code removed. Its oracle: every `tests/*.alg` and
  `demos/**/*.alg` run with `run` and `inspect` gives identical stdout,
  stderr and exit code; every pin and verdict is unchanged; every
  ratchet only falls. Since amendment M3 (the review session runs the
  tidy-up stream) of the plan, ruled 2026-11-06, the review session
  reads this item when a chapter's edit merges and opens one tidy-up
  chunk per unit whose files no active implementation stream of the
  orchestrating session holds; the orchestrating session no longer
  reads it. Who edits it is ruling R2 (who edits B-182) of the plan;
  as recommended, the book pass appends lines and never checks one off,
  and the tidy-up stream checks a line off when its chunk merges, adding
  only the PR, and never appends one. The tidy-up stream's own plan
  names this item as its `backlog` when it opens. Lines: none yet.
  **Pointer**: `docs/plans/book-pass.md` §2.3, §2.4 and §6 (R1, R2)
- [ ] **B-188** (a recursive binding or a library-named list stalls the
  precompile or the load) · L0 · **Two programs that should load in
  under a second do not finish.** (1) A recursive binding beside a
  function that calls `check_plan`: a program holding only `use units`,
  `use planning`, `f(p) => check_plan(p)` and `cnt(n) => if n == 0 then
  0 else cnt(n - 1)` does not finish its precompile in 60 s, where
  either definition alone runs in under a second; the same pair in a
  library stalls the library's load. (2) A fold over a 32-element list
  the library names itself (`walk_levels.reduce((st, level) =>
  walk_step(st), start)` inside `lib/planning_loop.alg`) keeps the
  library's load from finishing in 60 s, where the same fold over a list
  passed in as a parameter loads in under a second. Where to look: the
  inline cutoff is installed only when the compilation unit has a
  recursive binding (`src/runtime.ts:1383` to `:1388`, `PrecompileCutoff`
  at `:584`, `precompileFunctions` at `:680`; `setInlineCutoff` at
  `src/evaluator.ts:40`, `precompileFunction` at `:1146`), and its sets
  hold only that unit's recursive functions, not another module's.
  Until this is addressed, the 32-level `walk_levels` bound in
  `lib/planning_loop.alg` (`:268`, passed by the caller to
  `plan_ledger`) is the workaround: the walk over a plan's ports is a
  fold over a list the caller passes, not a recursion. Filed 2026-11-12
  by the planning-loop stream (`docs/plans/planning-loop.md`) at chunk
  L5, on the maintainer's ruling of that day at PR #188. Owner: lane D
  after the loop; B-180 (recursion handling under partial evaluation) is
  the likely home of the fix.
  **Pointer**: the plan's §7, the L5 entry ("The engine finding")
  **Under the freeze (2026-11-17)**: corpus case, milestone 3 of `docs/plans/rebuild.md` §5.
- [ ] **B-189** (a self-applied function exhausts the JS stack) · L0 ·
  **A function handed to itself and called from a lambda inside its own
  body exhausts the host's stack three levels down.** Minimal case:
  `w(self, t) => t.kids.reduce((acc, m) => acc + self(self, m), 1)` over
  `leafy = {kids: []}`, `one = {kids: [leafy]}`, `two = {kids: [one]}`:
  `w(w, one)` prints 2, `w(w, two)` fails with "Maximum call stack size
  exceeded". The same walk with the function passed and called directly,
  no lambda (`wl(sw, sl, xs, i)` and `w(sw, sl, t)`), and the plain named
  recursion `cnt(t) => t.kids.reduce((acc, m) => acc + cnt(m), 1)` both
  answer. Where to look: a lambda's capture of a parameter bound to the
  enclosing function in nested applications (`substituteParams` at
  `src/evaluator.ts:1001`, `evaluate` at `:487`). Filed 2026-11-12 by the
  planning-loop stream (`docs/plans/planning-loop.md`) at chunk L5, on the
  maintainer's ruling of that day at PR #188. Owner: lane D after the
  loop; B-180 (recursion handling under partial evaluation) is the
  likely home of the fix.
  **Pointer**: the plan's §7, the L5 entry ("The engine finding")
  **Under the freeze (2026-11-17)**: corpus case, milestone 3 of `docs/plans/rebuild.md` §5.
- [ ] **B-190** (name capture) · L2 · A `use`d library's own free
  names resolve in the calling file's scope: a top-level binding of the
  consumer file changes what a name inside a library function resolves
  to when the function runs. A library's references to its own bindings
  stay Symbols ("source-to-source references stay as Symbols and resolve
  from the eval context at runtime", `src/runtime.ts:236`), and a Symbol
  resolves in the scope it is evaluated in (`scopeLookup(ctx,
  value.name)`, `src/evaluator.ts:513`), which for a library function
  called from a file is the file's scope. Probe: in a file with `use
  units`, a top-level `wrap_name(n) => "HIJACKED"` makes
  `m.mul(km.div(s)).toString()` print `m·HIJACKED`, and `dim_mul(a, b)
  => 7` makes `m.mul(s).dim` print 7. `import` is not affected. Not
  B-154 (unit-name shadowing), whose literal's unit is the consumer's
  name by U-R2 (literal syntax scope). Filed 2026-11-07 by the
  pilot-findings stream (`docs/plans/pilot-findings.md`) on the
  maintainer's ruling of that day at the merge of PR #168 (ruling R2,
  the wider finding); filed at the lane D activation chunk's PR (PF2's),
  not at PF1's as the plan's ask said, since PF1 runs in lane P under its
  own plan. Owner: lane D, a plan of its own later; the fix is in
  `src/runtime.ts` and `src/evaluator.ts`, outside the pilot-findings
  boundary. **Pointer**: `docs/plans/pilot-findings.md` §2.2
  **Under the freeze (2026-11-17)**: corpus case, milestone 6 of `docs/plans/rebuild.md` §5; "A block of bindings is one kernel primitive" says a name means the innermost block's binding.
- [ ] **B-191** (a trailing block comment breaks the dedent) · L1 ·
  After B-183 (a trailing comment breaks a contract body's parse)
  landed at PR #172, a block's last line followed by a `/* … */` block
  comment after a gap as wide as the block's indentation still fails to
  parse: `x + y   /* c */` at the end of a block indented 2 fails when
  the gap is 2 or more. `skipTrailingComments` in
  `src/grammar2/engine.ts`, which `DEDENT` calls, skips `//` comments
  and comment-only lines only, as chunk TC1 of
  `docs/plans/trailing-comment-dedent.md` was measured. Filed 2026-11-09
  by the pilot-findings stream (`docs/plans/pilot-findings.md`) at its
  close, as PR #172's ask 2 defaulted. Owner: lane P (`src/grammar2/**`).
  **Pointer**: `docs/plans/trailing-comment-dedent.md` §7
  **Under the freeze (2026-11-17)**: corpus case, milestone 8 of `docs/plans/rebuild.md` §5.
- [ ] **B-193** (`by` read as a unit inside a proposition) · L2 · Under
  `use units`, `theorem t: 2 > 1 by chain` does not parse: the quantity
  literal of `units_grammar` in `lib/units.alg` reads `1 by` as a
  quantity with the unit `by`, and the parse fails at `chain`; `(2 > 1)
  by chain` works. `unit_atom`'s last alternative, `u:ident`, admits
  any identifier, the proof form's `by` included. Found by PF2 of
  `docs/plans/pilot-findings.md`, filed 2026-11-09 by the stream at its
  close, as PR #173's ask 4 defaulted. Owner: lane D (`lib/units.alg`).
  **Pointer**: `docs/plans/pilot-findings.md` §7, the PF2 entry
  **Under the freeze (2026-11-17)**: corpus case, milestone 6 of `docs/plans/rebuild.md` §5.
- [ ] **B-195** (the rebuild program) · Track R · lane S · **The code
  rebuilt to the 231 ruled decisions, in a tree beside the present
  one.** Filed 2026-11-13 on the maintainer's rulings of that day: both
  sessions turn to the rebuild; the review session builds the kernel,
  its interface and the standard language in `next/`, chapter by
  chapter in the inventory's order; the orchestrating session builds
  the acceptance corpus, the bootstrap, the launcher, the tools and the
  models; chunks merge on green, with the maintainer's gate on a
  contract change, on evidence against a ruled decision and on each of
  nine milestones; the present tree is frozen. Program plan:
  `docs/plans/rebuild.md` (chunks G1 and G2). G2 (the backlog under
  the freeze) at its PR: `docs/records/rebuild/backlog-under-the-freeze.md`.
  **Pointer**: the plan's §5 (the milestones) and §8 (how the two
  sessions meet)
- [ ] **B-196** (the rebuild's acceptance side) · Track R · lane Q ·
  **What the rebuilt kernel must pass, and what runs on it.** Filed
  2026-11-13 with B-195 (the rebuild program). The decision map, the
  acceptance corpus with every case classed, the scenarios, the model
  specifications of the planning and software system pilots, the first
  notation and the bootstrap emitter, the comparison harness, the
  minimal launcher, and the speed tests of milestone 3. Carries parts
  (2) and (3) of B-187 (the planning loop, the next validating demo).
  Stream plan: `docs/plans/rebuild-acceptance.md` (eight chunks).
  Q1 (the decision map) at its PR; Q2 (the corpus inventoried and
  classed), part 1, the corpus inventoried, 1,992 cases unclassed.
  **Pointer**: the plan's §5
- [ ] **B-197** (evidence against a ruled decision) · L0 · **The
  hand-off from either stream of the rebuild to the review session.** A
  stream that finds a ruled decision of the inventory contradicted by
  what the new kernel shows appends a numbered line here: the
  decision's title, what was run, what it showed. It stops the work
  that depends on the decision. The review session brings each line to
  the maintainer, records the ruling in
  `docs/ruled-decisions.md`, and checks the line off; no
  other session does. Filed 2026-11-13 by the rebuild program's plan
  (`docs/plans/rebuild.md` §8). The lines below are rulings to record
  in the inventory, not evidence to bring.
  1. "An effect consumes only values whose claims are decided" (now "A refuted value never reaches an effect"); the maintainer's ruling of 2026-11-15 in the acceptance stream's session.
     A strength (assumed, sampled, undecided) prevents no effect unless
     a policy or configuration requires it, a refuted claim never
     reaches an effect, and the result holds every undecided claim,
     shown by a tool as configured. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  2. "A proof term is a proposal"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. A refused proposal never
     refutes its claim: the claim's outcome is what evaluation gives,
     the refusal is recorded with the rule's explanation, and a policy
     "no proposal in the source is refused" exists, off by default.
     Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  3. "A typed function claims its parameter types on entry and its
     return type on exit"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. A parameter claim has the same meaning
     at every phase, a failed check is not catchable, and the policy
     "every parameter claim is decided before the run begins" is on by
     default, which a user may turn off for a script or similar
     execution. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  4. "Default equality belongs to the standard extension"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. Bool's
     equality laws are decided by enumeration, those of Int, Float and
     String are assumed and named with the platform, and a law derived
     from fields' laws carries their strength, where the decision says
     the laws are decided once for all types. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  5. "Discharge mechanisms without search"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. A standard deriver,
     the shipped proposer the build runs, takes each claim undecided
     after evaluation and samples, then derives, within configurable
     step budgets; the kernel checks each proposal and does no search,
     and found proofs are stored and checked again every build. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  6. "Bounded sampling for universal claims"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. Sampling has a
     configurable allowance, a count with a step cap each, over a fixed
     sequence of small values first, where the decision fixes four
     sampled inputs. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  7. A goal not yet a decision; the maintainer's ruling of 2026-11-15 in the acceptance stream's session. Every law of a shipped module is
     to have reference definitions and proofs; until then a law of a
     primitive is assumed. Recorded in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  8. "Open obligations are listed for any proposer"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session
     (rulings H and T). An obligation is named by its module and claim
     name, with no hash over the proposition's text, and the default
     list shows the project's own claims; the libraries' open claims
     are listed when asked for, and a proposal for a library's law goes
     into the project's proof store. Recorded in
     `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  9. "A grammar change reaches to the end of its block"; the maintainer's ruling of 2026-11-15 in the acceptance stream's session (ruling
     Q). Two acts have two words: `import` brings a module's bindings
     only, and `use` brings the bindings and the notation, to the end of
     the block it is written in, since the text asks for it. Recorded
     in `next/corpus/scenarios/README.md`, "Rulings of 2026-11-15".
  Lines 1 to 9 were recorded in `docs/ruled-decisions.md` on
  2026-11-16 by the review session, each in a note of that date.
  10. "Limits are step budgets"; the maintainer's ruling of 2026-11-17 in the acceptance stream's session, on the speed tests of milestone 3.
      A recursion's depth is bounded by the step budget and by memory
      only. The reference kernel's own limit, the host's stack near 400
      calls, goes; how is the kernel stream's. Recorded in
      `docs/plans/rebuild-acceptance.md` §7, the entry of chunk Q8 (the speed tests of milestone 3).
  11. "The kernel's primitives are pure and few"; the maintainer's ruling of 2026-11-17 in the acceptance stream's session. A condition is a
      truth value: the kernel's conditional refutes anything else, a
      nonzero number included, where the present tree takes it as true.
      The decision's text does not say so yet. Recorded in the same
      entry.
  Lines 10 and 11 were recorded in `docs/ruled-decisions.md`
  on 2026-11-17 by the review session, each in a note of that date.
  12. "A text can change the grammar it is read in"; the maintainer's ruling of 2026-11-17 in the acceptance stream's session, on B-037 (embeddable grammars).
      The parser engine does not change within a text. The grammar it
      uses to parse the text may change per module or mid-file. Recorded
      in `docs/plans/rebuild.md` §7, the entry of chunk G3.
  13. "An interface is a type drawn from, not instantiated"; the maintainer's ruling of 2026-11-17 in the acceptance stream's session, on B-116 (an interface's two guarantees).
      An interface refuses a method body, where the present tree
      discards it with no diagnostic. Recorded in the same entry.
  Lines 12 and 13 were recorded in `docs/ruled-decisions.md`
  on 2026-11-17 by the review session, each in a note of that date.
- [ ] **B-198** (first out-of-scope finding of the acceptance stream) ·
  L0 · Placeholder, reserved by `docs/plans/rebuild-acceptance.md`.
  Filed 2026-11-13 so the plan's header resolves under
  `npm run lint:streams`.
- [ ] **B-199** (second out-of-scope finding of the acceptance stream) ·
  L0 · Placeholder, reserved by `docs/plans/rebuild-acceptance.md`.
  Filed 2026-11-13 so the plan's header resolves under
  `npm run lint:streams`.
- [ ] **B-200** (a claim decided wrongly at the largest machine integer) ·
  L2 · Evaluating a claim with the value unknown can decide a
  statement such as `x + 1 > x` that is false at the largest machine
  integer, unless the unknown's domain knows the type's bounds. Noted
  by the adversarial review of the book pass's phase 1
  (`docs/records/book-pass/adversarial-review.md`, issue 31). To do
  when the standard language's integer type is rebuilt: a test that
  the claim is not decided, and the domain that makes it so.
- [ ] **B-201** (what a module's one-word summary says) · L2 · "A
  module's summary is the weakest strength among its claims" gives
  "assumed" for every module that uses a law of Int, Float or String,
  until those laws are proved against reference definitions. Noted by
  the adversarial review of the book pass's phase 1
  (`docs/records/book-pass/adversarial-review.md`, issue 31). To
  decide when the tools are rebuilt: whether the summary sets the
  platform's own assumptions apart from a project's.
- [ ] **B-204** (a notation's form that reads what a form in force reads) ·
  L1 · Needed, not urgent; filed 2026-12-03 by the maintainer's ruling
  on PR #326. A notation may add a terminal or a form that reads text a
  form in force reads already: a word that is also a name; a name
  written with hyphens, which is also a subtraction. A text that meets
  both readings is refused, as reading two ways, and that is all it is
  told. Two things are wanted. To find the overlap on the grammar when
  the notation is brought in, for every terminal in force and for
  forms made of several. And a refusal that names the two forms and
  the notation that brought one of them. The analysis is the one that
  finds where a grammar can read a text two ways, which the engine's
  later speed work needs too (`docs/plans/book-pass.md` §7, the note of
  2026-12-03 on lookahead). To do after the parser plan, chunk E11.
- [ ] **B-205** (how a notation reserves a word) · L1 · Needed, not
  urgent; filed 2026-12-03 with B-204 (a notation's form that reads
  what a form in force reads). Where a notation's word has the form of
  a name, the one way to leave the text one reading is to make the
  word reserved. `change.reserve` adds a word to a set, and is refused
  unless the using text names the word after `changing`, since a
  reserved word stops a text that used it as a name from reading. Not
  designed: how a notation says which words it reserves and a text
  sees them; which set a word goes into where a grammar has several;
  and what a text is told where a name it binds has become reserved.
  `capability`, `input` and `key`, which begin a line in Allegretto and
  are no reserved words, are the same question, raised with the
  acceptance stream on PR #324.
- [ ] **B-208** (specialization and partial evaluation made one) ·
  L0 · Filed 2026-12-09 by the maintainer's ruling: "Let's set a goal
  to unify `specialize` and partial evaluation." The kernel has one
  evaluator used two ways. In a run an unknown may still arrive, and
  what is left is evaluated again when it does. In `specialize` an
  unknown never arrives: what is left is final, and a loop closes on
  a copy. Wanted: one account of the two, in the book and in the
  kernel, in which a build phase that binds more names is a
  specialization of the program on what that phase knows. The
  experiments of chunk K16 (partial evaluation and specialization
  that end on real programs) of `docs/plans/book-pass.md` come first;
  what they show the specializer needs is this item's input.
  Placed 2026-12-12 at the start of milestone 4 of
  `docs/plans/rebuild.md`; the transformations the experiments ask
  for wait for the standard language (`docs/plans/book-pass.md`
  §11.2). Proposed and ruled 2026-12-04:
  `docs/records/book-pass/one-evaluation-proposal.md`, five steps,
  the first being that a claim that holds is knowledge. Step 1 is
  built. Step 2 was measured and dropped for a run; its other half
  goes into step 4. Step 3 is built in the kernel (2026-12-05). Where a
  module is built it was measured and gains nothing (§14 of the
  record), so a module is shipped as written. Step 4 was measured
  from outside the launcher (§16) and ruled 2026-12-05 to come from
  a build: B-220 (a program built to be kept). Step 5 is written
  into the decisions of `docs/ruled-decisions.md`
  (2026-12-05). The experiments were read a second time (§20,
  2026-12-05): three rules built, five of thirteen cases on par with
  code written by hand. A structure known in part and a symbol known
  followed (§21, 2026-12-05). Two further rules were tried and are
  asks, not built: a counter that stays known, and a structure carried
  into the branches of a choice (§22, 2026-12-05). What speed is
  needed before the standard language, and what waits for it, is
  proposed and ruled (§23, 2026-12-05). Why a step of the function
  made takes longer is found, and two proposals follow from it (§24,
  2026-12-05). In a run the arguments are put into a branch when it
  is chosen (§25, 2026-12-05). In a run a parameter is looked up
  where it is used, and reading takes about a quarter less time
  (`docs/records/book-pass/parameters-looked-up.md`, 2026-12-06).
  Shipping the specialized engine was tried: what it needs is in §26
  (2026-12-06), with two asks. Open
  until B-220 is built and the book's chapter on evaluation is
  written from the rebuilt tree.
- [ ] **B-209** (the reference-definitions trial) · L0 · Filed
  2026-12-12 at the maintainer's instruction: "experiment with ways
  to reduce how much I limit the rate of progress, and increase the
  work that can be done autonomously, with well-defined, measurable
  goals." The work is the ruled decision "Every pure primitive the
  platform ships has a reference definition": each of the 30 pure
  primitives of `next/prims/index.ts` defined in Allegretto on kernel
  primitives alone, agreeing with its host code. The trial is how it
  is done: the maintainer rules before and audits after, a harness
  the workers cannot change decides each chunk, a reviewer with no
  part in the work reads each pull request, and the pull requests
  merge on green. What is measured is set beside the book pass's pace
  under the gate. Plan `docs/plans/reference-definitions-trial.md`.
  *2026-12-02*: the trial ran and stopped the same day: 30 of 30
  agree, none parked, 9 pull requests, 4 hours 32 minutes. The report
  is in the plan's §7. Open until the maintainer has audited it,
  answered its four asks and given their estimate of their own time.
  Left undone by the trial, from a reviewer's observation:
  `nearest` of `next/prims/reference/int.float.alg` could be
  `rounded` of `float_arithmetic.alg`.
- [ ] **B-210** (the harness-decided trials) · L0 · Filed 2026-12-02
  at the maintainer's instruction, after the review of B-209 (the
  reference-definitions trial): four more pieces of work a harness
  decides, done without the maintainer's gate on each pull request,
  each reviewed by the maintainer before the next begins. They are
  five mends of the primitives and their harness; the specializer's
  remaining walks made iterative; the engine's reading made quicker;
  a slice of the standard language's types. Changed from the first
  trial: a reviewer is given the diff and the plan only and runs the
  oracle itself; a mend is read by another reviewer; the
  orchestrating session writes no code; usage is recorded; a smaller
  model does the work; and a higher-level reviewer reads each chunk
  against the project's goals. Plan
  `docs/plans/harness-decided-trials.md`.
- [ ] **B-211** (partial evaluation in a run's slack time) · L0 ·
  Filed 2026-12-02 by the maintainer's ruling on a branch that may
  not be taken. In a run, where a condition waits on a late answer,
  both branches could be evaluated ahead while nothing else can go
  on, and the work interrupted when an input arrives: so it needs no
  bound and does not block the run. Waits for a use case. The finer
  points are not worked out.
- [ ] **B-212** (a run that holds back its refutations) · L0 · Filed
  2026-12-02 by the same ruling. For a script, where a claim is a
  check for a severe error and there is no phase before the run: a
  configuration in which a refutation found ahead is held back until
  what it rests on is fully evaluated, or in which nothing is
  evaluated ahead. Waits for a use case.
- [ ] **B-213** (a primitive's hash covers only the helpers it
  uses) · L0 · Filed 2026-12-03 by the maintainer's ruling on trial A
  of B-210 (the harness-decided trials). Today each hash covers every
  shared helper of `next/prims/index.ts`, so a change to one helper
  changes all thirty. Due before milestone 5, where a claim records
  the primitives that decided it.
- [ ] **B-214** (the kernel names a run the host ended) · L0 · Filed
  2026-12-03 by the same ruling. Both kernels end a spent budget and
  a host range error as `limit`, and so does `attempt`; the harness
  tells them apart by the steps left. A proposal first: it changes
  the kernel's interface.
- [ ] **B-215** (step budgets for real programs) · L0 · Filed
  2026-12-03 at the maintainer's word: a better way to set a budget
  than a constant fitted to a measurement, and one that makes a
  separate test for long texts unnecessary. Not a priority yet.
  Added 2026-12-03 by a ruling on trial B: a structure that holds
  itself (`ones = [1, ones]`), handed to a primitive under a budget
  of four thousand million steps, ends the fast kernel's process out
  of memory where the answer should be `limit`.
- [ ] **B-216** (the kernel's other places that call themselves once a level) ·
  L0 · Filed 2026-12-03 by a ruling of
  `docs/plans/harness-decided-trials.md` §10 (its twelfth). Found while trial B
  was planned and left out of it, since none is a walk over the depth
  of a value as a program writes it, or none could be made to fail:
  in the machine, the scheduler's `revive` and `mark`
  (`next/kernel/machine-tasks.ts`) and `behind`
  (`next/kernel/machine-evaluation.ts`), which follow tasks that hold
  tasks, and in `next/kernel/machine-rules.ts` `learnt`, once for
  each `not` around a condition, and `leftOf`, through decided values
  that never nest; in `next/kernel/core.ts`, the walk inside
  `closedFor` on the way of `restore`, and the reading of a
  description in `build`. Wanted: for each, either a program that
  makes it fail and a mend, or the reason none can. `learnt` at
  4,000 levels did not end in 110 seconds: its cost is a question
  beside its depth.
  Added 2026-12-03 by the rulings on trial B: in `keyOf`, a deep
  chain over a part not yet evaluated is walked again from each
  level, and no input was found that reaches it; and `shapes` takes
  an entry for every saying for the kernel's life.
- [ ] **B-217** (one representation for an expression and its description) · L0 · Filed
  2026-12-03 by the review session at the maintainer's word on
  PR #393: the kernel holds an expression and a program holds its
  description, two structures kept in step by hand. The primitive
  that applies a function to a list is aligned with the description's
  form of an application as far as it goes. A proposal first.
- [ ] **B-219** (describing a value that holds itself) · L0 · Filed
  2026-12-04 by the review session, found in step 1 of
  B-208 (specialization and partial evaluation made one): `describe` of
  `next/kernel/machine.ts` does not end on a known value that holds
  itself, as `Int` of the standard language does through `eq`. No test
  describes one. The walk that makes a function's body met the same
  value and is mended there (`asBody` of `next/kernel/core.ts`).
- [ ] **B-220** (a program built to be kept) · L0 · Filed 2026-12-05
  by the maintainer's ruling on step 4 of
  B-208 (specialization and partial evaluation made one): the
  function made of a program comes from a build, not from each
  launch. A build specializes the program with its modules known and
  gives a record of the function made, with the claims it decided. A
  run of a built program applies it and adds those claims to its
  own. Measured first (§16 of
  `docs/records/book-pass/one-evaluation-proposal.md`): specialized
  and run once, a corpus program takes 3 to 26 times the steps;
  the runs alone are 20% to 45% shorter. Three things are the
  launcher's: where the build is asked for, a module's imports
  handed rightly to the function made, and the two lists of claims
  added. Done when a built program is measured against the program
  as written and against one written by hand for speed, by the
  maintainer's words: "we need to keep our eyes on how specialized
  code performs against code hand-written for performance."
- [ ] **B-221** (styles of programming that change values in place) ·
  L2 · Filed 2026-12-07 by the maintainer's word on the proposal
  `docs/records/book-pass/types-and-conformance.md` (§14): "we need
  a longer term plan on how mutable programming styles will be
  supported by Allegro. Functional/immutable is the right path
  now." A setter gives a new value until then. Done when a plan
  says what a program that changes values in place is written as,
  and what it means over values that do not change.
- [ ] **B-222** (a type's name is a symbol of its module) · L2 ·
  Filed 2026-12-07 by the maintainer's word on the same proposal
  (§14). A type is named by its binding, so two modules that each
  define a `Point` have one name, and every check takes them for
  one type. A type's name becomes a symbol with its module as the
  namespace. It is needed for exports, and perhaps for every
  top-level binding of a module. Done when two types of one written
  name in two modules do not conform to each other.
- [x] **B-223** (a trace observer and debugger for the new kernel) ·
  T-tooling · Filed 2026-12-09 at the maintainer's request, with the
  plan `docs/plans/trace-observer.md` (stream T, active since PR
  #489 merged). Chunk T1, a recorded run on a page, merged at PR
  #493; chunk T2, stepping as a debugger does, merged at PR
  #497. Chunk T3, bindings and results, merged at PR #510, built on
  lane R's PR #507. Chunk T6, the program's view, added by the
  maintainer on 2026-12-10, merged at PR #511. Chunk T7, the
  specialization view, is in the plan's §5.2, ruled on 2026-12-10; its first increment,
  the instance tree, merged at PR #516. The facts in force, built on
  lane R's PR #518, merged at PR #519. T7b, bodies as left, built on
  lane R's PR #523, is at its pull request. The specializer's trace
  (`next/ext/show-trace.ts`) explains one kind of evaluation as lines
  of text. The maintainer's words: "it needs a wrapper that helps
  explain the output in the context of the source itself, for any
  evaluation, not just specialization", and "it should be
  interactive, run in a web page, show the source being evaluated and
  the values/metadata of bindings, step through a trace - eventually
  adding debugger like features like step, run, breakpoints and
  re-evaluate." Done when chunk T5 of the plan lands. T4, a live
  session, merged at PR #528. T5 landed on 2026-12-17 in two parts:
  an expression at a pause, PR #565, and the text edited and run
  again, PR #566. The stream's chunks are all built, and the
  maintainer closed the plan on 2026-12-17.
- [ ] **B-224** (the knowledge plan's deferred steps) · L2 · Filed
  2026-12-17 at the maintainer's question. Steps 3, 4, 5 and 7 of
  `docs/plans/knowledge.md` §8 move the forms there are into the one
  form and should move no figure. Deferred by the maintainer's word
  of 2026-12-15 until a case asks (§8 of the plan holds the words).
  Open with them: the test with the memo off (§11.2), an entry of an
  entry, and one of two types (§6.7). Done when each step is built
  or struck.
- [x] **B-225** (a value put off does not keep the count of
  conditions not decided where it was written) · L2 · Filed
  2026-12-17, mended 2026-12-28. Evaluated later under a lower
  count, a function's call to itself was opened again and not left
  as a call. A value put off now keeps the count (`openWhere` of
  `next/kernel/machine-evaluation.ts`) and is evaluated under at
  least it. The case that reached the fault and the mend are from
  `majodali/allegro-optimize` (`survey/b225.ts`,
  `survey/b225.patch`); the case is a test of
  `next/ext/specialize.test.ts`.
- [ ] **B-226** (what is left of the gate's time) · T-tooling · Filed
  2026-12-17. The gate took 180 s with the records reused
  (`docs/records/gate-time-2026-12-17.md`). Left, none urgent: the
  records rebuilt where a library or the kernel changed (101 s to
  156 s, before any share starts); `next/ext/standard/types.test.ts`,
  the longest share alone at 148 s; the allocators after `tie` in the
  build's profile (`applied`, `evaluated`, `lazyGen`, maps). Done
  when a pull request that rebuilds the records gates in under five
  minutes, measured.
- [ ] **B-227** (two projects beside this one: a Vivace prototype,
  and Allegro to native code) · L3 · T-backend · Filed 2026-12-17
  from the maintainer's proposal earlier in the month. A prototype
  of Vivace in host code, not built on Allegro, to settle its models
  and notations for use; where it asks for what Allegro will not
  easily give, that is a finding for Allegro. Native code as a set
  of experiments, measured before any approach is chosen: a runner
  that keeps libraries in memory, a translator of specialized
  Allegretto to JavaScript or Wasm for single functions, and others.
  State on 2026-12-29, by the maintainer's account: the Vivace
  prototyping runs as exercises in several other projects of the
  maintainer. They change nothing here now, and they inform the
  design once Vivace is built on Allegro. The native-code
  experiments have begun in `majodali/allegro-optimize`; its
  compiler is not brought over. Neither has a plan in this
  repository. Done when each has a plan the maintainer has ruled,
  or is struck.
- [ ] **B-228** (a text that differs only in layout gets the earlier
  module's places) · L1 · Filed 2026-12-17 from the trace observer's
  chunk T5. The loader keeps a module by its identity, and an
  identity leaves places out. A text loaded in a kernel after one
  that differs from it only in comments, blank lines or spacing is
  given the module made before, so its parts name the lines of the
  earlier text. Probed: a comment line added above a program left its
  first call at line 3 where it was written at line 4. One process
  that loads one text once does not meet it; a live trace session
  that runs an edited text does, and so would a diagnostic placed in
  such a text. Done when a text's parts name its own lines however it
  was loaded, with a test that loads the two texts in one kernel.
- [ ] **B-229** (the type system: what is ruled and not built) · L2 ·
  Filed 2026-12-18, when the records that held these rulings were
  removed. The chapter
  `docs/book/standard/types.md` states what is built. Each line is
  one ruling; none is urgent, and each is built when a case asks.
  - The form that gives a value with one field changed, and with
    it a setter: a computed member's `set`, which gives a new
    value. Ruled 2026-12-18 to wait for a case.
  - More than one constructor: another signature of `new`, or a
    function beside `new`.
  - A form that defines a type; any value receiving the name it is
    bound to, by a method the binding form asks.
  - A type's name as a symbol of its module: the backlog item on a
    type's name, above.
  - Member records as values of a type `Member`.
  - A private member of a type, by a key the kernel makes at a
    run. It needs a proposal.
  - `Function.of` writing a place with no type, a default, or a
    rest parameter.
  - The notation `Int & _ > 0`, read as `Int.where(_ => _ > 0)`.
  - Type to type, a constraint found to follow from another.
  - Generic types: more than one type argument; a value as an
    argument, as `Vector[3]`; a generic type that names itself;
    `Function[…]`.
  - Type variables in a signature, and with them the type of what
    `map` gives.
  - The reversed method: asking the second operand's type where
    the first's refuses.
  - A binding within a form's meaning being private unless made
    with a binding function; a form's parameter having a name and
    a nonterminal.
  - Of the notation, by milestone: refinements, body clauses and
    capability bounds; the grammar block; blocks in braces.
  - Left out by design, each needing its own ruling to come back:
    laws, `construct`, `Type.distinct`, `readonly`, unions.
  - How a failure of the type `Error` is handled: no form handles
    one.
  Done when each line is built, struck, or moved to an item of its
  own.
- [ ] **B-230** (the specializer: what is ruled and not built) · L0 ·
  L2 · Filed 2026-12-18, with the item above and for the same
  reason. The chapter `docs/book/kernel/specializer.md` states what
  is built. The deferred steps of `docs/plans/knowledge.md`, the
  program built to be kept, and the value put off that does not
  keep its count have items of their own, above.
  - The conforming half of what is known of a type: where only a
    conforming type is known, the signatures are used, and an
    element is known from a declared `Array[Int]`.
  - The record of a program's exact types, of its overrides, and
    of what was assumed, checked when the program changes.
  - A bound on the facts of a path, set by tests, with the order
    in which they are dropped.
  - A field's registration saying when two of its values are one;
    for `type`, where the names are equal.
  - A parameter's set from its argument.
  - A set of the types of a structure's entries: today nothing is
    said of entries of two types.
  - The function a loop applies, for a list built in a loop.
  - A read or a count carried into a choice that a call of an
    instance gives. Tried, and not merged.
  - A general structure carried into the branches of a choice.
  - Transformations by a proved law, judged by gain over cost.
    They wait for laws and for the standard language.
  - Shipping a function made: the saver does not take one.
  - Origins: a value carrying a description of where it was
    computed. The decision stands; the design was held and no ask
    of it was ruled.
  - A rule of the specializer written as an Allegro function under
    a budget, and who may add one. Open, not ruled.
  - The three forms of a function that calls itself that throw a
    fault have no test: a case that reaches each.
  - How a function that reaches itself through other functions is
    handled has no test or case.
  Done when each line is built, struck, or moved to an item of its
  own.
- [ ] **B-231** (what the comment pass found) · L0 · L1 · Filed
  2026-12-28. Removing history from the comments of `next/`
  showed these. None is mended.
  - `next/kernel/machine-rules.ts`, `keyOf`: an expression with no
    key for want of an answer is remembered nowhere, so the work
    grows with the square of the depth above it. The comment there
    sketches the memo.
  - `next/tools/configuration.ts`: the phase `check` is given the
    check capabilities. The decision "The platform ships three
    phases: check, run and export" says the loader's alone. One
    of the two is amended.
  - `next/ext/ext.test.ts`: the grammar's speed test takes about
    13 seconds against a target of 10. Whether the target or the
    engine changes is not decided.
  - `next/ext/ext.test.ts`: one assertion holds `special.steps <=
    plain.steps`, where `<` may now hold.
  - `next/ext/modules.ts`, `engineAhead`: may be dead, since the
    emitter writes `register` and `carried`.
  - `next/prims/index.ts` says no reference definition is written;
    thirty are. `next/prims/reference.ts` says `bits.int` faults on
    a structure; it refuses one, and its argument lists can hold
    one.
  - `next/ext/specialize.test.ts`: two comments disagree on whether
    a function is specialized where it is made.
  - `next/launch/allegretto.ts` says it stays until the tests have
    moved to `allegro`. Whether they have is to be checked, and
    the command removed if so.
  - `next/ext/allegretto/forms.md` does not state six names the
    emitter writes (`text.byte`, `text.span`, `text.starts`,
    `text.until`, `specialize`, `sample`), and still names the
    streams.
  - `next/corpus/harness.ts` ignores a flag it does not know.
  Done when each line is mended, struck, or moved to an item of
  its own.
- [x] **B-232** (`specialize` may lose a refutation: a primitive
  carried into a choice) · L0 · Filed 2026-12-28, mended 2026-12-28.
  Found by `majodali/allegro-optimize` (`survey/refusal.ts`). For
  `f(x) => (if x + 1 == 5 then 1 else 2) == 9` the function made
  answered false where `f` of a text is refuted: both branches gave
  the same answer, so the condition was dropped, and its refutation
  with it. The answer is now given after the condition, by `also`
  (`carriedIn` of `next/kernel/machine-rules.ts`). Two tests of
  `next/ext/specialize.test.ts` hold it.
- [x] **B-234** (`specialize` may lose a refutation: a field read
  that a rule answers) · L0 · Filed 2026-12-28, done 2026-12-29.
  `carried` needs the value it reads. While a function was
  specialized, a rule answered the read and the value was not
  evaluated: a refutation in it was gone. The answer is now given
  after the value, by `also`, and the specializer knows through
  it. `docs/plans/refutations-kept.md` holds the design, what the
  building found (§3.1) and the measure (§5.1). Six tests of
  `next/ext/specialize.test.ts` hold it.
- [x] **B-235** (`specialize` refuses a function whose field read
  answers a symbol) · L0 · Filed 2026-12-28, done 2026-12-29. With
  `mark` as in B-234, `specialize` of

  ```
  export f(x) => carried(if x + 1 == 5 then mark(1, `a) else mark(2, `a), `mark, `none)
  ```

  was refuted with "the name a is bound by no block around it". The
  rule "a field a value carries" answered the symbol bare, and it
  was put into the function made as a name. It now answers the
  symbol quoted (`next/kernel/machine-rules.ts`). Three tests of
  `next/ext/specialize.test.ts` hold it.
- [ ] **B-236** (a condition that cannot be refuted is dropped) ·
  L0 · Filed 2026-12-28, at the maintainer's word; restated
  2026-12-29. Partial evaluation tells whether an expression holds
  a possible refutation. Where it holds none and its value is not
  used, it is dropped: the `also` of B-232 goes. An expression
  holds none where both of these are so:
  - **What it reads is already evaluated.** An argument is
    evaluated only where it is needed, so reading a parameter may
    evaluate the caller's argument, and that may be refuted. A
    parameter is safe once something before it on the same path
    evaluated it: in Allegro the claim of a typed parameter does.
    In Allegretto nothing does, and `x == 5` may be refuted through
    `x`.
  - **Its operations cannot refute on what they are given.** The
    kernel does not know this of a primitive today (B-237).

  Waits for a case from a real program. Done when the kernel tells
  it and a test holds a condition dropped and one kept.
- [ ] **B-237** (a primitive's declaration says whether it is
  total) · L0 · Filed 2026-12-29, at the maintainer's word: to be
  considered. A primitive's declaration says whether it is pure. It
  does not say whether the primitive can refuse what it is given,
  so the kernel cannot tell that `int.add` of two Ints, say, is
  never refuted. B-236 needs it. To settle first: whether totality
  is stated for a primitive as a whole or for arguments of stated
  types, and who checks the statement. Done when the question is
  answered in a plan, or the item is struck.
- [ ] **B-238** (compiled code as a third kernel variant) · L0 ·
  Filed 2026-12-29, at the maintainer's word. Nothing is started.
  `majodali/allegro-optimize` hands a call to JavaScript compiled
  from the function as written, or as `specialize` made it, and the
  machine goes on wherever that refuses (its `proposals/README.md`
  §4, read at its commit `48be805`). Its measurements: whole
  programs 20 to 200 times faster where compiled code answers the
  outermost calls; up to 40% slower where every call is small. The
  compiler is about 3,760 lines, and the kernel needs about 270
  lines of hooks. Anything brought over is planned and integrated
  by hand. To rule first, as that document lists them:
  - **Steps.** Compiled code may count fewer steps than the
    machine, so a budget ends a program at another place and two
    kernels' counts do not agree.
  - **Claims of a refuted program.** They may be counted otherwise
    than on the machine, in about 1 of 500 random programs.
  - **What a claim rests on.** Compiled code names what a claim may
    rest on, and so perhaps more.
  - **Whether the hooks are wanted without the compiler.**

  Done when a plan answers the four and is approved, or the item is
  struck.
- [ ] **B-239** (what an effect gives, and an order declared for
  effects) · L2 · Filed 2026-12-30, at the maintainer's word: a
  deeper discussion is needed. A binding is evaluated when something
  reads it, so `x = print("hi")` with `x` never read prints nothing.
  The maintainer's ruling of 2026-12-30 keeps the rule and has a
  binding nothing reads reported. The rule surprises in two cases
  only: where what the effect gives has no meaning, as with `print`,
  and where the order of this effect matters. For an effect where
  neither holds, such as reading a file that is not written, the
  rule is right. To settle: what an operation that performs an
  effect gives, and how an order among effects is declared. What
  stands today: `x <- e` starts `e` at its line. Done when both are
  ruled, or the item is struck.
- [ ] **B-241** (a type's name as a pattern asks the type of the
  value) · L2 · Filed 2026-12-31, at the maintainer's word: a match
  on the exact type is less use than a match on the broader one, the
  decision "`when / is / then` pattern matching" stands as written,
  and what is built is to be corrected. Built today: `v is T`
  compares `v` with the type `T` itself, and `v is T{}` asks whether
  `v` conforms to `T` (`docs/book/standard/types.md` §14). To build:
  `v is T`, where `T` is bound to a type, asks conformance, so a
  `Dog` fits `is Animal`. To settle in the build: how a pattern
  compares a value with a type itself, which `is T` does today. The
  two cases `knowledge bounds (C3.2)` of `next/corpus/cases.json`
  were classed `changes` on 2026-12-31 for the built rule; they
  return to `survives`, and `next/corpus/allegretto/m4/
  unit-narrowing-01.alg` to their first text. Done when `is T`
  narrows as the decision says and the book says the same.
- [ ] **B-242** (an array written out is typed by the closest type
  its items share) · L2 · Filed 2026-12-31, the maintainer's
  thought, not a priority. Built today: `[1, 2, 3]` is `Array[Int]`
  where every item has the one type by name, and `Array` otherwise,
  so `[Dog(…), Cat(…)]` is `Array` where both are drawn from
  `Animal` (`array` and `of_items` of `next/ext/standard/lib/
  standard.alg`). To build: the item type is the closest type every
  item's type is drawn from. A type lists the bundles it was drawn
  from, so the search is over those lists; two types may share more
  than one bundle with neither closer, and that case needs a rule
  (`Array`, or a refusal to choose). `[1, 2.5]` is a second case:
  Int widens to Float and is not drawn from it. Done when the rule
  is ruled and built, or the item is struck.
- [ ] **B-243** (which text is a type's own, beyond its spec) · L2 ·
  Filed 2027-01-02, from the maintainer's three points of
  2027-01-01 on private members: (a) members defined outside the
  text of the spec, as partial classes and separate method
  definitions are; (b) private members not shared with the other
  types of the module; (c) access to one instance only. None is a
  requirement yet; each is common enough that a program or a
  language extension may want it.
  - (b) is built: each type with private members has a key of its
    own (`key_of` of `next/ext/standard/lib/standard.alg`,
    `docs/book/standard/types.md` §5).
  - What stands today for the rest: a type's own text is the text
    between the brackets of its spec, and it reads the private
    members of any value of the type.
  - The ruled decision "Who may use a member is a claim about
    where the access was written" gives the mechanism for (a) and
    for rules like (c): a key for secrecy, and a claim about where
    the access was written for the finer rule, on a mark the
    kernel writes on each part of an expression. No primitive
    function gives Allegretto code that mark today, so the
    notation decides by where the text stands.
  - To settle for (a): a form that marks a text as a type's own.
    Marking needs the type's key, which the module that defines
    the type holds; another module marks a text only where it is
    handed the key. A type is a value and does not change, so a
    member written later makes a new type or is drawn as a bundle.
  - To settle for (c): a value has no identity, so no key is made
    for one instance. The rule can be a rule of the notation: a
    read is the type's own only where its receiver is the method's
    first parameter, written as that name.
  - Done when a case asks for (a) or (c) and it is ruled and
    built, or the item is struck.
- [x] **B-240** (a binding nothing reads is reported) · L1 ·
  T-tooling · Filed 2026-12-30, ruled by the maintainer the same
  day in two parts, done 2026-12-30.
  - A binding of a block inside a function that no other line of
    the block uses is refused, by both readers
    (`next/bootstrap/reader.ts`, `next/ext/lib/meaning.alg`).
  - A binding of a module that nothing in its text reads and whose
    value uses a capability is a finding of level `warning`, which a
    check reports. Both readers give it (`unreadEffects` of
    `next/bootstrap/emit.ts`, `unread_effects` of
    `next/ext/lib/meaning.alg`); `next/launch/checks.ts` reports it.

  The warning rests on what the text says. The kernel's own list of
  bindings nothing read (`Untouched` of `next/kernel/interface.ts`)
  does not serve: it is gathered in a run, so a binding read in a
  branch not taken is listed. A value counts as using a capability
  where it names one, itself or through the module's bindings,
  functions and imports: a function named and never called counts.
- [ ] **B-233** (`createCore` split) · L0 · Filed 2026-12-28.
  `createCore` of `next/kernel/core.ts` is 1,907 lines, the longest
  function. It was held while `majodali/allegro-optimize` changed
  its copy of `core.ts`. Released by the maintainer on 2026-12-29:
  it is split whenever it suits. Done when the split is made or
  the item is struck.
- [ ] **B-144** · T-docs · T-tooling · **"What's next" has no check, so a
  blocked item can be recommended as ready.** Raised by the maintainer,
  2026-09, after B-128 was proposed as unblocked while B-112 — named as its
  dependency in its own row — was still open.
  - **What went wrong**: the backlog is one dependency-ordered list whose
    dependencies live in PROSE, inside the rows. Reading a row tells you its
    blockers; reading the list does not. So a "what's next" recommendation is
    a memory exercise, and it failed exactly where the register already had
    the answer written down.
  - **What**: make blockers machine-readable and check them. The smallest
    version is a `Blocked-by:` field on any row that has one, plus a script
    that lists ready items — no blockers, or all blockers closed — and
    refuses to call an item ready when a blocker is open. B-127's analyzer
    is not the right tool (this is markdown, not TypeScript), but its lesson
    is: state the relation as data, then check it.
  - **Why it matters more than it looks**: the maintainer does not review
    the backlog thoroughly often, so the agent's recommendation IS the
    process. An unchecked recommendation is the one place where being
    confidently wrong costs a whole chunk.
  - **Related**: **B-129** rewrites the registers to P-006's row shape, which
    is the natural moment to add the field — doing both at once avoids
    touching every row twice.
  - **Not just tooling**: the same gap explains why the four form-audit
    violations in **B-142** sat unowned. A ready-list that nobody can query
    is a list nobody reads.
  - **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.

- [ ] **B-142** · T-docs · **Seven standing form-audit violations, none
  owned.**
  - **What**: `mtool audit form` at the declared level reports seven
    violations, unchanged by the 1.5.0 migration. Three are spurious —
    `mtool`'s deviation parser reads each field bullet of D-1's fielded
    entry as a separate deviation and flags the ones that do not name a
    rule; the defect is filed in methodology-tools. The other four are
    real: two dangling links (`docs/CHANGELOG.md:1492`,
    `docs/book/concepts.md:2300`) and two plan Status lines outside
    K-007's `draft → active → (superseded | closed)` lifecycle
    (`docs/plans/metadata-on-values.md`,
    `docs/plans/parallel-lanes-process-delta.md`).
  - **Why**: they were standing unowned, which is what W-005 (root
    causes, or tracked risks — never unowned known issues) forbids. The
    four real ones are small and local; the three spurious ones clear
    when the tool is fixed.
  - **When**: the four real ones anytime; the parser fix is upstream. The
    three spurious ones **clear on their own** — D-1 retired 2026-09-05,
    so the fielded entry the parser mis-reads no longer exists.
  - **ID note**: filed as B-133 at the 1.5.0 migration, which collided with
    the B-133 already merged for `Structure.positional`. Renumbered to
    B-142, the next free ID, because this entry had no citations and the
    other had ten.
  - **Pointer**: found at the methodology 1.5.0 migration, 2026-09-02.
  - **Under the freeze (2026-11-17)**: still needed, outside the rebuild, as classed in `docs/records/rebuild/backlog-under-the-freeze.md`.
