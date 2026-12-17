# The trace observer

A web page that shows a run of an Allegro program on the new kernel
against its text. Stream T; the plan is
`docs/plans/trace-observer.md`. What is here is its chunks T1 to T3
and T6: a recorded run on a page, stepped as a debugger steps, with
the calls open, their results and their bindings, and the program's
view.

## Use

```bash
npx tsx next/trace/show.ts f.alg                 # a file of the standard language
npx tsx next/trace/show.ts --text 'f(n) => n + 1; print(f(2))'
npx tsx next/trace/show.ts --case counted        # a test of next/ext/standard/specialization-cases.ts
npx tsx next/trace/show.ts --allegretto f.alg    # a file of Allegretto
```

The command runs the text, prints the count of trace entries, and prints
the path of one `.html` file. Open the file in a browser. It needs
nothing beside it and asks nothing of a network. `-o <file>` says where
the page goes; `--json <file>` also writes the recording alone.

## A live session

```bash
npx tsx next/trace/show.ts --live f.alg          # add --allegretto for a file of Allegretto; --port <n> to choose the port
```

The command loads the text, runs nothing, and prints an address on
this machine (`http://127.0.0.1:<port>/`). Open it. The page is the
one a recording is shown on, and the run is held by the command until
you stop it with Ctrl+C.

- **Every step forward runs the program** as far as that step goes,
  where it leaves what is already recorded: Entry, Line, Over, Out and
  Mark stop where they would land in a recording of the whole run. A
  step back, or a step forward inside what is recorded, asks nothing
  of the run: everything the page does with a recording works on the
  part of the run already done.
- **Run** (the key R) goes to the next marked line, or to the end.
  Mark a line by its number in the text. A marked line stops the run
  at any entry on it, also one the view hides: under the program's
  view a line inside a function often has none that is shown.
- **Pause** stops a long run where it next looks up: the run is
  answered in parts of 20,000 entries.
- **Where the run is paused**, in the pane on the right, lists the
  calls open where the kernel stopped, innermost first, each with
  every name it can read and the value as it stands. A value not yet
  evaluated reads as the expression written.

What a pause is not:

- **Exact.** The kernel stops at the first point it can after the
  entry, and tells some entries on the way; the page says how many.
  It does not stop inside a specialization, nor in an evaluation
  ahead of what is done: the run stops when that is over.
- **Named as the text names.** A parameter reads as the text wrote
  it, and so does a block's name. A parameter of a function that was
  built from a count, with no names, reads `p0`, `p1`.
- **Open to a question.** Under each open call is a box. An
  expression written there, one line of the program's notation, is
  evaluated in that call: it reads the call's names and the names of
  the scopes around it. Nothing is performed, and the run goes on as
  it would have. A value is shown as it stands; a name the call
  cannot read is the reader's finding.
- **Run again.** "Edit and run again", on the text's pane, opens the
  program's text to edit. Run again runs it to its end and sets that
  run beside a run of the text as it was: the entries from a few
  before the first that differs, under what the page shows, and what
  each printed. Both runs are apart from the session, which stays
  where it is.
- **Rewindable.** A step back moves the selection. It does not undo
  what the run did, and what was printed stays printed.

## The page

A **trace entry** is one thing the kernel told while the program ran
(`Observed` of `next/kernel/interface.ts`): a branch, a call, the
result of a call, a binding evaluated, a claim, an effect, a
refutation, or one thing the specializer did.

- **Text**, on the left: the program's text, with the part of the
  selected trace entry marked. The small number beside a line says how
  many of the trace entries shown start on it. The list above the text
  chooses another source: a module's text is there where a trace entry
  is about a part of it.
- **The trace**, in the middle: every trace entry, one line each, in
  order: its number, its kind, where its part was written, and the
  entry in words. The line does not repeat the kind: a call's line is
  the call as written, a result's is the call and what it gave
  (`f(3) = 0`), a binding's its name and value. A claim's line says
  what is claimed. A line is set
  in by the calls shown around it, and by the specializations and
  instance bodies open: a call hidden by a filter sets nothing in.
- **The selected trace entry**, on the right: what the kernel told of
  it, the values it names, and the calls open at it. A value opens to its entries, its function and arguments,
  and its metadata fields. A place there shows where the value was
  written.

## Calls, results and bindings

A **call** names the function called and what it was handed. Its
**result** is a trace entry of its own, at the call's end, with the
value the body gave. Each links to the other. A call refuted or cut
off on the way has no result.

A **binding** is told when its name is first read, with its value. A
binding nothing reads is never evaluated and never told.

Under the selected entry, **Calls open** lists the calls open at it,
innermost first. Each shows:

- the function, and where the call was written; click it to go to the
  call;
- each argument. An argument is handed as it stands, so one not
  evaluated yet is an expression when the call is told. Where it was
  evaluated by the call's end, the list shows that value;
- what the call gave. Where that comes after the selected entry it is
  dimmed, with a link to the result;
- the call's bindings, each with its value. One evaluated after the
  selected entry is dimmed, with a link to where it was evaluated.

**Bindings of the program's top** follow: those written in no call's
body. With "only the program's own text" ticked, the calls of the
modules are left out of the list and counted.

## Stepping

Each step has a button to go back and one to go on, and two keys.

| Step | Goes to | Keys |
|---|---|---|
| **Entry** | the next trace entry: the fine scale | Right or J; Left or K |
| **Line** | the next entry on another line of the text; back, the first entry of the line before | L; Shift+L |
| **Over** | the next entry no deeper than this one | O; Shift+O |
| **Out** | the next entry less deep than this one | U; Shift+U |
| **Mark** | the next entry on a marked line, or the end where there is none | M; Shift+M |

Home and End go to the first and the last entry shown. After a step
the page says how many trace entries the step passed, shown or not,
and the steps the evaluation spent between the two, where the kernel
told them.

**Depth** is the calls, specializations and instance bodies open. Over
a call lands on its result; Out of a call's body lands on the call's
result.

**A marked line** is a breakpoint over the recording. Click a line's
number in the text to mark it, and again to unmark it.

## What is shown

The second row hides entries. A step passes what is hidden, and
nothing is hidden for good: untick a box and the entries are back
where the selection stands.

- **The program's view** shows what the program's author wrote and
  would name, and hides the language at work. It is on when a page
  opens, where it shows anything. It shows: a call of a
  function written in the program, and its result; a branch the
  program wrote; a binding of a value written in the program; every
  effect; a claim that is not decided, and every refutation; the
  specializer's entries about the program's text. It hides: a call of
  a module's function, even on the program's text (`applied`,
  `function_of`, `conforms`); a branch the reader made around a
  statement; a binding of a function, an import or a module; a claim
  decided. A typed program of six lines tells 1,090 things, and its
  view is 13 entries.
- **Only the program's own text** hides the entries about a module's
  text. It still shows the language at work on the program's text.
- **A box for each kind** hides the entries of that kind.
- **Hide what was evaluated ahead** hides what the kernel evaluated
  ahead of what is done, where nothing was performed.
- **Find** keeps the entries whose line of words holds what is typed,
  whatever the case of its letters: a function's name, `instance 7`.

## The specialization view

Tick **the specialization view** to open a fourth pane beneath the
list. The label says how many specializations the run made. The pane
shows each as a tree:

- One line for the specialization: the function, how it ended, its
  instances and the steps it spent.
- Under it, one line for each instance: its number, the function, and
  how many facts it was made knowing. An instance stands under the
  instance whose body was open when it was made.
- A pill `→ 3 ×12` on a line says twelve calls in that body were sent
  to instance 3, made before. `→ 3 (open)` says the call went to the
  instance whose body was open: the function calls itself. Click a
  pill for the next of those calls.

Click a line to select its entry. The line of the body open at the
selected entry is marked, as you step. The pane on the right lists
the facts in force in that body at the entry: those learnt there and
not yet lapsed, with a link to the instance for those it was made
knowing. Over and Out step past
an instance's body and out of it.

With a body open, the pane on the right also offers **the body, as
written and as left**: the function's text beside what the
specializer left of it, written out in lines. In the function's own
body it shows the function a specialization made. A value not known
reads by its parameter's name; a call of an instance reads
`kernel.specialized.3(…)`, by the instance's number.

Under the program's view the tree holds only the specializations of
functions written in the program. A typed program specializes the
language's own functions; untick the program's view to see those.

## The parts

| File | Holds |
|---|---|
| `recording.ts` | the form of a recording, with its version |
| `record.ts` | the recorder: an observer of `Kernel.observe` that writes a recording |
| `run.ts` | runs a text through `runFile` of `next/ext/run.ts`, recording |
| `page/model.ts` | what the page works out of a recording, as functions with no document |
| `page/main.ts`, `page/style.css` | the page |
| `build.ts` | bundles the page and a recording into one `.html` file |
| `show.ts` | the command |
| `trace.test.ts` | the tests; `npm run test:next` runs them |

## What a recording does not hold yet

- **Which call of a body as left came of which call as written.**
  The two are shown one above the other, and nothing ties a part of
  one to a part of the other.
- **When a fact goes out of force**, in a recording made before the
  kernel told it. Of such a recording the page lists the facts learnt
  in the open body so far, and says so.

The recorder writes what the kernel tells today. Two things wait on
the kernel stream:

- **A binding carries no place**, unless it binds a function. So the
  page cannot mark a binding in the text, and the program's view does
  not show a block binding of a typed program. It lists a binding under the
  call that first read it, which may be a call deep in a module and
  not the call whose body the binding is written in. The page is
  built for the place: once the kernel tells it, a binding is listed
  under the call it is written in, and a top-level one under the
  program's top.
- **A call the standard language makes carries no place.** The page
  shows it at the place of the call around it, in italics, and words
  it by the values it was handed.
- **A parameter's first evaluation is not told.** The page reads a
  call's arguments again at its result, which gives their values for
  a call that ended.

Two limits are the recorder's own. A value is read three levels down
(`--depth`), and a snapshot says where the reading stopped. No more
than 200,000 trace entries are kept (`--limit`); the page says how many the
kernel told.
