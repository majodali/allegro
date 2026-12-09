// One form for a test of the specializer: the program, what is specialized, what is expected of the
// result, and what is expected of the trace.
//
// Whose: the kernel stream (lane R). Proposed in docs/records/book-pass/conforming-type.md, section 14.4.
// `specialization-case.test.ts` holds the cases written in it; `next/ext/show-trace.ts --case` prints one
// with its whole trace, for review.

import { runFile, type Ran } from "../run.js";
import { fileText, printed, tracer, type TraceLine } from "../trace.js";
import { HANDED, LANGUAGE } from "./configuration.js";

/** A test of the specializer, said in four parts. */
export interface SpecializationCase {
  readonly name: string;
  /** 1. The program, as lines of the standard language. */
  readonly program: readonly string[];
  /** 2. What is specialized: the name of a function of the program. Nothing is known at its entry but what the program's text says. */
  readonly specialized: string;
  /** The steps the specialization is given; 100,000 where not said. */
  readonly budget?: number;
  /** 3. What is expected of the result: for each call, written as the arguments, the same line printed as the function as written prints. */
  readonly calls: readonly string[];
  /**
   * 4. What is expected of the trace, where the test is of a decision: each a sentence, and what holds of the
   * things told where the sentence is true. A condition reads what was done (`TraceLine.did`) and not the words
   * a line is printed in, and says no more than the decision: ruled 2026-12-09, while the specializer and the
   * tool's output are still being changed.
   */
  readonly trace?: readonly TraceCondition[];
}

/** One thing expected of a trace. */
export interface TraceCondition {
  readonly says: string;
  readonly holds: (lines: readonly TraceLine[]) => boolean;
}

/** True of a line about a part written in the case's own text, and not in a module. */
export const own = (l: TraceLine): boolean => /^\d/.test(l.at);

/** The file a case's program is the text of: a place in it is written `line:column`. */
export const CASE_FILE = "case/main.alg";

/** What a case came to: what each call printed as written and specialized, the trace, and the counts of the specialization. */
export interface CaseRan {
  readonly text: string;
  readonly written: Ran;
  readonly made: Ran;
  readonly lines: readonly TraceLine[];
  /** The trace as text, one line for each thing done, without the steps. */
  readonly trace: readonly string[];
}

/** Runs a case twice: its calls of the function as written, and of the function specialized, listening. */
export function ranCase(c: SpecializationCase, textOf: (source: string) => string | undefined = fileText): CaseRan {
  const handed = `${HANDED}spec(f) => specialize(f, ${c.budget ?? 100_000})\nimport value\n`;
  const text = (f: string, more: readonly string[]): string => [...c.program, ...more, ...c.calls.map((a) => `print(${f}(${a}))`), ""].join("\n");
  const ran = (t: string, observer?: Parameters<typeof runFile>[6]): Ran => runFile(CASE_FILE, (f) => (f === CASE_FILE ? t : undefined), {}, undefined, LANGUAGE, handed, observer);
  const made = text("kernel_case_made", [`kernel_case_made = spec(${c.specialized})`]);
  const t = tracer((source) => (source === CASE_FILE ? made : textOf(source)), CASE_FILE);
  const [w, m] = [ran(text(c.specialized, [])), ran(made, t.observer)];
  return { text: made, written: w, made: m, lines: t.lines, trace: printed(t.lines).split("\n") };
}
