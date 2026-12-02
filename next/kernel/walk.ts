// A walk over a value that keeps its own stack.
//
// Whose: the kernel stream (lane R). B-207 (the walks over an expression made
// iterative), chunk of docs/plans/book-pass.md section 11.
//
// A walk that calls itself once for each level of a value stands on the
// host's stack, and fails where a value is nested some thousands deep. Here
// such a walk is written as a generator: where it would call itself it yields
// the walk of the part, and `walked` runs that walk and hands its answer back.
// The walks that wait are kept in a list, so the depth of a value costs
// memory and not the host's stack. The order in which parts are walked is the
// order of the yields, as it was the order of the calls.

/** A walk: it yields the walks of parts, each answered with that walk's answer, and returns its own. */
export type Walk<T> = Generator<Walk<unknown>, T, unknown>;

/** Runs a walk to its end. An error thrown by a walk goes to the walk that waits for it, and out where none handles it. */
export const walked = <T>(first: Walk<T>): T => {
    const waiting: Walk<unknown>[] = [];
    let now: Walk<unknown> = first;
  let answer: unknown = undefined;
  let thrown: { error: unknown } | undefined;
  for (;;) {
        let step: IteratorResult<Walk<unknown>, unknown>;
    try {
      step = thrown === undefined ? now.next(answer) : now.throw(thrown.error);
      thrown = undefined;
    } catch (error) {
      const outer = waiting.pop();
      if (outer === undefined) throw error;
      now = outer;
      thrown = { error };
      continue;
    }
    if (step.done) {
      const outer = waiting.pop();
      if (outer === undefined) return step.value as T;
      now = outer;
      answer = step.value;
    } else {
      waiting.push(now);
      now = step.value;
      answer = undefined;
    }
  }
};
