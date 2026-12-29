// The machine's evaluator.
//
// It evaluates a value in a scope by the rules at the head of
// next/kernel/machine.ts: names, structures, applications, the kernel's own
// primitives, claims and sequences. It makes the calls and the frames that
// keep its work off the host's stack. It also holds what evaluation shares:
// the entries of structures, the steps charged, what an evaluation rests on,
// and the functions being opened while evaluating ahead.

import type { Cell, PrimitiveContext, Rest } from "./interface.js";
import { KernelFault, LimitFailure, Refusal } from "./interface.js";
import { Bits, CellV, Decided, Expr, Fn, INSPECT, KernelPrim, Key, Lazy, LimitReached, NameRef, Param, Prim, Quoted, Refuted, ScopeV, Struct, Sym, Writer } from "./values.js";
import type { Account, V } from "./values.js";
import type { Ctl, Fact, Gen, MGroup, MachineState, Marks, Opened, Parts, Programs, Step, Waitable } from "./machine-state.js";
import { Call, Signal, Task, VARIANT, merge } from "./machine-state.js";
import type { Tasks } from "./machine-tasks.js";
import type { Rules } from "./machine-rules.js";
import type { Specializer } from "./machine-specializer.js";

/** Makes the evaluator of one machine, over its state record. */
export function makeEvaluation(m: MachineState) {
  const {
    kernelPrims, settled, built, moduleIds, moduleDeclares, modulesById, TRUE, FALSE, out, into, through, seen,
    bindingOf, known, hidden, knownInFull, asData, freeNames, intern, kindOf, bitsOf, symbolName, entriesOf,
    markAll, text, numberOf, bitList, partOf, sameBits, whole, packed, count64, countOf, textOf, failure, list,
    build, restored, localKey, keep, waitingAt, counted, tallyOf, tallied, supply, tie, close, capturedIn,
    substitute, heldByClaim, oneStep, sameInformation, fieldsExist, carriedBy, registered, written, ruled,
    asksRules, truthOf, describeWhole, withdrawnModules, withdrawnSites, tell, observed, aheadIs, stepsAre,
  } = m.core;
  const { instancesOf, taskOf, waitersOf, writtenOut, groupOf, PENDING, refutedFrom, heldLeft } = m;
  // The other parts of the machine, handed over by `wire` once all are made.
  let tk!: Tasks;
  let ru!: Rules;
  let sp!: Specializer;

  const NESTED = 64;
  /** The arguments a read of a field met as a set of values: a call handed one that is a conditional is carried into its branches (where a function is opened). */
  const metASet = new WeakSet<object>();
  /**
   * Notes that the values made between two counts are the program's: they were made while a value of the
   * program was worked out. It is noted for the specialization at hand and for each one around it: a value
   * of the program made while a function made is specialized is the program's still when the body around
   * reads it. Were it noted only for the one at hand, the body around would take a function in such a value for
   * one written in it. The ranges are kept apart
   * and in order: one inside another is not kept beside it.
   */
  const notedOfProgram = (p: NonNullable<typeof m.programs>, from: number, to: number): void => {
    const r = p.ranges;
    if (r.some(([a, b]) => a <= from && to <= b)) return;
    let i = r.length;
    while (i > 0 && r[i - 1][0] >= from) i--;
    let n = 0;
    while (i + n < r.length && r[i + n][1] <= to) n++;
    r.splice(i, n, [from, to]);
  };
  const ofProgram = (p: NonNullable<typeof m.programs>, v: Lazy): boolean => {
    if (v.serial < p.before) return true;
    let [lo, hi] = [0, p.ranges.length - 1];
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (v.serial < p.ranges[mid][0]) hi = mid - 1;
      else if (v.serial >= p.ranges[mid][1]) lo = mid + 1;
      else return true;
    }
    return false;
  };
  /** Whose a value is, while a function is specialized: the specialization's, where it was made in its body, or `undefined` for a value of the program. */
  const ownerOf = (p: Programs, v: Lazy): Programs | undefined => (v.serial >= p.before && !ofProgram(p, v) ? p : undefined);
  /** A part came out refuted that the whole is not refuted by. A refuted claim is in the claims' records already. */
  const found = (r: V, part: V): void => {
    if (m.reaching === undefined || !(r instanceof Refuted) || counted.has(r) || m.reaching.noted.has(r)) return;
    m.reaching.noted.add(r);
    const at = part instanceof Expr || part instanceof Fn || part instanceof Struct ? part.at : undefined;
    m.reaching.found.push({ reason: r.reason, ...(at === undefined ? {} : { at }) });
    tell(part, { kind: "refutation", reason: r.reason });
  };
  // ---- Functions that call each other in a ring, read from what is written.
  //
  // `isOpening` tells a call of the function itself only when the ring closes: when a function is met that
  // is already being opened. Until then each function of a ring is opened as if it called nothing of the
  // kind. Where nothing is known to decide a condition, in a value evaluated after the body is done, that
  // follows every way round the ring. So there the
  // ring is read beforehand, from the bodies as written: the functions a body names, and those they name.
  // A function handed over as a value and called by its parameter's name is not seen.
  const namedIn = new WeakMap<Fn, ReadonlySet<Fn>>();
  const functionsNamedIn = (f: Fn): ReadonlySet<Fn> => {
    const had = namedIn.get(f);
    if (had !== undefined) return had;
    const found = new Set<Fn>();
    namedIn.set(f, found);
    const met = new Set<V>();
    const todo: V[] = [f.body];
    while (todo.length > 0) {
      const v = todo.pop() as V;
      if (typeof v !== "object" || v === null || met.has(v)) continue;
      met.add(v);
      if (v instanceof Fn) found.add(v);
      else if (v instanceof NameRef) {
        const b = bindingOf(v);
        if (b !== undefined) todo.push((b.binding.memo ?? b.binding.value) as V);
      } else if (v instanceof Lazy) todo.push(v.value);
      else if (v instanceof Expr) todo.push(v.fn, ...v.args);
      else if (v instanceof Struct) for (const [, e] of v.entries) todo.push(e);
    }
    return found;
  };
  const ringsKnown = new WeakMap<Fn, boolean>();
  /** True where the function, as written, names itself or names a function that comes round to it. */
  const inRingOfCalls = (f: Fn): boolean => {
    const had = ringsKnown.get(f);
    if (had !== undefined) return had;
    const met = new Set<Fn>();
    const todo = [...functionsNamedIn(f)];
    let round = false;
    while (todo.length > 0 && !round) {
      const g = todo.pop() as Fn;
      if (g === f) round = true;
      else if (!met.has(g)) {
        met.add(g);
        todo.push(...functionsNamedIn(g));
      }
    }
    ringsKnown.set(f, round);
    return round;
  };
  const isOpening = (fn: Fn): boolean => {
    for (let o = m.opened; o !== undefined; o = o.up) if (o.fn === fn) return true;
    return false;
  };
  /**
   * True for a value that looking over it again would find nothing new in. Since it was last looked over no value
   * came to be known and no function was opened, and none was being opened then that is not being opened now: a call
   * left then is left now.
   */
  const lookedOver = (v: Lazy): boolean => {
    const last = m.lookedOver?.get(v);
    if (last === undefined || last.moved !== m.moved) return false;
    for (let o = last.opened; o !== undefined && o !== m.opened; o = o.up) if (!isOpening(o.fn)) return false;
    return true;
  };
  /**
   * Evaluating ahead, a call of a function being opened is left a call, and a value that rests on one is not known.
   * From here on such values are noted. Without that each that reads one would work it out again: twice as often for
   * each `x = y + y` on the way to it.
   */
  const lookOver = (): void => {
    if (m.programs === undefined && m.reaching === undefined) m.lookedOver ??= new Map();
  };
  /**
   * The conditions not decided that a call of a function being opened is measured against. Specializing, that
   * is the count there was when the function was last opened, in the same body: a call of itself met under no
   * condition more is one a run that opened the function comes to, whatever is undecided around the first call.
   * So a walk over what is known is opened turn by turn inside a branch as it is outside one. Anywhere else,
   * and in a value left unevaluated, it is none: any condition not decided leaves the call a call.
   */
  const unsureWhenOpened = (fn: Fn): number => {
    // Outside a specialization, and in a value left unevaluated, a function being opened is never opened again.
    if (m.programs === undefined || m.forcing) return -1;
    for (let o = m.opened; o !== undefined; o = o.up) if (o.fn === fn) return o.within === m.programs && o.body === m.programs.current ? o.unsure : -1;
    return -1;
  };
  /**
   * For a value put off while a function is specialized: the functions that were being opened where it was
   * written. It is evaluated among those, wherever it is first needed: an argument is needed inside the
   * function it was handed to, and a call written in the argument is not a call that function makes.
   * With them, the count of conditions not decided where it was written: evaluated under a lower count,
   * a function's call to itself in it would be opened again and not left as a call.
   */
  const openWhere = new WeakMap<Lazy, { readonly opened: Opened | undefined; readonly unsure: number }>();
  const putOff = <T extends V>(l: T): T => {
    if (l instanceof Lazy && m.programs !== undefined && m.ahead) openWhere.set(l, { opened: m.opened, unsure: m.unsure });
    return l;
  };
  /**
   * Records something the evaluation now under way rests on. Only the innermost collector
   * is written: each collector hands what it holds to the one around it when its
   * evaluation ends, so a deep evaluation does not pay for its depth at every record.
   */
  aheadIs(() => m.ahead);
  stepsAre(() => m.spent);
  /** What a call of a primitive rests on, one record for each declaration: a call notes it and makes nothing. */
  const restOfPrimitive = new WeakMap<object, Rest>();
  const rest = (r: Rest): void => {
    if (m.collectors.length > 0) m.collectors[m.collectors.length - 1].set(localKey(r), r);
  };

  const step = (): void => {
    if (m.spent >= m.budget) throw new LimitReached();
    m.spent++;
  };
  /** Charges work on bits: one step for each 64 bits handled, beyond the step of the call itself. */
  const charge = (bits: number): void => {
    const steps = Math.floor(bits / 64);
    if (steps === 0) return;
    if (m.spent + steps > m.budget) {
      m.spent = m.budget;
      throw new LimitReached();
    }
    m.spent += steps;
  };

  // ---- Sharing --------------------------------------------------------------
  //
  // "The kernel shares what an operation does not change."

  type Entry = readonly [V | null, V];
  /** The lists of entries this kernel made, and so may add to. One a host or the program's text gave is never added to. */
  const owned = new WeakSet<readonly Entry[]>();
  /** What is known of a list of entries: where each key is, and which entries are private. Brought up to date as the list grows. */
  interface Known {
    scanned: number;
    readonly byKey: Map<V, number>;
    readonly hiddenAt: number[];
  }
  const knownOf = new WeakMap<readonly Entry[], Known>();
  const viewOf = (s: Struct): { items: readonly Entry[]; length: number } => s.shared ?? { items: s.entries, length: s.entries.length };
  const scanned = (items: readonly Entry[]): Known => {
    let k = knownOf.get(items);
    if (k === undefined) knownOf.set(items, (k = { scanned: 0, byKey: new Map(), hiddenAt: [] }));
    for (; k.scanned < items.length; k.scanned++) {
      const key = items[k.scanned][0];
      if (key === null) continue;
      const name = seen(key);
      if (name instanceof Key) k.hiddenAt.push(k.scanned);
      if (!k.byKey.has(name)) k.byKey.set(name, k.scanned);
    }
    return k;
  };
  /** The place of the entry under a key among a structure's own entries, or -1. */
  const placeOfKey = (items: readonly Entry[], length: number, key: V): number => {
    const at = scanned(items).byKey.get(key);
    return at !== undefined && at < length ? at : -1;
  };
  /** The entry at a place, counting only the entries a place can reach, and how many of those there are. */
  const openEntries = (s: Struct): { count: number; at: (place: number) => Entry } => {
    const { items, length } = viewOf(s);
    const hiddenAt = scanned(items).hiddenAt;
    // No private entry among its own: a place is a position in the list.
    if (hiddenAt.length === 0 || hiddenAt[0] >= length) return { count: length, at: (place) => items[place] };
    const open = items.slice(0, length).filter(([k]) => !hidden(k));
    return { count: open.length, at: (place) => open[place] };
  };
  /**
   * The charge for laying out a value joined in an evaluation. The evaluation running
   * when the bytes are read pays. With none running, a host is reading a result: the
   * evaluation that made the value pays, and where its budget does not cover the work the
   * read fails and that evaluation is over.
   */
  const layingOut = new WeakMap<Account, (bits: number) => void>();
  const laidOutFor = (maker: Account): ((bits: number) => void) => {
    let f = layingOut.get(maker);
    if (f === undefined)
      layingOut.set(
        maker,
        (f = (bits) => {
          if (m.evaluating) return charge(bits);
          const steps = Math.floor(bits / 64);
          if (steps > maker.left) {
            const left = maker.left;
            maker.left = 0;
            maker.dead = true;
            throw new LimitFailure(bits, left);
          }
          maker.left -= steps;
        }),
      );
    return f;
  };

  const context: PrimitiveContext = {
    bits: (bytes, bitLength) => out(new Bits(bytes, bitLength ?? bytes.length * 8)),
    symbol: (fqn) => out(new Quoted(intern(fqn))),
    structure: (entries) => out(asData(new Struct(entries.map(([k, e]) => [k === null ? null : into(k, "a key"), into(e, "an entry")] as const)), "a structure a primitive builds")),
    kind: (v) => kindOf(into(v, "the value")),
    bitsOf: (v) => bitsOf(into(v, "the value")),
    symbolName: (v) => symbolName(into(v, "the value")),
    entriesOf: (v) => entriesOf(into(v, "the value"), true),
    cell: () => out(new CellV(m.running)) as Cell,
  };

  // ---- Frames ---------------------------------------------------------------
  //
  // Evaluating gives a value at once, or a call: something still to be run. `run` keeps
  // the calls that wait for one another in a stack of its own, so nothing here uses the
  // host's stack in proportion to the program.

  const CLAIM = kernelPrims.get("claim");
  const ASSUME = kernelPrims.get("assume");
  /** The marks a result takes from what was evaluated: what `keep` would give it. */
  const marksOf = (v: V): Marks | undefined => {
    if (v instanceof Expr) {
      const site = v.site ?? (v.fn === CLAIM || v.fn === ASSUME ? v : undefined);
      const group = groupOf.get(v);
      return v.owner === undefined && site === undefined && group === undefined && v.at === undefined ? undefined : { owner: v.owner, site, group, at: v.at };
    }
    if (v instanceof Struct || v instanceof Fn) return v.owner === undefined && v.at === undefined ? undefined : { owner: v.owner, site: undefined, group: undefined, at: v.at };
    return undefined;
  };

  /** What is to be done with a value once it is known. With the value at hand it is done at once. */
  const after = (s: Step, k: (x: V) => Step): Step => (s instanceof Call ? new Call(afterGen(s, k), undefined) : k(s));
  const afterGen = function* (s: Call, k: (x: V) => Step): Gen {
    return k(yield s);
  };
  /** A call run from `run` itself, not from where it was made: what keeps a long chain of calls off the host's stack. */
  const bounce = (thunk: () => Step): Call => new Call(undefined, thunk);
  /** A frame whose whole life is one evaluation: what is bound to its call is in force for all of it. */
  const passGen = function* (make: () => Step): Gen {
    const s = make();
    return s instanceof Call ? yield s : s;
  };
  const framed = (gen: Gen, ctl: Ctl | undefined): Call => {
    const c = new Call(gen, undefined);
    c.ctl = ctl;
    return c;
  };
  const hooked = (make: (ctl: Ctl) => Gen): Call => {
    const ctl: Ctl = {};
    return framed(make(ctl), ctl);
  };
  const waitFor = (w: Waitable): Call => {
    const c = new Call(undefined, undefined);
    c.wait = w;
    return c;
  };
  /** Evaluates under a fresh collector, and hands on the value with what the evaluation rested on. */
  const collectingGen = function* (make: () => Step, k: (value: V, rests: Rest[]) => Step): Gen {
    const mine = new Map<string, Rest>();
    const c = framed(passGen(make), { pass: true });
    c.collector = mine;
    const value: V = yield c;
    return k(value, [...mine.values()]);
  };

  /**
   * What a value still waits for that will come: an unfilled cell, or a value a task is
   * working out. A parameter left unknown is not that: no answer comes for it, and what
   * needs it is left as an expression.
   */
  const awaited = (x: V): CellV | Lazy | undefined => {
    for (;;) {
      if (x instanceof CellV) {
        if (!x.filled) return x;
        x = x.value as V;
      } else if (x instanceof Lazy) {
        if (!x.done && x.busy) return taskOf.has(x) ? x : undefined;
        x = x.value;
      } else return undefined;
    }
  };
  /** True for a handle that waits for something that will come, or stands for more than it did when it was last evaluated. */
  const behind = (x: V): boolean => {
    if (x instanceof CellV) return true;
    if (!(x instanceof Lazy) || x.done) return false;
    if (x.busy) return taskOf.has(x);
    const inner = x.value;
    return inner instanceof CellV || (inner instanceof Lazy && (inner.done || behind(inner)));
  };
  /** Waits until a value no longer waits for anything that will come, evaluating it again each time something came. */
  const needGen = function* (x: V, scope: ScopeV, one: (a: V, scope: ScopeV) => Step): Gen {
    for (;;) {
      const w = awaited(x);
      if (w === undefined) return x;
      yield waitFor(w);
      const s = one(x, scope);
      x = s instanceof Call ? yield s : s;
    }
  };
  const ALSO = kernelPrims.get("also");
  /**
   * Whether evaluating `v` evaluates `f` on every path: `v` is `f`, or an application that needs an argument
   * that does, or a choice whose condition does or whose branches both do. Then `also(f, v)` is `v`: no
   * refutation is lost. Where `f` and another part of `v` would both be refuted, the one come to first may be
   * the other (ruled by the maintainer on 2026-12-29: `docs/plans/refutations-kept.md` §3).
   */
  const evaluatesSurely = (v: V, f: V, depth: number): boolean => {
    const x = ru.leftOf(v) ?? v;
    if (sameNeed(x, f)) return true;
    if (!(x instanceof Expr) || depth > 12) return false;
    const head = ru.leftOf(x.fn);
    if (head instanceof KernelPrim && head.name === "if" && x.args.length === 3) return evaluatesSurely(x.args[0], f, depth + 1) || (evaluatesSurely(x.args[1], f, depth + 1) && evaluatesSurely(x.args[2], f, depth + 1));
    if (head instanceof KernelPrim && (head.name === "also" || head.name === "then")) return x.args.some((a) => evaluatesSurely(a, f, depth + 1));
    if (head instanceof Writer) return evaluatesSurely(x.args[0], f, depth + 1);
    if ((head instanceof KernelPrim && NEEDS_ALL.has(head.name)) || head instanceof Prim) return x.args.some((a) => evaluatesSurely(a, f, depth + 1));
    return false;
  };
  // The kernel's operations that need every argument they are given.
  const NEEDS_ALL = new Set(["get", "same", "kind", "count", "key"]);
  /** Adds to `into` each thing evaluating `v` evaluates, where `v` is those things given one after another (`also`). A known value is none. */
  const neededIn = (v: V, into: V[], depth: number): void => {
    const x = ru.leftOf(v) ?? v;
    if (x instanceof Expr && ru.leftOf(x.fn) === ALSO && x.args.length === 2 && depth < 32) {
      neededIn(x.args[0], into, depth + 1);
      neededIn(x.args[1], into, depth + 1);
    } else if (!(known(x) && !(x instanceof Refuted)) && !into.some((y) => sameNeed(x, y))) into.push(x);
  };
  /** Whether two things evaluated are one: the same thing, or two expressions the specializer knows to be the same expression. */
  const sameNeed = (a: V, b: V): boolean => {
    if (a === b) return true;
    const p = m.programs;
    if (p === undefined || !(a instanceof Expr) || !(b instanceof Expr)) return false;
    const key = ru.keyOf(p, a);
    return key !== undefined && key === ru.keyOf(p, b);
  };
  /**
   * `r` given after `first` is evaluated. What is evaluated before `r` is written flat, each thing once, in the
   * order it is first evaluated; and none is written that `r` itself evaluates on every path (`evaluatesSurely`).
   */
  const givenAfter = (first: V, r: V): V => {
    const before: V[] = [];
    neededIn(first, before, 0);
    const added = before.length;
    let base = r;
    const chain: V[] = [];
    for (let e = ru.leftOf(base), depth = 0; e instanceof Expr && ru.leftOf(e.fn) === ALSO && e.args.length === 2 && depth < 32; e = ru.leftOf(base), depth++) {
      neededIn(e.args[0], chain, 0);
      base = e.args[1];
    }
    const all = [...before, ...chain.filter((x) => !before.some((y) => sameNeed(x, y)))];
    for (let i = all.length - 1; i >= 0; i--) if (evaluatesSurely(base, all[i], 0)) all.splice(i, 1);
    // Nothing new before it, and nothing taken away: `r` as it is.
    if (all.length === chain.length && all.every((x, i) => x === chain[i]) && added <= chain.length && chainIsFlat(r, chain.length)) return r;
    return all.reduceRight((rest, x) => new Expr(ALSO as V, [x, rest]), base);
  };
  /** Whether `r` is `n` things, none of them an `also`, given one after another before its value. */
  const chainIsFlat = (r: V, n: number): boolean => {
    let [x, count] = [ru.leftOf(r), 0];
    while (x instanceof Expr && ru.leftOf(x.fn) === ALSO && x.args.length === 2) {
      const f = ru.leftOf(x.args[0]);
      if (f instanceof Expr && ru.leftOf(f.fn) === ALSO) return false;
      count++;
      x = ru.leftOf(x.args[1]);
    }
    return count === n;
  };
  /**
   * While a function is specialized, a value that is `also(first, value)` with the value known: the two. Where
   * such a value is needed, the value is used as known and what comes of using it is given after the first. The
   * first is evaluated where the value was needed, as in the function as written, so a refutation in it is kept.
   */
  const alsoKnown = (x: V): { readonly first: V; readonly value: V } | undefined => {
    if (m.programs === undefined) return undefined;
    const e = ru.leftOf(x);
    if (!(e instanceof Expr) || ru.leftOf(e.fn) !== ALSO || e.args.length !== 2) return undefined;
    // A value: bits, a symbol, a structure, a function. A structure is one whatever is known of its entries.
    const y = seen(e.args[1]);
    if (!(y instanceof Expr || y instanceof Lazy || y instanceof Param || y instanceof NameRef || y instanceof Refuted || y instanceof CellV)) return { first: e.args[0], value: e.args[1] };
    // A value given after one thing, itself given after another: the value, after both. The same thing twice is needed once.
    const inner = alsoKnown(e.args[1]);
    if (inner === undefined) return undefined;
    return { first: givenAfter(e.args[0], inner.first), value: inner.value };
  };
  const afterFirst = (first: V, s: Step): Step => after(s, (r) => (r instanceof Refuted ? r : givenAfter(first, r)));
  /** What is to be done with a value that is needed. Ahead of what is done nothing waits. */
  /**
   * `x` where it is `also(first, value)` and the value is not yet evaluated: the same with the value evaluated.
   * It is asked where `x` is needed, and what needs `also(first, value)` needs the value.
   */
  const withValue = (x: V, scope: ScopeV): Step => {
    if (m.programs === undefined) return x;
    const e = ru.leftOf(x);
    if (!(e instanceof Expr) || ru.leftOf(e.fn) !== ALSO || e.args.length !== 2 || !(e.args[1] instanceof Lazy) || ru.leftOf(e.args[1]) !== undefined || e.args[1].busy) return x;
    return after(needStep(evaluate(e.args[1], scope), scope), (r) => (r instanceof Refuted ? r : after(withValue(r, scope), (inner) => (inner instanceof Refuted ? inner : givenAfter(e.args[0], inner)))));
  };
  const needed = (s: Step, scope: ScopeV, k: (x: V) => Step): Step =>
    after(s, (x0) => {
      const use = (x: V): Step => {
        const through = alsoKnown(x);
        if (through !== undefined) return afterFirst(through.first, k(through.value));
        return m.ahead || awaited(x) === undefined ? k(x) : after(framed(needGen(x, scope, evaluate), { pass: true }), k);
      };
      const valued = withValue(x0, scope);
      return valued === x0 ? use(x0) : after(valued, use);
    });
  /** The value of an evaluation, once it waits for nothing that will come. */
  const needStep = (s: Step, scope: ScopeV): Step =>
    s instanceof Call ? framed(needFromGen(s, scope), { pass: true }) : m.ahead || awaited(s) === undefined ? s : framed(needGen(s, scope, evaluate), { pass: true });
  const needFromGen = function* (s: Call, scope: ScopeV): Gen {
    let x: V = yield s;
    for (;;) {
      const w = m.ahead ? undefined : awaited(x);
      if (w === undefined) return x;
      yield waitFor(w);
      const again = evaluate(x, scope);
      x = again instanceof Call ? yield again : again;
    }
  };
  /** A task that waits for a value in hand, and the value that stands for the task's. */
  const spawn = (x: V, scope: ScopeV): Lazy => {
    const slot = new Lazy(PENDING, scope);
    slot.busy = true;
    const t = new Task(slot, true, m.account);
    const gen = needGen(x, scope, evaluate);
    const w = gen.next(undefined as never).value as Call;
    t.frames = [{ gen, marks: undefined, collector: undefined, group: undefined, capped: false, cap: 0, saved: 0, remaining: 0, ctl: { pass: true } }];
    t.inherited = [...m.groups];
    t.on = w.wait as Waitable;
    tk.register(t);
    return slot;
  };
  /** True where a task's value will be a claim's: the claim waits. */
  const claimWaits = (t: Task | undefined): boolean => {
    let from = 0;
    while (t !== undefined) {
      for (let i = from; i < t.frames.length; i++) {
        const f = t.frames[i];
        if (f.marks?.site !== undefined) return true;
        if (f.ctl?.pass !== true) return false;
      }
      // It only hands on a value another task is working out.
      const l = t.on;
      t = l instanceof Lazy ? taskOf.get(l) : undefined;
      from = t === undefined || t.slot === l ? 0 : Math.max(0, t.frames.findIndex((f) => f.ctl?.lazy === l));
    }
    return false;
  };
  /**
   * Evaluates ahead of what is done, at once: no effect is performed, and nothing waits.
   * The cells it meets are noted for the frame that holds what was evaluated.
   */
  const aheadOf = (e: V, scope: ScopeV, ctl: Ctl): V => {
    const [before, seenBefore, lookedBefore] = [m.ahead, m.seenAhead, m.lookedOver];
    m.ahead = true;
    lookOver();
    const met = (m.seenAhead = new Set<CellV>());
    const waitingBefore = new Map(waitingAt);
    try {
      return tk.run(evaluate(e, scope));
    } finally {
      m.ahead = before;
      m.seenAhead = seenBefore;
      m.lookedOver = lookedBefore;
      ctl.cells = [...met];
      // A claim in what is held waits, and is counted so. The count is taken back when
      // what is held is evaluated in earnest, where the claim is counted as it comes out.
      const held = new Map<Expr, number>();
      for (const [site, n] of waitingAt) if (n > (waitingBefore.get(site) ?? 0)) held.set(site, n - (waitingBefore.get(site) ?? 0));
      ctl.heldWaits = held;
    }
  };
  /** What a frame held is evaluated in earnest, or given up: its claims no longer wait as held. */
  const unheld = (ctl: Ctl): void => {
    for (const [site, n] of ctl.heldWaits ?? []) waitingAt.set(site, Math.max(0, (waitingAt.get(site) ?? 0) - n));
    ctl.heldWaits = undefined;
  };

  /**
   * Each of some values in turn. They are started in order and none waits for one before
   * it: where one comes to wait, the next is started all the same. Then every one is
   * needed. A refutation ends it.
   */
  const each = (items: readonly V[], scope: ScopeV, one: (a: V, scope: ScopeV) => Step, given: (args: V[]) => Step): Step => {
    // An argument that is `also(first, value)` with the value known is used as the value: see `alsoKnown`.
    const k = (found: V[]): Step => {
      if (m.programs === undefined) return given(found);
      // Each is needed, so one that is `also(first, value)` has its value evaluated: see `withValue`.
      const valued = (i: number, args: V[]): Step => (i === args.length ? known_(args) : after(withValue(args[i], scope), (a) => (a instanceof Refuted ? a : a === args[i] ? valued(i + 1, args) : valued(i + 1, args.map((x, j) => (j === i ? a : x))))));
      return valued(0, found);
    };
    const known_ = (args: V[]): Step => {
      const firsts: V[] = [];
      const used = args.map((a) => {
        const through = alsoKnown(a);
        if (through === undefined) return a;
        firsts.push(through.first);
        return through.value;
      });
      return firsts.reduceRight((s: Step, first) => afterFirst(first, s), given(firsts.length === 0 ? args : used));
    };
    const args: V[] = [];
    for (let i = 0; i < items.length; i++) {
      const s = one(items[i], scope);
      if (s instanceof Call) {
        const ctl: Ctl = { boundary: true, scope };
        return framed(eachGen(items, i, s, args, scope, one, k, ctl), ctl);
      }
      if (s instanceof Refuted) return s;
      args.push(s);
    }
    return all(args, scope, one, k);
  };
  const eachGen = function* (items: readonly V[], i: number, s: Step, args: V[], scope: ScopeV, one: (a: V, scope: ScopeV) => Step, k: (args: V[]) => Step, ctl: Ctl): Gen {
    try {
      for (;;) {
        // With nothing left to start after it, the last is simply needed: where it waits, this waits.
        if (i === items.length - 1) {
          ctl.boundary = false;
          ctl.watch = ctl.holds;
        }
        const r: V = s instanceof Call ? yield s : s;
        if (r instanceof Refuted) return r;
        args.push(r);
        if (++i >= items.length) break;
        s = one(items[i], scope);
      }
    } catch (e) {
      if (e instanceof Signal) return e.value;
      throw e;
    }
    // The values tasks are working out pass to the frame that needs them all.
    const holds = ctl.holds;
    ctl.boundary = false;
    ctl.holds = ctl.watch = undefined;
    return all(args, scope, one, k, holds);
  };
  const all = (args: V[], scope: ScopeV, one: (a: V, scope: ScopeV) => Step, k: (args: V[]) => Step, holds?: Lazy[]): Step => {
    if (m.ahead || !args.some(behind)) return k(args);
    const ctl: Ctl = { holds };
    return framed(allGen(args, scope, one, k, ctl), ctl);
  };
  /** Every one of some values is needed. One that comes out refuted while another is waited for refutes the whole at once. */
  const allGen = function* (args: V[], scope: ScopeV, one: (a: V, scope: ScopeV) => Step, k: (args: V[]) => Step, ctl: Ctl): Gen {
    ctl.watch = ctl.holds;
    ctl.cells = args.map(awaited).filter((w): w is CellV => w instanceof CellV);
    try {
      for (let i = 0; i < args.length; i++) {
        let a = args[i];
        if (!behind(a)) continue;
        for (;;) {
          const w = awaited(a);
          if (w !== undefined) yield waitFor(w);
          const s = one(a, scope);
          a = s instanceof Call ? yield s : s;
          if (awaited(a) === undefined) break;
        }
        if (a instanceof Refuted) return a;
        args[i] = a;
      }
    } catch (e) {
      if (e instanceof Signal) return e.value;
      throw e;
    }
    ctl.watch = ctl.holds = ctl.cells = undefined;
    return k(args);
  };

  // ---- Evaluation ---------------------------------------------------------
  //
  // The rules are those at the head of this file.

  /** What an evaluation leaves in place of a part is that part's writer's: a residual keeps its mark. */
  /** The scope a value keeps once it is known: it no longer needs the one it was written in, nor what that scope holds. */
  const NO_SCOPE = new ScopeV(undefined);
  const evaluate = (v: V, scope: ScopeV): Step => {
    if (v instanceof Expr && observed()) [m.nowPart, m.nowScope] = [v, scope];
    // A parameter of the call being evaluated is what the call was given.
    if (v instanceof Param) v = scope.params?.get(v) ?? v;
    // Ahead of a run, and specializing, what is evaluated is looked into as well: it has the arguments put in first.
    else if (scope.params !== undefined && (m.ahead || m.programs !== undefined) && (v instanceof Expr || v instanceof Struct)) v = substitute(v, scope.params, new Map());
    // A structure already built is not built again: it is read as it stands, so the arguments are put into it.
    else if (scope.params !== undefined && v instanceof Struct && built.has(v)) v = substitute(v, scope.params, new Map());
    if (m.nesting >= NESTED && v instanceof Expr) return bounce(() => evaluate(v, scope));
    if (++m.nesting + m.standing > m.deepest) m.deepest = m.standing + m.nesting;
    try {
      const r = evaluated(v, scope);
      if (r instanceof Call) {
        r.marks = merge(r.marks, marksOf(v));
        return r;
      }
      return keep(v, r);
    } finally {
      m.nesting--;
    }
  };
  const evaluated = (v: V, scope: ScopeV): Step => {
    if (v instanceof Sym) return evaluate(new NameRef(scope, v), scope);
    if (v instanceof NameRef) {
      const found = bindingOf(v);
      if (found === undefined) return new Refuted(`the name ${v.sym.fqn} is bound by no block around it`, undefined);
      if (found.binding.memo !== undefined) {
        found.binding.rests.forEach(rest);
        return found.binding.memo;
      }
      // While a function is specialized, a value known only by what a branch knows is not
      // remembered on the binding: the binding is read from other branches too.
      const used = new Set<Fact>();
      const p = m.programs;
      return new Call(
        collectingGen(
          () => {
            p?.using.push(used);
            // A function bound by a name of the program is the program's: it was not made here.
            if (p === undefined || !(found.binding.value instanceof Fn)) return evaluate(found.binding.value, found.scope);
            if (madeHere(p, found.scope)) return evaluate(found.binding.value, found.scope);
            p.within++;
            try {
              return evaluate(found.binding.value, found.scope);
            } finally {
              p.within--;
            }
          },
          (r, rests) => {
            if (p !== undefined) p.using.splice(p.using.lastIndexOf(used), 1);
            rests.forEach(rest);
            if (known(r) && used.size === 0) {
              if (m.scratch !== undefined) {
                const [b, wasMemo, wasRests] = [found.binding, found.binding.memo, found.binding.rests];
                m.scratch.undo.push(() => {
                  [b.memo, b.rests] = [wasMemo, wasRests];
                });
              }
              found.binding.memo = r;
              found.binding.rests = rests;
            }
            // Told where the binding was evaluated: a name read again, its value remembered, is not told again.
            if (observed() && !(r instanceof Refuted)) tell(found.binding.value as V, { kind: "bound", name: v.sym.fqn, value: out(r) });
            return r;
          },
        ),
        undefined,
      );
    }
    if (v instanceof CellV) {
      if (!v.filled) {
        m.seenAhead?.add(v);
        return v;
      }
      if (v.source !== undefined) rest(v.source);
      return v.value as V;
    }
    if (v instanceof Fn) {
      const made = close(v, scope);
      m.reaching?.fns.push(made);
      // A function written in a body that is being specialized holds an argument or an unknown
      // of that body. A function of the program holds neither. (One that reads the body only
      // through the names of a block evaluated there is met when the function is put together.)
      if (m.programs === undefined || m.programs.within !== 0) return made;
      if (sp.isWrittenInstance(v)) return made;
      if (sp.captures(v, [])) m.programs.anew.add(made);
      // A function made is not specialized where it is made:
      // it stays as written. Where a call of it is met
      // in the specialization, the call is opened there or goes to an instance, knowing all the body knows.
      return made;
    }
    if (v instanceof Lazy) {
      if (v.done) {
        v.rests.forEach(rest);
        return v.value;
      }
      // A value that needs itself has no value: `n = n + 1`, read, would never end.
      // Unless a task that waits is working it out: then it is that task's to give, and still waits.
      if (v.busy) return taskOf.has(v) ? v : new Refuted("a value that needs itself to be known", undefined);
      if (m.finals?.has(v)) {
        // What is left of it may be something a branch around this use knows the value of.
        const told = ru.consulted(v);
        return told;
      }
      // An answer kept with the facts it used serves where those facts hold.
      const answers = m.programs?.answers.get(v);
      if (m.programs !== undefined && answers !== undefined) {
        const p = m.programs;
        const fit = answers.find((a) => a.facts.every((f) => ru.holds(p, f)));
        if (fit !== undefined) {
          for (const used of p.using) fit.facts.forEach((f) => used.add(f));
          return fit.value.done ? fit.value.value : fit.value;
        }
      }
      if (lookedOver(v)) {
        v.rests.forEach(rest);
        return v;
      }
      return framed(lazyGen(v), { lazy: v, pass: true });
    }
    if (v instanceof Struct) {
      // A structure does not need its entries. Each is kept as written, tied to this scope,
      // and is evaluated when something reads it, at most once.
      if (settled.has(v) || built.has(v)) return v;
      const r = new Struct(v.entries.map(([k, e]) => [k, later(e, scope, "entry")] as const));
      built.add(r);
      writtenOut.add(r);
      if (m.programs !== undefined && m.programs.within === 0) m.programs.anew.add(r);
      return r;
    }
    if (!(v instanceof Expr)) {
      // An outcome written in a body is what a specialization left of a claim it decided. What it
      // rests on is what the answer rests on, as where the claim itself was evaluated.
      if (v instanceof Decided) v.rests.forEach(rest);
      return v; // bits, a parameter, a primitive, a quotation, an outcome, a refutation
    }

    const stored = restored.get(v);
    if (stored !== undefined) {
      stored.forEach(rest);
      return tallied(v, new Decided(TRUE, stored), []);
    }
    step();
    return needed(evaluate(v.fn, scope), scope, (fn) => {
      const s = applied(v, fn, scope);
      // While a function is specialized, what a primitive works out is a value made anew. What `get` gives is a part.
      const p = m.programs;
      if (p === undefined) return s;
      // What is left of an application may be something a branch around it knows the value of.
      const told = after(p.facts.length === 0 && p.asking.length === 0 ? s : after(s, (r) => (r instanceof Expr ? ru.consulted(r) : r)), (r) => (r instanceof Expr ? after(ru.carriedIn(r, fn, scope), (c) => (c instanceof Expr ? ru.joinedAs(c, scope) : c)) : r));
      if (p.within > 0 || !(fn instanceof Prim || (fn instanceof KernelPrim && ANEW.has(fn.name)))) return told;
      return after(told, (r) => {
        if (r instanceof Bits || r instanceof Struct) p.anew.add(r);
        return r;
      });
    });
  };
  /**
   * The facts in force where a value was made, while a function is specialized. A value made in a branch, or
   * after a claim, is part of what that branch or what follows that claim comes to, and is reached only where
   * those facts hold. So what is left of it may rest on them and still be the one thing a run works out.
   */
  const madeKnowing = new WeakMap<Lazy, readonly Fact[]>();
  const refutedAs = (r: V, written: V, scope: ScopeV): void => {
    if (r instanceof Refuted && !refutedFrom.has(r)) refutedFrom.set(r, tie(written, scope, new Map()));
  };
  const lazyGen = function* (v: Lazy): Gen {
    v.busy = true;
    const movedBefore = m.moved;
    const mine = new Map<string, Rest>();
    let r: V;
    // A value of the program, worked out while a function is specialized: what is made meanwhile is the program's.
    const p = m.programs;
    const outermost = p !== undefined && p.within === 0 && ofProgram(p, v);
    const from = Lazy.made;
    if (p !== undefined && (outermost || p.within > 0)) p.within++;
    // It is worked out as it would have been before the specialization began: the conditions
    // not decided around the place that first needs it are none of its own. Counted in, they
    // would leave a call it makes to a function being opened as a call, and the value would not be known.
    const unsureAround = m.unsure;
    if (outermost) m.unsure = 0;
    const counted = p !== undefined && p.within > 0;
    // The facts this evaluation uses are noted: its answer is kept with them.
    const used = new Set<Fact>();
    const [written, untied] = [v.written, v.untied];
    p?.using.push(used);
    const where = p !== undefined ? openWhere.get(v) : undefined;
    const wasOpened = m.opened;
    if (where !== undefined) m.opened = where.opened;
    if (where !== undefined && !outermost) m.unsure = Math.max(m.unsure, where.unsure);
    try {
      const c = framed(passGen(() => evaluate(v.written, v.scope)), { pass: true });
      c.collector = mine;
      r = yield c;
    } finally {
      m.opened = wasOpened;
      v.busy = false;
      if (counted) p.within--;
      if (outermost || where !== undefined) m.unsure = unsureAround;
      if (outermost && Lazy.made > from) notedOfProgram(p, from, Lazy.made);
      if (p !== undefined) p.using.splice(p.using.lastIndexOf(used), 1);
    }
    const born = madeKnowing.get(v);
    if (p !== undefined && used.size > 0 && !(born !== undefined && [...used].every((f) => born.includes(f)))) {
      // The answer rests on what a branch knows. The value stays as it was written, for a use
      // where that is not known.
      v.value = written;
      v.untied = untied;
      if (r instanceof Refuted || known(r)) {
        // Known, it costs a run nothing: it is kept beside the value, a value of its own, with the facts it used.
        const answer = new Lazy(r, v.scope);
        answer.done = true;
        p.answers.set(v, [...(p.answers.get(v) ?? []), { facts: [...used], value: answer }]);
        return r;
      }
      // Still not known, it would be one more thing for a run to work out beside the value
      // itself, where a use outside the branch needs that too: a run would do the work
      // twice. So the value is evaluated as it is anywhere, once, knowing nothing of the branch.
      const wasFacts = p.facts;
      p.facts = [];
      v.busy = true;
      try {
        const c = framed(passGen(() => evaluate(v.written, v.scope)), { pass: true });
        c.collector = mine;
        r = yield c;
      } finally {
        v.busy = false;
        p.facts = wasFacts;
      }
    }
    const rests = [...mine.values()];
    rests.forEach(rest);
    if (m.scratch !== undefined && v.serial < m.scratch.from) {
      const [wasRests, wasScope] = [v.rests, v.scope];
      m.scratch.undo.push(() => {
        [v.value, v.rests, v.scope, v.done] = [written, wasRests, wasScope, false];
        m.finals?.delete(v);
      });
    }
    v.rests = [...v.rests, ...rests];
    v.value = r;
    if (r instanceof Refuted && p !== undefined && !counted) refutedAs(r, written, v.scope);
    if (r instanceof Refuted || known(r)) {
      v.done = true;
      m.moved++;
      // In a run, a value that is known lets go of the scope of the call it was written in: a loop of a
      // million turns would otherwise keep a million scopes, each held by the argument of the next.
      if (p === undefined && !m.ahead && v.scope.params !== undefined) v.scope = NO_SCOPE;
    }
    else {
      m.finals?.add(v);
      m.lookedOver?.set(v, { opened: m.opened, moved: movedBefore });
    }
    // What waited for this value in other tasks goes on.
    if (waitersOf.has(v)) tk.woke(v, r);
    return v.done ? r : v; // Not done, it still waits. It stays one thing, so whatever is left in it is done once.
  };

  /** An application, once what is applied is known. */
  const applied = (v: Expr, fn: V, scope: ScopeV): Step => {
    if (fn instanceof Refuted) return fn;

    if (fn instanceof KernelPrim) {
      if (v.args.length !== fn.arity) return new Refuted(`"${fn.name}" takes ${fn.arity} argument(s) and was given ${v.args.length}`, undefined);
      // A field's writer: the value given, carrying the field. The value is needed; what the field holds is kept as it is.
      if (fn instanceof Writer)
        return after(evaluate(v.args[0], scope), (value) => {
          if (value instanceof Refuted) return value;
          if (known(value)) return written(fn, value, later(v.args[1], scope));
          // A value given after another is written on as the value, and what is written is given after the other: see `alsoKnown`.
          // What is written is evaluated now, as it is on a value not known: left for later, nothing could be read of it here.
          const through = alsoKnown(value);
          if (through !== undefined && known(through.value)) return after(evaluate(v.args[1], scope), (held) => (held instanceof Refuted ? held : givenAfter(through.first, written(fn, through.value, held))));
          return m.programs !== undefined ? after(evaluate(v.args[1], scope), (held) => new Expr(fn, [value, held])) : new Expr(fn, [value, later(v.args[1], scope)]);
        });
      if (fn.name === "carried") {
        // The value and the field's name are needed. What is given where the field is not carried is evaluated only then.
        return each([v.args[0], v.args[1]], scope, evaluate, ([value, name]) => {
          // While a function is specialized, a value not known that a writer of this field was applied to
          // carries what the writer wrote: it is known in that field, whatever the value comes to.
          if (m.programs !== undefined && known(name)) {
            // Or a field fact is in force of it: an argument that carried the field where the instance now evaluated
            // was called. Either way the one place says, and what it says is evaluated: a writer's is as written.
            const field = seen(name);
            const said = field instanceof Sym ? ru.asked(m.programs, { of: value, field }) : undefined;
            // The value read is needed as written, and here it is not evaluated: the answer is given after it.
            if (said !== undefined) return known(value) ? evaluate(said.value, scope) : afterFirst(value, evaluate(said.value, scope));
            // The field is one of a set of values, and which is not known here: the value handed over is noted,
            // so that the call it was handed to is carried into the branches that tell the values apart.
            if (field instanceof Sym && m.programs.within === 0 && typeof v.args[0] === "object" && v.args[0] !== null && (ru.possible(m.programs, value, field)?.length ?? 0) > 1) metASet.add(v.args[0]);
          }
          // What is left names what is given where the field is not carried. While a function is specialized that is
          // evaluated now, ahead: left unevaluated, two readings of one field of one value would not be seen to be one.
          if ((!known(value) || !known(name)) && m.programs !== undefined) return after(evaluate(v.args[2], scope), (otherwise) => new Expr(fn, [value, name, otherwise]));
          if (!known(value) || !known(name)) return new Expr(fn, [value, name, later(v.args[2], scope)]);
          const field = seen(name);
          if (!(field instanceof Sym)) return new Refuted("a field is named by a symbol", name);
          return evaluate(carriedBy(value)?.get(field) ?? v.args[2], scope);
        });
      }
      // An assumption a configuration has withdrawn is not taken on trust: it is a claim.
      const withdrawn = fn.name === "assume" && (withdrawnSites.has(v.site ?? v) || withdrawnModules.has(v.owner?.module ?? ""));
      if (fn.name === "claim" || withdrawn) return hooked((ctl) => claimGen(v, fn, scope, ctl));
      if (fn.name === "assume") {
        // The claim is not evaluated. The record says who assumed it, the module whose code
        // this is, and which assumption it is: the one written here.
        const by: Rest = { kind: "assumption", by: v.owner?.module ?? "", at: out(v.site ?? v) };
        rest(by);
        return new Decided(TRUE, [by], "assumed");
      }
      if (fn.name === "if") {
        // The condition is needed; a branch is needed only if it is the one taken.
        return needed(evaluate(v.args[0], scope), scope, (condition) => {
          if (condition instanceof Refuted) return condition;
          // (A condition a branch around it knows the outcome of comes here already decided:
          // it is looked up where what is left of it is made.)
          const truth = truthOf(condition);
          if (observed() && (truth !== undefined || !known(condition))) tell(v, { kind: "branch", taken: truth === true ? "then" : truth === false ? "else" : m.speculative ? "both" : "neither" });
          if (truth === true) return evaluate(v.args[1], scope);
          if (truth === false) return evaluate(v.args[2], scope);
          if (known(condition)) return new Refuted("a condition that is neither true nor false", condition);
          // Specializing, both branches are evaluated though the condition is unknown. A
          // refutation inside a branch stays in that branch.
          if (m.speculative) {
            // Counted until both branches are evaluated. A branch that is left waiting leaves the
            // count up, and what is evaluated after it is then held to the stricter rule.
            m.unsure++;
            // Each branch is evaluated knowing how the condition came out.
            const p = m.programs;
            const before = p?.facts;
            // How many facts the side being evaluated put in force: told again when they lapse.
            let inForce = 0;
            // What is being evaluated around this conditional holds the whole of it. A fact a side learns and uses
            // is no fact the whole rests on: it is taken out of what each of those used, when the side is done.
            const around = p === undefined ? [] : [...p.using];
            const inside = (): void => {
              if (p === undefined || before === undefined) return;
              for (const f of p.facts.slice(before.length)) for (const used of around) used.delete(f);
            };
            if (p !== undefined && before !== undefined) p.facts = [...before, ...ru.learns(p, condition, true)];
            if (p !== undefined && before !== undefined) inForce = p.facts.length - before.length;
            return after(evaluate(v.args[1], scope), (yes) => {
              if (p !== undefined && before !== undefined) {
                inside();
                ru.lapses(condition, true, inForce);
                p.facts = [...before, ...ru.learns(p, condition, false)];
                inForce = p.facts.length - before.length;
              }
              return after(evaluate(v.args[2], scope), (no) => {
                if (p !== undefined && before !== undefined) {
                  inside();
                  ru.lapses(condition, false, inForce);
                  p.facts = before;
                }
                m.unsure--;
                if (p !== undefined) {
                  refutedAs(yes, v.args[1], scope);
                  refutedAs(no, v.args[2], scope);
                }
                found(yes, v.args[1]);
                found(no, v.args[2]);
                const [on, flipped] = ru.choiceOf(condition);
                // A choice of true where a comparison holds and false where it does not is the comparison:
                // `same` gives a truth and nothing else.
                if (p !== undefined && ru.truthOfComparison(on, flipped ? no : yes, flipped ? yes : no)) return on;
                // A choice between two known values may have its uses carried into its branches, each use then
                // a choice on this condition: the condition is held as one value, worked out once for them all.
                let held = on;
                if (m.finals !== undefined && on instanceof Expr && known(yes) && known(no) && !(yes instanceof Refuted) && !(no instanceof Refuted)) {
                  held = putOff(new Lazy(on, scope));
                  m.finals.add(held as Lazy);
                  heldLeft.add(held as Lazy);
                }
                return new Expr(fn, flipped ? [held, no, yes] : [held, yes, no]);
              });
            });
          }
          return new Expr(fn, [condition, later(v.args[1], scope), later(v.args[2], scope)]);
        });
      }
      if (fn.name === "block") {
        // The bindings are one group in a scope of their own: each may use any other, and
        // itself. A binding's value is evaluated when something needs it, at most once.
        const bindings = v.args[0];
        if (!(bindings instanceof Struct)) return new Refuted("a block's bindings are written as a structure", undefined);
        const inner = new ScopeV(scope);
        // The body being specialized when the block is evaluated is where its names are written out.
        // A block of specialized instances written out holds nothing of the body it is evaluated in: an instance
        // is bound outside every body, and is called from anywhere. So its names are the whole's to write out,
        // whichever body evaluates the block: a call of one that stays a call may be read from another body.
        // One that holds an unknown of a body around it (an instance of a function made there) is that body's still.
        const ofInstances = bindings.entries.length > 0 && bindings.entries.every(([, e]) => e instanceof Fn && sp.isWrittenInstance(e) && !sp.captures(e, []));
        if (m.programs !== undefined && m.programs.within === 0) m.programs.scopes.set(inner, { owner: ofInstances ? undefined : m.programs.current, n: ++m.scopesNumbered, facts: m.programs.facts });
        for (const [k, e] of bindings.entries) {
          const name = k === null ? undefined : seen(k);
          if (!(name instanceof Sym)) return new Refuted("each binding of a block is keyed by a symbol", undefined);
          if (inner.bindings.has(name)) return new Refuted(`the name ${name.fqn} is bound twice in one block`, undefined);
          const bound = e instanceof Fn || !(e instanceof Expr || e instanceof Sym || e instanceof Struct) ? e : putOff(new Lazy(e, inner));
          if (bound instanceof Lazy && m.reaching !== undefined) {
            m.reaching.lazies.push(bound);
            m.reaching.why.set(bound, "binding");
          }
          // A function bound by a block is a function met, whether or not anything reads the name.
          else if (bound instanceof Fn && m.reaching !== undefined) {
            const met = putOff(new Lazy(new NameRef(inner, name), inner));
            m.reaching.lazies.push(met);
            m.reaching.why.set(met, "function");
          }
          inner.bindings.set(name, { value: bound, memo: undefined, rests: [] });
        }
        return evaluate(v.args[1], inner);
      }
      if (fn.name === "put") {
        // A new structure: the old one with this entry added at its end, or put in place of the
        // entry already under that key. The value is not evaluated: an entry is evaluated when read.
        return needed(evaluate(v.args[0], scope), scope, (target) =>
          needed(evaluate(v.args[1], scope), scope, (k) => {
            if (target instanceof Refuted) return target;
            if (k instanceof Refuted) return k;
            const s = seen(target);
            if (!(s instanceof Struct)) return known(target) ? new Refuted("only a structure can be given an entry", target) : new Expr(fn, [target, k, later(v.args[2], scope)]);
            if (!known(k)) return new Expr(fn, [target, k, later(v.args[2], scope)]);
            const key = seen(k);
            const none = key instanceof Struct && key.entries.length === 0;
            if (!none && !(key instanceof Sym) && !(key instanceof Key)) return new Refuted("an entry's key is a symbol, a key, or the empty structure for none", k);
            const value = later(v.args[2], scope, "entry");
            const { items, length } = viewOf(s);
            const at = none ? -1 : placeOfKey(items, length, key);
            let made: Struct;
            if (at < 0 && items.length === length && owned.has(items)) {
              // The entry goes at the end of a list nothing else has added to: the new
              // structure shares it, and nothing is copied.
              (items as Entry[]).push([none ? null : (key as V), value]);
              made = Struct.sharing(items as Entry[], length + 1);
            } else {
              // Otherwise the entries are copied, once: an entry in the middle is put in
              // place of another, or the list has gone on past this structure's own entries.
              charge(length);
              const copy: Entry[] = items.slice(0, length);
              if (at < 0) copy.push([none ? null : (key as V), value]);
              else copy[at] = [copy[at][0], value];
              owned.add(copy);
              made = Struct.sharing(copy, copy.length);
            }
            built.add(made);
            return made;
          }),
        );
      }
      if (fn.name === "then") return hooked((ctl) => thenGen(v, fn, scope, ctl));
      if (fn.name === "also") {
        const ctl: Ctl = { boundary: true, scope };
        return framed(alsoGen(v, fn, scope, ctl), ctl);
      }
      if (fn.name === "first") {
        const ctl: Ctl = { boundary: true, scope };
        return framed(firstGen(v, fn, scope, ctl), ctl);
      }
      if (fn.name === "attempt") {
        // The budget is needed; what is attempted is evaluated inside the attempt.
        return needed(evaluate(v.args[1], scope), scope, (steps) => {
          if (steps instanceof Refuted) return steps;
          const budgetBits = seen(steps);
          if (!known(steps)) return new Expr(fn, [later(v.args[0], scope), steps]);
          if (!(budgetBits instanceof Bits)) return new Refuted("an attempt's budget is a number of steps, as bits", steps);
          return new Call(attemptGen(v, fn, steps, numberOf(budgetBits), scope), undefined);
        });
      }
      if (fn.name === "specialize") {
        return each(v.args, scope, evaluate, (args) => {
          if (!known(args[0]) || !known(args[1])) return new Expr(fn, args);
          const [f, budgetBits] = [seen(args[0]), seen(args[1])];
          if (!(budgetBits instanceof Bits)) return new Refuted("a specialization's budget is a number of steps, as bits", args[1]);
          // A primitive has no body to evaluate: it is its own specialization.
          if (f instanceof Prim || f instanceof KernelPrim) return f;
          if (!(f instanceof Fn)) return new Refuted("only a function can be specialized", args[0]);
          return sp.specialized(f, numberOf(budgetBits), scope);
        });
      }
      if (fn.name === "sample") {
        return each(v.args, scope, evaluate, (args) => {
          if (!known(args[0]) || !known(args[1])) return new Expr(fn, args);
          const cases = seen(args[1]);
          if (!(cases instanceof Struct)) return new Refuted("the cases of a sample are a structure", args[1]);
          return new Call(sampleGen(v, fn, args, cases, scope), undefined);
        });
      }
      if (fn.name === "build") {
        return each(v.args, scope, evaluate, (args) =>
          // A description is read whole, so it is needed in full.
          after(inFull(args[0], scope), (description) => {
            const waits = (): V => new Expr(fn, args);
            if (description instanceof Refuted) return description;
            if (!knownInFull(description)) return waits();
            const built = build(description, []);
            if (built instanceof Refuted) return built;
            // A function, or a block around one: the bindings the function reads, each evaluated at most once.
            const blockOf = built instanceof Expr && built.fn === kernelPrims.get("block") && built.args.length === 2 && built.args[1] instanceof Fn;
            if (!(built instanceof Fn) && !blockOf) return new Refuted("only the description of a function can be built", args[0]);
            // A built function reads nothing from where it is built: each name the description
            // leaves free takes the value supplied for it, and one with no value is refused.
            const supplied = seen(args[1]);
            if (!(supplied instanceof Struct)) return known(args[1]) ? new Refuted("the names supplied to build are a structure keyed by symbols", args[1]) : waits();
            const values = new Map<Sym, V>();
            for (const [k, e] of supplied.entries) {
              const name = k === null ? undefined : seen(k);
              if (!(name instanceof Sym)) return new Refuted("the names supplied to build are a structure keyed by symbols", args[1]);
              values.set(name, e);
            }
            const whole = supply(built, values, new Set());
            const missing = freeNames(whole, new Set(), [], new Map());
            if (missing.length > 0) return new Refuted(`the description leaves ${missing.map((m) => m.fqn).join(", ")} free, and no value was supplied`, undefined);
            // What is built is the builder's: it takes the mark of the code that called `build`.
            if (v.owner !== undefined) markAll(whole, v.owner.module, v.owner.fn, new Set());
            return whole instanceof Fn ? close(whole, scope) : evaluate(whole, scope);
          }),
        );
      }
      return each(v.args, scope, evaluate, (args) => fielded(fn, args, computed(v, fn, args, scope), scope));
    }

    if (fn instanceof Fn) {
      // A composed function's arguments are not evaluated here. Each goes into the body as
      // it was written, and is evaluated when something in the body needs it.
      const identity = moduleIds.get(fn);
      if (identity !== undefined) {
        // Calling a module function instantiates it. It is handed its capabilities and inputs;
        // the kernel supplies each module it imports, by the identity declared, so nobody can
        // connect it to another. The module instantiates its imports itself, in its body.
        const declares = moduleDeclares.get(fn);
        const handed = fn.params.map((_, i) => i).filter((i) => declares === undefined || declares[i].role !== "module");
        if (handed.length !== v.args.length)
          return new Refuted(`a module of ${handed.length} capability and input parameter(s) was given ${v.args.length} argument(s)`, undefined);
        const args: V[] = [];
        handed.forEach((i, j) => (args[i] = later(v.args[j], scope)));
        for (let i = 0; i < fn.params.length; i++) {
          const d = declares?.[i];
          if (d === undefined || d.role !== "module") continue;
          const imported = d.identity === undefined ? undefined : modulesById.get(d.identity);
          if (imported === undefined) return new Refuted(`the module ${d.name}, which it imports, is not loaded`, undefined);
          args[i] = imported;
        }
        // One instance for each distinct set of arguments: its statements happen once.
        const all = instancesOf.get(fn) ?? [];
        let instance = all.find((x) => x.args.every((a, i) => sameInformation(a, args[i])));
        if (instance === undefined) {
          instance = { args, value: new Lazy(substitute(fn.body, new Map(fn.params.map((p, i) => [p, args[i]] as const)), new Map()), scope) };
          instancesOf.set(fn, [...all, instance]);
          // An instance made ahead of what is done is not one a run may find: it is dropped when that evaluation ends.
          m.reaching?.instances.push({ fn, instance });
        }
        // A module's function is a function called.
        m.reaching?.opened.add(fn);
        return evaluate(instance.value, scope);
      }
      if (fn.params.length !== v.args.length)
        return new Refuted(`a function of ${fn.params.length} parameter(s) was given ${v.args.length} argument(s)`, undefined);
      const given = v.args.map((a) => {
        const l = later(a, scope);
        // An argument that is one step of work on values already known is evaluated now: a
        // loop's counter or total then never grows into a chain of work put off. It has no
        // effect, and a refutation it comes to is held until something needs the argument.
        // The test reads the expression as written: a name is not a known value, tied or not.
        if (l instanceof Lazy && oneStep(l.written, scope.params)) {
          m.collectors.push(new Map());
          try {
            tk.run(evaluate(l, scope));
          } finally {
            m.collectors.pop();
          }
        }
        return l;
      });
      const env = new Map(fn.params.map((p, i) => [p, given[i]] as const));
      // Ahead of what is done, a function already being opened ahead is not opened again,
      // whatever it is given: the call stays in the residual. Evaluation ahead only finds a
      // refutation early, and a loop that carries state would otherwise never end.
      // A speculative evaluation is otherwise: it has a budget, and it must find what a run would find. There a
      // call stays a call only under a condition it could not decide, where a run might
      // not make it. A call a run would make is opened as a run would open it, a function that
      // calls itself among them, so a claim that rests on such a call is decided or refuted.
      // A specialization is held to the same, and a call it leaves goes to a specialized instance: see `specializedFor`.
      // In a value left unevaluated (`forcing`), a call of a function in a ring of calls is such a call,
      // whether or not the function is being opened: nothing there decides a condition, and opening
      // each function of the ring until it closes follows every way round it. A function in no ring
      // is opened there as anywhere.
      const leftAsCall = m.ahead && ((m.reaching === undefined && m.finals === undefined) || m.unsure > 0) && ((isOpening(fn) && m.unsure > unsureWhenOpened(fn)) || sp.isWrittenInstance(fn) || (m.forcing && m.programs !== undefined && m.programs.within === 0 && inRingOfCalls(fn)));
      // While a host listens, the end of the call is told too, with the value its body gave: the call is kept
      // open until then, where otherwise a call that is the value of its caller's body keeps nothing.
      // A call refuted on the way has no end told.
      const telling = observed() && !leftAsCall;
      if (telling) tell(v, { kind: "call", function: out(fn), arguments: given.map((a) => out(a as V)) });
      const ended = (body: Step, inner?: ScopeV): Step => {
        if (!telling) return body;
        const end = (value: V): V => {
          if (!(value instanceof Refuted)) tell(v, { kind: "result", function: out(fn), value: out(value) });
          return value;
        };
        // The frame that waits for the body says which call it keeps open, for a host that asks what is open.
        return body instanceof Call ? framed(afterGen(body, end), { open: { fn, call: v, given, inner, site: scope } }) : end(body);
      };
      if (!leftAsCall) (m.reaching?.opened.add(fn), m.moved++);
      // The body is evaluated from `run`, in place of this call: a function that calls itself
      // as the value of its body goes round with no frame kept for each turn.
      // In a run the arguments are put in nowhere: a parameter is looked up when it is evaluated.
      // Ahead of a run, and specializing, what is evaluated is looked into as well, and the arguments are put in at once.
      if (!m.ahead) {
        // The body is evaluated as written, in a scope that holds what its parameters were given. The scope's parent
        // is the parent of the caller's own call: a chain of calls does not keep a chain of scopes.
        const home = scope.call === undefined ? scope : scope.call.parent;
        const inner = new ScopeV(home, env);
        return ended(bounce(() => evaluate(fn.body, inner)), inner);
      }
      if (leftAsCall) return m.programs !== undefined && m.programs.within === 0 ? sp.specializedFor(m.programs, fn, given, scope, v.fn, v) : new Expr(fn, given);
      const opening = ended(new Call(openingGen(fn, () => evaluate(substitute(fn.body, env, new Map()), scope), given), undefined));
      // A call handed a conditional not decided, whose branches carry different values of a field the body read.
      // The body could not know which, so the
      // call is evaluated once more as the conditional of the two calls, on the conditional's own condition:
      // each is then met in its branch, handed what that branch gives. Only the call the argument was written
      // at is carried: a call inside it that hands the argument on is evaluated again with it.
      if (m.programs === undefined || m.programs.within !== 0 || !fieldsExist()) return opening;
      return after(opening, (value) => {
        if (value instanceof Refuted) return value;
        for (let i = 0; i < given.length; i++) {
          const l = given[i];
          if (l === v.args[i] || typeof l !== "object" || l === null || !metASet.has(l)) continue;
          const choice = ru.leftOf(l);
          if (!(choice instanceof Expr) || ru.leftOf(choice.fn) !== ru.IF || choice.args.length !== 3) continue;
          const handed = (branch: V): V[] => given.map((g, j) => (j === i ? branch : g));
          return evaluate(new Expr(ru.IF as V, [choice.args[0], new Expr(v.fn, handed(choice.args[1])), new Expr(v.fn, handed(choice.args[2]))]), scope);
        }
        return value;
      });
    }
    if (!(fn instanceof Prim)) {
      if (known(fn)) return new Refuted("a call on something that is not a function", fn);
      const given = v.args.map((a) => later(a, scope));
      // While a function is specialized, a call of a conditional not decided is the conditional of the two calls:
      // the condition is evaluated once and first either way, and an argument is evaluated when needed. Each
      // call is then met in its branch, knowing the condition.
      const chosen = m.programs !== undefined && m.programs.within === 0 ? ru.leftOf(fn) : undefined;
      const head = chosen instanceof Expr ? ru.leftOf(chosen.fn) : undefined;
      if (chosen instanceof Expr && head instanceof KernelPrim && head.name === "if" && chosen.args.length === 3)
        return evaluate(new Expr(head, [chosen.args[0], new Expr(chosen.args[1], given), new Expr(chosen.args[2], given)]), scope);
      // And a call of one thing after another is the first, and then the call of the second: after a claim, knowing it.
      if (chosen instanceof Expr && head instanceof KernelPrim && head.name === "then" && chosen.args.length === 2)
        return evaluate(new Expr(head, [chosen.args[0], new Expr(chosen.args[1], given)]), scope);
      return new Expr(fn, given);
    }
    // A primitive function needs every argument, in full: its host code cannot evaluate, so
    // a structure it is handed has every entry evaluated first. The arguments are started
    // left to right, and none waits for one before it: where one waits on a late answer, an
    // effect in a later one is performed all the same. Need and `then` order effects.
    return each(v.args, scope, inFull, (args) => {
      if (fn.declaration.arity !== args.length)
        return new Refuted(`a primitive of ${fn.declaration.arity} parameter(s) was given ${args.length} argument(s)`, undefined);
      if (!args.every(knownInFull)) return new Expr(fn, args);
      const d = fn.declaration;
      if (m.ahead && d.purity === "effectful") return new Expr(fn, args);
      let what = restOfPrimitive.get(d);
      if (what === undefined) restOfPrimitive.set(d, (what = d.purity === "pure" ? { kind: "primitive", hash: d.hash, name: d.name } : { kind: "capability", capability: d.capability, part: d.part }));
      rest(what);
      if (d.purity === "effectful" && observed()) tell(v, { kind: "effect", capability: d.capability, operation: d.part });
      const before = m.running;
      m.running = d.purity === "effectful" ? what : undefined;
      let r: V;
      try {
        r = into(d.run(args.map(out), context), "what a primitive returned");
      } catch (e) {
        if (e instanceof Refusal) return new Refuted(e.reason, undefined);
        throw e;
      } finally {
        m.running = before;
      }
      return r instanceof CellV ? r : fielded(fn, args, asData(r, "what a primitive returned"), scope);
    });
  };

  /**
   * What a primitive function gave, with the fields its rules give it. Until a field is
   * registered this is one test. A rule is evaluated to its end here, as an argument of one
   * step is: it is pure, and it has a budget.
   */
  const fielded = (fn: V, args: readonly V[], s: Step, scope: ScopeV): Step =>
    !asksRules(fn, args)
      ? s
      : after(s, (given) =>
          ruled(fn, args, given, (e) => {
            m.collectors.push(new Map());
            try {
              return tk.run(evaluate(e, scope));
            } finally {
              m.collectors.pop();
            }
          }),
        );

  const claimGen = function* (v: Expr, fn: KernelPrim, scope: ScopeV, ctl: Ctl): Gen {
    const site = v.site ?? v;
    // A claim made to wait is counted as waiting, once, until it is decided.
    let waits = false;
    ctl.onSuspend = () => {
      if (!waits) {
        waits = true;
        tell(site, { kind: "claim", outcome: "waiting" });
        tallyOf(site);
        waitingAt.set(site, (waitingAt.get(site) ?? 0) + 1);
      }
      return undefined;
    };
    const mine = new Map<string, Rest>();
    const c = framed(passGen(() => needStep(evaluate(v.args[0], scope), scope)), undefined);
    c.collector = mine;
    const evaluated: V = yield c;
    // A claim of `also(first, value)` is the claim of the value, given after the first: see `alsoKnown`.
    const after_ = alsoKnown(evaluated);
    const claimed = after_ === undefined ? evaluated : after_.value;
    const given = (r: V): V => (after_ === undefined || r instanceof Refuted ? r : givenAfter(after_.first, r));
    ctl.onSuspend = undefined;
    if (waits) waitingAt.set(site, (waitingAt.get(site) ?? 1) - 1);
    const rests = [...mine.values()];
    rests.forEach(rest);
    if (claimed instanceof Refuted) return given(tallied(v, claimed, rests));
    // What decides the claim answered that it cannot tell: the claim is done, and undecided.
    const told = through(claimed);
    if (told instanceof Decided && told.outcome === "undecided") return given(tallied(v, new Decided(told.inner, [{ kind: "kernel", variant: VARIANT }, ...rests], "undecided", told.reason), rests));
    if (truthOf(claimed) === true) {
      // A claim that rests on an assumption is no stronger than assumed.
      // And one that rests on a sample is no stronger than sampled.
      const assumed = rests.some((r) => r.kind === "assumption");
      const sampled = rests.some((r) => r.kind === "kernel" && r.sampled !== undefined);
      return given(tallied(v, new Decided(seen(claimed), [{ kind: "kernel", variant: VARIANT }, ...rests], assumed ? "assumed" : sampled ? "sampled" : "decided"), rests));
    }
    if (known(claimed)) return given(tallied(v, new Refuted("a claim that is not true", claimed), rests));
    return given(tallied(v, new Expr(fn, [claimed]), rests));
  };
  const thenGen = function* (v: Expr, fn: KernelPrim, scope: ScopeV, ctl: Ctl): Gen {
    // The first is over, and only then the second. Over means its value is known and
    // nothing that evaluating it started still goes on: a caller who writes `then` cannot
    // see what a function it calls left going. When the first is made to wait, the second is
    // evaluated ahead with no effect performed, once, so a refutation in it is found now.
    const group: MGroup = groupOf.get(v) ?? { pending: new Set(), refuted: undefined };
    let looked: V | undefined;
    ctl.onSuspend = () => {
      if (looked !== undefined) return undefined;
      looked = aheadOf(v.args[1], scope, ctl);
      return looked instanceof Refuted ? looked : undefined;
    };
    let first: V;
    try {
      const c = framed(passGen(() => evaluate(v.args[0], scope)), undefined);
      c.group = group;
      first = yield c;
      for (;;) {
        // A refutation in what the first started is a refutation of the first.
        const wrong = first instanceof Refuted ? first : group.refuted;
        if (wrong !== undefined) {
          ctl.onSuspend = undefined;
          unheld(ctl);
          return new Call(lookAheadGen(v.args[1], scope, wrong), undefined);
        }
        if (m.ahead) break;
        if (awaited(first) !== undefined) first = yield framed(needGen(first, scope, evaluate), { pass: true });
        else if (group.pending.size > 0) yield waitFor(group);
        else break;
      }
    } catch (e) {
      if (e instanceof Signal) return e.value;
      throw e;
    }
    ctl.onSuspend = undefined;
    if (known(first) && group.pending.size === 0) {
      unheld(ctl);
      return evaluate(v.args[1], scope);
    }
    // A first that is `also(before, value)` is over once what is before it is: the second follows that.
    const firstAfter = group.pending.size === 0 ? alsoKnown(first) : undefined;
    if (firstAfter !== undefined) {
      unheld(ctl);
      return afterFirst(firstAfter.first, evaluate(v.args[1], scope));
    }
    // The first rests on something no answer will come for: what is left is an expression.
    let second: V;
    if (looked !== undefined) second = looked;
    else {
      const before = m.ahead;
      m.ahead = true;
      // While a function is specialized, what follows a claim is evaluated knowing the claim,
      // as a branch knows its condition: it is reached only where the claim held.
      const p = m.programs;
      const known_before = p?.facts;
      const claim = ru.leftOf(first);
      const claimed = p !== undefined && known_before !== undefined && claim instanceof Expr && ru.leftOf(claim.fn) === CLAIM ? claim.args[0] : undefined;
      if (p !== undefined && known_before !== undefined && claimed !== undefined) p.facts = [...known_before, ...ru.learns(p, claimed, true)];
      try {
        const s = evaluate(v.args[1], scope);
        second = s instanceof Call ? yield s : s;
      } finally {
        m.ahead = before;
        if (p !== undefined && known_before !== undefined) {
          if (claimed !== undefined) ru.lapses(claimed, true, p.facts.length - known_before.length);
          p.facts = known_before;
        }
      }
    }
    if (second instanceof Refuted) return second;
    const left = new Expr(fn, [first, second instanceof Lazy || !(second instanceof Expr || second instanceof NameRef) ? second : later(second, scope, "kept")]);
    groupOf.set(left, group);
    return left;
  };
  const alsoGen = function* (v: Expr, fn: KernelPrim, scope: ScopeV, ctl: Ctl): Gen {
    // The first is started, and then the second; the second does not wait for the first.
    const s1 = evaluate(v.args[0], scope);
    let first: V = s1 instanceof Call ? yield s1 : s1;
    ctl.boundary = false;
    if (first instanceof Refuted) return new Call(lookAheadGen(v.args[1], scope, first), undefined);
    if (known(first)) return evaluate(v.args[1], scope);
    const firstAfter = alsoKnown(first);
    if (firstAfter !== undefined) return afterFirst(firstAfter.first, evaluate(v.args[1], scope));
    if (!m.ahead) {
      // The first waits for an answer that will come: it is a task.
      const slot = first instanceof Lazy && taskOf.get(first)?.slot === first ? first : awaited(first) !== undefined ? spawn(first, scope) : undefined;
      ctl.holds = slot === undefined ? undefined : [slot];
      if (slot !== undefined && claimWaits(taskOf.get(slot))) {
        // A claim that waits holds what is written after it: no effect of it is performed
        // until the claim is decided. It is evaluated ahead, so a refutation in it is found now.
        const looked = aheadOf(v.args[1], scope, ctl);
        if (looked instanceof Refuted) return looked;
        first = yield framed(needGen(slot, scope, evaluate), { pass: true });
        ctl.holds = undefined;
        unheld(ctl);
        if (first instanceof Refuted) return new Call(lookAheadGen(v.args[1], scope, first), undefined);
        if (known(first)) return evaluate(v.args[1], scope);
      } else if (slot !== undefined) {
        // Nothing holds the second. Its value is the whole's, and the first goes on as work
        // of this evaluation. A refutation of the first while the second is worked out is
        // the whole's.
        ctl.watch = [slot];
        let second: V;
        try {
          const s = evaluate(v.args[1], scope);
          second = s instanceof Call ? yield s : s;
          // A second that itself waits is not the whole's value yet: both go on, and the first is still watched.
          while (awaited(second) !== undefined && !slot.done) second = yield framed(needGen(second, scope, evaluate), { pass: true });
        } catch (e) {
          if (e instanceof Signal) return new Call(lookAheadGen(v.args[1], scope, e.value), undefined);
          throw e;
        }
        ctl.watch = undefined;
        if (second instanceof Refuted) return second;
        if (slot.done && slot.value instanceof Refuted) return slot.value;
        const t = taskOf.get(slot);
        if (t !== undefined) tk.detach(t);
        ctl.holds = undefined;
        return second;
      }
    }
    // The first rests on something no answer will come for. A claim that waits holds what
    // is written after it.
    const held = heldByClaim(first);
    const before = m.ahead;
    if (held) m.ahead = true;
    let second: V;
    try {
      const s = evaluate(v.args[1], scope);
      second = s instanceof Call ? yield s : s;
    } finally {
      m.ahead = before;
    }
    if (second instanceof Refuted) return second;
    if (!held && !m.ahead && known(second)) return second;
    return new Expr(fn, [first, second instanceof Lazy || !(second instanceof Expr || second instanceof NameRef) ? second : later(second, scope, "kept")]);
  };
  /** The kernel's primitives whose value is a value made anew. */
  const ANEW = new Set(["join", "slice", "put", "build", "length", "count", "same", "kind", "key", "symbol", "spelling"]);
  /** True of a scope a block made during the specialization, or during one around it. */
  const madeHere = (p: Programs, scope: ScopeV): boolean => p.scopes.has(scope);
  /**
   * A claim evaluated on the cases it is given. True of each, it is sampled: the kernel
   * evaluated it, and not in full. A case it is not true of refutes it, and is the
   * counterexample.
   */
  const sampleGen = function* (v: Expr, fn: KernelPrim, args: V[], cases: Struct, scope: ScopeV): Gen {
    const mine = new Map<string, Rest>();
    const open = cases.entries.filter(([k]) => !hidden(k));
    const each = function* (): Gen {
      for (const [, one] of open) {
        const s = needStep(evaluate(new Expr(args[0], [one]), scope), scope);
        const r: V = s instanceof Call ? yield s : s;
        if (r instanceof Refuted) return r;
        if (truthOf(r) === true) continue;
        if (known(r)) return new Refuted("a claim that is not true of a case it was sampled on", one);
        // It rests on something no answer will come for: the sample is left as an expression.
        return new Expr(fn, args);
      }
      return TRUE;
    };
    const c = framed(each(), undefined);
    c.collector = mine;
    const verdict: V = yield c;
    const rests = [...mine.values()];
    rests.forEach(rest);
    if (verdict !== TRUE) return tallied(v, verdict, rests);
    const sample: Rest = { kind: "kernel", variant: VARIANT, sampled: open.length };
    rest(sample);
    return tallied(v, new Decided(TRUE, [sample, ...rests], "sampled"), rests);
  };
  const firstGen = function* (v: Expr, fn: KernelPrim, scope: ScopeV, ctl: Ctl): Gen {
    // Both are started, and the value is that of whichever is known first; where both are
    // known at once, the first written. Neither waits for the other.
    const slots: Lazy[] = [];
    const values: V[] = [];
    // An argument that is a value with a name, or an entry, which only waits for its
    // answer: losing, its answer is kept, because something else may read it.
    const named = new Map<Lazy, Lazy>();
    const lose = (slot: Lazy): void => tk.cancel(slot, named.get(slot));
    for (const arg of v.args) {
      const s = evaluate(arg, scope);
      const x: V = s instanceof Call ? yield s : s;
      // Known at once: it is the value, and what the other had begun is dropped.
      if (x instanceof Refuted || known(x)) {
        ctl.boundary = false;
        slots.forEach(lose);
        ctl.holds = undefined;
        return x;
      }
      // It waits for an answer that will come: it is a task. One that rests on something no
      // answer will come for is left as it is.
      const slot = m.ahead ? undefined : x instanceof Lazy && taskOf.get(x)?.slot === x ? x : awaited(x) !== undefined ? spawn(x, scope) : undefined;
      if (slot !== undefined) slots.push(slot);
      if (slot !== undefined && slot !== x && x instanceof Lazy) named.set(slot, x);
      values.push(slot ?? x);
      ctl.holds = [...slots];
    }
    ctl.boundary = false;
    for (;;) {
      // In the order written, the first that is over gives the value.
      for (const slot of slots) {
        if (taskOf.has(slot) || !slot.done) continue;
        const x = slot.value;
        slots.filter((other) => other !== slot).forEach(lose);
        ctl.holds = ctl.either = undefined;
        return x;
      }
      const going = slots.filter((slot) => taskOf.has(slot));
      if (going.length === 0) break;
      ctl.either = going.slice(1);
      yield waitFor(going[0]);
    }
    // Neither will be known: what is left is an expression.
    ctl.holds = ctl.either = undefined;
    return new Expr(fn, values.map((x) => (x instanceof Lazy || !(x instanceof Expr || x instanceof NameRef) ? x : later(x, scope, "kept"))));
  };
  const attemptGen = function* (v: Expr, fn: KernelPrim, steps: V, allowed: number, scope: ScopeV): Gen {
    let r: V;
    try {
      // What is attempted is needed inside the attempt: where it waits, the attempt waits, and its budget with it.
      const c = framed(passGen(() => needStep(evaluate(v.args[0], scope), scope)), undefined);
      c.cap = allowed;
      r = yield c;
    } catch (e) {
      // The attempt's own budget ran out, or the host's own limit was reached inside it:
      // either way the answer is "limit", and what goes on from it rests on a limit.
      if ((e instanceof LimitReached && m.spent < m.budget) || e instanceof RangeError) {
        rest({ kind: "limit" });
        return failure("limit");
      }
      throw e;
    }
    if (r instanceof Refuted) return failure("refuted", text(r.reason));
    if (known(r)) return r;
    // It rests on something no answer will come for. What is left is attempted again.
    return new Expr(fn, [r, steps]);
  };
  const openingGen = function* (fn: Fn, body: () => Step, given?: readonly V[]): Gen {
    const openedBefore = m.opened;
    m.opened = { fn, given, up: openedBefore, unsure: m.unsure, within: m.programs, body: m.programs?.current };
    try {
      const s = body();
      return s instanceof Call ? yield s : s;
    } finally {
      m.opened = openedBefore;
    }
  };

  /** One of the kernel's primitives that only computes, once its arguments are evaluated. */
  const computed = (v: Expr, fn: KernelPrim, args: V[], scope: ScopeV): Step => {
    const waits = (): V => new Expr(fn, args);
    if (fn.name === "register") return known(args[0]) && known(args[1]) ? registered(v.owner?.module ?? "", args[0], args[1]) : waits();
    if (fn.name === "describe") {
      const [right, f] = [seen(args[0]), args[1]];
      if (!known(right) || !known(f)) return waits();
      if (!(right instanceof Key)) return new Refuted("describing a function needs a key or the inspection right", right);
      if (!(f instanceof Fn)) return new Refuted("only a function can be described", f);
      const all = right.module === INSPECT;
      if (!all && f.owner?.module !== right.module)
        return new Refuted("describing a function needs a key of the module that made it, or the inspection right", undefined);
      return describeWhole(f, all ? undefined : right.module);
    }
    if (fn.name === "same") {
      if (!known(args[0]) || !known(args[1])) return waits();
      const [a, b] = [seen(args[0]), seen(args[1])];
      if (a instanceof Bits && b instanceof Bits) {
        if (a.bitLength !== b.bitLength) return FALSE;
        charge(a.bitLength);
        if (whole(a) && whole(b)) return a.bytes.every((x, i) => x === b.bytes[i]) ? TRUE : FALSE;
        return sameBits(a, b) ? TRUE : FALSE;
      }
      if (a instanceof Sym && b instanceof Sym) return a === b ? TRUE : FALSE;
      return new Refuted("only two bits values or two symbols can be told apart", undefined);
    }
    if (fn.name === "join") {
      if (!known(args[0]) || !known(args[1])) return waits();
      const [a, b] = [seen(args[0]), seen(args[1])];
      if (!(a instanceof Bits && b instanceof Bits)) return new Refuted("only two bits values can be joined", undefined);
      // Two values of whole bytes are kept as the two: nothing is copied here. They are
      // laid out once, when something reads the bytes, and the work is charged then.
      if (whole(a) && whole(b)) return a.bitLength === 0 ? b : b.bitLength === 0 ? a : Bits.joined(a, b, laidOutFor(m.account));
      charge(a.bitLength + b.bitLength);
      return packed([...bitList(a), ...bitList(b)]);
    }
    if (fn.name === "length") {
      if (!known(args[0])) return waits();
      const a = seen(args[0]);
      return a instanceof Bits ? count64(a.bitLength) : new Refuted("only a bits value has a length", args[0]);
    }
    if (fn.name === "slice") {
      if (!args.every(known)) return waits();
      const [a, from, n] = [seen(args[0]), countOf(args[1]), countOf(args[2])];
      if (!(a instanceof Bits)) return new Refuted("only a bits value can be taken apart", args[0]);
      if (from === undefined || n === undefined) return new Refuted("a place and a count are whole numbers, as bits", undefined);
      if (from + n > a.bitLength) return new Refuted(`${n} bit(s) from place ${from} is outside a value of ${a.bitLength} bit(s)`, undefined);
      // A part of whole bytes is a view of the value it is taken from: nothing is copied,
      // whatever the size of the part.
      if (whole(a) && from % 8 === 0 && n % 8 === 0) return new Bits(a.bytes.subarray(from / 8, (from + n) / 8), n);
      charge(a.bitLength);
      return partOf(a, from, n);
    }
    if (fn.name === "undecided") {
      if (!known(args[0])) return waits();
      const reason = seen(args[0]);
      if (!(reason instanceof Bits) || reason.bitLength % 8 !== 0) return new Refuted("the reason nothing could tell is a text", args[0]);
      return new Decided(new Bits(new Uint8Array(0), 0), [], "undecided", textOf(reason));
    }
    if (fn.name === "refuse") {
      if (!known(args[0])) return waits();
      const reason = seen(args[0]);
      return reason instanceof Bits && reason.bitLength % 8 === 0 ? new Refuted(textOf(reason), undefined) : new Refuted("a refusal's reason is a text", args[0]);
    }
    if (fn.name === "key") {
      const s = seen(args[0]);
      if (!(s instanceof Struct)) return known(args[0]) ? new Refuted("only a structure has entries with keys", args[0]) : waits();
      if (!known(args[1])) return waits();
      const place = countOf(args[1]);
      if (place === undefined) return new Refuted("a place is a whole number, as bits", args[1]);
      const open = openEntries(s);
      if (place >= open.count) return new Refuted(`place ${place} is outside a structure of ${open.count} entr${open.count === 1 ? "y" : "ies"}`, undefined);
      const k = open.at(place)[0];
      return k === null ? list([]) : new Quoted(seen(k) as Sym);
    }
    if (fn.name === "kind") {
      if (!known(args[0])) return waits();
      const x = seen(args[0]);
      const name = x instanceof Bits ? "bits" : x instanceof Sym ? "symbol" : x instanceof Struct ? "structure" : x instanceof Key ? "key" : x instanceof Fn || x instanceof Prim || x instanceof KernelPrim ? "function" : undefined;
      return name === undefined ? new Refuted("a value of no kind a program can hold", args[0]) : new Quoted(intern(name));
    }
    if (fn.name === "symbol") {
      if (!known(args[0])) return waits();
      const t = seen(args[0]);
      if (!(t instanceof Bits) || !whole(t) || t.bitLength === 0) return new Refuted("a symbol is made from a text that is not empty", args[0]);
      return new Quoted(intern(textOf(t)));
    }
    if (fn.name === "made") {
      // The module function this kernel recorded under an identity. Making one is the host's act (`module`); this only finds it.
      if (!known(args[0])) return waits();
      const t = seen(args[0]);
      if (!(t instanceof Bits) || !whole(t)) return new Refuted("the identity of a module is a text", args[0]);
      return modulesById.get(textOf(t)) ?? new Refuted("no module of that identity was made in this kernel", args[0]);
    }
    if (fn.name === "spelling") {
      if (!known(args[0])) return waits();
      const x = seen(args[0]);
      return x instanceof Sym ? text(x.fqn) : new Refuted("only a symbol has a spelling", args[0]);
    }
    if (fn.name === "count") {
      const s = seen(args[0]);
      // An entry keyed by a key has no place and is not counted.
      if (s instanceof Struct) return count64(openEntries(s).count);
      return known(args[0]) ? new Refuted("only a structure has a number of entries", args[0]) : waits();
    }
    if (fn.name === "get") {
      const s = seen(args[0]);
      if (!(s instanceof Struct)) return known(args[0]) ? new Refuted("only a structure has entries to read", args[0]) : waits();
      if (!known(args[1])) return waits();
      const key = seen(args[1]);
      const view = viewOf(s);
      if (key instanceof Sym) {
        const at = placeOfKey(view.items, view.length, key);
        return at >= 0 ? evaluate(view.items[at][1], scope) : new Refuted(`the structure has no entry keyed ${key.fqn}`, undefined);
      }
      if (key instanceof Key) {
        // A private entry: only this key reads it, and without it nothing tells that it is there.
        const at = placeOfKey(view.items, view.length, key);
        return at >= 0 ? evaluate(view.items[at][1], scope) : new Refuted("the structure has no entry under that key", undefined);
      }
      const place = key instanceof Bits ? countOf(key) : undefined;
      if (place === undefined) return new Refuted("an entry is read by a symbol, by a place or by a key", args[1]);
      const open = openEntries(s);
      return place < open.count ? evaluate(open.at(place)[1], scope) : new Refuted(`place ${place} is outside a structure of ${open.count} entr${open.count === 1 ? "y" : "ies"}`, undefined);
    }
    if (fn.name === "apply") {
      // The application a text writes with its arguments in a row, made from a list of them. An argument is an
      // entry with no key; it is evaluated only where the function needs it, as any argument is.
      const s = seen(args[1]);
      if (!(s instanceof Struct)) return known(args[1]) ? new Refuted("a function is applied to a structure of arguments", args[1]) : waits();
      const view = viewOf(s);
      const given: V[] = [];
      for (let i = 0; i < view.length; i++) if (view.items[i][0] === null) given.push(view.items[i][1]);
      return evaluate(new Expr(args[0], given), scope);
    }
    throw new KernelFault(`the kernel primitive "${fn.name}" has no evaluation`);
  };

  /** A value with every entry of every structure in it evaluated, in order. A refutation inside is the whole's. */
  const inFull = (v: V, scope: ScopeV): Step =>
    after(evaluate(v, scope), (r) => {
      if (r instanceof Refuted) return r;
      const s = seen(r);
      if (s instanceof Struct && !settled.has(s)) {
        const ctl: Ctl = { boundary: true, scope };
        return framed(entriesGen(s, r, scope, ctl), ctl);
      }
      return r;
    });
  /** The entries are started in order, and none waits for one before it. Then each is needed. */
  const entriesGen = function* (s: Struct, r: V, scope: ScopeV, ctl: Ctl): Gen {
    const waits: V[] = [];
    const open = s.entries.filter(([k]) => !hidden(k));
    try {
      for (let i = 0; i < open.length; i++) {
        step(); // a structure handed over whole costs a step for each entry
        if (i === open.length - 1) {
          ctl.boundary = false;
          ctl.watch = ctl.holds;
        }
        const st = inFull(open[i][1], scope);
        const x: V = st instanceof Call ? yield st : st;
        if (x instanceof Refuted) return x;
        if (!m.ahead && behind(x)) waits.push(x);
      }
    } catch (e) {
      if (e instanceof Signal) return e.value;
      throw e;
    }
    const holds = ctl.holds;
    ctl.boundary = false;
    ctl.holds = ctl.watch = undefined;
    return waits.length === 0 ? r : all(waits, scope, inFull, () => r, holds);
  };

  /**
   * After a refutation, what was written after it is still evaluated, ahead of what is done
   * and with no effect, so that a further refutation in it is found and counted now. What it
   * comes to is dropped, and the refutation is the value. A refutation outranks a limit:
   * where the steps run out while looking, the looking stops and the refutation stands.
   */
  const lookAheadGen = function* (rest: V, scope: ScopeV, refutation: V): Gen {
    const [before, lookedBefore] = [m.ahead, m.lookedOver];
    m.ahead = true;
    lookOver();
    try {
      const s = evaluate(rest, scope);
      if (s instanceof Call) yield s;
    } catch (e) {
      if (!(e instanceof LimitReached || e instanceof RangeError)) throw e;
      m.cut = true;
    } finally {
      m.ahead = before;
      m.lookedOver = lookedBefore;
    }
    return refutation;
  };

  // `why` says what the part is, for the list of what a speculative evaluation left untouched.
  // "kept" is a part of what is left of `then`, `also` or `first`: it was looked at ahead
  // already, and is not listed.
  const tying = (v: V, scope: ScopeV): V => tie(v, scope, new Map());
  const later = (a: V, scope: ScopeV, why: "argument" | "entry" | "kept" = "argument"): V => {
    if (a instanceof Param) {
      const given = scope.params?.get(a);
      if (given !== undefined) return given;
    }
    if (a instanceof Fn) a = capturedIn(a, scope);
    else if (scope.params !== undefined && (m.ahead || m.programs !== undefined) && (a instanceof Expr || a instanceof Struct)) a = substitute(a, scope.params, new Map());
    else if (scope.params !== undefined && a instanceof Struct && built.has(a)) a = substitute(a, scope.params, new Map());
    // An expression put off is held as written: evaluated in this scope it needs no tying, and
    // whoever reads it unevaluated gets it tied (`Lazy.untied`).
    const tied = a instanceof Expr ? a : tie(a, scope, new Map());
    if (!(tied instanceof Expr || tied instanceof NameRef || (tied instanceof Struct && !settled.has(tied) && !built.has(tied)))) {
      // A function written as an argument or an entry is a function met, though nothing may call it or read it.
      if (tied instanceof Fn && m.reaching !== undefined) {
        const met = putOff(new Lazy(tied, scope));
        m.reaching.lazies.push(met);
        m.reaching.why.set(met, "function");
      }
      // Written while a function is specialized, it is a function made there: see `evaluated` of a function.
      if (tied instanceof Fn && a instanceof Fn && m.programs !== undefined && m.programs.within === 0) return evaluated(a, scope) as V;
      return tied;
    }
    const made = putOff(new Lazy(tied, scope));
    if (tied === a && a instanceof Expr) made.untied = tying;
    if (m.programs !== undefined && m.programs.facts.length > 0) madeKnowing.set(made, m.programs.facts);
    if (m.reaching !== undefined) {
      m.reaching.lazies.push(made);
      if (why !== "kept") m.reaching.why.set(made, why);
    }
    return made;
  };

  return {
    /** Hands this part the others. It is called once, before anything is evaluated. */
    wire: (parts: Parts): void => {
      ({ tk, ru, sp } = parts);
    },
    ownerOf, found, rest, CLAIM, after, needStep, claimWaits, evaluate, applied, openingGen, alsoKnown, givenAfter,
  };
}

export type Evaluation = ReturnType<typeof makeEvaluation>;
