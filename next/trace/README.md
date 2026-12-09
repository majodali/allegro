# The trace observer

A web page that shows a run of an Allegro program on the new kernel
against its text. Stream T; the plan is
`docs/plans/trace-observer.md`. What is here is its chunk T1: a
recorded run on a page.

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

## The page

A **trace entry** is one thing the kernel told while the program ran
(`Observed` of `next/kernel/interface.ts`): a branch, a call, a claim,
an effect, a refutation, or one thing the specializer did.

- **Text**, on the left: the program's text, with the part of the
  selected trace entry marked. The small number beside a line says how
  many of the trace entries shown start on it. The list above the text
  chooses another source: a module's text is there where a trace entry
  is about a part of it.
- **The trace**, in the middle: every trace entry, one line each, in
  order: its number, its kind, where its part was written, and the
  entry in words. A claim's line says what is claimed. A line is
  indented by the specializations and instance bodies open.
- **The selected trace entry**, on the right: what the kernel told of
  it, and the values it names. A value opens to its entries, its function and arguments,
  and its metadata fields. A place there shows where the value was
  written.

**Next** and **Previous** (or Right and Left, or J and K) step one
trace entry at a time. Home and End go to the first and the last.
"Only the program's own text" hides the trace entries about a module's text;
a step then passes them, and unticking the box shows them again where
the selection stands.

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

The recorder writes what the kernel tells today. Four things wait on
the kernel stream (the plan's section 5.1):

- The steps spent are told only with the kind "specializing".
- A call is told when its body is opened. Its end, and what it gave,
  are not told. So the list is not indented by the calls open.
- A call's arguments are shown as written, not as handed.
- No trace entry names a binding or its value.

Two limits are the recorder's own. A value is read three levels down
(`--depth`), and a snapshot says where the reading stopped. No more
than 200,000 trace entries are kept (`--limit`); the page says how many the
kernel told.
