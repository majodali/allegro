---
type: stream-plan
status: closed
backlog: B-223
lane: T
merge: human-gated
oracle:
  - npm run typecheck:next
  - npm run test:next
  - npm run lint:streams
  - npm run lint:lanes
chunks: [T1, T2, T3, T6, T7, T4, T5]
reserves: [B-223]
---

# A page that shows any evaluation against its source — the trace observer stream

> **Status: active** — proposed 2026-12-09 at the maintainer's
> request and active since the maintainer merged its pull request,
> #489, the same day, which ruled §6. Chunk T1 merged at pull request
> #493, chunk T2 at #497 and chunk T3 at #510. Chunk T6 (the program's
> view), added on 2026-12-10, merged at #511. Chunk T7 (the
> specialization view) is in §5.2, ruled on 2026-12-10; its first increment, T7a, merged at
> #516, and its second, T7b, at #526. Chunk T4 (a live session) is at
> its pull request. §7 holds the record.
>
> **Reader**: the maintainer, and the session that runs this stream.
> The reader knows the kernel's interface file
> (`next/kernel/interface.ts`) and the rebuild program
> (`docs/plans/rebuild.md`, §4 and §8). Terms are defined in §1.

## 1. Outcome and terms

**The outcome.** A person opens a web page on a run of any Allegro
program on the new kernel. The page shows the program's text, what the
kernel did in order, and the values the run made, each beside the part
of the text it belongs to. The person steps through the run forward and
back. Later the same page drives a run that is under way: step, run,
breakpoints, and evaluate again.

The maintainer's words, 2026-12-09: "it should be interactive, run in a
web page, show the source being evaluated and the values/metadata of
bindings, step through a trace - eventually adding debugger like
features like step, run, breakpoints and re-evaluate."

**Two scales of stepping, as the maintainer ruled on 2026-12-09.**
The page steps at two scales, and a person chooses between them at any
moment. The fine scale is one thing told: every step shows the next
thing the kernel told, whatever it is, and a line of text may hold
many. The coarse scale is the debugger's: by line, into, over and out.
The maintainer's words: "we also need to allow stepping through
individual trace events, which may be much finer scale than lines."
The fine scale is the base. The coarse one is built on it, and no
filter or coarse step ever makes a thing told unreachable. The
maintainer ratified the two names, fine scale and coarse scale, in
session on 2026-12-09.

The stream is done when chunk T5 lands. Each chunk before it leaves a
page a person can use.

**Terms.**

- <a id="def-recording"></a>**Recording**: one file that holds one
  run: the texts read, every thing the kernel told
  (`Observed` of `next/kernel/interface.ts`) in order, and a
  [snapshot](#def-snapshot) of each value those name.
- <a id="def-recorder"></a>**Recorder**: host code that listens to a
  kernel (`Kernel.observe`) while a program runs and writes a
  [recording](#def-recording).
- <a id="def-snapshot"></a>**Snapshot**: a value as the recorder read it
  when it was told: its kind, its content to a stated depth, its
  metadata fields, its outcome and its place. A snapshot is data. It
  holds no reference into the kernel.
- <a id="def-trace-entry"></a>**Trace entry**: one thing the kernel
  told, as a [recording](#def-recording) holds it. It is the word the
  [trace page](#def-trace-page) and the command's messages use, by the
  maintainer's ruling of 2026-12-09 ("590 trace entries"). This plan's
  prose written before the ruling says "thing told", and the
  recording's field and type names keep `things` and `Thing` for now.
- <a id="def-calls-open"></a>**Calls open**: the calls opened and not
  yet ended when a [trace entry](#def-trace-entry) was told, innermost
  first. Ratified 2026-12-10.
- <a id="def-programs-view"></a>**The program's view**: a setting of
  the [trace page](#def-trace-page) that shows only what the program's
  author wrote and would name, and hides the language at work.
  Ratified 2026-12-10.
- <a id="def-specialization-view"></a>**The specialization view**: a
  setting of the [trace page](#def-trace-page) that shows what the
  specializer did as an [instance tree](#def-instance-tree), in a pane
  of its own beneath the list of [trace entries](#def-trace-entry).
  Ratified 2026-12-10.
- <a id="def-instance-tree"></a>**Instance tree**: the instances one
  specialization made, each under the instance whose body was open
  when it was made, with a line for each call sent to an instance made
  before or to the one open. Ratified 2026-12-10.
- <a id="def-trace-page"></a>**Trace page**: the web page. It reads a
  recording, or in chunk T4 a [live session](#def-live-session).
- <a id="def-live-session"></a>**Live session**: a run that is under
  way, held by a kernel that pauses when the trace page asks.

## 2. The problem, measured

**The requirement.** Building Allegro needs a view of what an
evaluation did, set against the text that was evaluated. The
specializer's trace showed it: a finding that took hand-written print
lines in the kernel became two lines of a trace
(`docs/records/book-pass/conforming-type.md`, §16.3), and the same
trace showed 4,000 of 17,034 steps making nothing, which was not known
before.

**What exists** (pull request #488, open when this was written):

- `Kernel.observe` tells six kinds of thing: branch, call, claim,
  effect, refutation, specializing. Each carries the part and its place.
- `next/ext/trace.ts` words the kind "specializing" as lines.
  `next/ext/show-trace.ts` prints them. `runFile` of `next/ext/run.ts`
  takes an observer.

**The gap, in four measurements.**

Run on pull request #488's commit, 2026-12-09, with an observer handed
to `runFile`. The program is six lines of the standard language: a
recursive function `f`, a function `g` whose body binds `b = a + 1`,
and two lines that print `f(3)` and `g(4)`.

1. **How much is told, and how much of it is about the program?** 590
   things: 307 calls, 279 branches, 2 claims, 2 effects. 555 carry a
   place. 38 are about a part of the program's own text; the rest are
   about the standard language's modules. The record of `counted`
   says the same of the specializer: 38 lines of 9,018. So a place is
   there to set nearly everything against its text, and a view needs
   the filter "the program's own text" before anything else.
2. **Is the value of a binding told?** No. The binding `b = a + 1` is
   told as one call, of `a + 1` at line 3, column 7. Nothing told
   names `b`, and nothing says the call gave 5. A call is told when
   its body is opened, with the function and the call as written. Its
   arguments read from there are the expressions and parameters
   written, not the values handed. Nothing tells its end.
3. **Can the things told be ordered by cost?** Only the kind
   "specializing" carries the steps spent. The 590 carry none.
4. **Can a host stop a run at a part of the text?** No. A slice
   (`Limits.slice`) pauses "at the first point it can" after about a
   number of steps, and nothing says which part that was. The observer
   "may not evaluate, advance or fill from inside the call".

**What follows.** A recorded run can be shown against its text today,
with what the kernel already tells. Values of bindings, a pause, and an
evaluation at a pause each need the kernel to tell more. §5 orders the
chunks by that, and the pull request's "For the other stream" part
carries the requests.

## 3. Oracle and stop conditions

Each chunk is decided by the header's commands, and by the maintainer
opening the page.

- `npm run typecheck:next` checks `next/trace/` as a project of its
  own. `next/tools/typecheck.ts` finds every `next/<dir>/tsconfig.json`,
  so no file of another lane changes.
- `npm run test:next` runs every `next/**/*.test.ts`, this stream's
  among them. The tests of §5 hold three things: the recording of a
  pinned program is the one written down; a program prints the same in
  the same steps with the recorder and without; the page's stepping,
  written as functions over a recording, gives the pinned answers.
- `npm run lint:streams` and `npm run lint:lanes` hold the plan and the
  boundary.

The present tree's gate does not run this stream's code and this stream
does not change the present tree.

The stream is human-gated. It stops on the four conditions of
`docs/book/process.md` §3, and on one more: a chunk that needs
something of the kernel waits until lane R has built it. This stream
never edits the kernel to get it.

## 4. File boundary

Lane T, proposed by this plan (§6, ruling R1):

| Path | Holds |
|---|---|
| `next/trace/**` | the recording's form, the recorder, the trace page, the commands, their tests |
| `docs/records/trace-observer/**` | the stream's records |
| `docs/plans/trace-observer.md` | this plan |

The stream reads the kernel's interface file, `next/ext/run.ts` and
`next/ext/trace.ts`, and imports them. It edits none of them. The words
of a specializing line stay `next/ext/trace.ts`'s: the recorder calls
it, so one file words them.

It edits no file of lane R (`next/kernel/**`, `next/prims/**`,
`next/ext/**`, `docs/book/**`, `docs/records/book-pass/**`) and none of
lane Q (`next/corpus/**`, `next/bootstrap/**`, `next/launch/**`,
`next/tools/**`, `next/models/**`, `package.json`, the CI file). It
never edits the present tree. The tool is run as
`npx tsx next/trace/<command>.ts`; an `npm run` name for it is lane Q's
to add, on request.

## 5. Chunk sequence

| Chunk | Deliverable | Needs first | Oracle |
|---|---|---|---|
| T1 | **A recorded run on a page.** The recording's form, with a version. The recorder. A command: `npx tsx next/trace/show.ts f.alg` runs the text, writes one self-contained `.html` file and prints its path. The page has three panes: the text, with the part of the selected thing marked; the things told, one line each, indented by the calls and specializations open; the values the selected thing names, each as its snapshot with its metadata fields. Next and previous step through it one thing told at a time, the fine scale of §1 | pull request #488 merged | the three tests of §3; the maintainer opens the page on a case of `next/ext/standard/specialization-cases.ts` and on a plain run |
| T2 | **Stepping as a debugger does, over a recording.** The coarse scale of §1, beside the fine one: step by line, and into, over and out, by depth. The fine scale stays one key away, and a coarse step says how many things told it passed. Run to the next thing told at a marked line, forward or back: a breakpoint over a recording. Filters: by kind, by the program's own text, by what was evaluated ahead. Search by a function's name. The steps spent between two things | T1 | the stepping functions' tests; the maintainer steps through `counted` (38 of its own lines among 9,018) |
| T3 | **Bindings and results.** The values pane shows the bindings in scope at the selected thing, each with its value and its metadata, and what each call gave back | lane R: requests 1 to 4 of §5.1 | a recording of a pinned program holds each binding's value; the page shows them |
| T6 | **The program's view.** Added by the maintainer's ruling of 2026-12-10, and built before T4. A setting that shows a higher-level reading of a trace: the calls of the program's own functions and their results, the branches and bindings the program wrote, effects, and claims that are not decided. The calls, bindings and decided claims of the language at work are hidden | T3 | a typed program's view is the pinned list of its own calls, branches and results |
| T7 | **The specialization view.** Proposed and ruled 2026-12-10 (§5.2). The instances a specialization made, as a tree; stepping moves through it; the facts in force at the selected entry. Then, for each instance, the function as written beside the body as left | T3 for the tree, the steps and the facts; lane R: requests 8 and 9 for the bodies | the instance tree of a pinned specialization is the pinned tree: its instances, what each knows, and where each call was sent |
| T4 | **A live session.** The page drives a run under way: step, run, pause, breakpoints at a line. Everything of T1 to T3 works on the part of the run already done | lane R: requests 5 and 6; ruling R3 | a pinned program paused at a marked line shows the pinned bindings; run to the end prints what a plain run prints, in the same steps |
| T5 | **Evaluate again.** Edit the text in the page, run again, and see the two recordings side by side with the first thing that differs. At a pause, evaluate an expression in the scope there, performing nothing | lane R: request 7, for the second half | two recordings of a pinned pair differ at the pinned thing; an expression at a pause gives the pinned value and the run then goes on unchanged |

T1 and T2 need nothing new of the kernel. They are the first increment:
a page a person can step through, on what is told today.

### 5.1 What the stream asks of the kernel

Each is a need, stated by what the page must show. The form is lane
R's to choose, and each change of the interface file is a pull request
of lane R's, merged by the maintainer (`docs/plans/rebuild.md` §8,
rule 2).

| # | Need | For | Today |
|---|---|---|---|
| 1 | The steps spent, on every thing told | T2, fully in T3 | only the kind "specializing" carries `steps` |
| 2 | The end of a call: told when a composed function's body has given its value, with the value | T3 | "call" tells the opening only. Depth and a call's result cannot be read for a plain run |
| 3 | What a call was handed: the arguments as the body receives them | T3 | "call" carries the function and the call as written |
| 4 | A binding evaluated: its name, its value, its place. Or one call that reads the names in scope and their values at a thing told | T3 | nothing tells a binding |
| 5 | A pause the host asks for at a thing told, any thing told and not only one at the start of a line: the evaluation stops there and `advance` goes on | T4 | a slice (`Limits.slice`) pauses after about a number of steps, and nothing says where it stopped. The observer may not evaluate, advance or fill |
| 6 | At a pause: the part being evaluated, the calls open, and the bindings of each | T4 | nothing |
| 7 | At a pause: evaluate an expression in the scope there, ahead, so that nothing is performed and nothing of it stays | T5 | `Limits.speculative` evaluates ahead, but only an expression the host built, with no scope of a pause |

| 8 | At the end of an instance's body ("done", and "again"): the body as it was left | T7, second half | built by lane R in #523: `left` |
| 9 | At the end of a specialization ("ended"): the function that was made, where one was | T7, second half | built by lane R in #523: `made` |
| 10 | When facts go out of force: told where a branch under a condition not decided ends | T7, the facts in force | built by lane R in #518: "lapsed" closes each "learnt" |
| 11 | At a pause: a parameter's name as the text wrote it | T4, the calls open | built on 2026-12-17: a function's description may name its parameters, and the reader's descriptions do |

One request of lane Q, not needed before T1: the launcher's commands
(`npm run allegro`) take an observer, so a recording can be made of a
run under the project's phases, and an `npm run` name for the tool.

### 5.2 The specialization view (T7)

Proposed on 2026-12-10, after the maintainer asked how specialization
might be viewed as it happens. The maintainer ruled in session that an
instance tree is the centre for now, and that a source pane beside it
or a view of differences may be tried later.

**What is told today.** The kernel tells eleven kinds of specializing
entry (`Specializing` of `next/kernel/interface.ts`), and the recorder
keeps each: "begun" and "ended" around a specialization; "met",
"sent" and "left" for a call met while a body is open; "instance",
"done" and "again" around the evaluation of an instance's body;
"learnt", "used" and "field" for the facts.

**The problem, measured.** The test case `counted`
(`next/ext/standard/specialization-cases.ts`), recorded on
2026-12-10, tells 12,005 trace entries. 4,989 are specializing
entries: 3,677 "learnt", 457 "met", 456 "sent", 177 "field", 109
"instance", 109 "done", and one each of "begun", "ended", "left" and
"again". As a list they cannot be read. The unit a reader thinks in is
the instance, not the entry.

**The tree can be built from a recording as it is.** In that
recording every "instance" is closed by its own "done", in order: 109
of 109, nested nine deep at most. So the instance whose body is open
at any entry is known. Every "instance" carries a place. Of the 456
calls sent, 88 went to an instance made for the call, 307 to one made
before, and 61 to the one whose body was open; 43 were sent from the
body of the function being specialized, outside any instance.

**What the view shows.**

1. **The instance tree.** One root for each specialization, named by
   the function and its outcome ("made", 109 instances, 13,407
   steps). Under it, one node for each instance: the function, the
   facts it was made knowing, and what its answer carries. A call
   sent to an instance made before, or to the one open, is a line
   under the node it was sent from, linked to that instance: this
   shows what was shared and what recurs.
2. **Stepping through the tree.** The selected trace entry marks the
   node whose body is open, and the call being decided in the text.
   Selecting a node selects its "instance" entry. Over and Out step
   by instance, as they step by call today.
3. **The facts in force.** At the selected entry, the facts learnt
   and not yet out of force in the open instance, as one list, in
   place of the "learnt" lines.
4. **Before and after.** For the selected instance, the function as
   written beside the body as left, each call marked as sent, left or
   answered. This needs requests 8 and 9 of §5.1.

**Two increments.** T7a is items 1 to 3. It needs nothing new of the
kernel. T7b is item 4, when lane R has built requests 8 and 9.

**Choices, ruled by the maintainer in session on 2026-12-10.** S1 was
ruled (b), in this form: a fourth pane beneath the list of trace
entries, the middle column split into two panes of equal size. S2, S3
and S4 were ruled as recommended. The two terms of §1 are ratified,
and needs 8 and 9 of §5.1 are sent to the kernel stream.

| # | Choice | Options | Recommended | Ruled |
|---|---|---|---|---|
| S1 | Where the tree is shown | (a) in the middle pane, in place of the list, when the box "the specialization view" is ticked; (b) a fourth pane | (a). Three panes fill a screen now, and the tree and the list are two readings of the same entries | (b): beneath the list, the middle column split in two equal panes |
| S2 | When the view is on as a page opens | (a) off, and the page says how many specializations the run made; (b) on where the run made any | (a). A typed program specializes the language's own functions, and the program's view is the ruled opening view | (a) |
| S3 | Which specializations the tree holds | (a) all; (b) under the program's view, only those of a function written in the program | (b), with (a) when the program's view is off | (b) |
| S4 | T7b when requests 8 and 9 are built, or T7a alone until asked | (a) T7b follows; (b) wait | (a) | (a) |

## 6. Rulings

The maintainer took each recommendation in session on 2026-12-09,
approved the lane's entry in `scripts/analyze/lanes.json` and the
backlog item, ratified the five terms of §1, and sent the seven needs
of §5.1 to the kernel stream as stated. The plan is active when its
pull request merges.

| # | Ruling | Options | Recommended |
|---|---|---|---|
| R1 | **The lane.** A new lane T, the trace observer, with the paths of §4; backlog item B-223 (a trace observer and debugger for the new kernel); the lane's row in `docs/backlog.md` and its entry in `scripts/analyze/lanes.json` | (a) a lane of its own; (b) inside lane Q, under `next/tools/**` | (a). The tool's files are disjoint from both streams, and neither then waits on it |
| R2 | **Recording first.** T1 and T2 show a run that has ended, from a file. The live session comes at T4 | (a) recording first; (b) wait for a pause in the kernel and build the live tool first | (a). It needs nothing of the kernel. Stepping back is free. A recording is a file that can be attached to a record or a pull request |
| R3 | **Where the kernel of a live session runs** | (a) in a local process the command starts, with the page talking to it over a local port; (b) in the browser, the kernel and the platform's built records bundled into the page | (a) first. The kernel's core imports nothing of Node, so (b) is open later; it needs the built records as a bundle, which lanes R and Q own |
| R4 | **How the page is made.** | (a) plain TypeScript, no framework, bundled by `esbuild`, which the project already has; no new dependency; (b) a framework | (a). `package.json` is lane Q's, and (a) does not touch it |
| R5 | **The merge policy.** Human-gated | (a) human-gated; (b) merge on green | (a). What a page should show is a judgment, which deviation D-2 (merge-on-green streams) excludes |

## 7. Record

**Closed — 2026-12-17, by the maintainer's word.** Every chunk is
built. What the stream found and left is B-228 (a text that differs
only in layout gets the earlier module's places).

**T5, first half: the text edited and run again — 2026-12-17, merged
at pull request #566.** With it chunk T5 is built, and the stream's
last chunk has landed.

What is built:

- `firstDifference` of `next/trace/page/model.ts`: where two
  recordings first differ among the entries a view shows. Two entries
  are the same where their kind and their words are. Places are not
  compared, since a line added moves every part below it.
- The server's `/again` (`comparedFor` of `next/trace/serve.ts`): a
  whole run of the text as edited, set against a whole run of the
  text as it was, each recorded apart from the session. The run of
  the text as it was is made once, after a first run that is thrown
  away.
- The page of a live session: "Edit and run again" on the text's
  pane opens a panel with the text to edit, the two runs side by
  side from a few entries before the first that differs, and what
  each printed. The session stays where it is.

What the oracle reported: this stream's tests 36 of 36, two new. The
pinned program with `b = a + 1` edited to `b = a + 2` differs after 23
entries, at `b = 5` against `b = 6`; with bindings hidden, at the
result of `g(4)`. In a headless browser a typed program edited from
`w * 2` to `w * 3` showed `area(3, 4) = 24` beside `area(3, 4) = 36`,
the same text run again showed no difference, and the session then ran
to its end with no console errors.

What was found:

- **A text that differs only in comments or spacing gets the earlier
  places.** The loader keeps a module by its identity, and an
  identity leaves places out. So a text loaded after one that differs
  from it only in layout is given the module made before, whose parts
  name the earlier lines. Probed 2026-12-17: a comment line added
  above a program left its first call at line 3 where it was then
  written at line 4. The comparison is not misled, since it reads no
  place, but the places shown beside the entries are the earlier
  ones. Filed as B-228 (a text that differs only in layout gets the
  earlier module's places).
- **A page of a recording has no "Edit and run again"**: it has no
  server to run a text.
- **The session is not moved to the edited text.** Stepping the
  edited text is a new session of it.

**T5, second half: an expression at a pause — 2026-12-17, merged at
pull request #565.**

What is built:

- `Live.evaluated(text, within)` of `next/trace/live.ts`. The
  expression is one line of the program's notation. It is read as a
  text of its own, a module handed nothing. Each name the call can
  read that the expression spells is an `input` of that module, and
  is given the name itself, so the kernel reads it in the scope of
  the pause (`Kernel.evaluate` with `speculative` and `within`,
  need 7).
- The server's `/evaluate` (`evaluatedFor` of `next/trace/serve.ts`)
  and its two messages in `next/trace/live-protocol.ts`.
- The page: a box under each open call in "Where the run is paused".
  What it gave is shown under the box until the run goes on.

What the oracle reported: this stream's tests 34 of 34, two new. At
the pause of the pinned program, `n` reads 2 in the innermost call
and 3 in the one around it, `g(n)` reads 6, a name the call cannot
read is the reader's finding with its column, and the run then tells
the 31 entries of a plain run with the same steps and depth. In a
typed program paused inside `area(3, 4)`, `w * h + 1` reads 13,
`print(w)` prints nothing, and the run ends as one that was not
asked. In a headless browser the box gave `= 13`, then a finding, and
the run went to its end with no console errors.

What was found:

- **The reader runs in the kernel that is paused.** An `evaluate`
  made while another is paused runs to its end and leaves the paused
  one as it was. The kernel's test "an evaluation made while another
  is paused…" holds it, and `Kernel.observe` of
  `next/kernel/interface.ts` now says it.
- **A value reads as it stands.** A call that would perform an effect
  reads as the call left to do.
- **The first run of a text in a kernel tells more than later runs**:
  bindings of the language evaluated then are found evaluated after.
  The typed test compares a run that asks with one that does not,
  both after a first.
- **An expression is one line.** A block of lines is refused.

**T4, a live session — 2026-12-13, at its pull request; built on the
kernel stream's pull request #524.**

Ruled by the maintainer in session on 2026-12-12: the three choices
of T7b are confirmed, and the live session is next.

What landed, under `next/trace/`:

- `live.ts`, the session. It loads and runs a text as
  `next/ext/run.ts` does, with the recorder as the kernel's observer.
  The observer answers "pause" at the entry a step stops at, and
  `advance` goes on. The recording grows as the run does.
- `serve.ts` and `live-protocol.ts`, the local server of ruling R3: a
  port of this machine only, the page at `/`, and `/step`, which
  answers with what the recording gained.
- The page's live mode (`page/main.ts`): a step forward that leaves
  what is recorded asks the server; Run and Pause; "Where the run is
  paused", from `Kernel.open()`.
- `stopsOf` and `ahead` of `page/model.ts`: one test of where a step
  stops, used by the page on a recording and by the server on a run.
- The command's `--live` and `--port`.

What the oracle reported: this stream's tests 32 of 32, four new. A
live run of the pinned program, stopped at every entry it can be,
tells the 31 entries of a plain run with the same steps and depth on
each, and prints the same. Paused at the second entry on a marked
line, inside `f(3)`, the calls open are `f(n - 1)` handed 2, `f(3)`
handed 3, and the program. In a headless browser a typed program was
stepped, run to a mark inside a function, and run to its end, with no
console errors.

What differed from the plan, or was found:

- **A marked line stops a live run at any entry on it, shown or
  not.** On a recording, Mark still goes to an entry that is shown.
  Under the program's view a line inside a function often has no
  entry shown, and a mark there must still stop.
- **The kernel counts an entry's steps from the call going on**, the
  first evaluation or the last `advance`. The session adds what was
  spent before, so that a live recording counts as a plain one does.
- **A parameter is named as the text wrote it in what `open()`
  gives**, since 2026-12-17 (need 11 of §5.1). `build` reads a
  function's `parameters` as a count or as a structure of the names,
  a text each (`next/kernel/core.ts`), and `lambda` of
  `next/ext/lib/meaning.alg` writes the names. No evaluation reads a
  name, and `describe` gives the count. A function built from a
  count, such as a module's own, still reads `p0`, `p1`. The same
  names show in a body as left and in "the unknown n".
- **A value at a pause is given as it stands**: one not yet evaluated
  reads as the expression written, `standard.literal(int, 4)`. To
  see its value is to evaluate it at the pause, which is T5.
- **A call's line reads as written until the call ends**, where a
  recording words it by its handed values: `f(standard.literal(int,
  3))` becomes `f(3)` at its result.
- **One session at a time holds the kernel.** A second begun while
  the first is paused leaves the first unable to go on.
- **No test drives the page.** The tests run the session and the
  server's answers in Node.

**T7b, bodies as left — 2026-12-11, merged at pull request #526; built on the
kernel stream's pull request #523.**

The kernel stream built needs 8 and 9 of §5.1 in #523, and needs 5
and 6 in #524; both merged on 2026-12-11. Reviewed on `main` with
both: this stream's typecheck and tests pass unchanged. In the test
case `counted` each of the 109 "done" entries and the one "again"
carries `left`, and the "ended" carries `made`.

What landed, under `next/trace/`: the recorder writes out the body an
instance left, and the function a specialization made, as lines of
text (`body` on an entry; the recording's form stays version 3, the
field is one more that a reader may not find). `bodyOf` of
`page/model.ts` gives a body before and after, and the pane on the
right shows the two, one above the other, where a body is open.

What the oracle reported: this stream's tests 28 of 28. The pinned
specialization now pins both bodies: the instance of `count` as left
calls `kernel.specialized.1` where `count` called itself, and the
function made has `count(2, a)` evaluated to two additions. The
recording of `counted` grew from 4.4 MB to 6.1 MB; its longest body
is 43,537 characters.

What differed from the proposal:

- **The two are one above the other in the pane on the right**, not
  side by side: that pane is narrow. A pane of its own, or a view of
  differences, is the trial the maintainer named on 2026-12-10.
- **No call is marked as sent, left or answered.** A part the
  specializer changed still carries the place it was written at, so
  the body as left is written out from the value and tied to no
  place. The "sent" entries of the tree say where each call went.
- **A body is written out to 3,000 parts**, and ends in "…" past
  that.

**The facts in force — 2026-12-11, merged at pull request #519; built
on the kernel stream's pull request #518.**

The kernel stream built need 10 of §5.1 in #518: a "lapsed" entry
closes each "learnt". Reviewed by probe on #518's head, with this
stream's recorder: the test case `counted` tells 3,677 "learnt" and
3,677 "lapsed"; each "lapsed" closes the newest "learnt" open, with
the same words, in the same instance body. This stream's typecheck
and tests pass on that head unchanged.

What landed, under `next/trace/`: `factsAt` gives the facts in force
where the recording holds "lapsed" entries, and the page says "Facts
in force", with a link to the instance for the facts it was made
knowing. Of a recording made before, the page lists the facts learnt
and says so (`tellsLapsed`). The recorder keeps the condition of a
"lapsed". It works on `main` with #518 and without, so the two merge
in either order.

What the oracle reported: this stream's tests 28 of 28, one new, on a
recording made by hand.

One finding, of this stream's recorder and not of #518: where a call
is cut off inside a branch, the "lapsed" that closes the branch is
said one deeper than its "learnt" (13 of 3,677 in `counted`).
Nothing reads the depth of the two together.

**T7a, the instance tree — 2026-12-10, merged at pull request #516.**

The first increment of §5.2: items 1 to 3. It needed nothing new of
the kernel.

What landed, under `next/trace/`: a box "the specialization view",
off as a page opens, which opens a fourth pane beneath the list; the
middle column is two panes of equal size. The tree is built by
`specializations` of `page/model.ts`; `openAt` says which body is open
at an entry and `factsAt` the facts learnt in it. The recorder now
keeps what an instance's answer carries, at "done".

What the oracle reported: this stream's tests 27 of 27, two new. The
pinned specialization is of a function whose callee calls itself: one
instance, made for one call, with one call in its own body sent back
to it. In a headless browser the page of the test case `counted`
shows 110 lines, one specialization and 109 instances.

What differed from the proposal. The maintainer confirmed these in
session on 2026-12-10 and sent need 10 of §5.1 to the kernel stream:

- **The call an instance was made for is told after the instance's
  body is done**, not before it. The tree ties the two by the
  instance's number.
- **The facts listed are those learnt, not those in force.** The
  kernel does not tell when a fact goes out of force. A condition
  learnt again replaces what was learnt of it before, which covers the
  two sides of one branch. Need 10 of §5.1 asks for the rest.
- **Over and Out needed no change.** The depth of an entry already
  counts the instance bodies open.
- **A body that sent calls to more than six instances shows six
  pills and counts the rest.**

**T6, the program's view — 2026-12-10, merged at pull request #511.**

Ruled by the maintainer in session on 2026-12-10: the chunk is
approved with the rules proposed in pull request #510, and the terms
calls open and the program's view are ratified.

What landed, under `next/trace/`: a setting "the program's view"
(`isProgram` in `page/model.ts` states its rules). The recording's
form is version 3: an entry says where its part is an expression a
reader made around what was written.

What the oracle reported: this stream's tests 25 of 25, two new. A
typed program of six lines tells 1,090 things; its view is 13 trace
entries, pinned: `area(3, 4)`, `area(3, 4) = 24`, `fact(2)`, its
branches, `fact(1)`, `fact(0)`, their results, and the two effects.

What differed from the proposal, each confirmed by the maintainer in
session on 2026-12-10. The maintainer also ruled that the view is on
when a page opens; the page does so where the view shows anything:

- **The specializer's entries are shown where they are about the
  program's own text.** The proposal's table did not name them.
- **A call with no place is worded by the values it was handed**, once
  it has ended: `area(3, 4)`, where the kernel's call reads
  `area(literal(int, 3), literal(int, 4))`. The standard language
  makes the call while the program runs, and hands its arguments not
  yet evaluated.
- **An entry with no place is shown at the place of the call it was
  told within**, the nearest that has one in the program's text, and
  the page says the place is borrowed. So the call of `area` marks
  `area(3, 4)` in the text.
- **A block binding is not in the view yet**, as the proposal said:
  the kernel tells it with no place, within a call of a module. A
  binding with a place in the program's text is shown, and a test
  holds that `doubled` is not, so that the day the kernel tells the
  place the test says what changed.

**T3, bindings and results — 2026-12-10, merged at pull request #510;
built on the kernel stream's pull request #507, merged that day.**

Ruled by the maintainer in session on 2026-12-10: the four choices
below marked "ruled" stand; the page's "Calls open" holds what is
wanted; and a line no longer says its entry's kind, which the list
shows beside it. `call of f: f(3)` is `f(3)`; its result is
`f(3) = 0`; a binding is `b = 5`. A call the standard language makes
around a part keeps the function's name, `applied: print(x)`, to tell
it from the call of `print`.

What is built, under `next/trace/`: the recording's form is version 2.
Every trace entry carries the steps spent. A call carries what it was
handed. The result of a call and a binding evaluated are trace entries
of their own. Each entry says which call it was told within, a call
names its result and a result its call. The depth of an entry counts
the calls open, so Over a call lands on its result and Out of a body
lands on the call's result: the ruling of 2026-12-10 said they widen
when the kernel tells a call's end. The selected pane lists the calls
open, innermost first, each with its arguments, what it gave and its
bindings, and then the bindings of the program's top.

What the oracle reported: this stream's tests 23 of 23, with the
pinned program's recording rewritten (31 trace entries where there
were 21) and five tests new: a call tied to its result, a binding
told, a binding's owner by its place, and how far a line is set in.
The typecheck of `next/trace` is clean. All on #507's head merged
with `main`.

Measured there. A typed program of seven lines: 1,363 trace entries
(462 calls, 462 results, 60 bindings), 129 about its own text. The
case `counted`: 12,005 entries, a page of 4.5 MB.

What differed from the plan:

- **A block binding is listed under the call that first read it, not
  the call it is written in**, until the kernel tells a binding's
  place (ruled yes on 2026-12-10, for the kernel stream to build). In
  the first notation that is nearly always the same call. In the
  standard language it is a call deep in a module: `doubled` in the
  body of `area` is told inside `type_or`. The page assigns a binding
  by its place where it has one, and a hand-made recording tests it.
- **An argument is shown as it stood at the call's end** (ruled). It is handed
  as it stands, and in the standard language that is an expression
  not yet evaluated. Read again at the result it is the value.
- **A line is set in by the calls shown around it** (ruled), and not by every
  call open: a typed program reaches depth 52 inside its modules.
- **Under "only the program's own text" the calls of the modules are
  left out of the calls open** (ruled), and counted.
- **A call with no place of its own counts as the program's where the
  function called is written in the program** (ruled). In the standard
  language the call of `area` itself carries no place.

**T2, stepping as a debugger does, over a recording — 2026-12-09,
merged at pull request #497 on 2026-12-10.**

Ruled by the maintainer in session on 2026-12-10, with the merge:

| Asked | Ruling |
|---|---|
| What Over and Out mean until the kernel tells a call's end | They go by the specializations and instance bodies open, and widen when need 2 of §5.1 lands |
| Search | A filter: it keeps the trace entries whose line holds the word |
| The term marked line | Ratified: a line of the text a person marked by a click on its number; a breakpoint over a recording |
| The term depth, of a trace entry | Ratified: how many specializations and instance bodies were open when it was told |

What landed, in `next/trace/page/`: five steps, each back and on:
Entry (the fine scale), Line, Over, Out and Mark. Lines of the text
are marked by a click on their number, and Mark runs to the next entry
on one. Filters by kind, by what was evaluated ahead and by a word in
an entry's line, beside the filter of T1. After a step the page says
how many trace entries it passed and the steps spent between.

What the oracle reported: this stream's tests 19 of 19, five of them
new, holding the pinned answers of each step, of a run to a marked
line, of the filters and of the steps between two entries.
`npm run typecheck:next` clean.

On the case `counted`, with only the program's own text shown: one
step Over from an entry inside the specialization of `main` passes
1,775 trace entries and lands on its end, "ended, as written: 2000
steps, 26 instances".

What differed from the plan:

- **Over and Out go by the specializations and instance bodies open,
  and do not see calls.** The kernel does not tell a call's end: need
  2 of §5.1. In a run that specializes nothing every entry is at depth
  0, Over is the fine step and Out runs to the end. A test holds that
  this is so of the pinned program, so that the day the kernel tells
  a call's end the test says what changed.
- **The steps between two entries are exact only between entries of
  the specializer.** Only that kind carries steps: need 1. Elsewhere
  the page says "about", from the nearest entries before that carry
  them, or says nothing.
- **Search is a filter**, not a jump: it keeps the entries whose line
  holds the word, and every step then moves among them.
- **A run with no marked line ahead goes to the end**, as a debugger
  runs to the end of a program.

**T1, a recorded run on a page — 2026-12-09, merged at pull request
#493.**

What landed, all under `next/trace/`: the recording's form
(`recording.ts`, version 1), the recorder (`record.ts`), the run
(`run.ts`), the page (`page/`), the builder (`build.ts`), the command
(`show.ts`), fourteen tests (`trace.test.ts`) and a `README.md`.

What the oracle reported: `npm run typecheck:next` clean over seven
projects, `next/trace` the seventh; this stream's tests 14 of 14. The
pinned program is in Allegretto: the kernel tells 21 things of it, 17
about its own text, and the test holds each line. A program prints the
same in the same steps with the recorder and without.

Measured on the page's two first runs. The six-line program of §2 in
the standard language: 590 things, a page of 274 kB. The case
`counted` of `next/ext/standard/specialization-cases.ts`: 15,528 things
(9,042 of the specializer, 4,069 branches, 2,387 calls), 142 about the
program's own text, recorded in 6 seconds, a page of 4.6 MB that opens
in 0.2 seconds.

What differed from the plan:

- **One filter came forward from T2**: "only the program's own text".
  With 142 things of 15,528 about the program, a page without it shows
  the modules first and the program nowhere. The other filters stay in
  T2. The filter hides nothing for good: a step from a hidden thing
  goes on from where it stood, and a test holds that every thing told
  is reached at the fine scale with no filter.
- **Each snapshot is kept once, by what it reads as.** The specializer
  copies a part for each instance, so keeping a snapshot for each value
  told made the page of `counted` 27 MB. Two values that read the same
  are one snapshot.
- **A place is seven numbers** in a recording, and a source is named
  by its position in a list: nearly every thing and value has a place.
- **A part is cut from its text by line and column, not by the
  place's index.** In a module's text with a character outside ASCII
  the index of a place runs ahead of the characters: by 2 after one
  `…` in `next/ext/standard/lib/standard.alg`. The interface file says
  the index counts characters. The recorder works the index out again
  from the line and the column, and a test holds it. The finding goes
  to lane R in the pull request.
- **After the merge, by the maintainer's notes of 2026-12-09** (a
  small pull request of its own, before T2). A claim's line says what
  is claimed: an annotation's claim read as the whole function's text,
  because the standard language's reader gives an expression it makes
  the place of the function it made it for. Such an expression is now
  shown by its function and arguments, as
  `standard.conforms(write(value, t), Int)`. The page and the command
  say "trace entry" where they said "thing". The list and the selected
  pane have no titles.
- **The list is indented by the specializations and instance bodies
  open, and not by the calls open.** The kernel does not tell a call's
  end: need 2 of §5.1.
