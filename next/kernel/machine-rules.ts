// The machine's rules of facts and fields.
//
// While a function is specialized: what a branch learns from its condition,
// what is known of an expression left or of a field of a value not known,
// and what every entry of a structure carries. The evaluator and the
// specializer ask what is known here and nowhere else.

import type { FactTold, Specializing } from "./interface.js";
import { walked, type Walk } from "./walk.js";
import { Bits, CellV, Decided, Expr, Fn, KernelPrim, Key, Lazy, NameRef, Param, Prim, Quoted, Refuted, ScopeV, Struct, Sym, Writer } from "./values.js";
import type { V } from "./values.js";
import type { Fact, Given, MachineState, Parts, Specialized, Step } from "./machine-state.js";
import { answer } from "./machine-state.js";
import type { Tasks } from "./machine-tasks.js";
import type { Evaluation } from "./machine-evaluation.js";
import type { Specializer } from "./machine-specializer.js";

/** Makes the rules of facts and fields of one machine, over its state record. */
export function makeRules(m: MachineState) {
  const {
    kernelPrims, settled, TRUE, FALSE, out, seen, through, known, keep, sameInformation, fieldsExist, carriedBy,
    truthOf, tell, observed,
  } = m.core;
  const { writtenOut, heldLeft, unknownOf } = m;
  // The other parts of the machine, handed over by `wire` once all are made.
  let tk!: Tasks;
  let ev!: Evaluation;
  let sp!: Specializer;

  // ---- What a branch learns from its condition -------------------------------------------
  //
  // While a function is specialized and both branches of a conditional are evaluated, each
  // knows how the condition came out. A fact is one such thing: that an expression has a
  // value. In the branch where the condition held, the condition is true, and where it is an
  // equality with a known value, the other side is that value. In the other branch the
  // condition is false, and nothing more is concluded.
  //
  // Two expressions are the same where what is left of them has the same content. Equality
  // is the same either way round, and nothing else is. Only an expression that performs
  // nothing can be learned about: one of pure primitives over parameters, known values and
  // such expressions. Reading a cell is no effect: a cell is filled once.
  //
  // An answer is kept with the facts it used. A value evaluated in a branch may have used
  // what the branch knows; its answer then serves only where those facts hold, and elsewhere
  // the value is evaluated again. A value that used none has one answer, as it always had.

  /** A number for each object, and one for each shape: two expressions of one content have one key. */
  const numbered = new WeakMap<object, number>();
  const shapes = new Map<string, number>();
  const numberOfObject = (o: object): number => {
    let n = numbered.get(o);
    if (n === undefined) numbered.set(o, (n = ++m.numbers));
    return n;
  };
  const numberOfShape = (text: string): number => {
    let n = shapes.get(text);
    if (n === undefined) shapes.set(text, (n = ++m.numbers));
    return n;
  };
  /** The kernel's primitives that compute and do nothing else, for this purpose: those of one step, and reading a part and choosing. */
  const PERFORMS_NOTHING = new Set(["join", "length", "slice", "same", "count", "kind", "key", "symbol", "spelling", "get", "if", "carried", "refuse"]);
  /** Whether a function, as `leftOf` finds it, computes and does nothing else: a primitive declared pure, or one of the kernel's that performs nothing. */
  const performsNothing = (f: V | undefined): f is Prim | KernelPrim => (f instanceof Prim && f.declaration.purity === "pure") || (f instanceof KernelPrim && (PERFORMS_NOTHING.has(f.name) || f instanceof Writer));
  /**
   * Notes in `empty` that an expression comes out empty for good. That is so where its function is there and
   * performs something (`part` is left out), or where the part that came out empty is itself noted so. An expression
   * that came out empty for want of an answer that may yet come (a function or a part not yet evaluated) is not noted.
   */
  const noteEmpty = (empty: WeakSet<Expr>, x: Expr, part?: V): void => {
    if (part === undefined) {
      if (leftOf(x.fn) !== undefined) empty.add(x);
      return;
    }
    const left = leftOf(part);
    if (left instanceof Expr && empty.has(left)) empty.add(x);
  };
  /** Through the values evaluated ahead: what is left of one, or its value. One not yet evaluated is not seen through. */
  const leftOf = (v: V): V | undefined => {
    let x = v;
    while (x instanceof Lazy) {
      if (!x.done && !m.finals?.has(x) && !heldLeft.has(x)) return undefined;
      x = x.value;
    }
    return x instanceof Decided ? leftOf(x.inner) : x;
  };
  /**
   * The key of an expression's content, or nothing where it may perform something or is not yet evaluated.
   *
   * The walk keeps a stack of its own, so an expression's depth costs memory and not the host's
   * stack, and there is no count of levels. A key once found is kept with the expression (`keys`). So is
   * an expression that can never have one (`unkeyed`): it performs something, or holds a part
   * that does. Without these, each expression of a deep chain would be walked to the bottom again.
   *
   * An expression with no key for want of an answer that may yet come (its
   * function or a part is not yet evaluated) is kept in neither, so a deep chain above such a part is
   * walked down to it from every level, and the work grows with the square of the depth. No program
   * tried leaves such a part under a deep chain: the oracle's chains, and chains over an undecided
   * choice, grow in step with the depth. A memo that is right would hold the part it waits for and
   * lapse when that part is evaluated (`done`, or in `finals`).
   */
  const keyOf = (p: NonNullable<typeof m.programs>, v: V): number | undefined => {
    const x = leftOf(v);
    if (x instanceof Expr) {
      const kept = p.keys.get(x);
      if (kept !== undefined) return kept;
    }
    return walked(keyOfWalk(p, v));
  };
  const keyOfWalk = function* (p: NonNullable<typeof m.programs>, v: V): Walk<number | undefined> {
    const content = yield* answer(contentKeyOfWalk(p, v));
    if (content !== undefined) return content;
    // What is left of a value may be something with no content to compare: a call left as a
    // call, say. The value is still one value, evaluated once: it is itself wherever it is read.
    let [x, innermost]: [V, Lazy | undefined] = [v, undefined];
    while (x instanceof Lazy && (x.done || m.finals?.has(x) || heldLeft.has(x))) [innermost, x] = [x, x.value];
    return innermost !== undefined && !(x instanceof Lazy) ? numberOfObject(innermost) : undefined;
  };
  const contentKeyOfWalk = function* (p: NonNullable<typeof m.programs>, v: V): Walk<number | undefined> {
    const x = leftOf(v);
    if (x === undefined) return undefined;
    // A value that carries a field is not the value that carries none: reading a field can be learned about, so the two are told apart.
    if (x instanceof Bits) return x.bitLength <= 512 && x.whole && x.fields === undefined ? numberOfShape(`b${x.bitLength}:${Array.from(x.bytes).join(",")}`) : numberOfObject(x);
    // The empty structure is written wherever nothing is given, and is one content each time.
    if (x instanceof Struct && x.entries.length === 0 && x.fields === undefined) return numberOfShape("empty");
    if (x instanceof Sym) return numberOfShape(`s${x.fqn}`);
    // A refutation left in a branch: two with one reason and nothing refuted are one content.
    if (x instanceof Refuted) return x.about === undefined ? numberOfShape(`r${x.reason}`) : numberOfObject(x);
    if (x instanceof Param) {
      // A specialized instance's own unknown stands, for the call it was made at, for what it was given there:
      // so what the caller's branch knows of that is known of it. What it stands for was evaluated before the
      // instance was made, so the walk goes down and not round (see `saidWalk`).
      const given = p.standsFor.get(x);
      return (given === undefined ? undefined : yield* answer(keyOfWalk(p, given))) ?? numberOfObject(x);
    }
    if (x instanceof Prim || x instanceof KernelPrim || x instanceof Struct || x instanceof Fn || x instanceof Key || x instanceof CellV || x instanceof Quoted) return numberOfObject(x);
    if (!(x instanceof Expr)) return undefined;
    const kept = p.keys.get(x);
    if (kept !== undefined) return kept;
    if (p.unkeyed.has(x)) return undefined;
    const f = leftOf(x.fn);
    if (!performsNothing(f)) {
      noteEmpty(p.unkeyed, x);
      return undefined;
    }
    const parts: number[] = [];
    for (const a of x.args) {
      const k = yield* answer(keyOfWalk(p, a));
      if (k === undefined) {
        noteEmpty(p.unkeyed, x, a);
        return undefined;
      }
      parts.push(k);
    }
    // Equality is the same either way round.
    if (f instanceof KernelPrim && f.name === "same") parts.sort((m, n) => m - n);
    const key = numberOfShape(`(${numberOfObject(f)} ${parts.join(" ")})`);
    p.keys.set(x, key);
    return key;
  };
  /** Tells a host that listens one thing the specializer did. Called only where `observed()`: what is told is put together only then. */
  const did = (part: V, what: Specializing): void => tell(part, { kind: "specializing", did: what });
  const factTold = (f: Fact): FactTold => ({ about: out(f.about), values: [out(f.value)], ...(f.field === undefined ? {} : { field: f.field.fqn }) });
  /** What a branch or a claim learns, told to a host that listens. */
  const learns = (p: NonNullable<typeof m.programs>, condition: V, held: boolean): Fact[] => {
    const facts = learnt(p, condition, held);
    if (observed()) did(condition, { what: "learnt", condition: out(leftOf(condition) ?? condition), held, facts: facts.length });
    return facts;
  };
  /** Tells a host that listens that what a branch or a claim learnt is in force no longer. */
  const lapses = (condition: V, held: boolean, facts: number): void => {
    if (observed()) did(condition, { what: "lapsed", condition: out(leftOf(condition) ?? condition), held, facts });
  };
  /** What a branch learns: from the condition as it was left, and how it came out. */
  const learnt = (p: NonNullable<typeof m.programs>, condition: V, held: boolean): Fact[] => {
    const c = leftOf(condition);
    if (!(c instanceof Expr)) return [];
    const facts: Fact[] = [];
    const key = keyOf(p, c);
    if (key !== undefined) facts.push({ key, value: held ? TRUE : FALSE, about: c });
    const f = leftOf(c.fn);
    // That two values are the same bits says nothing of what each carries: where a field is
    // registered, what is not known is not taken to be the value it was found equal to.
    if (f instanceof KernelPrim && f.name === "same" && held && c.args.length === 2 && !fieldsExist()) {
      const [a, b] = [leftOf(c.args[0]), leftOf(c.args[1])];
      for (const [value, other] of [[a, b], [b, a]] as const) {
        if (value === undefined || other === undefined || !(value instanceof Bits || value instanceof Sym || value instanceof Quoted) || known(other)) continue;
        const k = keyOf(p, other);
        if (k !== undefined) facts.push({ key: k, value, about: other });
      }
    }
    // A truth that carries a field is the truth it was written on: what is learned of the one is learned of the other.
    if (f instanceof Writer && c.args.length === 2) facts.push(...learnt(p, c.args[0], held));
    // A truth given after another thing is evaluated is that truth: what is learned of the one is learned of the other.
    if (f instanceof KernelPrim && f.name === "also" && c.args.length === 2) facts.push(...learnt(p, c.args[1], held));
    // `a != b` is written as a choice between false and true on `a == b`: what is learned of it is learned of the equality.
    if (f instanceof KernelPrim && f.name === "if" && c.args.length === 3) {
      const [yes, no] = [leftOf(c.args[1]), leftOf(c.args[2])];
      const [y, n] = [yes === undefined ? undefined : truthOf(yes), no === undefined ? undefined : truthOf(no)];
      if (y !== undefined && n !== undefined && y !== n) facts.push(...learnt(p, c.args[0], held === y));
    }
    return facts;
  };
  /** For each body being specialized, the expressions left in it so far, by the key of their content. */
  const joinedIn = new WeakMap<object, Map<number, { readonly one: Lazy; readonly facts: readonly Fact[] }>>();
  const MIXED = { mixed: true };
  const bodyOfLeft = new WeakMap<object, object | null>();
  /**
   * The body an expression left can be written in: the specialized instance whose unknowns it
   * holds, or nothing where it holds none of any instance. One that holds the unknowns of two
   * is written in neither.
   */
  const bodyOf = (v: V, depth: number): object | null => {
    const x = leftOf(v);
    if (x instanceof Param) return unknownOf.get(x) ?? null;
    if (x === undefined) return MIXED;
    if (!(x instanceof Expr || (x instanceof Struct && !settled.has(x)) || x instanceof Fn)) return null;
    const had = bodyOfLeft.get(x);
    if (had !== undefined) return had;
    if (depth > 200) return MIXED;
    let body: object | null = null;
    for (const part of x instanceof Expr ? [x.fn, ...x.args] : x instanceof Fn ? [x.body] : x.entries.map(([, e]) => e)) {
      const b = bodyOf(part, depth + 1);
      if (b === null || b === body) continue;
      body = body === null ? b : MIXED;
      if (body === MIXED) break;
    }
    bodyOfLeft.set(x, body);
    return body;
  };
  /**
   * Equal expressions joined. An expression left that has the content of one left before in
   * the same body is that one: both are one value, worked out once wherever the function made
   * is run. Only an expression that performs nothing has a content to compare.
   */
  const joinedAs = (r: Expr, scope: ScopeV): V => {
    const p = m.programs;
    if (p === undefined || p.within > 0 || m.finals === undefined) return r;
    // An expression over plain parts costs no more worked out twice than held and read twice.
    if (!r.args.some((a) => leftOf(a) instanceof Expr)) return r;
    const key = walked(contentKeyOfWalk(p, r));
    if (key === undefined) return r;
    const within = bodyOf(r, 0);
    if (within === MIXED) return r;
    const body = within ?? p;
    let had = joinedIn.get(body);
    if (had === undefined) joinedIn.set(body, (had = new Map()));
    // It is the one left before only where that one was left knowing no more than is known here: then,
    // wherever this one is worked out, that one's place was reached. Two in the two branches of a test
    // are each worked out at most once as they stand, and holding them as one would only cost.
    const before = had.get(key);
    if (before !== undefined && before.facts.every((f, i) => p.facts[i] === f)) return before.one;
    const one = new Lazy(r, scope);
    m.finals.add(one);
    heldLeft.add(one);
    if (before === undefined) had.set(key, { one, facts: p.facts });
    return one;
  };
  const IF = kernelPrims.get("if");
  const ALSO = kernelPrims.get("also");
  /** The kernel's own primitives a use of which is carried into the branches of a choice: each needs its arguments and works out a value from them alone. */
  const CARRIED = new Set(["get", "same", "length", "kind", "count"]);
  /**
   * A use of a choice carried into its branches. Where a primitive that needs its arguments
   * is applied to a choice not yet decided, both of whose branches are known, and all else it
   * is given is known, the primitive is worked out for each branch: what is left is the choice
   * between the two answers, or the one answer where a branch around this use knows how the
   * choice's condition came out. Where either branch does not come to a known value, the
   * application is left as it was.
   *
   * Where the two answers are the same, the answer is given after the condition (`also`): the
   * condition may be refuted, and a refutation is not dropped with a choice that no longer matters.
   */
  const carriedIn = (r: Expr, fn: V, scope: ScopeV): Step => {
    if (!((fn instanceof KernelPrim && CARRIED.has(fn.name)) || (fn instanceof Prim && fn.declaration.purity === "pure")) || leftOf(r.fn) !== fn) return r;
    // An argument that is a choice on a condition decided here is the side the condition chooses: where a use
    // was carried into the sides of a choice, the choice met again in a side is that side.
    if (m.programs !== undefined && m.programs.facts.length > 0) {
      for (let i = 0; i < r.args.length; i++) {
        const x = leftOf(r.args[i]);
        if (!(x instanceof Expr) || leftOf(x.fn) !== IF || x.args.length !== 3) continue;
        const how = consulted(x.args[0]);
        const truth = how === x.args[0] ? undefined : truthOf(how);
        if (truth === undefined) continue;
        return ev.applied(new Expr(fn, r.args.map((a, j) => (j === i ? x.args[truth ? 1 : 2] : a))), fn, scope);
      }
    }
    let at = -1;
    for (let i = 0; i < r.args.length; i++) {
      if (known(r.args[i])) continue;
      const x = leftOf(r.args[i]);
      if (at >= 0 || !(x instanceof Expr) || leftOf(x.fn) !== IF || x.args.length !== 3) return r;
      at = i;
    }
    if (at < 0) return r;
    const choice = leftOf(r.args[at]) as Expr;
    const [yes, no] = [leftOf(choice.args[1]), leftOf(choice.args[2])];
    if (yes === undefined || no === undefined || yes instanceof Refuted || no instanceof Refuted) return r;
    // A read of a choice between two structures written, by a key that is known, is the choice between what each
    // holds there, whatever is known of that: the parts are read where they are, and no structure is made to read them from.
    // A side that is itself such a choice is read the same way, to a few levels.
    const readable = (x: V | undefined, depth: number): boolean =>
      x instanceof Struct ? known(x) || writtenOut.has(x) : x instanceof Expr && depth < 4 && leftOf(x.fn) === IF && x.args.length === 3 && readable(leftOf(x.args[1]), depth + 1) && readable(leftOf(x.args[2]), depth + 1);
    const reads = fn instanceof KernelPrim && (fn.name === "get" || fn.name === "count") && at === 0 && readable(yes, 0) && readable(no, 0);
    if (!reads && (!known(yes) || !known(no))) return r;
    // What comes of a branch is a value made anew, as what any primitive works out is: which branch it came of is not the program's to know.
    const p = m.programs;
    const anew = (x: V): V => {
      if (p === undefined || p.within > 0) return x;
      const made = x instanceof Bits && !p.anew.has(x) ? keep(x, new Bits(x.bytes, x.bitLength)) : x;
      if (made instanceof Bits || made instanceof Struct) p.anew.add(made);
      return made;
    };
    const one = (x: V): Step => ev.after(ev.applied(new Expr(fn, r.args.map((a, i) => (i === at ? x : a))), fn, scope), (got) => (got instanceof Lazy || got instanceof Refuted ? got : anew(got)));
    // Only a plain value is carried: bits, a symbol. A structure chosen stays a choice, and what reads it carries its own use.
    const plain = (x: V): boolean => { const y = seen(x); return y instanceof Bits || y instanceof Sym; };
    const how = consulted(choice.args[0]);
    const truth = how === choice.args[0] ? undefined : truthOf(how);
    if (truth !== undefined) return one(truth ? yes : no);
    const whole = (x: V): boolean => plain(x) || (reads && !(x instanceof Refuted));
    return ev.after(one(yes), (y) =>
      !whole(y) ? r : ev.after(one(no), (n) => (!whole(n) ? r : plain(y) && plain(n) && sameInformation(y, n) ? new Expr(ALSO as V, [choice.args[0], y]) : new Expr(IF as V, [choice.args[0], y, n]))),
    );
  };
  /**
   * The condition a choice is written on. A condition that is itself a choice between a truth
   * and its opposite is the inner choice's condition, the branches as they were or the other
   * way about.
   */
  const choiceOf = (condition: V): [V, boolean] => {
    const c = leftOf(condition);
    if (!(c instanceof Expr) || leftOf(c.fn) !== IF || c.args.length !== 3) return [condition, false];
    const [yes, no] = [leftOf(c.args[1]), leftOf(c.args[2])];
    const [y, n] = [yes === undefined || !known(yes) ? undefined : truthOf(yes), no === undefined || !known(no) ? undefined : truthOf(no)];
    return y !== undefined && n !== undefined && y !== n ? [c.args[0], n] : [condition, false];
  };
  /** True where a choice on this condition between these two is the condition itself: the condition is a comparison by `same`, which gives a truth and nothing else, and the choice is of true where it holds and false where it does not. */
  const truthOfComparison = (condition: V, then: V, otherwise: V): boolean => {
    const c = leftOf(condition);
    if (!(c instanceof Expr)) return false;
    const f = leftOf(c.fn);
    if (!(f instanceof KernelPrim && f.name === "same")) return false;
    const [y, n] = [seen(then), seen(otherwise)];
    return y instanceof Bits && n instanceof Bits && sameInformation(y, TRUE) && sameInformation(n, FALSE);
  };
  // ---- What is known, asked in one place --------------------
  //
  // The specializer asks what is known here and nowhere else. There are two questions: what an expression
  // left comes to, and what a value that is not known carries in a field. The answer is a value with the
  // facts it rests on, or nothing, which is always right. It comes from a rule of `RULES`, tried in order.
  //
  // A rule is held to four things. It is right: its answer is what evaluating gives, wherever evaluating
  // gives anything. It ends, and searches for nothing: one look at the question, and at most a fixed number
  // of questions of its own. It says what it rests on. And it is told: the trace names the rule.

  /** A question: of `of`, what it comes to, or with `field`, what it carries there. */
  interface Question { readonly of: V; readonly field?: Sym }
  /** An answer. `value` may be a part not evaluated yet: who asks evaluates it, or takes it only where it is a value that cannot grow. */
  interface Answer { readonly value: V; readonly rests: readonly Fact[] }
  interface Rule {
    readonly name: string;
    /** What the rule concludes, in a sentence. */
    readonly says: string;
    readonly answers: (p: NonNullable<typeof m.programs>, q: Question) => Answer | undefined;
    /** The fields of a value the rule can answer for, where it can list them: what a call asks of each thing it hands over. */
    readonly fields?: (p: NonNullable<typeof m.programs>, of: V) => readonly Sym[];
  }
  const NOTHING_GIVEN: Given = new Map();
  /** True of a value that cannot grow without end: known, and there before the specialization. What a fact or an answer may hold. */
  const settledBefore = (p: NonNullable<typeof m.programs>, x: V): boolean =>
    !(x instanceof Refuted || x instanceof Lazy || x instanceof Expr || x instanceof NameRef || x instanceof Param || x instanceof Sym || x instanceof CellV) && known(x) && !(typeof x === "object" && x !== null && p.anew.has(x));
  /** How many values a set of a field's values holds at most: over this the field is not known. */
  const SET_BOUND = 4;
  /** Two sets of a field's values as one, each value once; nothing where that is over the bound. */
  const united = (a: readonly V[], b: readonly V[]): readonly V[] | undefined => {
    const all = [...a];
    for (const v of b) if (!all.some((w) => sameInformation(w, v))) all.push(v);
    return all.length > SET_BOUND ? undefined : all;
  };
  /**
   * What two branches give: the fields both give, each with the values either gives. A field one branch does not
   * give is not known. A branch that gives no answer at all (`undefined`) takes nothing away.
   */
  const joined = (a: Given | undefined, b: Given | undefined): Given | undefined => {
    if (a === undefined) return b;
    if (b === undefined) return a;
    const both = new Map<string, { readonly field: Sym; readonly values: readonly V[] }>();
    for (const [name, g] of a) {
      const other = b.get(name);
      const values = other === undefined ? undefined : united(g.values, other.values);
      if (values !== undefined) both.set(name, { field: g.field, values });
    }
    return both;
  };
  /** What an answer carries, as a host is told it: one fact for each field, with its set of values. */
  const givenTold = (gives: Given, left: V): FactTold[] => [...gives.values()].map((g) => ({ about: out(left), value: out(g.values[0]), values: g.values.map(out), field: g.field.fqn }));
  /**
   * What a part left gives, read by its shape and evaluating nothing.
   * `undefined` is a part that gives no answer: it is refuted. A shape not read here gives nothing,
   * which is always right. The reading follows conditionals and nothing else that nests, and stops at a depth.
   */
  /** The value of what is given after other things are evaluated: what `also` gives, however deep. */
  const givenValue = (v: V): V => {
    let x = v;
    for (let e = leftOf(x), depth = 0; e instanceof Expr && leftOf(e.fn) === ALSO && e.args.length === 2 && depth < 16; e = leftOf(x), depth++) x = e.args[1];
    return x;
  };
  const givesOf = (p: NonNullable<typeof m.programs>, v: V, of: Specialized, facts: readonly Fact[], depth = 0): Given | undefined => {
    const x = leftOf(v);
    if (x === undefined || depth > 64) return NOTHING_GIVEN;
    if (x instanceof Refuted) return undefined;
    if (x instanceof Param) {
      // An unknown of the instance carries what the instance was made knowing of it: it is called only where that holds.
      const known = new Map<string, { readonly field: Sym; readonly values: readonly V[] }>();
      for (const fact of facts) if (fact.field !== undefined && settledBefore(p, fact.value) && fieldKey(p, x, fact.field) === fact.key) known.set(fact.field.fqn, { field: fact.field, values: [fact.value] });
      return known;
    }
    if (x instanceof Expr) {
      const f = leftOf(x.fn);
      if (f instanceof Writer && x.args.length === 2) {
        const held = seen(givenValue(x.args[1]));
        return settledBefore(p, held) ? new Map([[f.field.fqn, { field: f.field, values: [held] }]]) : NOTHING_GIVEN;
      }
      if (f instanceof KernelPrim && f.name === "if" && x.args.length === 3) return joined(givesOf(p, x.args[1], of, facts, depth + 1), givesOf(p, x.args[2], of, facts, depth + 1));
      if (f instanceof KernelPrim && (f.name === "then" || f.name === "also") && x.args.length === 2) return givesOf(p, x.args[1], of, facts, depth + 1);
      if (f instanceof KernelPrim && f.name === "refuse") return undefined;
      const instance = sp.instanceNamed(p, f);
      // A path whose answer is the answer of a call of the instance itself takes nothing away: what the paths that
      // do not call again give, a call one deeper gives, and so this one does. A call of another
      // instance whose body is still open gives nothing here.
      if (instance === of) return undefined;
      return instance?.gives ?? NOTHING_GIVEN;
    }
    if (!(x instanceof Bits || x instanceof Struct || x instanceof Fn) || !settledBefore(p, x)) return NOTHING_GIVEN;
    const carried = new Map<string, { readonly field: Sym; readonly values: readonly V[] }>();
    for (const [field, held] of carriedBy(x) ?? []) {
      const value = seen(givenValue(held));
      if (settledBefore(p, value)) carried.set(field.fqn, { field, values: [value] });
    }
    return carried;
  };
  // ---- What every entry of a structure carries ----
  //
  // One question more: what does every entry of this carry in a field? It is asked where an entry is read by a
  // place that is not known, and answered by the head of what is asked, from where the entries of the result come:
  //
  //   a structure                  the entries it holds
  //   an entry put                 the entries of the first, and what is put
  //   a field written              the entries of what it is written on
  //   a conditional not decided    the entries of one branch or of the other
  //   a call of an instance        asked of what the instance left, in its terms
  //   a parameter of an instance   asked of the call
  //
  // Nothing is set when a structure is made: the expression left is the record, and the question is answered
  // from it when it is asked. The question is said as a field of its own, so a fact of it is kept, carried to a
  // call and matched on what a body asked as a fact of any field is.
  const eachFields = new Map<string, { readonly each: Sym; readonly of: Sym }>();
  const eachOf = (field: Sym): Sym => {
    for (const e of eachFields.values()) if (e.of.fqn === field.fqn) return e.each;
    const each = new Sym(`items ${field.fqn}`);
    eachFields.set(each.fqn, { each, of: field });
    return each;
  };
  /** The answer for a structure of no entry, and for a path that gives no answer: it takes nothing away from what the others say. */
  const NO_ENTRY: V = new Param("no entry");
  /** What two sources of entries carry alike: one that has no entry takes nothing away. */
  const alike = (a: V | undefined, b: V | undefined): V | undefined => (a === undefined || b === undefined ? undefined : a === NO_ENTRY ? b : b === NO_ENTRY ? a : sameInformation(a, b) ? a : undefined);
  /** The body of an instance being read for a call of it: what the call hands over, and what was found of each unknown of the instance. */
  interface Within {
    readonly instance: Specialized;
    readonly args: readonly V[];
    readonly outer: Within | undefined;
    /** What every entry of an unknown carries, and what the unknown itself carries: each asked of the call once. */
    readonly each: Map<number, V | undefined>;
    readonly own: Map<number, V | undefined>;
    /** The calls of the instance to itself met in its body: what each hands over is held to what was found. */
    calls: (readonly V[])[];
  }
  const EACH_DEPTH = 48;
  const EACH_ENTRIES = 32;
  const refusal = (branch: V): boolean => {
    const left = leftOf(branch);
    const head = left instanceof Expr ? leftOf(left.fn) : undefined;
    return left instanceof Refuted || (head instanceof KernelPrim && head.name === "refuse");
  };
  /** A question asked in the body being specialized: by the rules, with what the answer rests on kept. */
  const askedHere = (p: NonNullable<typeof m.programs>, of: V, field: Sym, rests: Fact[]): V | undefined => {
    const a = asked(p, { of, field });
    if (a === undefined) return undefined;
    const value = seen(a.value);
    if (value !== NO_ENTRY && !settledBefore(p, value)) return undefined;
    rests.push(...a.rests);
    return value;
  };
  const eachAt = (p: NonNullable<typeof m.programs>, v: V, field: Sym, within: Within | undefined, rests: Fact[], depth: number): V | undefined =>
    within === undefined ? askedHere(p, v, eachOf(field), rests) : entriesCarry(p, v, field, within, rests, depth);
  const fieldAt = (p: NonNullable<typeof m.programs>, v: V, field: Sym, within: Within | undefined, rests: Fact[], depth: number): V | undefined =>
    within === undefined ? askedHere(p, v, field, rests) : entryCarries(p, v, field, within, rests, depth);
  /** What every entry of `v` carries in the field, by the head of `v`: nothing where the head is not one of the table's. */
  const entriesCarry = (p: NonNullable<typeof m.programs>, v: V, field: Sym, within: Within | undefined, rests: Fact[], depth: number): V | undefined => {
    if (depth > EACH_DEPTH) return undefined;
    const x = leftOf(v);
    if (x === undefined) return undefined;
    if (x instanceof Refuted) return NO_ENTRY;
    if (x instanceof Param) {
      const at = within === undefined ? -1 : within.instance.params.indexOf(x);
      if (within === undefined || at < 0 || at >= within.args.length) return undefined;
      if (!within.each.has(at)) within.each.set(at, eachAt(p, within.args[at], field, within.outer, rests, depth + 1));
      return within.each.get(at);
    }
    if (x instanceof Struct) {
      if (x.entries.length > EACH_ENTRIES) return undefined;
      let all: V | undefined = NO_ENTRY;
      for (const [, e] of x.entries) {
        all = alike(all, fieldAt(p, e, field, within, rests, depth + 1));
        if (all === undefined) return undefined;
      }
      return all;
    }
    if (!(x instanceof Expr)) return undefined;
    const f = leftOf(x.fn);
    if (f instanceof Writer && x.args.length === 2) return eachAt(p, x.args[0], field, within, rests, depth + 1);
    if (f instanceof KernelPrim) {
      if (f.name === "refuse") return NO_ENTRY;
      if ((f.name === "then" || f.name === "also") && x.args.length === 2) return eachAt(p, x.args[1], field, within, rests, depth + 1);
      if (f.name === "if" && x.args.length === 3) {
        const [a, b] = [x.args[1], x.args[2]].map((branch) => (refusal(branch) ? NO_ENTRY : eachAt(p, branch, field, within, rests, depth + 1)));
        return alike(a, b);
      }
      if (f.name === "put" && x.args.length === 3) {
        const first = eachAt(p, x.args[0], field, within, rests, depth + 1);
        return first === undefined ? undefined : alike(first, fieldAt(p, x.args[2], field, within, rests, depth + 1));
      }
      return undefined;
    }
    const instance = sp.instanceNamed(p, f);
    if (instance === undefined) return undefined;
    // A call of the instance whose body is being read, in that body: its answer carries what this reading finds,
    // where what it hands over is as what was found of each unknown. That is held below, and the call takes nothing away.
    for (let w = within; w !== undefined; w = w.outer)
      if (w.instance === instance) {
        if (w !== within) return undefined;
        within.calls.push(x.args);
        return NO_ENTRY;
      }
    if (!instance.whole || instance.left === undefined || instance.split !== undefined) return undefined;
    const inner: Within = { instance, args: x.args, outer: within, each: new Map(), own: new Map(), calls: [] };
    // What is found of an unknown is first what the call hands over carries. A call of the instance to itself may
    // hand over more: a structure of no entry, and then one of an entry. So what is found is widened by what each
    // such call hands over, and the body read again, until nothing changes. Each unknown changes once at most.
    for (let turn = 0; turn < 2 * instance.params.length + 2; turn++) {
      inner.calls = [];
      const all = entriesCarry(p, instance.left, field, inner, rests, depth + 1);
      if (all === undefined) return undefined;
      let changed = false;
      for (let c = 0; c < inner.calls.length; c++) {
        const handed = inner.calls[c];
        const [eachBefore, ownBefore] = [inner.each.size, inner.own.size];
        for (const [at, held] of [...inner.each]) {
          const wider = at < handed.length ? alike(held, entriesCarry(p, handed[at], field, inner, rests, depth + 1)) : undefined;
          if (wider === undefined) return undefined;
          if (wider !== held) (inner.each.set(at, wider), (changed = true));
        }
        for (const [at, held] of [...inner.own]) {
          const again = at < handed.length ? entryCarries(p, handed[at], field, inner, rests, depth + 1) : undefined;
          if (held === undefined || again === undefined || alike(held, again) !== held || again === NO_ENTRY) return undefined;
        }
        if (inner.each.size !== eachBefore || inner.own.size !== ownBefore) changed = true;
      }
      if (!changed) return all;
    }
    return undefined;
  };
  /** What `v` carries in the field, read in the body of an instance for a call of it: by its head, and of an unknown by what the call hands over. */
  const entryCarries = (p: NonNullable<typeof m.programs>, v: V, field: Sym, within: Within, rests: Fact[], depth: number): V | undefined => {
    if (depth > EACH_DEPTH) return undefined;
    const x = leftOf(v);
    if (x === undefined) return undefined;
    if (x instanceof Refuted) return NO_ENTRY;
    if (x instanceof Param) {
      const at = within.instance.params.indexOf(x);
      if (at < 0 || at >= within.args.length) return undefined;
      if (!within.own.has(at)) within.own.set(at, fieldAt(p, within.args[at], field, within.outer, rests, depth + 1));
      return within.own.get(at);
    }
    if (x instanceof Bits || x instanceof Struct || x instanceof Fn) {
      const held = [...(carriedBy(x) ?? [])].find(([f]) => f.fqn === field.fqn);
      const value = held === undefined ? undefined : seen(held[1]);
      return value !== undefined && settledBefore(p, value) ? value : undefined;
    }
    if (!(x instanceof Expr)) return undefined;
    const f = leftOf(x.fn);
    if (f instanceof Writer && x.args.length === 2) {
      if (f.field.fqn !== field.fqn) return entryCarries(p, x.args[0], field, within, rests, depth + 1);
      const value = seen(x.args[1]);
      return settledBefore(p, value) ? value : undefined;
    }
    if (f instanceof KernelPrim) {
      if (f.name === "refuse") return NO_ENTRY;
      if ((f.name === "then" || f.name === "also") && x.args.length === 2) return entryCarries(p, x.args[1], field, within, rests, depth + 1);
      if (f.name === "if" && x.args.length === 3) {
        const [a, b] = [x.args[1], x.args[2]].map((branch) => (refusal(branch) ? NO_ENTRY : entryCarries(p, branch, field, within, rests, depth + 1)));
        return alike(a, b);
      }
      // An entry read by its place carries what every entry carries.
      if (f.name === "get" && x.args.length === 2) return entriesCarry(p, x.args[0], field, within, rests, depth + 1);
      return undefined;
    }
    const given = sp.instanceNamed(p, f)?.gives?.get(field.fqn);
    return given !== undefined && given.values.length === 1 ? given.values[0] : undefined;
  };
  const GIVEN_AFTER: Rule = {
    name: "what is given after another",
    says: "a value given after another is evaluated, or after another is over, carries what the value itself carries",
    answers: (p, q) => {
      const w = leftOf(q.of);
      const f = w instanceof Expr ? leftOf(w.fn) : undefined;
      return w instanceof Expr && f instanceof KernelPrim && (f.name === "also" || f.name === "then") && w.args.length === 2 ? asked(p, { ...q, of: w.args[1] }, false) : undefined;
    },
    fields: (p, of) => {
      const w = leftOf(of);
      const f = w instanceof Expr ? leftOf(w.fn) : undefined;
      return w instanceof Expr && f instanceof KernelPrim && (f.name === "also" || f.name === "then") && w.args.length === 2 ? RULES.flatMap((rule) => rule.fields?.(p, w.args[1]) ?? []) : [];
    },
  };
  const RULES: readonly Rule[] = [
    {
      name: "what an instance gives back",
      says: "the answer of a call of a specialized instance carries what the instance's body was found to give",
      answers: (p, q) => {
        const w = leftOf(q.of);
        const f = w instanceof Expr ? leftOf(w.fn) : undefined;
        const instance = q.field === undefined ? undefined : sp.instanceNamed(p, f);
        if (instance !== undefined && instance.gives === undefined) instance.askedOpen = true;
        const given = q.field === undefined ? undefined : instance?.gives?.get(q.field.fqn);
        // A set of two or more values answers nothing: which of them the answer carries is not known.
        return given === undefined || given.values.length !== 1 ? undefined : { value: given.values[0], rests: [] };
      },
      fields: (p, of) => {
        const w = leftOf(of);
        const f = w instanceof Expr ? leftOf(w.fn) : undefined;
        return [...(sp.instanceNamed(p, f)?.gives?.values() ?? [])].filter((g) => g.values.length === 1).map((g) => g.field);
      },
    },
    {
      name: "a field written in view",
      says: "a value a writer of the field was applied to carries what the writer wrote, whatever the value comes to",
      answers: (_p, q) => {
        const w = leftOf(q.of);
        const writer = w instanceof Expr ? leftOf(w.fn) : undefined;
        return q.field !== undefined && w instanceof Expr && writer instanceof Writer && w.args.length === 2 && writer.field.fqn === q.field.fqn ? { value: w.args[1], rests: [] } : undefined;
      },
      fields: (_p, of) => {
        const w = leftOf(of);
        const writer = w instanceof Expr ? leftOf(w.fn) : undefined;
        return w instanceof Expr && writer instanceof Writer && w.args.length === 2 ? [writer.field] : [];
      },
    },
    {
      name: "a fact in force",
      says: "what a branch, a claim or the call an instance was made for put in force of exactly this",
      answers: (p, q) => {
        if (p.facts.length === 0) return undefined;
        if (q.field !== undefined && (known(q.of) || q.of instanceof Refuted)) return undefined;
        const x = q.field === undefined ? leftOf(q.of) : q.of;
        if (x === undefined || (q.field === undefined && !(x instanceof Expr))) return undefined;
        const key = q.field === undefined ? keyOf(p, x) : fieldKey(p, x, q.field);
        if (key === undefined) return undefined;
        for (let i = p.facts.length - 1; i >= 0; i--) if (p.facts[i].key === key) return { value: p.facts[i].value, rests: [p.facts[i]] };
        return undefined;
      },
    },
    {
      name: "a field a value carries",
      says: "a value that is known carries what it carries",
      answers: (_p, q) => {
        const x = leftOf(q.of);
        const carried = x === undefined || x instanceof Expr || q.field === undefined ? undefined : carriedBy(x);
        const held = carried === undefined ? undefined : [...carried].find(([f]) => f.fqn === q.field?.fqn);
        if (held === undefined) return undefined;
        // What the field holds may not have been needed yet: a list written out carries a type nothing has read.
        // It is evaluated ahead, as an argument is: it performs nothing, and a refutation it comes to is held.
        const e = held[1];
        if (e instanceof Lazy && !e.done && !e.busy && !m.finals?.has(e)) {
          m.collectors.push(new Map());
          try {
            tk.run(ev.evaluate(e, e.scope));
          } finally {
            m.collectors.pop();
          }
        }
        // A symbol that is data is answered quoted: put into a body bare, it would be read as a name.
        const value = seen(e) instanceof Sym && through(e) instanceof Quoted ? through(e) : seen(e);
        // What the field holds may be given after another thing is evaluated (`also`): it is answered as it is, and
        // whoever reads the answer evaluates that thing.
        return value instanceof Lazy || (value instanceof Expr && ev.alsoKnown(value) === undefined) || value instanceof NameRef || value instanceof Refuted ? undefined : { value, rests: [] };
      },
      fields: (_p, of) => {
        const x = leftOf(of);
        return x === undefined || x instanceof Expr ? [] : [...(carriedBy(x)?.keys() ?? [])];
      },
    },
    {
      name: "what every entry carries",
      says: "every entry of a structure carries in a field what each place its entries come from carries there alike",
      answers: (p, q) => {
        const e = q.field === undefined ? undefined : eachFields.get(q.field.fqn);
        if (e === undefined) return undefined;
        const rests: Fact[] = [];
        const value = entriesCarry(p, q.of, e.of, undefined, rests, 0);
        return value === undefined ? undefined : { value, rests };
      },
    },
    {
      name: "an entry by its place",
      says: "an entry read of a structure carries in a field what every entry of the structure carries there",
      answers: (p, q) => {
        const w = leftOf(q.of);
        const f = w instanceof Expr ? leftOf(w.fn) : undefined;
        if (q.field === undefined || !(w instanceof Expr) || !(f instanceof KernelPrim && f.name === "get") || w.args.length !== 2) return undefined;
        // An entry of an entry is asked of what holds both, and no deeper: a read by place of a read by place of
        // a read by place asks nothing, so that a chain of reads asks a bounded number of questions.
        const outer = eachFields.get(q.field.fqn);
        if (outer !== undefined && eachFields.has(outer.of.fqn)) return undefined;
        const a = asked(p, { of: w.args[0], field: eachOf(q.field) });
        return a === undefined || seen(a.value) === NO_ENTRY ? undefined : a;
      },
    },
    {
      name: "what both branches carry",
      says: "a conditional not decided carries in a field what both its branches carry there alike; a branch refuted takes nothing away",
      answers: (p, q) => {
        const w = leftOf(q.of);
        const f = w instanceof Expr ? leftOf(w.fn) : undefined;
        if (q.field === undefined || eachFields.has(q.field.fqn) || !(w instanceof Expr) || !(f instanceof KernelPrim && f.name === "if") || w.args.length !== 3) return undefined;
        const [a, b] = [w.args[1], w.args[2]].map((branch) => {
          const left = leftOf(branch);
          const head = left instanceof Expr ? leftOf(left.fn) : undefined;
          return left instanceof Refuted || (head instanceof KernelPrim && head.name === "refuse") ? ("none" as const) : asked(p, { of: branch, field: q.field });
        });
        if (a === "none") return b === "none" ? undefined : b;
        if (b === "none") return a;
        return a !== undefined && b !== undefined && sameInformation(a.value, b.value) ? { value: a.value, rests: [...a.rests, ...b.rests] } : undefined;
      },
      // The fields it can answer for: those a rule lists for both branches, or for the one that is not refuted.
      fields: (p, of) => {
        const w = leftOf(of);
        const f = w instanceof Expr ? leftOf(w.fn) : undefined;
        if (!(w instanceof Expr) || !(f instanceof KernelPrim && f.name === "if") || w.args.length !== 3) return [];
        const [a, b] = [w.args[1], w.args[2]].map((branch) => {
          const left = leftOf(branch);
          const head = left instanceof Expr ? leftOf(left.fn) : undefined;
          if (left instanceof Refuted || (head instanceof KernelPrim && head.name === "refuse")) return undefined;
          return RULES.flatMap((rule) => rule.fields?.(p, branch) ?? []);
        });
        if (a === undefined) return b ?? [];
        if (b === undefined) return a;
        return a.filter((x) => b.some((y) => y.fqn === x.fqn));
      },
    },
    GIVEN_AFTER,
  ];
  /**
   * The values a field of this may hold, where that is known as a set: read by the shape of what is left, telling
   * nothing and noting nothing. A conditional not decided may hold what either branch may; a call of an instance,
   * what the instance was found to give. Nothing where any path is not known, or the set is over the bound.
   */
  const possible = (p: NonNullable<typeof m.programs>, of: V, field: Sym, depth = 0): readonly V[] | undefined => {
    const w = leftOf(of);
    if (w === undefined || depth > 64) return undefined;
    if (w instanceof Expr) {
      const f = leftOf(w.fn);
      if (f instanceof KernelPrim && f.name === "if" && w.args.length === 3) {
        const sets = [w.args[1], w.args[2]].flatMap((branch): (readonly V[] | undefined)[] => {
          const left = leftOf(branch);
          const head = left instanceof Expr ? leftOf(left.fn) : undefined;
          return left instanceof Refuted || (head instanceof KernelPrim && head.name === "refuse") ? [] : [possible(p, branch, field, depth + 1)];
        });
        if (sets.length === 0 || sets.some((x) => x === undefined)) return undefined;
        return sets.length === 1 ? sets[0] : united(sets[0] as readonly V[], sets[1] as readonly V[]);
      }
      if (f instanceof KernelPrim && (f.name === "also" || f.name === "then") && w.args.length === 2) return possible(p, w.args[1], field, depth + 1);
      const instance = sp.instanceNamed(p, f);
      if (instance !== undefined) return instance.gives?.get(field.fqn)?.values;
      if (f instanceof Writer && w.args.length === 2 && f.field.fqn === field.fqn) return [w.args[1]];
    }
    return undefined;
  };
  /**
   * The one place. What is known of the question, by the first rule that answers; nothing where none does. The
   * instance that knows nothing, while its body is evaluated, notes what is asked, in its own terms: only of
   * that can knowledge apply to the function. What an answer rests on is noted as used.
   */
  /** `told` is false where the question is asked again of what a value is given after: no answer is then told once, by whoever asked. */
  const asked = (p: NonNullable<typeof m.programs>, q: Question, told = true): Answer | undefined => {
    let [answer, by]: [Answer | undefined, Rule | undefined] = [undefined, undefined];
    for (const rule of RULES) {
      answer = rule.answers(p, q);
      by = rule;
      if (answer !== undefined) break;
    }
    // An answer that rests on nothing is the same wherever the function is called: no knowledge of a caller's bears on it.
    const asker = answer !== undefined && answer.rests.length === 0 ? undefined : p.asking[p.asking.length - 1];
    if (asker !== undefined && !(q.field !== undefined && (known(q.of) || q.of instanceof Refuted))) {
      const x = q.field === undefined ? leftOf(q.of) : q.of;
      const text = x === undefined || (q.field === undefined && !(x instanceof Expr)) || (q.field === undefined ? keyOf(p, x) : fieldKey(p, x, q.field)) === undefined ? undefined : saidIn(p, [], x, asker.params)[0];
      const ask = text === undefined ? undefined : q.field === undefined ? text : `${q.field.fqn}@${text}`;
      if (ask !== undefined && x !== undefined && !asker.asks.has(ask)) {
        asker.asks.add(ask);
        asker.questions.push({ of: x, field: q.field });
      }
    }
    if (answer === undefined || by === undefined) {
      if (told && q.field !== undefined && observed() && !known(q.of) && !(q.of instanceof Refuted)) {
        const among = possible(p, q.of, q.field)?.length ?? 0;
        did(q.of, { what: "field", field: q.field.fqn, answered: false, ...(among > 1 ? { among } : {}) });
      }
      return undefined;
    }
    for (const fact of answer.rests) for (const used of p.using) used.add(fact);
    // An answer found through `also` or `then` was told where it was found, by the rule that found it.
    if (by !== GIVEN_AFTER && observed()) did(q.of, q.field === undefined ? { what: "used", rule: by.name, fact: factTold(answer.rests[0] ?? { key: 0, value: answer.value, about: q.of }) } : { what: "field", field: q.field.fqn, answered: true, rule: by.name });
    return answer;
  };
  /** What is known of an expression left: its value, where the one place says. Otherwise the expression. */
  const consulted = (r: V): V => {
    const p = m.programs;
    if (p === undefined || (p.facts.length === 0 && p.asking.length === 0) || r instanceof Refuted) return r;
    return asked(p, { of: r })?.value ?? r;
  };
  /** The key of what a value carries in a field: of the value's key and the field's name together. */
  const fieldKey = (p: NonNullable<typeof m.programs>, value: V, field: Sym): number | undefined => {
    const k = keyOf(p, value);
    return k === undefined ? undefined : numberOfShape(`field ${field.fqn} ${k}`);
  };
  /**
   * An expression said in the terms of a function called: with the place of each unknown
   * argument where that argument stands, so that two calls that hand over different things
   * say the same of what they hand over. Nothing where the expression mentions an unknown of
   * the caller's that is not handed over, or may perform something.
   *
   * The walk keeps a stack of its own, and has no count of levels. It is called for each
   * application left, and a saying is as long as the expression is deep, so what is said of an
   * expression is kept (`said`), for the places or the own parameters it was said under: a
   * deep chain is then said once, and each application above it finds the part below said.
   * Only what stays true is kept: a saying, which holds of the same expression under the same
   * places always, and an empty saying of an expression that performs something or holds a part
   * that is kept empty so (`noteEmpty`). An empty saying for want of an answer that may yet come is not kept.
   *
   * A saying of an expression is `#n`, where n is the number of the text of "say", the function and the
   * sayings of the parts. It holds the number of each part's text and not the text, so it is as long
   * as one level and not as the depth. Equality is all that is asked of a saying: `consulted` puts one
   * in `asks`, `knowing` looks one up there and joins them into the text of an instance's knowledge,
   * which is only compared with another, and they are sorted only to put a set in one order, which any
   * order does. None reaches a saved program, a hash, a diagnostic or a test's output. One text has one
   * number, so two sayings are equal where their texts were.
   */
  const NO_PLACES: readonly (number | undefined)[] = [];
  const NO_OWN: readonly Param[] = [];
  const saidIn = (p: NonNullable<typeof m.programs>, places: readonly (number | undefined)[], v: V, own?: readonly Param[]): string[] =>
    // In an instance's own body the places are not read, so they are one set whatever the caller passes: what is said there is kept for all.
    walked(saidWalk(p, own === undefined ? places : NO_PLACES, v, own));
  const saidWalk = function* (p: NonNullable<typeof m.programs>, places: readonly (number | undefined)[], v: V, own: readonly Param[] | undefined): Walk<string[]> {
    const x = leftOf(v);
    // In an instance's own body, its unknowns are said by their own places, whatever they stand for.
    if (own !== undefined && x instanceof Param && own.includes(x)) return [`p${own.indexOf(x)}`];
    const k = keyOf(p, v);
    // At a call, an expression that is what several arguments are can be said by the place of any of them: lowest first.
    const at = k === undefined || own !== undefined ? [] : places.flatMap((q, i) => (q === k ? [`p${i}`] : []));
    // A value written in the caller's body that is also what an argument is: the body called holds the same
    // value written, and says it by its content. So it is said both ways, by content first.
    if (at.length > 0) return x instanceof Bits || x instanceof Sym ? [`k${k}`, ...at] : at;
    if (x === undefined) return [];
    if (x instanceof Param) {
      // What a Param stands for was evaluated before the instance it belongs to was made (`standsFor` is set
      // only there, to the caller's arguments), so the Params lead down to values and never round to themselves:
      // the walk ends without a count of levels. The count of 400 that the walk had bounded nothing else.
      const given = p.standsFor.get(x);
      return given === undefined ? [] : yield* answer(saidWalk(p, places, given, own));
    }
    if (!(x instanceof Expr)) return k === undefined ? [] : [`k${k}`];
    // A saying depends on the places and on the own parameters both: each is a key of what is kept.
    let byPlaces = p.said.get(own ?? NO_OWN);
    if (byPlaces === undefined) p.said.set(own ?? NO_OWN, (byPlaces = new WeakMap()));
    let kept = byPlaces.get(places);
    if (kept === undefined) byPlaces.set(places, (kept = { sayings: new WeakMap(), empty: new WeakSet() }));
    if (kept.empty.has(x)) return [];
    const known = kept.sayings.get(x);
    if (known !== undefined) return known;
    const f = leftOf(x.fn);
    if (!performsNothing(f)) {
      noteEmpty(kept.empty, x);
      return [];
    }
    let ways: string[][] = [[]];
    for (const a of x.args) {
      const ts = yield* answer(saidWalk(p, places, a, own));
      if (ts.length === 0) {
        noteEmpty(kept.empty, x, a);
        return [];
      }
      // Every way of saying each part, up to a few: the first is the one with the lowest places.
      ways = ways.flatMap((w) => ts.map((t) => [...w, t])).slice(0, 8);
    }
    const same = f instanceof KernelPrim && f.name === "same";
    const said = ways.map((parts) => `#${numberOfShape(`say ${numberOfObject(f)} ${(same ? [...parts].sort() : parts).join(" ")}`)}`);
    kept.sayings.set(x, said);
    return said;
  };
  /**
   * The knowledge that applies to a call of a function: the facts in force about what the
   * function's body looks up. `asks` is what the body looked up when it was evaluated
   * knowing nothing. A fact about anything else cannot touch the function, and is left out:
   * without that, a function that walks a text would be made again for each thing known of
   * each place it has passed. With the facts goes which arguments are one and the same
   * expression, since what is known of one is then known of the other.
   */
  const knowing = (p: NonNullable<typeof m.programs>, places: readonly (number | undefined)[], asks: ReadonlySet<string>, carried: readonly Fact[] = []): { text: string; facts: Fact[]; about: string[] } => {
    const lines = new Set<string>();
    const facts: Fact[] = [];
    const about: string[] = [];
    for (const f of carried.length === 0 ? p.facts : [...p.facts, ...carried]) {
      // A field fact is said as the field of what its value is said as.
      const texts = saidIn(p, places, f.about).map((t) => (f.field === undefined ? t : `${f.field.fqn}@${t}`));
      const value = keyOf(p, f.value);
      if (texts.length === 0 || value === undefined || !texts.some((t) => asks.has(t))) continue;
      lines.add(`${texts[0]}=${value}`);
      facts.push(f);
      about.push(...texts);
    }
    if (lines.size === 0) return { text: "", facts: [], about };
    const alike = places.map((k, i) => (k === undefined ? i : places.indexOf(k))).join(",");
    return { text: `${[...lines].sort().join(";")}|${alike}`, facts, about };
  };
  const holds = (p: NonNullable<typeof m.programs>, fact: Fact): boolean => p.facts.some((f) => f === fact || (f.key === fact.key && sameInformation(f.value, fact.value)));

  return {
    /** Hands this part the others. It is called once, before anything is evaluated. */
    wire: (parts: Parts): void => {
      ({ tk, ev, sp } = parts);
    },
    leftOf, keyOf, did, factTold, learns, lapses, joinedAs, IF, carriedIn, choiceOf, truthOfComparison,
    NOTHING_GIVEN, settledBefore, givenTold, givesOf, givenValue, eachFields, NO_ENTRY, RULES, possible, asked, consulted,
    fieldKey, saidIn, knowing, holds,
  };
}

export type Rules = ReturnType<typeof makeRules>;
