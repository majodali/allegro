// The machine's observer and pause, and the kernel a host is handed.
//
// The calls open now, as a host that listens reads them. The pause of a call
// whose slice is spent. Evaluation ahead of what is done, for a host that
// asks. And the kernel's interface: `evaluate`, `advance`, `fill` and the
// rest, which begin and take up the work the other parts do.

import type { Advance, Cell, Kernel, Limits, Open, OpenCall, Result, Untouched, Value } from "./interface.js";
import { INTERFACE_VERSION, InterfaceError } from "./interface.js";
import { CellV, Expr, Fn, Lazy, LimitReached, Refuted, ScopeV, Struct } from "./values.js";
import type { Account, V } from "./values.js";
import type { MachineState, Marks, OpenRecord, Parts, Reaching, Stack, Step } from "./machine-state.js";
import { Call, SUSPENDED, Task, VARIANT } from "./machine-state.js";
import type { Tasks } from "./machine-tasks.js";
import type { Evaluation } from "./machine-evaluation.js";

/** Makes the kernel a host is handed, over one machine's state record. */
export function makeObserver(m: MachineState) {
  const {
    out, into, through, asData, intern, writtenOf, tallies, waitingAt, claimRecords, pauseIs, toldSinceAsked,
    askForgotten, shared,
  } = m.core;
  const { instancesOf, ready, taskOf, waitersOf, interestOf, waitedCells, waitedFor, stacksRun, PENDING } = m;
  // The other parts of the machine, handed over by `wire` once all are made.
  let tk!: Tasks;
  let ev!: Evaluation;

  const specializingSaid = (): { specializing?: { calls: number; steps: number; instances: number; parts: number; written: number } } => (m.specializing.calls === 0 ? {} : { specializing: { ...m.specializing } });
  /**
   * The call's slice is spent. The whole stack is kept as it stands, with what was about
   * to be run, and is the first to go on.
   */
  const pause = (S: Stack, item: Step, marks: Marks | undefined): void => {
    let t = S.task;
    if (t === undefined) {
      t = S.task = new Task(undefined, true, m.account);
      t.root = true;
    } else t.frames = S.frames;
    t.paused = { item, marks, part: m.nowPart, scope: m.nowScope };
    tk.park(t, S.frames, 0, undefined, undefined);
    if (t.queued) ready.splice(ready.indexOf(t), 1);
    t.queued = true;
    ready.unshift(t);
    m.pausedNow = true;
  };

  /** Runs one piece of evaluation under a budget. A stack that runs out is a limit too. */
  const within = <T>(limits: Limits | undefined, body: () => T): { value: T | undefined; ended: "complete" | "limit"; steps: number } => {
    m.spent = 0;
    m.standing = 0;
    m.deepest = 0;
    m.specializing = { calls: 0, steps: 0, instances: 0, parts: 0, written: 0 };
    m.budget = limits?.steps ?? Infinity;
    const was = m.evaluating;
    m.evaluating = true;
    try {
      return { value: body(), ended: "complete", steps: m.spent };
    } catch (e) {
      if (e instanceof LimitReached || e instanceof RangeError) return { value: undefined, ended: "limit", steps: m.spent };
      throw e;
    } finally {
      m.evaluating = was;
    }
  };

  /** The unfilled cells a task waits for now. A cell nothing can reach any more, or filled, leaves the list. */
  const waitedNow = (): CellV[] => {
    const found: CellV[] = [];
    for (let i = waitedCells.length - 1; i >= 0; i--) {
      const c = waitedCells[i].deref();
      if (c === undefined || c.filled) {
        if (c !== undefined) waitedFor.delete(c);
        waitedCells.splice(i, 1);
      } else if ((waitersOf.get(c) ?? []).some(tk.live) || (interestOf.get(c) ?? []).some(tk.live)) found.unshift(c);
    }
    return found;
  };

  /**
   * What a speculative evaluation met and did not go into. A function a block binds, or one
   * written where a value is handed on, is closed here so that it can be called; its body
   * is not evaluated.
   */
  const leftBy = (reach: Reaching): Untouched[] => {
    for (const l of [...reach.lazies]) if (reach.why.get(l) === "function" && !l.done && !l.busy) ev.found(tk.run(ev.evaluate(l, l.scope)), l.value);
    const list: Untouched[] = [];
    // A function is one function however often it was closed or copied: it is listed once, and
    // it was called where any of those was.
    const called = new Set<Fn>([...reach.opened].map(writtenOf));
    const listed = new Set<Fn>();
    for (const f of reach.fns) {
      const written = writtenOf(f);
      if (listed.has(written)) continue;
      listed.add(written);
      list.push({ kind: "function", value: out(f), parameters: f.params.length, called: called.has(written), ...(f.at === undefined ? {} : { at: f.at }) });
    }
    for (const l of reach.lazies) {
      const why = reach.why.get(l);
      if (why === undefined || why === "function" || l.done || l.busy) continue;
      const written = l.value;
      const at = written instanceof Expr || written instanceof Struct ? written.at : undefined;
      list.push({ kind: why, value: out(l), ...(at === undefined ? {} : { at }) });
    }
    return list;
  };
  /**
   * An evaluation ahead of what is done: nothing performed, both branches of what cannot be
   * decided. What it left untouched is listed, for whoever asked to choose from.
   */
  const speculated = (expression: Value, limits: Limits | undefined): Result => {
      const e = into(expression, "the expression");
      // In the scope of a pause: the names are read in one open call's scope, and nothing it evaluates is kept.
      const inside = limits?.within === undefined ? undefined : scopeWithin(limits.within);
      if (inside !== undefined) m.scratch = { from: Lazy.made, undo: [] };
      tallies.clear();
      m.cut = false;
      const reach: Reaching = { lazies: [], why: new Map(), instances: [], fns: [], opened: new Set<Fn>(), found: [], noted: new Set<Refuted>() };
      m.reaching = reach;
      let untouched: Untouched[] | undefined;
      m.unsure = 0;
      // It performs nothing and what it evaluated is dropped when it ends, so a claim it
      // left waiting waits for nothing afterwards: the count of waiting claims is put back.
      const waitingBefore = new Map(waitingAt);
      const [wasAhead, wasSpeculative] = [m.ahead, m.speculative];
      m.ahead = true;
      m.speculative = true;
      m.collectors = [];
      m.groups = [];
      m.account = { left: limits?.steps ?? Infinity, dead: false, handle: undefined };
      m.pauseAt = Infinity;
      askForgotten();
      try {
        const r = within(limits, (): V => {
          const scope = inside ?? new ScopeV(undefined);
          const value = tk.run(ev.evaluate(e, scope));
          // What the evaluation left untouched is listed: whoever asked goes over it, part by part.
          untouched = leftBy(reach);
          return value;
        });
        const value = r.value ?? e;
        return { value: out(value), ended: r.ended, steps: r.steps, depth: m.deepest, refuted: value instanceof Refuted, claims: claimRecords(), ...specializingSaid(), refutations: reach.found, ...(untouched === undefined ? {} : { untouched }), ...(m.cut ? { cutShort: true as const } : {}) };
      } finally {
        if (inside !== undefined) {
          const undo = (m.scratch as { undo: (() => void)[] }).undo;
          m.scratch = undefined;
          for (let i = undo.length - 1; i >= 0; i--) undo[i]();
        }
        m.ahead = wasAhead;
        m.speculative = wasSpeculative;
        m.reaching = undefined;
        m.unsure = 0;
        waitingAt.clear();
        for (const [site, n] of waitingBefore) waitingAt.set(site, n);
        for (const { fn, instance } of reach.instances) instancesOf.set(fn, (instancesOf.get(fn) ?? []).filter((x) => x !== instance));
      }
      };
  // The observer asked for a pause: the call now running stops at the first point a spent slice would stop it.
  pauseIs(() => {
    m.pauseAt = 0;
  });
  /** The calls open now: those of the stacks being run, or of the evaluation a pause stopped. */
  /** The calls kept open now, innermost first: those of the stacks being run, or of the evaluation a pause stopped. */
  const openRecords = (): { paused: boolean; records: OpenRecord[]; part: V | undefined; scope: ScopeV | undefined } | undefined => {
    const paused = m.evaluating ? undefined : ready.find((t) => t.paused !== undefined);
    if (!m.evaluating && paused === undefined) return undefined;
    const stacks = paused === undefined ? stacksRun.map((S) => S.frames) : [paused.frames];
    const records: OpenRecord[] = [];
    // A pause may stand just before the frame of a call told is begun: that call is open too, and is the part begun last.
    const about = paused?.paused?.item;
    const begun = about instanceof Call ? about.ctl?.open : undefined;
    if (begun !== undefined) records.push(begun);
    const [part, scope] = paused?.paused === undefined ? [m.nowPart, m.nowScope] : begun !== undefined ? [begun.call, begun.inner] : [paused.paused.part, paused.paused.scope];
    for (let i = stacks.length - 1; i >= 0; i--)
      for (let j = stacks[i].length - 1; j >= 0; j--) {
        const record = stacks[i][j].ctl?.open;
        if (record !== undefined) records.push(record);
      }
    return { paused: paused !== undefined, records, part, scope };
  };
  /**
   * Where the evaluation now is within an open call: the scope the next call inward was met in, or the scope of
   * the part begun last. Either is this call's only where its nearest call is this one: an argument is evaluated
   * when it is needed, in the scope it was written in.
   */
  const whereIn = (records: readonly OpenRecord[], i: number, scope: ScopeV | undefined): ScopeV | undefined => {
    const r = records[i];
    const below = i === 0 ? scope : records[i - 1].site;
    return r.inner === undefined ? undefined : below !== undefined && below.call === r.inner ? below : r.inner;
  };
  const openNow = (all: boolean): Open => {
    const now = openRecords();
    if (now === undefined) return { calls: [] };
    const { records, part } = now;
    const calls = records.map((r, i): OpenCall => {
      const names: { name: string; value: Value }[] = [];
      const listed = new Set<string>();
      const name = (n: string, value: V): void => {
        if (listed.has(n)) return;
        listed.add(n);
        names.push({ name: n, value: out(through(value)) });
      };
      r.fn.params.forEach((p, j) => name(p.name, r.given[j]));
      for (let s = whereIn(records, i, now.scope); s !== undefined && (all || s !== r.inner?.parent); s = s.parent) for (const [sym, b] of s.bindings) name(sym.fqn, b.memo ?? b.value);
      return { function: out(r.fn), call: out(r.call), ...(r.call.at === undefined ? {} : { at: r.call.at }), given: r.given.map((g) => out(through(g))), names };
    });
    if (!now.paused || part === undefined) return { calls };
    const at = part instanceof Expr ? part.at : undefined;
    return { calls, part: out(part), ...(at === undefined ? {} : { at }) };
  };
  /**
   * The scope an expression is evaluated in at a pause, within one open call: the names that call can read where
   * the evaluation now is, and each of its parameters under its name.
   */
  const scopeWithin = (n: unknown): ScopeV => {
    const now = m.evaluating ? undefined : openRecords();
    if (now === undefined || !now.paused) throw new InterfaceError("evaluate: `within` is read only at a pause");
    if (typeof n !== "number" || !Number.isInteger(n) || n < 0 || n >= now.records.length) throw new InterfaceError(`evaluate: \`within\` names no open call: there are ${now.records.length}`);
    const r = now.records[n];
    const scope = new ScopeV(whereIn(now.records, n, now.scope) ?? r.site);
    r.fn.params.forEach((p, j) => {
      const sym = intern(p.name);
      if (!scope.bindings.has(sym)) scope.bindings.set(sym, { value: r.given[j], memo: undefined, rests: [] });
    });
    return scope;
  };
  const kernel: Kernel = {
    interfaceVersion: INTERFACE_VERSION,
    variant: VARIANT,
    ...shared,
    open: (how) => openNow(how?.all === true),

    fill: (cell, value, how): Advance => {
      const c = into(cell, "the cell");
      if (!(c instanceof CellV)) throw new InterfaceError("fill: not a cell");
      if (c.filled) throw new InterfaceError("fill: the cell is already filled");
      c.value = asData(into(value, "the value"), "what a cell is filled with");
      c.filled = true;
      // What waits for this cell is taken up by the next `advance`, in the order it came to
      // wait, after what waits for cells filled before it.
      for (const r of waitersOf.get(c) ?? []) if (tk.live(r)) tk.enqueue(r.task, false);
      // Held, the value is only recorded.
      return how?.hold === true ? { ended: "complete", steps: 0, refuted: [], claims: [] } : kernel.advance(how);
    },
    waiting: () => {
      return waitedNow().map((c) => out(c) as Cell);
    },
    kept: () => {
      const waited = new Set(waitedNow());
      m.keptCells = m.keptCells.filter((k) => k.holder.deref() !== undefined && k.cell.deref()?.filled === false);
      const found: CellV[] = [];
      for (const k of m.keptCells) {
        const c = k.cell.deref() as CellV;
        if (!waited.has(c) && !found.includes(c)) found.push(c);
      }
      return found.map((c) => out(c) as Cell);
    },

    evaluate: (expression, limits): Result => {
      if (limits?.within !== undefined && limits.speculative !== true) throw new InterfaceError("evaluate: `within` is read only with `speculative`");
      if (limits?.speculative === true) return speculated(expression, limits);
      const e = into(expression, "the expression");
      const s = new ScopeV(undefined);
      tallies.clear();
      m.cut = false;
      m.collectors = [];
      m.groups = [];
      // The budget is the evaluation's: what `advance` later does for it counts against what is left.
      const mine: Account = (m.account = { left: limits?.steps ?? Infinity, dead: false, handle: undefined });
      m.pauseAt = limits?.slice === undefined ? Infinity : Math.max(1, limits.slice);
      m.pausedNow = false;
      askForgotten();
      const r = within(limits, (): V => {
        const S: Stack = { frames: [], task: undefined, nested: false };
        const x = tk.runStack(S, ev.needStep(ev.evaluate(e, s), s), undefined);
        if (x !== SUSPENDED) return x;
        // It waits. What is given stands for its value, which `current` reads once it is known.
        const t = S.task as Task;
        // A claim that waits reads as a claim not yet decided.
        const slot = new Lazy(ev.claimWaits(t) ? new Expr(ev.CLAIM as V, [PENDING]) : PENDING, s);
        slot.busy = true;
        t.slot = slot;
        taskOf.set(slot, t);
        mine.handle = slot;
        return slot;
      });
      mine.left -= r.steps;
      mine.handle ??= r.value;
      // A spent budget drops what the evaluation had waiting: an answer that comes for it later is ignored.
      if (r.ended === "limit") mine.dead = true;
      const value = r.value ?? e;
      return {
        value: out(value),
        ended: r.ended === "limit" ? "limit" : m.pausedNow ? "paused" : "complete",
        ...(r.ended !== "limit" && m.pausedNow && toldSinceAsked() !== undefined ? { toldSince: toldSinceAsked() as number } : {}),
        steps: r.steps,
        depth: m.deepest,
        refuted: value instanceof Refuted,
        claims: claimRecords(), ...specializingSaid(),
        ...(m.cut ? { cutShort: true as const } : {}),
      };
    },
    advance: (limits): Advance => {
      if (ready.length === 0) return { ended: "complete", steps: 0, refuted: [], claims: [] };
      tallies.clear();
      m.cut = false;
      m.refutedNow = [];
      m.pauseAt = limits?.slice === undefined ? Infinity : Math.max(1, limits.slice);
      m.pausedNow = false;
      askForgotten();
      const limited: Value[] = [];
      // Each task is taken up in the order its answer arrived, and what it wakes straight
      // after it. Once a root comes out refuted, no further effect is performed in this
      // call: only a task that the refutation woke is taken up, to hand it on, and the
      // others stay in line for a later call. Whether there is one is the launcher's to say.
      const r = within(limits, () => {
        for (;;) {
          const i = m.refutedNow.length === 0 ? 0 : ready.findIndex((t) => t.carries);
          if (i < 0 || i >= ready.length) break;
          if (m.pausedNow) break;
          const t = ready.splice(i, 1)[0];
          t.queued = false;
          if (t.account.dead) continue;
          m.cursor = 0;
          // The task runs under what is left of its evaluation's budget, and of this call's.
          const [mine, before, callBudget] = [(m.account = t.account), m.spent, m.budget];
          m.budget = Math.min(callBudget, m.spent + mine.left);
          try {
            tk.resume(t);
          } catch (e) {
            // A spent budget ends the evaluation: what it had paused or waiting is dropped.
            mine.dead = true;
            // Where the call's own budget is spent too, the call has ended at its limit.
            if (!(e instanceof LimitReached) || m.spent - before < mine.left || m.spent >= callBudget) throw e;
            if (mine.handle !== undefined) limited.push(out(mine.handle));
          } finally {
            mine.left -= m.spent - before;
            m.budget = callBudget;
          }
        }
      });
      const refuted: Value[] = [];
      for (const x of m.refutedNow) if (!refuted.includes(out(x))) refuted.push(out(x));
      return {
        ended: r.ended === "limit" ? "limit" : m.pausedNow ? "paused" : "complete",
        ...(r.ended !== "limit" && m.pausedNow && toldSinceAsked() !== undefined ? { toldSince: toldSinceAsked() as number } : {}),
        steps: r.steps,
        refuted,
        claims: claimRecords(), ...specializingSaid(),
        ...(m.cut ? { cutShort: true as const } : {}),
        ...(limited.length > 0 ? { limited } : {}),
      };
    },
    current: (value) => {
      const v = into(value, "the value");
      if (v instanceof Lazy && taskOf.has(v)) return value;
      const now = through(v);
      return now === v ? value : out(now);
    },
  };

  return {
    /** Hands this part the others. It is called once, before anything is evaluated. */
    wire: (parts: Parts): void => {
      ({ tk, ev } = parts);
    },
    pause, kernel,
  };
}

export type Observer = ReturnType<typeof makeObserver>;
