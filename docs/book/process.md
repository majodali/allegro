# Allegro — Process & Engineering Guide

> **Tier 0 — Constitution.** This document changes rarely, only with explicit
> maintainer sign-off, and always in a dedicated PR. It defines how work on
> Allegro happens — for human contributors and AI agents alike.

## 1. Documentation map

Every piece of content has **exactly one home**, chosen by how often it
changes and who must approve changes. Documents **link** to each other; they
never duplicate content — duplication is how documentation rots.

| Tier | Document | Purpose | Changes |
|---|---|---|---|
| 0 | `docs/book/vision.md` (chapter I.4) | Goals, thesis, design principles | Rare; maintainer sign-off; dedicated PR |
| 0 | `docs/book/process.md` (chapter I.5) | This document | Rare; maintainer sign-off; dedicated PR |
| 1 | **The book's chapters**: every document `docs/reading-order.json` lists outside its appendices (D52), under `docs/book/`; the table of contents is `docs/book/README.md` | Durable design truth: the conceptual model, the architecture spines, the area design notes, the grammar formalism, the proving primer | With the implementing/deciding change, same PR |
| 1 | `docs/ruled-decisions.md` | What is decided: each decision with its state and the unit that realises it. The one home of the decisions | With the ruling, and with the change that builds a decision |
| 1 | **Records**: measurements and logs kept for their evidence, under `docs/records/` | History, never current intent; a record's header says so | Written once; never edited after the fact |
| 2 | `docs/backlog.md` | What's next, debt register, research questions | Freely, before every commit that affects it |
| 2 | The pull request | What landed, when, with what decisions and deviations (deviation D-4, `docs/classification.md`) | One per landed change |
| 2 | `docs/plans/*.md` | Implementation plans (transient; see §4) | Freely; lifecycle below |
| 3 | `CLAUDE.md` | Agent session contract: build/run, architecture map, invariants & gotchas, pointers | When commands, invariants, or architecture change — not for history |
| — | `.claude/memory/*` | Session/user context only (see §8) | Freely, with the promotion rule |

Three content types, three homes:

- **Design rationale & decisions** (durable) → the book's chapters
  (`docs/reading-order.json`; `docs/book/`)
- **Implementation plans** (transient) → `docs/plans/`
- **Decisions** → `docs/ruled-decisions.md`
- **Status & history** → `docs/backlog.md` for what is open, the pull
  request for what landed

A plan file must not become the only record of a design decision; a status
narrative must not live in CLAUDE.md; a design decision must not exist only
in a memory file.

## 2. Tier-0 change policy

- Tier-0 documents change in a **dedicated PR**, explicitly flagged as a
  constitution change, with maintainer sign-off. Never bundled with feature
  work.
- Agents may **propose** Tier-0 edits (as a draft or PR) but never land them
  silently as part of another task.
- When implementation reality contradicts a Tier-0 statement, the
  contradiction is surfaced to the maintainer — not resolved unilaterally in
  either direction.

## 3. Feature lifecycle

1. **Design discussion first.** For anything non-trivial, the design is
   discussed and the outcome recorded as a delta to the relevant
   book chapter (`docs/book/`; or a new one) *before* implementation. Discussion is
   part of the work, not overhead.
2. **Plan, then chunks.** Larger features get a plan doc (§4). The
   maintainer decides chunk boundaries — don't start chunk 1 without an
   explicit go-ahead.
3. **Stay close on current work.** Deliver in tight increments: land a
   chunk, summarize what changed, stop. Don't chain multiple chunks without
   confirmation. "Great work" without "next" means discuss before
   continuing.
   **The PR is the gate (2026-09).** A merged PR is the maintainer's
   approval. Nothing else is.
   - An open question does not open a new branch. Update the same branch,
     then update the PR description to match.
   - A new branch waits for the current PR to merge. Starting the next
     chunk on a fresh branch while a PR is open splits the review across
     two branches.
   - The maintainer reviews and merges at any time, without checking which
     branch is in flight. That is expected. The discipline sits on the
     agent's side, not the maintainer's.

   Motivated by 2026-09-01: a session opened a PR against a stale
   `origin/main` after the maintainer had already merged that branch's
   earlier work. The description claimed 41 commits; the diff held two.

   **Merge on green (2026-12).** A pull request that opens no ask
   merges once the gate is green. A pull request that carries an ask, or
   that the maintainer has said they will read, waits for their word.
   An ask is anything requested of the maintainer: a decision or an
   action. Recorded as deviations D-2 to D-4 in
   `docs/classification.md`.
4. **Land with the checklist** (§5) — every chunk, same PR/commit.

**Deviation rule.** If implementation diverges from the plan or a design doc
— a different mechanism, a descoped piece, a changed surface — the doc is
updated *in the same commit*. Divergence recorded nowhere is the
fragmentation mechanism this process exists to kill.

## 4. Plan documents (`docs/plans/`)

- **Naming: descriptive**, matching the terminology of the design docs and
  backlog, with plan/sequence identifiers where meaningful. Examples:
  `effects-slice2-stage-f.md`, `planning-dsl-1-model.md`,
  `phase-i-js-codegen.md`. (Supersedes the earlier evocative-codename
  convention — codenames are unguessable for the next reader.)
- **Manifest.** `docs/plans/README.md` lists every plan: name, topic,
  status, related backlog items. Agents read the manifest first.
- **Header** on every plan: `Status: draft | active | landed | superseded`,
  related backlog items, design docs it touches.
- **Template sections:** Context → Settled decisions → Out of scope →
  Chunks → Verification → Doc-update checklist (which chapters,
  decisions and backlog entries this work must touch on landing).
- **Lifecycle.** Draft → active (maintainer approved) → landed/superseded.
  A landed or superseded plan is removed once its durable content has
  been promoted to the book or to `docs/ruled-decisions.md` and its
  pending items extracted to the backlog. It stays in the repository's
  history, which is never an input to new work.

## 5. Landing checklist (definition of done)

Before every commit that lands functionality:

- [ ] `npm run typecheck:next` clean (it calls the gate compiler
      explicitly, never `npx tsc`)
- [ ] the test files the change touches pass; CI runs the whole of
      `npm run test:next`, and CI is the gate
- [ ] `npm run lint:corpus` and `npm run lint:decisions` consistent
- [ ] New behavior covered by tests: one for each form handled
- [ ] A decision built or changed: its `State` and `Unit` lines in
      `docs/ruled-decisions.md` updated in the same pull request
- [ ] `docs/backlog.md` updated (new debt or follow-ons filed)
- [ ] the book's chapters (`docs/book/`) updated if the design changed
- [ ] `CLAUDE.md` updated **only** if commands, invariants, or the
      tree's layout changed
- [ ] Plan doc status updated
- [ ] The pull request states what landed, the decisions taken, and
      every test condition removed or changed

## 6. Code quality guidelines

**Tests**

- Add new test conditions freely — strengthening coverage never needs
  permission.
- **Never remove or change an existing test condition without discussing
  first** — including assertions, expected outputs, `// expect:` comments in
  `.alg` files, the cases of the acceptance corpus, and structural setup. A failing test is a signal (real bug,
  outdated assumption, or a previous misunderstanding worth surfacing);
  silently "fixing" the test discards it. If a test really is wrong, propose
  the change in plain text and wait.
- Investigate root causes; don't accept "known issues" unless truly known,
  isolated, and tracked with a planned remediation.

**Naming**

- No stuttering names (`TypeType`, `NamedType.NamedType`) — pick a different
  word for one of them.
- Tier names are locked: Allegretto, Allegro Standard, Allegro Vivace. No
  new Italian musical terms for sub-tiers, modes, or extensions.
- Flat sequence numbering (`D1, D2, D3`), never primes (`D'`).

**Forms**

- Handle the forms that are ruled, and refuse every other with an
  exception. Hold a test for each form handled.

**Invariants.** The invariants of the tree, the recurring lessons, live
in `CLAUDE.md`.

**Structure**

- No new monolithic dispatch files; prefer table/registry-driven dispatch
  and labeled extraction over positional child-searching in parse trees.

## 7. Agent operating rules

- Start from `CLAUDE.md`; follow its pointers. Read the plans manifest
  before starting feature work; read the relevant book chapter (`docs/book/`) before
  changing an area.
- Respect the lifecycle (§3): plan-first for new features, stay-close for
  current work, stop between chunks.
- Never land Tier-0 changes; propose them.
- When code and documentation disagree, **surface the conflict** — don't
  silently pick a side. When two documents disagree, the higher tier wins
  until the maintainer rules.
- Run the landing checklist (§5) before every commit. The "update docs
  before commit" rule means updating the *right* doc: the book for design
  deltas, `docs/ruled-decisions.md` for a decision's state, the backlog
  for what is open, CLAUDE.md only for invariants.
- One session holds the repository; there are no lanes (deviation D-3
  (one session, no lanes), `docs/classification.md`). Before starting,
  check open pull requests for overlapping work.

## 8. Memory files (`.claude/memory/`)

Memory is for **session and user context**: user preferences and working
style, external context (e.g. deployment accounts, experiments outside the
repo), and narrative state pointers.

**The promotion rule: before writing a memory file, consider whether the
content has a more permanent home.**

- Design decisions → the book's chapters (`docs/book/`; or propose for `docs/book/vision.md`)
- Process rules and feedback about how to work → propose for
  `docs/book/process.md`
- Decisions → `docs/ruled-decisions.md`
- Status → `docs/backlog.md`

If content is promoted, the memory file shrinks to a 2–3 line pointer to the
canonical location. Memory is never the canonical source for design or
process — an agent reading only `docs/` must not miss anything binding.

## 9. Public framing

The website's source left the tree with the implementation it showed;
a new site is its own work. In the README and in any public text:

- **Lead with provability + safety** — don't bury the lede.
- Claim only what the tree runs, and say what it does not run yet.

## 10. Enforcement & tooling

- **CI** (`.github/workflows/ci.yml`) is the gate: the document lints,
  the tests of `npm run test:next` in shares, the typecheck, the tests
  on the reference kernel, the decision map and the corpus. A change to
  documents alone waits for the document lints only. The doc-reference
  lint holds that every `docs/…` and `.claude/memory/…` path mentioned in
  tracked docs resolves — dangling references are how this project lost
  its thesis document for months.
- Git identity in remote sessions: `Claude <noreply@anthropic.com>` for
  commits authored by agents. Never rewrite the maintainer's commits on
  shared history.
- One change, one pull request; the commit message names what it does.

---

*Sources: consolidated from `feedback_phase_delivery`,
`feedback_test_modification`, `feedback_naming_conventions`,
`feedback_claude_md`, `feedback_backlog_md`, `feedback_review_and_redo`,
`project_website_loop` (memory), plus the 2026-06 project review. Plan-doc
naming changed from evocative codenames to descriptive names per maintainer
direction (2026-06).*
