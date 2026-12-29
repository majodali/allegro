// The machine's shared types and its state record.
//
// The types are those more than one part of the machine names: a call still
// to be run, a frame, a task, a specialized instance. The state record is
// the machine's shared variables as one object: each part is handed the
// record, so all read and write the same state.
//
// The parts are next/kernel/machine-tasks.ts, machine-evaluation.ts,
// machine-rules.ts, machine-specializer.ts and machine-observer.ts.
// next/kernel/machine.ts puts them together.

import type { Place, Rest, Untouched } from "./interface.js";
import { createCore } from "./core.js";
import type { Walk } from "./walk.js";
import { CellV, Expr, Fn, Lazy, Param, Refuted, ScopeV, Sym } from "./values.js";
import type { Account, Mark, V } from "./values.js";
import type { Tasks } from "./machine-tasks.js";
import type { Evaluation } from "./machine-evaluation.js";
import type { Rules } from "./machine-rules.js";
import type { Specializer } from "./machine-specializer.js";
import type { Observer } from "./machine-observer.js";

/** Inside a walk: walks a part and gives back its answer, typed. */
export function* answer<T>(part: Walk<T>): Walk<T> {
  return (yield part) as T;
}

/** What evaluating gives: a value, or a call still to be run. */
export type Step = V | Call;
/** A frame: it asks for calls to be run, is handed their values, and ends in a value or in a call that takes its place. */
export type Gen = Generator<Call, Step, V>;
/** The marks a value takes from what was evaluated to give it. */
export interface Marks {
  readonly owner: Mark | undefined;
  readonly site: Expr | undefined;
  readonly group: MGroup | undefined;
  readonly at: Place | undefined;
}
/** A call still to be run: a frame, or a function `run` calls in its place. */
/** Something a computation waits for: a late answer, a value another task is working out, or the work a sequence's first part started. */
export type Waitable = CellV | Lazy | MGroup;
/** The work a sequence's first part started and that still goes on. */
export interface MGroup {
  readonly pending: Set<Task>;
  refuted: Refuted | undefined;
}
/** What a frame tells `run` about itself. */
export interface Ctl {
  /** True while the frame does not need the value it asked for: a wait above it becomes a task, and the frame goes on. */
  boundary?: boolean;
  /** The scope of a boundary frame. */
  scope?: ScopeV;
  /** The value evaluated when needed that this frame is working out. */
  lazy?: Lazy;
  /** True where the frame's value is the value it asked for, unchanged. */
  pass?: boolean;
  /** Called when the frame is first made to wait. A value it gives is the frame's answer at once, and nothing waits. */
  onSuspend?: () => V | undefined;
  /** Values being worked out whose refutation refutes this frame. */
  watch?: Lazy[];
  /** Values tasks are working out for this frame: orphans if the frame goes without reading them. */
  holds?: Lazy[];
  /** Values being worked out, any of which settles what the frame waits for. */
  either?: Lazy[];
  /** The claims found waiting while the frame looked ahead, and how many evaluations of each. */
  heldWaits?: Map<Expr, number>;
  /** Cells the frame will come to wait for, beyond the one it waits for now. */
  cells?: CellV[];
  /** The call this frame keeps open while a host listens. */
  open?: OpenRecord;
}
/** A call kept open: the function, the call as written, what it was given, the scope of its body where it has one, and the scope the call was met in. */
export interface OpenRecord {
  readonly fn: Fn;
  readonly call: Expr;
  readonly given: readonly V[];
  readonly inner: ScopeV | undefined;
  readonly site: ScopeV;
}
export class Call {
  marks: Marks | undefined = undefined;
  /** What the evaluation rests on is collected here while the frame lives. */
  collector: Map<string, Rest> | undefined = undefined;
  /** The sequence whose first part the frame evaluates. */
  group: MGroup | undefined = undefined;
  /** A budget of steps for the frame. */
  cap: number | undefined = undefined;
  ctl: Ctl | undefined = undefined;
  /** Set on a call that only says what the frame waits for. */
  wait: Waitable | undefined = undefined;
  constructor(readonly gen: Gen | undefined, readonly thunk: (() => Step) | undefined) {}
}
/** One frame of a stack. */
export interface Frame {
  readonly gen: Gen;
  marks: Marks | undefined;
  readonly collector: Map<string, Rest> | undefined;
  readonly group: MGroup | undefined;
  readonly capped: boolean;
  /** The budget in force while the frame runs, and the one before it. */
  cap: number;
  saved: number;
  /** The steps left to the frame while its task waits. */
  remaining: number;
  readonly ctl: Ctl | undefined;
}
/** A suspended stack: the frames of a computation that waits or is paused, and what it waits for. */
export class Task {
  /** Where a slice paused it: what was about to be run, and the marks its value will take. */
  paused: { item: Step; marks: Marks | undefined; part: V | undefined; scope: ScopeV | undefined } | undefined = undefined;
  frames: Frame[] = [];
  on: Waitable | undefined = undefined;
  /** The task whose value this one is handed when it goes on. */
  deliver: Task | undefined = undefined;
  /** A watched value came out refuted: the frame that watched it, and the refutation. */
  woken: { frame: number; value: V } | undefined = undefined;
  /** True for the top of an evaluation and for work a block left going: its refutation is reported. */
  root = false;
  done = false;
  result: V | undefined = undefined;
  queued = false;
  /** True where nothing will read its value: the frame that was to read it is gone. */
  orphan = false;
  /** True where what woke it is a refutation, which it only has to hand on. */
  carries = false;
  /** Raised each time it is taken up: what it registered for before no longer counts. */
  epoch = 0;
  /** What its own work rests on. */
  readonly base = new Map<string, Rest>();
  /** The sequences around it when it was split off, outermost first. */
  inherited: MGroup[] = [];
  /** The sequences that wait for it to be over. */
  memberOf: MGroup[] = [];
  /** `slot` is where its value goes. `fills` is true where the task itself must write it there. */
  constructor(public slot: Lazy | undefined, readonly fills: boolean, readonly account: Account) {}
}
/** Thrown into a frame to hand it an answer in place of the value it asked for. */
export class Signal {
  constructor(readonly value: V) {}
}
export interface Registration {
  readonly task: Task;
  readonly epoch: number;
  readonly frame: number;
}
/** A stack being run. */
export interface Stack {
  readonly frames: Frame[];
  task: Task | undefined;
  readonly nested: boolean;
}
export const SUSPENDED = Symbol("suspended");
/** The marks of an inner evaluation come first; an outer one fills what is still missing. */
export const merge = (inner: Marks | undefined, outer: Marks | undefined): Marks | undefined =>
  inner === undefined ? outer : outer === undefined ? inner : { owner: inner.owner ?? outer.owner, site: inner.site ?? outer.site, group: inner.group ?? outer.group, at: inner.at ?? outer.at };

export const VARIANT = "machine-k18";
/** What was said of expressions under one set of places and one set of own parameters: the sayings, and the expressions whose saying is empty for good. */
export type Said = { readonly sayings: WeakMap<Expr, string[]>; readonly empty: WeakSet<Expr> };
/**
 * While a function is specialized: which values are the program's and not the function's.
 * One made before the specialization began is. So is one made while such a value was
 * worked out: a value of the program first needed during the specialization is the
 * program's still, with every part of it. `before` is the count of values made when the
 * specialization began; `ranges` are the counts between which a value of the program was
 * worked out, in order and apart; `within` is how many such stand one inside another now.
 */
export type Programs = NonNullable<MachineState["programs"]>;
/**
 * A specialized instance: the function the specializer makes for one function as written and the arguments
 * of it that are known. `args` holds a value where the argument is known and nothing where
 * it is not; `params` are the specialized instance's own, one for each argument not known; `ref` stands for
 * the specialized instance in what is left until the function made is put together, where it becomes the
 * name the specialized instance is bound to; `left` is what is left of the body, once it is evaluated.
 */
/**
 * One thing a branch has learned: the expression of this key has this value. A field fact says of a
 * value not known what it carries in a field: `about` is the value, `field` the field, and the key is
 * of the two together (`fieldKey`), so no expression's key is the same.
 */
export interface Fact { readonly key: number; readonly value: V; readonly about: V; readonly field?: Sym }
export interface Specialized {
  readonly fn: Fn;
  readonly args: readonly (V | undefined)[];
  /** For each argument, whether it was `also(first, value)` with something known of the value: the instance is handed the first as an unknown, before the value's own. */
  readonly after?: readonly boolean[];
  /** The knowledge it was made with, as `knowing` writes it: none for the instance that knows nothing. */
  readonly knowing: string;
  readonly params: Param[];
  readonly ref: Param;
  left?: V;
  /** For the instance that knows nothing: what its body looked up, in its own terms. Only of these can knowledge apply to the function. */
  readonly asks: Set<string>;
  /** Each thing in `asks` as it was asked, in the instance's own terms: said again in a caller's terms where the caller's body is itself being noted (`chosen`). */
  readonly questions: { readonly of: V; readonly field?: Sym }[];
  /** The keys of what its unknown arguments were at the call it was made at. */
  readonly places: readonly (number | undefined)[];
  /** True once its body is evaluated. */
  whole: boolean;
  /** The instance of the same function and arguments that knows nothing: itself, for that one. */
  readonly general?: Specialized;
  /** What it was made knowing something of, as `knowing` says each: nothing more can be learned of these at a call. */
  readonly knows: readonly string[];
  /** What the answer of any call of it carries, by the field's name: read off what its body left, once that is whole (`givesOf`). */
  gives?: Given;
  /** True where something asked what a call of it carries while its body was open and nothing was known of that yet. */
  askedOpen?: boolean;
  /** True where a body other than its own called it while its own was open: it reaches itself through others. */
  calledElsewhere?: boolean;
  /** Where its body is a loop split from the paths that end it: those paths (`splitOf`). */
  split?: Split;
}
/**
 * A loop split from the paths that end it.
 * The instance's body gives back, where a path ends the loop, a structure: the number of the path, then what
 * the paths read of the instance's unknowns. A call of the instance from outside its body is the path the
 * number says, with each unknown read from that structure (`finished`).
 */
export interface Split {
  /** The paths that end the loop, each as the body left it, in the order of their numbers. */
  readonly ends: readonly V[];
  /** The unknowns of the instance the paths read, in the order the loop gives them back. */
  readonly read: readonly Param[];
}
/** What an answer carries, by the name of each field known. */
export type Given = ReadonlyMap<string, { readonly field: Sym; readonly values: readonly V[] }>;
/**
 * Set during a speculative evaluation: what it made and has not needed, the functions it
 * met, and the refutations found in parts that do not refute the whole.
 */
export interface Reaching { readonly lazies: Lazy[]; readonly why: Map<Lazy, Untouched["kind"]>; readonly instances: { fn: Fn; instance: { args: readonly V[]; value: Lazy } }[]; readonly fns: Fn[]; readonly opened: Set<Fn>; readonly found: { reason: string; at?: Place }[]; readonly noted: Set<Refuted> }
/** The functions being opened while evaluating ahead. */
/**
 * The functions being opened ahead, innermost first: each with what its call was given, where a call opened it,
 * and the one it was opened in. Kept as a chain and not a list, so that a value put off can hold the chain as
 * it stood where the value was written at no cost.
 */
export interface Opened {
  readonly fn: Fn;
  readonly given: readonly V[] | undefined;
  readonly up: Opened | undefined;
  /** The conditions not decided when it was opened, and the specialization and the body it was opened in. */
  readonly unsure: number;
  readonly within: object | undefined;
  readonly body: object | undefined;
}

/** Makes the state record of one machine. */
export const makeState = () => {
  const core = createCore();
  /**
   * What the machine holds that changes as it runs. One record, so that every part of the machine
   * reads and writes the same state.
   */
  const m = {
    /** What the kernel does that is no evaluation (next/kernel/core.ts): every part reads it from here. */
    core,
    /** The instances of each module: one for each distinct set of arguments. */
    instancesOf: new WeakMap<Fn, { args: readonly V[]; value: Lazy }[]>(),
    /**
     * The tasks `advance` is to take up, in order. A task is put here when what it waits for
     * arrives, so answers are acted on in the order they arrive.
     */
    ready: [] as Task[],
    /** Where in `ready` a task woken by the one now running is put: straight after it. */
    cursor: 1,
    /**
     * Cells that are kept: no task waits for them, and a value with a name or an entry of
     * a structure still holds their answer. Each goes when its answer comes, when a task
     * comes to wait for it, or when nothing can reach the value any more.
     */
    keptCells: [] as { readonly cell: WeakRef<CellV>; readonly holder: WeakRef<Lazy> }[],
    /** The roots that came out refuted in the call of `advance` now running. */
    refutedNow: [] as V[],
    /** The evaluation whose work is being done now. */
    account: { left: Infinity, dead: false, handle: undefined } as Account,
    /** The count of steps at which the call now running pauses: its slice. */
    pauseAt: Infinity,
    /** True once the call now running has paused a task. */
    pausedNow: false,
    /**
     * While an expression is evaluated in the scope of a pause: what to put back when it is over. A value of the
     * paused run that the expression needed is evaluated for the expression and not kept, so the run goes on in
     * the steps it would have taken.
     */
    scratch: undefined as { readonly from: number; readonly undo: (() => void)[] } | undefined,
    /** While a host listens: the expression whose evaluation was begun last, and its scope. */
    nowPart: undefined as V | undefined,
    nowScope: undefined as ScopeV | undefined,
    spent: 0,
    budget: Infinity,
    /** What the evaluations now under way rest on: one collector for each claim or binding being evaluated. */
    collectors: [] as Map<string, Rest>[],
    /** The capability part now running, so a cell it makes knows where its answer comes from. */
    running: undefined as Rest | undefined,
    /** True while evaluating what follows something not yet done: no effect is performed there. */
    ahead: false,
    /** True where this call met a refutation and ran out of steps while looking for more. */
    cut: false,
    /** True while a function is specialized: both branches of a conditional whose condition is unknown are evaluated. */
    speculative: false,
    /**
     * How many evaluations stand one inside another on the host's stack. An expression nested
     * in its own arguments is evaluated so. Past NESTED, the evaluation is handed to `run`,
     * which starts it from its own place on the host's stack, and the count begins again.
     */
    nesting: 0,
    /**
     * The frames kept waiting now in this piece of evaluation, and the most there were at once
     * with the evaluations standing inside one another: the evaluation's depth. A measure
     * beside steps: a function that calls itself and then goes on keeps a frame for each call,
     * where a loop keeps none. Frames set aside to wait on a cell are not followed.
     */
    standing: 0,
    deepest: 0,
    /** What every `specialize` of the evaluation took together: `Result.specializing` says each. */
    specializing: { calls: 0, steps: 0, instances: 0, parts: 0, written: 0 },
    /**
     * While a function is specialized: the values evaluated ahead that came to something not
     * known. Each is final for that specialization: what is left of it is not evaluated again.
     * A call it left as a call would otherwise be opened one level further at every use.
     */
    finals: undefined as Set<Lazy> | undefined,
    programs: undefined as { readonly before: number; readonly ranges: [number, number][]; within: number; readonly anew: WeakSet<object>; readonly scopes: Map<ScopeV, { readonly owner: Specialized | undefined; readonly n: number; readonly facts: readonly Fact[] }>; current: Specialized | undefined; facts: Fact[]; readonly standsFor: Map<Param, V>; readonly asking: Specialized[]; readonly using: Set<Fact>[]; readonly answers: WeakMap<Lazy, { facts: readonly Fact[]; value: Lazy }[]>; readonly keys: WeakMap<Expr, number>; readonly unkeyed: WeakSet<Expr>; readonly said: WeakMap<object, WeakMap<object, Said>>; readonly instancesMade: Map<Fn, Specialized[]>; readonly made: Specialized[]; readonly finals: Set<Lazy> } | undefined,
    /** True while a value left unevaluated is evaluated ahead at the end of a specialization, outside any specialized instance's body. */
    forcing: false,
    /** How many scopes have been numbered for writing out: a number is never used twice, so a function made and specialized again keeps its names apart. */
    scopesNumbered: 0,
    /** In a speculative evaluation: how many conditions it could not decide enclose what is being evaluated. */
    unsure: 0,
    reaching: undefined as Reaching | undefined,
    opened: undefined as Opened | undefined,
    /**
     * While what is written after a refutation, or after a claim that waits, is looked over: the values that were worked out and are
     * still not known, each with the functions being opened then, and how much had moved on when that began. See `lookedOver`.
     */
    lookedOver: undefined as Map<Lazy, { readonly opened: Opened | undefined; readonly moved: number }> | undefined,
    /** How often a value came to be known or a function was opened: where neither happened, looking again finds nothing. */
    moved: 0,
    /** The sequences whose first part is being evaluated now, outermost first. */
    groups: [] as MGroup[],
    /** True while a call into the kernel is running: only then is laying out a joined value charged. */
    evaluating: false,
    /** The unfilled cells met while evaluating ahead: what is held will come to wait for them. */
    seenAhead: undefined as Set<CellV> | undefined,
    numbers: 0,
    /** The task whose value each value being worked out will be. */
    taskOf: new WeakMap<Lazy, Task>(),
    /** What waits for each cell, value and sequence, in the order it came to wait. */
    waitersOf: new WeakMap<object, Registration[]>(),
    interestOf: new WeakMap<CellV, Registration[]>(),
    /** The cells something has waited for, in the order they were first waited for. */
    waitedCells: [] as WeakRef<CellV>[],
    waitedFor: new WeakSet<CellV>(),
    /** While a host listens: the stacks being run, outermost first. */
    stacksRun: [] as Stack[],
    /**
     * The structures made by evaluating one written out in a body: its keys are those written, so it cannot grow from
     * call to call.
     */
    writtenOut: new WeakSet<object>(),
    groupOf: core.thenGroups as unknown as WeakMap<Expr, MGroup>,
    /** What stands in a value being worked out by a task until the task writes it. */
    PENDING: new Expr(new Param("pending"), []),
    /**
     * While a function is specialized: for a refutation that a branch or a value of the body came to, the
     * expression that came to it, as written. What is left is written with that expression (`asBody`): a
     * function's body holds no refutation, and a run of it comes to the refutation where the original does.
     */
    refutedFrom: new WeakMap<Refuted, V>(),
    /**
     * The values that hold an expression left, made to hold it once for all its uses. Such a value
     * is seen through wherever it is met: in the body that made it, and in a function made inside
     * that body, to which a value of the body is otherwise a value not yet known.
     */
    heldLeft: new WeakSet<Lazy>(),
    /** The specialized instance each unknown made for one is an unknown of. */
    unknownOf: new WeakMap<Param, object>(),
  };
  return m;
};

/** The state record of one machine. */
export type MachineState = ReturnType<typeof makeState>;

/** The parts of one machine, each as the others call it. */
export interface Parts {
  readonly tk: Tasks;
  readonly ev: Evaluation;
  readonly ru: Rules;
  readonly sp: Specializer;
  readonly ob: Observer;
}
