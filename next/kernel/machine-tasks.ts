// The machine's stacks and tasks.
//
// A stack of frames is run until it has a value or waits. What waits becomes
// a task, which is taken up where it stopped when its answer comes. A task
// nothing will read is an orphan. Every other part of the machine calls this
// one.

import { KernelFault } from "./interface.js";
import { CellV, Expr, Fn, Lazy, Refuted, ScopeV, Struct } from "./values.js";
import type { V } from "./values.js";
import type { Frame, Gen, MachineState, Marks, Parts, Registration, Stack, Step, Waitable } from "./machine-state.js";
import { Call, SUSPENDED, Signal, Task, merge } from "./machine-state.js";
import type { Observer } from "./machine-observer.js";

/** Makes the stacks and the tasks of one machine, over its state record. */
export function makeTasks(m: MachineState) {
  const { known, observed } = m.core;
  const { ready, taskOf, waitersOf, interestOf, waitedCells, waitedFor, stacksRun, groupOf, PENDING } = m;
  // The other parts of the machine, handed over by `wire` once all are made.
  let ob!: Observer;

  const watchersOf = new WeakMap<Lazy, Registration[]>();
  const noteCell = (c: CellV): void => {
    if (waitedFor.has(c)) return;
    waitedFor.add(c);
    waitedCells.push(new WeakRef(c));
  };
  /** Gives a value the marks kept for it, where it has none of its own. */
  const marked = (m: Marks | undefined, r: V): V => {
    if (m === undefined) return r;
    if ((r instanceof Expr || r instanceof Struct || r instanceof Fn) && r.owner === undefined) r.owner = m.owner;
    if ((r instanceof Expr || r instanceof Struct || r instanceof Fn) && r.at === undefined) r.at = m.at;
    if (r instanceof Expr) {
      if (r.site === undefined && m.site !== undefined && m.site !== r) r.site = m.site;
      if (m.group !== undefined && !groupOf.has(r)) groupOf.set(r, m.group);
    }
    return r;
  };

  // ---- Tasks ----------------------------------------------------------------
  //
  // A computation that needs a late answer stops where it stands. Its frames, from the
  // point of the wait down to the nearest frame that does not need the value yet, become
  // a task. The frames below go on. When the answer comes, `advance` takes the task up at
  // the point where it stopped.
  //
  // A task is wanted until the frame that was to read its value is gone without reading
  // it. From then it is an orphan: its answer may come, and nothing is done with it.

  const registrations = (of: WeakMap<object, Registration[]>, w: object): Registration[] => {
    let list = of.get(w);
    if (list === undefined) of.set(w, (list = []));
    return list;
  };
  const live = (r: Registration): boolean => !r.task.done && !r.task.orphan && !r.task.account.dead && r.epoch === r.task.epoch;
  /** True where what a task waits for has come. */
  const arrived = (w: Waitable | undefined): boolean =>
    w === undefined ? true : w instanceof CellV ? w.filled : w instanceof Lazy ? !taskOf.has(w) : w.pending.size === 0 || w.refuted !== undefined;
  /** Puts a task in line. An orphan is left where it is. */
  const enqueue = (t: Task, front: boolean): void => {
    if (t.queued || t.done || t.orphan || t.account.dead) return;
    t.queued = true;
    if (front) ready.splice(Math.min(m.cursor++, ready.length), 0, t);
    else ready.push(t);
  };
  /** Records what a suspended task waits for, and which values its frames are working out. */
  const register = (t: Task): void => {
    t.epoch++;
    const on = t.on;
    if (on !== undefined) registrations(waitersOf, on).push({ task: t, epoch: t.epoch, frame: 0 });
    if (on instanceof CellV) noteCell(on);
    t.frames.forEach((f, i) => {
      const c = f.ctl;
      if (c === undefined) return;
      if (c.lazy !== undefined) taskOf.set(c.lazy, t);
      for (const l of c.either ?? []) if (taskOf.has(l)) registrations(waitersOf, l).push({ task: t, epoch: t.epoch, frame: i });
      for (const l of c.watch ?? []) {
        if (!taskOf.has(l)) continue;
        registrations(watchersOf as WeakMap<object, Registration[]>, l).push({ task: t, epoch: t.epoch, frame: i });
      }
      for (const cell of c.cells ?? []) {
        if (cell.filled) continue;
        registrations(interestOf as WeakMap<object, Registration[]>, cell).push({ task: t, epoch: t.epoch, frame: i });
        noteCell(cell);
      }
    });
    if (t.slot !== undefined) taskOf.set(t.slot, t);
    // A value an orphan is working out is wanted again: the part that works it out goes on.
    if (on instanceof Lazy && !t.orphan) rescue(on);
    if (on !== undefined && arrived(on)) enqueue(t, false);
  };
  /**
   * Takes the frames that work out a value, and those above them, out of an orphan into a
   * task of their own, which is wanted. What is left of the orphan waits for that value.
   */
  const rescue = (l: Lazy): void => {
    const u = taskOf.get(l);
    if (u === undefined || !u.orphan || u.slot === l) return;
    const j = u.frames.findIndex((f) => f.ctl?.lazy === l);
    if (j < 0) return;
    const t = new Task(undefined, false, u.account);
    t.frames = u.frames.splice(j);
    t.inherited = u.inherited;
    t.on = u.on;
    t.deliver = u.deliver;
    u.on = l;
    u.deliver = t;
    register(u);
    revive(t);
  };
  /** A task is wanted again, and so is what its frames hold. */
  const revive = (t: Task): void => {
    t.orphan = false;
    for (const f of t.frames)
      for (const l of f.ctl?.holds ?? []) {
        const held = taskOf.get(l);
        if (held !== undefined && held.slot === l && held.orphan) revive(held);
      }
    register(t);
  };
  /**
   * The work of an argument that lost is dropped: its task is an orphan, and nothing is
   * done for it unless something comes to read a value it was working out. A value in it
   * that has a name, or is an entry of a structure, may still be read by something else,
   * so the cell it waits for is kept: a launcher does not abort the operation behind it.
   */
  const cancel = (slot: Lazy, holder?: Lazy): void => {
    const made = orphan([slot]);
    const bySlot = new Map(made.filter((t) => t.slot !== undefined).map((t) => [t.slot as Lazy, t] as const));
    // The value each orphan works for: its own, or that of the task whose frames held it.
    const under = new Map<Task, Lazy>();
    const mark = (t: Task, inherited: Lazy | undefined): void => {
      const named = t.frames.find((f) => f.ctl?.lazy !== undefined)?.ctl?.lazy ?? inherited;
      if (named !== undefined) under.set(t, named);
      for (const f of t.frames) for (const l of f.ctl?.holds ?? []) if (bySlot.has(l)) mark(bySlot.get(l) as Task, named);
    };
    const top = bySlot.get(slot);
    if (top !== undefined) mark(top, holder);
    for (const [t, named] of under) {
      // The cell it waits for, and those its frames will come to wait for.
      const cells = [t.on, ...t.frames.flatMap((f) => f.ctl?.cells ?? [])].filter((c): c is CellV => c instanceof CellV && !c.filled);
      for (const cell of cells) m.keptCells.push({ cell: new WeakRef(cell), holder: new WeakRef(named) });
    }
  };
  /** Nothing will read these values: the tasks working them out are orphans, and so is what those hold. */
  const orphan = (slots: readonly Lazy[]): Task[] => {
    const made: Task[] = [];
    const work = [...slots];
    while (work.length > 0) {
      const l = work.pop() as Lazy;
      const t = taskOf.get(l);
      if (t === undefined || t.slot !== l || t.root || t.orphan || t.done) continue;
      t.orphan = true;
      made.push(t);
      // Nothing holds an orphan but the values it works out: when nothing can reach them it goes.
      if (t.on !== undefined) {
        const list = waitersOf.get(t.on);
        if (list !== undefined) waitersOf.set(t.on, list.filter((r) => r.task !== t));
      }
      if (t.queued) {
        ready.splice(ready.indexOf(t), 1);
        t.queued = false;
      }
      work.push(...abandoned(t));
    }
    return made;
  };
  /** What an orphan's frames held. A value in it that something else waits for is still wanted: its part goes on. */
  const abandoned = (t: Task): Lazy[] => {
    const wantedAt = t.frames.findIndex((f) => f.ctl?.lazy !== undefined && (waitersOf.get(f.ctl.lazy) ?? []).some(live));
    if (wantedAt >= 0) rescue(t.frames[wantedAt].ctl?.lazy as Lazy);
    return t.frames.flatMap((f) => f.ctl?.holds ?? []);
  };
  /** A frame is gone: what it held and did not read is an orphan. */
  const release = (f: Frame): void => {
    const holds = f.ctl?.holds;
    if (holds !== undefined && holds.length > 0) orphan(holds);
  };

  const pushBinds = (c: Call): Frame => {
    const f: Frame = { gen: c.gen as Gen, marks: undefined, collector: c.collector, group: c.group, capped: c.cap !== undefined, cap: 0, saved: 0, remaining: 0, ctl: c.ctl };
    if (f.collector !== undefined) m.collectors.push(f.collector);
    if (f.group !== undefined) m.groups.push(f.group);
    if (c.cap !== undefined) {
      f.saved = m.budget;
      f.cap = m.budget = Math.min(m.budget, m.spent + c.cap);
    }
    return f;
  };
  const popBinds = (f: Frame): void => {
    if (f.collector !== undefined) m.collectors.pop();
    if (f.group !== undefined) m.groups.pop();
    if (f.capped) m.budget = f.saved;
    if (f.ctl !== undefined) release(f);
  };
  /** Moves the frames from a place up into a task that waits. */
  const park = (t: Task, frames: Frame[], from: number, on: Waitable | undefined, deliver: Task | undefined): void => {
    // The whole of a task taken up again keeps its frames where they are.
    const moved = from === 0 && t.frames === frames ? frames : frames.splice(from);
    let [nCollectors, nGroups] = [0, 0];
    for (let j = moved.length - 1; j >= 0; j--) {
      const f = moved[j];
      if (f.collector !== undefined) nCollectors++;
      if (f.group !== undefined) nGroups++;
      if (f.capped) {
        f.remaining = f.cap - m.spent;
        m.budget = f.saved;
      }
    }
    m.collectors.length -= nCollectors;
    m.groups.length -= nGroups;
    t.inherited = [...m.groups];
    t.frames = moved;
    t.on = on;
    t.deliver = deliver;
    register(t);
  };
  /** Calls a frame's hook as the frame stands: what the frames above it collect is not its own. */
  const atLevel = (frames: Frame[], i: number, hook: () => V | undefined): V | undefined => {
    let [nCollectors, nGroups] = [0, 0];
    for (let j = i + 1; j < frames.length; j++) {
      if (frames[j].collector !== undefined) nCollectors++;
      if (frames[j].group !== undefined) nGroups++;
    }
    const [heldCollectors, heldGroups] = [m.collectors.splice(m.collectors.length - nCollectors), m.groups.splice(m.groups.length - nGroups)];
    try {
      return hook();
    } finally {
      m.collectors.push(...heldCollectors);
      m.groups.push(...heldGroups);
    }
  };
  /** Frames whose value nothing will read are kept as an orphan: a value one of them is working out may yet be wanted. */
  const shelve = (frames: Frame[], from: number, on: Waitable, deliver: Task | undefined): void => {
    const t = new Task(undefined, false, m.account);
    t.orphan = true;
    park(t, frames, from, on, deliver);
    orphan(abandoned(t));
  };
  /**
   * The frame on top waits for something. Going down the stack, the nearest frame that
   * does not need the value yet takes the frames above it into a task, is handed a value
   * that stands for the task's, and goes on. With no such frame the whole stack waits.
   */
  const suspend = (S: Stack, on: Waitable): { value: V } | { error: Signal } | undefined => {
    const frames = S.frames;
    for (let i = frames.length - 1; i >= 0; i--) {
      const c = frames[i].ctl;
      if (c === undefined) continue;
      if (c.onSuspend !== undefined) {
        const answer = atLevel(frames, i, c.onSuspend);
        if (answer !== undefined) {
          shelve(frames, i + 1, on, undefined);
          return { error: new Signal(answer) };
        }
      }
      if (c.boundary === true) {
        const slot = new Lazy(PENDING, c.scope as ScopeV);
        slot.busy = true;
        (c.holds ??= []).push(slot);
        park(new Task(slot, true, m.account), frames, i + 1, on, undefined);
        return { value: slot };
      }
    }
    if (S.nested) throw new KernelFault("an evaluation that may not wait came to wait");
    let t = S.task;
    if (t === undefined) {
      // The top of an evaluation: a root.
      t = S.task = new Task(undefined, true, m.account);
      t.root = true;
    } else t.frames = frames;
    park(t, frames, 0, on, undefined);
    return undefined;
  };

  /**
   * Runs a stack until it has a value or waits. The frames are generators; a frame that
   * ends by handing on another call is replaced by it, so a call that is the value of its
   * function's body takes no room.
   */
  const runStack = (S: Stack, start: Step | undefined, thrown: Signal | undefined, marks0?: Marks): V | typeof SUSPENDED => {
    if (!observed()) return runStackOf(S, start, thrown, marks0);
    stacksRun.push(S);
    try {
      return runStackOf(S, start, thrown, marks0);
    } finally {
      stacksRun.pop();
    }
  };
  const runStackOf = (S: Stack, start: Step | undefined, thrown: Signal | undefined, marks0?: Marks): V | typeof SUSPENDED => {
    const frames = S.frames;
    let item = start as Step; // what is being worked out for the frame on top
    let marks: Marks | undefined = marks0; // the marks its value will take
    let failed = thrown !== undefined;
    let error: unknown = thrown;
    for (;;) {
      while (!failed && item instanceof Call) {
        const call: Call = item;
        // A slice that is spent pauses here, before the next thing is run. An evaluation
        // made from inside another is not paused: it is over soon.
        // Nor is anything paused while it is evaluated ahead of what is done: that is short too.
        if (m.spent >= m.pauseAt && !S.nested && !m.ahead && call.wait === undefined) {
          ob.pause(S, call, marks);
          return SUSPENDED;
        }
        if (call.wait !== undefined) {
          let answer: { value: V } | { error: Signal } | undefined;
          try {
            answer = suspend(S, call.wait);
          } catch (e) {
            failed = true;
            error = e;
            continue;
          }
          if (answer === undefined) return SUSPENDED;
          marks = undefined;
          if ("error" in answer) {
            failed = true;
            error = answer.error;
          } else item = answer.value;
          break;
        }
        marks = merge(call.marks, marks);
        if (call.thunk !== undefined) {
          const was = m.nesting;
          m.nesting = 0;
          try {
            item = call.thunk();
          } catch (e) {
            failed = true;
            error = e;
          } finally {
            m.nesting = was;
          }
          continue;
        }
        const f = pushBinds(call);
        try {
          const res = f.gen.next(undefined as never);
          item = res.value;
          if (!res.done) {
            f.marks = marks;
            frames.push(f);
            if (++m.standing + m.nesting > m.deepest) m.deepest = m.standing + m.nesting;
            marks = undefined;
          } else popBinds(f);
        } catch (e) {
          popBinds(f);
          failed = true;
          error = e;
        }
      }
      if (!failed) item = marked(marks, item as V);
      marks = undefined;
      if (frames.length === 0) {
        if (failed) throw error;
        return item as V;
      }
      const f = frames[frames.length - 1];
      try {
        const res = failed ? f.gen.throw(error) : f.gen.next(item as V);
        failed = false;
        item = res.value;
        if (res.done) {
          frames.pop();
          m.standing--;
          popBinds(f);
          marks = f.marks;
        }
      } catch (e) {
        frames.pop();
        m.standing--;
        popBinds(f);
        failed = true;
        error = e;
      }
    }
  };
  /** Runs a call to its value, from inside the running of another. It may not wait. */
  const run = (start: Step): V => runStack({ frames: [], task: undefined, nested: true }, start, undefined) as V;

  /** A task is over: its value is written where it goes, and what waited for it is put in line. */
  const finish = (t: Task, x: V): void => {
    t.done = true;
    t.result = x;
    const slot = t.slot;
    if (slot !== undefined) {
      taskOf.delete(slot);
      if (t.fills) {
        slot.busy = false;
        slot.value = x;
        slot.done = x instanceof Refuted || known(x);
        slot.rests = [...t.base.values()];
      }
      woke(slot, x);
    }
    if (!t.root) return;
    if (x instanceof Refuted) m.refutedNow.push(x);
    for (const g of t.memberOf) {
      g.pending.delete(t);
      if (x instanceof Refuted && g.refuted === undefined) g.refuted = x;
      if (!arrived(g)) continue;
      for (const r of waitersOf.get(g) ?? []) {
        if (!live(r)) continue;
        if (g.refuted !== undefined) r.task.carries = true;
        enqueue(r.task, false);
      }
    }
  };
  /** A value being worked out is settled: what waited for it goes on straight after, and a refutation reaches what watched it. */
  const woke = (slot: Lazy, x: V | undefined): void => {
    for (const r of waitersOf.get(slot) ?? []) {
      if (!live(r)) continue;
      if (x instanceof Refuted) r.task.carries = true;
      enqueue(r.task, true);
    }
    if (!(x instanceof Refuted)) return;
    for (const r of watchersOf.get(slot) ?? []) {
      if (!live(r) || r.task.queued) continue;
      r.task.woken = { frame: r.frame, value: x };
      r.task.carries = true;
      enqueue(r.task, true);
    }
  };
  /** Work a block left going: it is a root from here, and every sequence around it waits for it. */
  const detach = (t: Task): void => {
    if (t.done || t.root) return;
    t.root = true;
    t.memberOf = [...m.groups];
    for (const g of t.memberOf) g.pending.add(t);
  };
  /** Takes a task up at the point where it stopped. */
  const resume = (t: Task): void => {
    t.epoch++;
    t.carries = false;
    if (t.slot !== undefined) taskOf.delete(t.slot);
    const woken = t.woken;
    t.woken = undefined;
    const handed = woken === undefined ? t.deliver?.result : undefined;
    const [wasOn, wasDeliver] = [t.on as Waitable, t.deliver];
    const paused = t.paused;
    t.paused = undefined;
    t.deliver = undefined;
    t.on = undefined;
    const [outerCollectors, outerGroups, outerBudget] = [m.collectors, m.groups, m.budget];
    m.collectors = [t.base];
    m.groups = [...t.inherited];
    for (const f of t.frames) {
      if (f.collector !== undefined) m.collectors.push(f.collector);
      if (f.group !== undefined) m.groups.push(f.group);
      if (f.capped) {
        f.saved = m.budget;
        f.cap = m.budget = Math.min(m.budget, m.spent + f.remaining);
      }
      if (f.ctl?.lazy !== undefined) taskOf.delete(f.ctl.lazy);
    }
    // What was above a frame that a watched refutation woke is given up.
    if (woken !== undefined && t.frames.length > woken.frame + 1) shelve(t.frames, woken.frame + 1, wasOn, wasDeliver);
    const S: Stack = { frames: t.frames, task: t, nested: false };
    try {
      const r =
        paused !== undefined
          ? runStack(S, paused.item, undefined, paused.marks)
          : S.frames.length === 0
            ? (handed as V)
            : runStack(S, handed, woken === undefined ? undefined : new Signal(woken.value));
      if (r !== SUSPENDED) finish(t, r);
    } catch (e) {
      // Its steps ran out, or it failed: what it was doing is dropped, and nothing it was to give comes.
      t.done = true;
      if (t.slot !== undefined) taskOf.set(t.slot, t);
      throw e;
    } finally {
      [m.collectors, m.groups, m.budget] = [outerCollectors, outerGroups, outerBudget];
    }
  };

  return {
    /** Hands this part the others. It is called once, before anything is evaluated. */
    wire: (parts: Parts): void => {
      ({ ob } = parts);
    },
    live, enqueue, register, cancel, park, runStack, run, woke, detach, resume,
  };
}

export type Tasks = ReturnType<typeof makeTasks>;
