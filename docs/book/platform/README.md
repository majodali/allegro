# Capability tracks (platform)

> Layer model and track definitions: `docs/book/layers.md` §2. Tracks
> are cross-cutting deliverables that consume layer surfaces but are never
> dependencies *of* a layer. This folder holds track design docs as they
> are written; until then the track's design home is this README's pointer
> list.

| Track | Milestone | Design doc |
|---|---|---|
| T-build (multi-phase pipeline) | M6 | `build-pipeline.md` (planned) |
| T-tooling (tracing/debugging/introspection) | M7 | `tooling.md` (planned) |
| T-host (environments) | — (continuous) | `host.md` (planned) |
| T-backend (codegen) | M8 | `codegen.md` (planned) |
| T-perf | — (continuous) | — |
| T-bootstrap (self-hosting) | M9 | — |
| T-ecosystem (packages) | M10 | — |

T-build design fragments held here until `build-pipeline.md` exists:
phase-gate postconditions scan the expression graph for unresolved
elements before a phase may close; extension modules may consume
bindings internally (e.g. the module system consumes a filesystem);
the phase chain itself is `layers.md` §2.
