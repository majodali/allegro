// A walk over a value that keeps its own stack.
//
// A walk that calls itself once for each level of a value stands on the
// host's stack, and fails where a value is nested some thousands deep. Here
// such a walk is written as a generator: where it would call itself it yields
// the walk of the part, and `walked` runs that walk and hands its answer back.
// The walks that wait are kept in a list, so the depth of a value costs
// memory and not the host's stack. The order in which parts are walked is the
// order of the yields, as it would be the order of the calls.
//
// What a walk with a stack of its own must hold. A change to a walk here or
// to one written with this file should know each:
//
// - A walk taken off the host's stack must keep what it has answered. The
//   host's stack bounds more than depth: a walk called once for each level,
//   which walks to the bottom each time, does work that grows with the square
//   of the depth, and on the host's stack it fails before that matters. Keep
//   the answer with the part (`keys`, `said`, `settled`).
// - An answer of "nothing" is kept only where it can never change. Nothing
//   for want of an answer that may yet come (a part not yet evaluated) is
//   not kept: kept, it would be wrong once the answer came.
// - A count of levels in a walk may bound something other than the host's
//   stack. Find out what before it is taken out; where it bounded a way
//   round, the kernel must hold that there is none.
// - A walk that runs at every call is written with a stack by hand, and any
//   other with `walked`. Measured: a leaf costs about 31 ns
//   through a generator and 1 ns direct; `asData` by hand takes 24 us on a
//   row of 1,000 and 138 ms on a nesting of 100,000, and 35 to 41 us and 184
//   to 200 ms written with `walked`.
// - A test at depth holds that a walk ends. It does not hold which parts the
//   walk reads or in what order: next/kernel/walks.test.ts and
//   next/ext/walks.test.ts do, each test shown to fail with its fault.

/** A walk: it yields the walks of parts, each answered with that walk's answer, and returns its own. */
export type Walk<T> = Generator<Walk<unknown>, T, unknown>;

/** Runs a walk to its end. An error a walk throws ends them all and goes out: no walk here handles one. */
export const walked = <T>(first: Walk<T>): T => {
  const waiting: Walk<unknown>[] = [];
  let now: Walk<unknown> = first;
  let answer: unknown = undefined;
  for (;;) {
    const step = now.next(answer);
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
