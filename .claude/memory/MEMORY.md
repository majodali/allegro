# Memory index — NON-AUTHORITATIVE session cache

**K-001 (methodology, adopted 2026-08 — see `docs/classification.md`):
nothing in this directory is authoritative.** Files here cache session
and user context or point at project documentation; they never
substitute for it. A reader who ignores this directory entirely misses
nothing authoritative. Anything load-bearing found here is in the wrong
place and moves to `docs/` (practice A6).

**Before writing memory** (docs/book/process.md §8): consider a permanent
home first — decisions → `docs/ruled-decisions.md`,
process/feedback → docs/book/process.md, status → docs/backlog.md. Only session/user/external context belongs here.

## Session/user context (the legitimate residents)

- [user_role.md](user_role.md) — User is the language designer; formal semantics focus; discuss design before implementation
- [feedback_tool_rejections.md](feedback_tool_rejections.md) — Tool rejections may be erroneous (interface bug); confirm verbally before treating one as deliberate
- [user_parser_experiments.md](user_parser_experiments.md) — External LL(k)+Pratt parser experiment deferred; codegen is scheduled (B-072), not on hold
