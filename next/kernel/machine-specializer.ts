// The machine's specializer.
//
// `specialize` evaluates a function's body with its parameters unknown and
// gives a function whose body is what is left. Here are the specialized
// instances, the loops split from the paths that end them, and the writing
// out of what is left.

import type { ArgumentTold } from "./interface.js";
import { KernelFault } from "./interface.js";
import { walked, type Walk } from "./walk.js";
import { Bits, CellV, Decided, Expr, Fn, KernelPrim, Key, Lazy, LimitReached, NameRef, Param, Prim, Quoted, Refuted, ScopeV, Struct, Sym, Writer } from "./values.js";
import type { V } from "./values.js";
import type { Fact, MachineState, Parts, Programs, Specialized, Split, Step } from "./machine-state.js";
import { Call, answer } from "./machine-state.js";
import type { Tasks } from "./machine-tasks.js";
import type { Evaluation } from "./machine-evaluation.js";
import type { Rules } from "./machine-rules.js";

/** Makes the specializer of one machine, over its state record. */
export function makeSpecializer(m: MachineState) {
  const {
    kernelPrims, settled, built, out, through, seen, bindingOf, known, knownInFull, intern, count64, failure,
    restored, keep, writtenOf, tie, close, substitute, sameInformation, carriedBy, carrying, asBody, observed,
  } = m.core;
  const { writtenOut, refutedFrom, heldLeft, unknownOf } = m;
  // The other parts of the machine, handed over by `wire` once all are made.
  let tk!: Tasks;
  let ev!: Evaluation;
  let ru!: Rules;

  /** The calls of an instance split that give its structure and not its answer: those its own loop makes, and the one each call from outside reads. */
  const loopCalls = new WeakSet<object>();
  /**
   * The instance a name of one stands for, and the specialization it was made in. What an instance gives is said only
   * inside that specialization. Said in another it may be as right; no program asks it, so it is not said.
   */
  const instancesNamed = new WeakMap<Param, { readonly instance: Specialized; readonly within: object }>();
  const instanceNamed = (p: object, name: V | undefined): Specialized | undefined => {
    const found = name instanceof Param ? instancesNamed.get(name) : undefined;
    return found !== undefined && found.within === p ? found.instance : undefined;
  };
  /** A structure known in part, as a specialized instance holds it: its unknowns, one for each entry not known. */
  const templates = new WeakMap<Struct, Param[]>();

  const THEN = kernelPrims.get("then");
  const SAME = kernelPrims.get("same");
  const ALSO = kernelPrims.get("also");
  const GET = kernelPrims.get("get");
  /** The most levels of a path that ends a loop: a deeper one is not moved, and the loop is not split. */
  const SPLIT_DEPTH = 150;
  /**
   * What a part of what a body left holds, for the split: a call of the instance itself, with where the
   * first one found sits; the instance's unknowns; and whether it holds `tree`, which is not walked.
   * `fixed` is false where the part holds something that cannot be written in another body: a value not
   * evaluated, a decision, a name or a function of the body, or a part too deep.
   */
  const heldIn = (p: NonNullable<typeof m.programs>, of: Specialized, root: V, tree: V | undefined): { self: "none" | "argument" | "function"; read: Set<Param>; tree: boolean; fixed: boolean } => {
    const found = { self: "none" as "none" | "argument" | "function", read: new Set<Param>(), tree: false, fixed: true };
    const seenParts = new Set<V>();
    const walk = (v0: V, depth: number, inFn: boolean): void => {
      let v = v0;
      while (v instanceof Lazy) {
        if (!v.done && !m.finals?.has(v) && !heldLeft.has(v)) {
          // One made before the specialization is a value of the program around: it holds nothing of this body.
          if (v.serial >= p.before) found.fixed = false;
          return;
        }
        v = v.value;
      }
      if (v === tree) {
        found.tree = true;
        return;
      }
      if (v instanceof Param) {
        if (of.params.includes(v)) found.read.add(v);
        else if (unknownOf.has(v)) found.fixed = false;
        return;
      }
      if (v instanceof Decided || v instanceof NameRef) {
        if (!(v instanceof NameRef) || p.scopes.has(bindingOf(v)?.scope as ScopeV)) found.fixed = false;
        return;
      }
      if (v instanceof Refuted) {
        if (refutedFrom.has(v)) found.fixed = false;
        return;
      }
      if (!(v instanceof Expr || (v instanceof Struct && !settled.has(v) && p.anew.has(v)) || (v instanceof Fn && p.anew.has(v))) || seenParts.has(v)) return;
      seenParts.add(v);
      if (depth > SPLIT_DEPTH) {
        found.fixed = false;
        return;
      }
      if (v instanceof Fn) {
        found.fixed = false;
        walk(v.body, depth + 1, true);
      } else if (v instanceof Struct) for (const [, e] of v.entries) walk(e, depth + 1, inFn);
      else {
        if (v.fn === of.ref && found.self === "none") found.self = inFn ? "function" : "argument";
        walk(v.fn, depth + 1, inFn);
        for (const a of v.args) walk(a, depth + 1, inFn);
      }
    };
    walk(root, 0, false);
    return found;
  };
  /**
   * The split of an instance whose body calls the instance itself, read off what the body left; nothing where it
   * is not split. It is split where every such call is the last thing a path does: the whole of a branch of the
   * conditionals the body left is made of.
   *
   * A declared type of the answer leaves a claim around such a call, which reads what the call gives and none of
   * the instance's unknowns. Every turn would make that claim of the one answer, and the path that ends the loop
   * makes it of what it gives. So the claim is left out of the loop, and the call is last.
   *
   * A call of itself that is not last is one of the forms known and left as they were: the
   * answer built from the call's, and the function reached through others. One inside a function written in the
   * body, and a claim around the call that reads an unknown, are forms not met: they are faults, said at once.
   */
  const splitOf = (p: NonNullable<typeof m.programs>, of: Specialized, left: V): { split: Split; loop: () => V; fixed: boolean } | undefined => {
    if (of.calledElsewhere === true || left instanceof Refuted) return undefined;
    const isIf = (x: V | undefined): x is Expr => x instanceof Expr && ru.leftOf(x.fn) === ru.IF && x.args.length === 3;
    const isCall = (x: V | undefined): x is Expr => x instanceof Expr && x.fn === of.ref;
    /** The call of the instance a path ends in: the call itself, or the call a claim of its answer stands around. */
    const callOf = (x: V | undefined): Expr | undefined => {
      if (isCall(x)) return x;
      if (!(x instanceof Expr && ru.leftOf(x.fn) === THEN && x.args.length === 2)) return undefined;
      const call = ru.leftOf(x.args[1]);
      if (!isCall(call)) return undefined;
      const h = holds(x.args[0], call);
      if (!h.tree || h.self !== "none") return undefined;
      if (h.read.size > 0) throw new KernelFault("specializing, a claim around a function's call of itself reads what the function was handed: a form of recursion not met before");
      return call;
    };
    const ends: V[] = [];
    const read = new Set<Param>();
    let [calls, fixed, apart] = [0, true, false];
    const holds = (v: V, tree: V | undefined): ReturnType<typeof heldIn> => {
      const h = heldIn(p, of, v, tree);
      if (h.self === "function") throw new KernelFault("specializing, a function calls itself from inside a function written in its body: a form of recursion not met before");
      return h;
    };
    const paths = (v: V, depth: number): void => {
      const x = ru.leftOf(v);
      if (x === undefined || depth > SPLIT_DEPTH) {
        fixed = false;
        return;
      }
      if (isIf(x)) {
        if (holds(x.args[0], undefined).self !== "none") apart = true;
        paths(x.args[1], depth + 1);
        paths(x.args[2], depth + 1);
        return;
      }
      const call = callOf(x);
      if (call !== undefined) {
        calls++;
        if (call.args.some((a) => holds(a, undefined).self !== "none")) apart = true;
        return;
      }
      const h = holds(x, undefined);
      if (h.self !== "none") apart = true;
      if (!h.fixed) fixed = false;
      for (const q of h.read) read.add(q);
      ends.push(x);
    };
    paths(left, 0);
    // No call of itself that is last: the body is no loop. A call that is not last: a form left as it was.
    if (calls === 0 || apart || ends.length === 0) return undefined;
    const given = of.params.filter((q) => read.has(q));
    let n = 0;
    const loopOf = (v: V): V => {
      const x = ru.leftOf(v) as V;
      if (isIf(x)) return keep(x, new Expr(x.fn, [x.args[0], loopOf(x.args[1]), loopOf(x.args[2])]));
      const call = callOf(x);
      if (call !== undefined) {
        loopCalls.add(call);
        return call;
      }
      const end = new Struct([[null, count64(n++)], ...given.map((q) => [null, q as V] as const)]);
      built.add(end);
      p.anew.add(end);
      return end;
    };
    return { split: { ends, read: given }, loop: () => loopOf(left), fixed };
  };
  /**
   * A call from outside its body of an instance that is split: the path that ended the loop, by its number, with
   * each unknown the paths read taken from what the loop gave back. The loop is called once and its structure
   * held. What is left is a choice between the paths, so a call handed it is carried into each (`metASet`).
   */
  const finished = (p: NonNullable<typeof m.programs>, to: Specialized, call: Expr, scope: ScopeV): V => {
    const s = to.split as Split;
    const held = (e: Expr): V => {
      const one = new Lazy(e, scope);
      if (m.finals === undefined) throw new KernelFault("specializing, a loop was split where nothing is held for later");
      m.finals.add(one);
      heldLeft.add(one);
      return one;
    };
    loopCalls.add(call);
    const gave = held(call);
    const places = new Map<V, V>(s.read.map((q, j) => [q, held(new Expr(GET as V, [gave, count64(j + 1)]))] as const));
    const memo = new Map<V, V>();
    const moved = (v: V): V => {
      const placed = places.get(v);
      if (placed !== undefined) return placed;
      const had = memo.get(v);
      if (had !== undefined) return had;
      let r: V = v;
      if (v instanceof Lazy) {
        const x = ru.leftOf(v);
        const m = x === undefined ? undefined : moved(x);
        r = m === undefined || m === x ? v : m instanceof Expr ? held(m) : m;
      } else if (v instanceof Expr) {
        const parts = [v.fn, ...v.args].map(moved);
        if (parts.some((x, i) => x !== (i === 0 ? v.fn : v.args[i - 1]))) r = keep(v, new Expr(parts[0], parts.slice(1)));
      } else if (v instanceof Struct && !settled.has(v) && p.anew.has(v)) {
        const entries = v.entries.map(([k, e]) => [k, moved(e)] as const);
        if (entries.some(([, e], i) => e !== v.entries[i][1])) {
          r = keep(v, new Struct(entries));
          built.add(r as Struct);
          p.anew.add(r as Struct);
          if (writtenOut.has(v)) writtenOut.add(r as Struct);
        }
      }
      if (typeof v === "object" && v !== null) memo.set(v, r);
      return r;
    };
    const ends = s.ends.map(moved);
    let path = ends[ends.length - 1];
    if (ends.length > 1) {
      const number = held(new Expr(GET as V, [gave, count64(0)]));
      for (let k = ends.length - 2; k >= 0; k--) path = new Expr(ru.IF as V, [new Expr(SAME as V, [number, count64(k)]), ends[k], path]);
    }
    return path;
  };
  /**
   * A call, met while a function is specialized, to a function being opened, under a condition
   * not decided. It goes to a specialized instance of the function made for the arguments that are known.
   *
   * An argument stays known only if it cannot grow without end. A value that was there before
   * the specialization, or a part of one, is such: there are finitely many. A value worked
   * out anew is such only where the innermost call of the function now open was given the
   * same. Any other becomes unknown: a counter that goes up under a condition not decided
   * would make a specialized instance for every number.
   *
   * With no argument left known, the specialized instance is the function as written, and the call stays a
   * call to it.
   */
  const specializedFor = (p: NonNullable<typeof m.programs>, fn: Fn, given: readonly V[], scope: ScopeV, callee?: V, site: V = fn): Step => {
    const numberOfInstance = (c: Specialized): number => p.made.indexOf(c) + 1;
    // A call that stays a call of the function as written goes by the function's name, where the name
    // is of a block made during the specialization: the name is written out bound to the function
    // made of it, whether that was made before this call was met or after.
    const named = callee instanceof NameRef ? callee : callee instanceof Sym ? new NameRef(scope, callee) : undefined;
    const bound = named === undefined ? undefined : bindingOf(named);
    const closed = bound !== undefined && bound.binding.value instanceof Fn && nameable(p, bound.scope) ? close(bound.binding.value, bound.scope) : undefined;
    const asWritten: V = closed !== undefined && closed === fn ? (named as V) : fn;
    // A function written during the specialization may read the unknowns of the body it was
    // written in. A specialized instance of it, bound outside that body, could not: it gets none.
    if (p.anew.has(fn)) {
      if (observed()) ru.did(site, { what: "left", function: out(fn), why: "written in the body" });
      return new Expr(asWritten, given);
    }
    // A specialized instance written out, whose block was evaluated in an instance's body because another
    // instance of the block holds an unknown of that body, may call that other by its name. An instance of
    // it made here is bound outside the body and could not read the name. So the call stays a call.
    if (bound !== undefined && isWrittenInstance(fn) && p.scopes.get(bound.scope)?.owner !== undefined) {
      if (observed()) ru.did(site, { what: "left", function: out(fn), why: "written in the body" });
      return new Expr(asWritten, given);
    }
    // Each argument is evaluated ahead, to learn whether it is known. It has no effect, and a
    // refutation it comes to is held until something needs the argument.
    for (const l of given) {
      if (!(l instanceof Lazy) || l.done || l.busy || m.finals?.has(l)) continue;
      m.collectors.push(new Map());
      try {
        tk.run(ev.evaluate(l, scope));
      } finally {
        m.collectors.pop();
      }
    }
    let open: readonly V[] | undefined;
    for (let o = m.opened; o !== undefined && open === undefined; o = o.up) if (o.fn === fn) open = o.given;
    // A function written as an argument is handed over tied to its scope and not put off: nothing has
    // evaluated it, so it has not been asked whether it holds an unknown of the body it is written in (see
    // `evaluate` of a function). It is evaluated here, as an argument put off is above. Counted as known, a
    // specialized instance would be made around a function that reads an unknown of another instance, which
    // means nothing there.
    const met = given.map((l): V => (l instanceof Fn ? (tk.run(ev.evaluate(l, scope)) as V) : l));
    // A structure made anew that holds something unknown is known in part: its shape, and the entries
    // that are known. The instance is made for those. Each entry not known is an unknown of the instance,
    // and the call hands it over in the argument's place.
    // Two known structures made at two evaluations are the same argument where their entries are alike:
    // the same keys in the same order, and under each the same information, or structures alike in turn.
    // A structure written in a body is made again each time the body is evaluated, so without this a call
    // that hands one over, an empty list say, never finds the instance made for the call before it. An
    // entry not yet evaluated is the same only as itself. The comparison goes `ALIKE_DEPTH` structures
    // deep and no deeper; below that two structures are the same only where they are one.
    const ALIKE_DEPTH = 4;
    const alike = (a: V, b: V, depth: number): boolean => {
      if (sameInformation(a, b)) return true;
      const [x, y] = [seen(a), seen(b)];
      if (!(x instanceof Struct && y instanceof Struct) || depth === 0 || carriedBy(x) !== carriedBy(y)) return false;
      if (templates.has(x) || templates.has(y) || x.entries.length !== y.entries.length) return false;
      return x.entries.every(([k, e], j) => {
        const [k2, e2] = y.entries[j];
        if (!(k === k2 || (k !== null && k2 !== null && sameInformation(k, k2)))) return false;
        if ((e instanceof Lazy && !e.done) || (e2 instanceof Lazy && !e2.done)) return e === e2;
        return alike(e, e2, depth - 1);
      });
    };
    const sameArgument = (a: V, b: V): boolean => {
      const [ha, hb] = [a instanceof Struct ? templates.get(a) : undefined, b instanceof Struct ? templates.get(b) : undefined];
      if (ha === undefined && hb === undefined) return alike(a, b, ALIKE_DEPTH);
      if (ha === undefined || hb === undefined) return false;
      const [ea, eb] = [(a as Struct).entries, (b as Struct).entries];
      return (
        ea.length === eb.length &&
        ea.every(([k, x], j) => {
          const [k2, y] = eb[j];
          if (!(k === k2 || (k !== null && k2 !== null && sameInformation(k, k2)))) return false;
          const [hx, hy] = [x instanceof Param && ha.includes(x), y instanceof Param && hb.includes(y)];
          return hx || hy ? hx && hy : sameInformation(x, y);
        })
      );
    };
    // What a value not known carries in a field, where a writer was applied to it in view and what the field
    // holds cannot grow without end, as an argument that stays known cannot: a value that was there before
    // the specialization.
    const fieldsOf = (l: V): { field: Sym; held: V }[] =>
      ru.RULES.flatMap((rule) => rule.fields?.(p, l) ?? []).flatMap((field) => {
        const a = ru.RULES.map((rule) => rule.answers(p, { of: l, field })).find((x) => x !== undefined);
        const held = a === undefined ? undefined : seen(a.value);
        if (held === undefined || held instanceof Refuted || held instanceof Lazy || held instanceof Expr || held instanceof NameRef || held instanceof Param || held instanceof Sym || held instanceof CellV || !known(held)) return [];
        if (typeof held === "object" && held !== null && p.anew.has(held)) return [];
        return [{ field, held }];
      });
    // A structure a writer was applied to is not made anew, and what it carries is read as given. Handed over
    // as known, it may hold an unknown of the body the call is met in. Met inside a call of the same function,
    // one that is not the structure handed over there is known in part only: no two such are alike, each
    // holding the unknown of its own body, and a loop handing itself `[n]` would make an instance at every call,
    // until its steps are spent. Every call of the standard language goes
    // through one function, so the call around is of the same function only where each function handed over
    // is the one handed over there.
    const sameFunctions = open !== undefined && met.every((m, k) => !(seen(m) instanceof Fn) || sameInformation(open[k], m));
    const holdsAnUnknown = (x: V, there: V | undefined): boolean =>
      sameFunctions &&
      x instanceof Struct &&
      !(there !== undefined && sameInformation(there, x)) &&
      carriedBy(x) !== undefined &&
      x.entries.some(([, e]) => {
        const y = seen(e);
        return y instanceof Param || y instanceof Expr || y instanceof NameRef || (y instanceof Lazy && !y.done);
      });
    // The entry at a place of the structure handed over at a place in the call around, where there is one.
    const thereAt = (i: number, j: number): V | undefined => {
      const was = open === undefined ? undefined : seen(open[i]);
      return was instanceof Struct ? was.entries[j]?.[1] : undefined;
    };
    const partsGiven = new Map<number, V[]>();
    const inPart = (x: V, i: number): V | undefined => {
      if (!(x instanceof Struct) || settled.has(x)) return undefined;
      let unknown: V[] = [];
      let holes: Param[] = [];
      let knownEntries = 0;
      // An entry that is not known and carries a field that is: something is known of it too.
      let fieldedEntries = 0;
      // True where the data the structure holds is handed over as not known (below).
      let forgetting = false;
      const read = (): (readonly [V | null, V])[] => x.entries.map(([key, e], j) => {
        if (e instanceof Lazy && !e.done && !e.busy && !m.finals?.has(e)) {
          m.collectors.push(new Map());
          try {
            tk.run(ev.evaluate(e, scope));
          } finally {
            m.collectors.pop();
          }
        }
        const y = seen(e);
        if (y instanceof Sym && through(e) instanceof Quoted) {
          knownEntries++;
          return [key, through(e)] as const;
        }
        const isKnown =
          !(y instanceof Refuted || y instanceof Lazy || y instanceof Expr || y instanceof NameRef || y instanceof Param || y instanceof Sym || y instanceof CellV) &&
          known(y) &&
          !(typeof y === "object" && y !== null && p.anew.has(y)) &&
          !holdsAnUnknown(y, thereAt(i, j)) &&
          !(forgetting && y instanceof Bits);
        if (isKnown) {
          knownEntries++;
          return [key, y] as const;
        }
        const hole = new Param(`${fn.params[i].name}.${key instanceof Sym ? key.fqn : unknown.length}`);
        // A field of it may be known by a fact in force too: the fact the instance whose body this is was made
        // knowing of its own parameter. The fact is not carried again: what applies at the call is read of the
        // facts in force as they are (`knowing`).
        if (fieldsOf(e).length > 0 || p.facts.some((f) => f.field !== undefined && ru.fieldKey(p, e, f.field) === f.key)) fieldedEntries++;
        unknown.push(e);
        holes.push(hole);
        return [key, hole as V] as const;
      });
      let entries = read();
      // A structure written out with every entry known is not handed over as known: what a call works out of known
      // data is data made anew, and a loop that counts would be opened once for every number it reaches. Nor is
      // it handed over as not known: the method `i + 1` finds would then be applied to a
      // list of which nothing is known, the type of its answer would not be found, and a loop that counts from a
      // number written would be made knowing no type of its counter (194 steps a turn in place of 15). It is known by
      // its shape: the data it holds is handed over as not known, each with the fields it carries, as it will be
      // at the loop's next turn.
      if (unknown.length === 0 && writtenOut.has(x) && x.entries.some(([, e]) => seen(e) instanceof Bits)) {
        [unknown, holes, knownEntries, fieldedEntries, forgetting] = [[], [], 0, 0, true];
        entries = read();
      }
      if ((knownEntries === 0 && fieldedEntries === 0 && !(writtenOut.has(x) && x.entries.length > 0)) || unknown.length === 0) return undefined;
      const template = new Struct(entries);
      templates.set(template, holes);
      // Met inside a call of the same function, the structure is known in part only as it was there: the
      // same entries, the same ones known. A structure that grows from call to call would otherwise make
      // an instance for every size it reaches.
      // A structure written out has the keys written, whatever call it is met in, and is not held to this:
      // every call of the standard language goes through one function, so a call written inside another
      // with another count of arguments was known in no part.
      const was = open === undefined ? undefined : seen(open[i]);
      const sameKeys = (o: Struct): boolean => o.entries.length === x.entries.length && o.entries.every(([k], j) => k === x.entries[j][0] || (k !== null && x.entries[j][0] !== null && sameInformation(k, x.entries[j][0] as V)));
      if (open !== undefined && !writtenOut.has(x) && !(was instanceof Struct && sameKeys(was))) return undefined;
      built.add(template);
      p.anew.add(template);
      templates.set(template, holes);
      partsGiven.set(i, unknown);
      return template;
    };
    // An argument that is `also(first, value)` is not known: evaluating it evaluates the first, which may be
    // refuted. The instance is made knowing the value all the same, in whole or in part. It is handed the first
    // as one unknown more, and its parameter reads in its body as `also(that unknown, value)`: what the body
    // decides by the value, it decides; where it needs the parameter, the first is evaluated.
    const after = met.map((l) => ev.alsoKnown(l));
    const found = met.map((l0, i): V | undefined => {
      const l = after[i]?.value ?? l0;
      const x = seen(l);
      // A symbol that is data is known. It is handed over quoted: put into the body bare, it would be read as a name.
      if (x instanceof Sym && through(l) instanceof Quoted) return through(l);
      if (x instanceof Refuted || x instanceof Lazy || x instanceof Expr || x instanceof NameRef || x instanceof Param || x instanceof Sym || x instanceof CellV || !known(x)) return undefined;
      if (typeof x === "object" && x !== null && (p.anew.has(x) || holdsAnUnknown(x, open?.[i])) && !(open !== undefined && sameInformation(open[i], x) && contained(p, x, new Set()))) return inPart(x, i);
      return x;
    });
    /** The first of an argument known after it, where something is known of the argument: handed over as an unknown. */
    const needAt = met.map((_, i): V | undefined => (found[i] === undefined ? undefined : after[i]?.first));
    const args = found;
    const rest = given.flatMap((l, i) => (args[i] === undefined ? [l] : [...(needAt[i] === undefined ? [] : [needAt[i] as V]), ...(partsGiven.get(i) ?? [])]));
    // With nothing known of the arguments and nothing known around the call, the call stays a call of the function as written.
    // What is handed over and not known may still carry a field that is: an argument, or an entry of a
    // structure known in part. That is a field fact of it, in force at this call and no further: the
    // instance made for the call knows the field of its unknown.
    const carried: Fact[] = [];
    for (const l of rest)
      for (const f of fieldsOf(l)) {
        const key = ru.fieldKey(p, l, f.field);
        if (key !== undefined) carried.push({ key, value: f.held, about: l, field: f.field });
      }
    if (observed()) {
      const told = given.map((l, i): ArgumentTold => {
        const handed = args[i] === undefined ? [l] : (partsGiven.get(i) ?? []);
        return { known: args[i] === undefined ? "none" : partsGiven.has(i) ? "part" : "all", unknowns: handed.length, fields: handed.flatMap((h) => fieldsOf(h).map((f) => f.field.fqn)) };
      });
      ru.did(site, { what: "met", function: out(fn), conditions: m.unsure, arguments: told });
    }
    if (p.facts.length === 0 && carried.length === 0 && args.every((a) => a === undefined)) {
      if (observed()) ru.did(site, { what: "left", function: out(fn), why: "nothing known" });
      return new Expr(asWritten, given);
    }
    const places = rest.map((a) => ru.keyOf(p, a));
    // A specialized instance written out, met in another specialization: its body is what was left knowing
    // what it was made to know. Where the call knows no argument and nothing more of what the body
    // looks up, evaluating the body again would leave it as it is: the call stays a call of the instance.
    const more = writtenAsks.get(writtenOf(fn));
    if (more !== undefined && args.every((a) => a === undefined) && ru.knowing(p, places, more, carried).text === "") {
      if (observed()) ru.did(site, { what: "left", function: out(fn), why: "knows nothing more" });
      return new Expr(asWritten, given);
    }
    const sent = (to: Specialized, how: "made" | "made before" | "open", applies: readonly Fact[]): Step => {
      // A known answer is the value: where the instance's
      // body left a value that is known and was there before the specialization, a call of it is that value, and
      // whoever reads it can decide more. The body left it needing none of what the call hands over.
      // An answer given after other things are evaluated (`also`) is the answer, given after the same things as this
      // call hands them over: each is an unknown of the instance, or known. Otherwise the call stays a call.
      const firsts: V[] = [];
      let translated = to.whole && to.left !== undefined;
      /** Adds to `into` what `v`, the first of an `also`, has evaluated, as this call hands it over. False where it cannot be said so. */
      const firstsOf = (v: V, into: V[], depth: number): boolean => {
        const e = ru.leftOf(v);
        if (e instanceof Expr && ru.leftOf(e.fn) === ALSO && e.args.length === 2 && depth < 16) return firstsOf(e.args[0], into, depth + 1) && firstsOf(e.args[1], into, depth + 1);
        const y = e === undefined ? undefined : seen(e);
        const at = y instanceof Param ? to.params.indexOf(y) : -1;
        if (at >= 0 && at < rest.length) into.push(rest[at]);
        else if (!(y !== undefined && known(y) && ru.settledBefore(p, y))) return false;
        return true;
      };
      /** What `v` is given after, as this call hands it over: `undefined` where it cannot be said so. */
      const allFirsts = (v: V): V[] | undefined => {
        const into: V[] = [];
        for (let e = ru.leftOf(v), depth = 0; e instanceof Expr && ru.leftOf(e.fn) === ALSO && e.args.length === 2 && depth < 16; e = ru.leftOf(e.args[1]), depth++) if (!firstsOf(e.args[0], into, 0)) return undefined;
        return into;
      };
      if (translated) {
        const all = allFirsts(to.left as V);
        if (all === undefined) translated = false;
        else firsts.push(...all);
      }
      const givenAfterAll = (value: V): V => firsts.reduceRight((r, first) => ev.givenAfter(first, r), value);
      const answer = translated ? ru.leftOf(ru.givenValue(to.left as V)) : undefined;
      // A structure with an entry left unevaluated is not a known answer: the entry is an expression over what
      // this instance was handed, and another call hands over something else.
      const answered = answer !== undefined && (answer instanceof Bits || answer instanceof Struct || answer instanceof Fn) && ru.settledBefore(p, answer) && knownInFull(answer);
      if (observed()) ru.did(site, { what: "sent", function: out(fn), instance: numberOfInstance(to), how, applies: applies.map(ru.factTold), answered });
      if (answered) return givenAfterAll(answer as V);
      // An answer that is a structure made of what is known and of what the instance was handed, each as it was
      // handed: a call of it is that structure, written with what this call hands over. Whoever is handed it
      // then knows its shape and the entries that are known.
      if (answer instanceof Struct && to.whole && to.split === undefined) {
        const entries: (readonly [V | null, V])[] = [];
        for (const [k, e] of answer.entries) {
          // An entry given after what the answer itself is given after is the entry: where the structure is in
          // hand, that was evaluated.
          const before = allFirsts(e);
          const y = seen(before !== undefined && before.length > 0 && before.every((b) => firsts.some((f) => f === b || (ru.keyOf(p, f) !== undefined && ru.keyOf(p, f) === ru.keyOf(p, b)))) ? ru.givenValue(e) : e);
          const at = y instanceof Param ? to.params.indexOf(y) : -1;
          if (at >= 0 && at < rest.length) entries.push([k, rest[at]]);
          else if (ru.settledBefore(p, y) && knownInFull(y)) entries.push([k, y]);
          else break;
        }
        const carried = [...(answer.fields ?? [])];
        if (entries.length === answer.entries.length && carried.every(([, f]) => ru.settledBefore(p, seen(f)))) {
          const written = carrying(new Struct(entries), answer.fields) as Struct;
          built.add(written);
          p.anew.add(written);
          writtenOut.add(written);
          return givenAfterAll(written);
        }
      }
      // Called from another body while its own is open, the instance reaches itself through others: it is not split.
      if (!to.whole && p.current !== to) to.calledElsewhere = true;
      const call = new Expr(to.ref, rest);
      return to.whole && to.split !== undefined ? finished(p, to, call, scope) : call;
    };
    const sameArguments = (c: Specialized): boolean =>
      c.args.every((a, i) => (a === undefined ? args[i] === undefined : args[i] !== undefined && sameArgument(a, args[i] as V))) && needAt.every((a, i) => (a !== undefined) === (c.after?.[i] === true));
    const argsFound = args;
    // Evaluates the body of a new instance, knowing the facts given and no others.
    const made = (knowingText: string, facts: Fact[], general: boolean, then: (instance: Specialized) => Step, of?: Specialized, knows: readonly string[] = []): Step => {
      const found = argsFound;
      // Each instance has unknowns of its own: a structure known in part is written again for it, with new ones.
      const args = found.map((a) => {
        const holes = a instanceof Struct ? templates.get(a) : undefined;
        if (!(a instanceof Struct) || holes === undefined) return a;
        const own: Param[] = [];
        const again = new Struct(
          a.entries.map(([k, e]) => {
            if (!(e instanceof Param && holes.includes(e))) return [k, e] as const;
            own.push(new Param(e.name));
            return [k, own[own.length - 1] as V] as const;
          }),
        );
        built.add(again);
        p.anew.add(again);
        templates.set(again, own);
        return again;
      });
      const instance: Specialized = { fn, args, after: needAt.map((a) => a !== undefined), knowing: knowingText, params: fn.params.flatMap((q, i) => (args[i] === undefined ? [new Param(q.name)] : [...(needAt[i] === undefined ? [] : [new Param(q.name)]), ...(args[i] instanceof Struct ? (templates.get(args[i] as Struct) ?? []) : [])])), ref: new Param(`kernel.specialized.${p.made.length + 1}`), asks: new Set(), questions: [], places, whole: false, general: of, knows };
      // What an unknown stands for is set once, here, where the unknown is made: so it was evaluated before the
      // unknown existed, and following `standsFor` leads down and never round (`keyOf`, `saidIn`).
      instance.params.forEach((q, i) => {
        unknownOf.set(q, instance);
        if (p.standsFor.has(q)) throw new KernelFault("a specialized instance's unknown was given what it stands for twice");
        p.standsFor.set(q, rest[i]);
      });
      p.instancesMade.set(fn, [...(p.instancesMade.get(fn) ?? []), instance]);
      p.made.push(instance);
      instancesNamed.set(instance.ref, { instance, within: p });
      if (observed()) ru.did(site, { what: "instance", function: out(fn), instance: p.made.length, knows: facts.map(ru.factTold), ...(of === undefined ? {} : { beside: numberOfInstance(of) }) });
      let next = 0;
      const env = new Map(
        fn.params.map((q, i) => {
          const a = args[i];
          if (a === undefined) {
            return [q, instance.params[next++]] as const;
          }
          const first = needAt[i] === undefined ? undefined : instance.params[next++];
          if (a instanceof Struct) next += templates.get(a)?.length ?? 0;
          return [q, first === undefined ? a : new Expr(ALSO as V, [first, a])] as const;
        }),
      );
      // The instance's body is a body: what it does first, it does whenever it is called. So the
      // conditions that enclose this call do not enclose it. And it knows what it was made
      // to know and nothing else of the branch that reached it: it is called from elsewhere.
      const body = (again: boolean): Step => {
        const [was, wasCurrent, wasForcing, wasFacts] = [m.unsure, p.current, m.forcing, p.facts];
        m.unsure = 0;
        p.current = instance;
        m.forcing = false;
        p.facts = facts;
        if (general) p.asking.push(instance);
        return ev.after(new Call(ev.openingGen(fn, () => ev.evaluate(substitute(fn.body, env, new Map()), scope), fn.params.map((_, i) => args[i] ?? UNKNOWN_ARGUMENT)), undefined), (left) => {
          // An instance handed nothing that is not known leaves an answer that hangs on nothing a call hands over.
          // Where that answer is a structure, an entry nothing read yet is still to evaluate, and a call of the
          // instance would be told nothing of the structure (`sent`: a known answer is the value only where it is
          // known in full). So each such entry is evaluated ahead now, in the instance's own body and knowing what
          // the instance knows: a run may not need it, so it performs nothing and a refutation it comes to is held.
          // An answer given after other things are evaluated (`also`) is read as the answer.
          const answer = ru.leftOf(ru.givenValue(left));
          // And what an answer puts in a structure is asked for where a call of the instance is asked what every
          // entry of its answer carries (`entriesCarry`): each thing put that nothing read yet is evaluated ahead too.
          const ahead: V[] = answer instanceof Struct ? [...answer.entries.map(([, x]) => x), ...(answer.fields?.values() ?? [])] : [];
          {
            const [stack, met]: [V[], Set<V>] = [[left], new Set()];
            while (stack.length > 0 && met.size < 256) {
              const x = ru.leftOf(stack.pop() as V);
              if (!(x instanceof Expr) || met.has(x)) continue;
              met.add(x);
              const f = ru.leftOf(x.fn);
              if (f instanceof Writer && x.args.length === 2) stack.push(x.args[0]);
              else if (f instanceof KernelPrim && f.name === "if" && x.args.length === 3) stack.push(x.args[1], x.args[2]);
              else if (f instanceof KernelPrim && (f.name === "then" || f.name === "also") && x.args.length === 2) stack.push(x.args[1]);
              else if (f instanceof KernelPrim && f.name === "put" && x.args.length === 3) (stack.push(x.args[0]), ahead.push(x.args[2]));
              else if (instanceNamed(p, f) !== undefined) stack.push(...x.args);
            }
          }
          for (const e of ahead) {
            if (!(e instanceof Lazy) || e.done || e.busy || m.finals?.has(e)) continue;
            const wasUnsure = m.unsure;
            m.unsure = 1;
            m.forcing = true;
            m.collectors.push(new Map());
            try {
              tk.run(ev.evaluate(e, e.scope));
            } finally {
              m.collectors.pop();
              m.unsure = wasUnsure;
              m.forcing = false;
            }
          }
          m.unsure = was;
          p.current = wasCurrent;
          m.forcing = wasForcing;
          p.facts = wasFacts;
          if (general) p.asking.splice(p.asking.lastIndexOf(instance), 1);
          const gives = ru.givesOf(p, left, instance, facts) ?? ru.NOTHING_GIVEN;
          // What the body was found to give, every call of the instance gives: a call of itself inside it too.
          // Where the body asked that of such a call and was told nothing, it is evaluated once more, now told.
          // What is found is proved and not supposed, so
          // nothing is checked after, and once more is enough: the second evaluation asks nothing the first did not.
          if (!again && instance.askedOpen === true && gives.size > 0 && !(left instanceof Refuted)) {
            instance.gives = gives;
            if (observed()) ru.did(site, { what: "again", function: out(fn), instance: numberOfInstance(instance), gives: ru.givenTold(gives, left), left: out(ru.leftOf(left) ?? left) });
            return body(true);
          }
          // What the first evaluation proved stands, whatever shape the second left.
          instance.gives = again ? new Map([...gives, ...(instance.gives ?? ru.NOTHING_GIVEN)]) : gives;
          // Every body that calls its own instance is read for its form. The loop is split from the paths that end it
          // only where those paths give a set of values in some field: a loop whose answer is known as one thing gains
          // nothing by it, and each call from outside would build a structure and read it.
          const form = splitOf(p, instance, left);
          const split = form !== undefined && [...instance.gives.values()].some((g) => g.values.length > 1) ? form : undefined;
          // What is handled is held strictly. A loop that is to be split and has a path that cannot
          // be written in another body is a case not handled, said at once.
          if (split !== undefined && !split.fixed) throw new KernelFault("specializing, a loop whose paths give a set has a path that cannot be written where the loop is called: a case not handled");
          instance.left = split?.loop() ?? left;
          instance.split = split?.split;
          instance.whole = true;
          if (observed()) ru.did(site, { what: "done", function: out(fn), instance: numberOfInstance(instance), gives: ru.givenTold(instance.gives, left), left: out(ru.leftOf(instance.left) ?? instance.left) });
          // The loop gives its structure, of which nothing is known; what the paths give is read where each call is finished.
          if (split !== undefined) instance.gives = ru.NOTHING_GIVEN;
          return then(instance);
        });
      };
      return body(false);
    };
    // A function is specialized first knowing nothing but its known arguments, and what its
    // body looks up is noted. Then, where knowledge applies to a call, an instance is made
    // for that knowledge. An instance made with one knowledge is never called where another applies.
    const chosen = (general: Specialized): Step => {
      // What the body asked of every entry of something it was handed is asked of what this call hands over, and
      // what is found is a fact of that in force at this call, as a field the argument carries is.
      for (const ask of general.asks) {
        const cut = ask.lastIndexOf("@p");
        const e = cut < 0 ? undefined : ru.eachFields.get(ask.slice(0, cut));
        const at = e === undefined ? -1 : Number(ask.slice(cut + 2));
        if (e === undefined || !Number.isInteger(at) || at < 0 || at >= rest.length) continue;
        const key = ru.fieldKey(p, rest[at], e.each);
        if (key === undefined || carried.some((c) => c.key === key) || p.facts.some((c) => c.key === key)) continue;
        const a = ru.asked(p, { of: rest[at], field: e.each });
        const value = a === undefined ? undefined : seen(a.value);
        if (value !== undefined && value !== ru.NO_ENTRY && ru.settledBefore(p, value)) carried.push({ key, value, about: rest[at], field: e.each });
      }
      // What the body called asked is asked by the body that calls it, of what this call hands over: a fact a
      // caller of that body holds reaches the instance inside only where the body between is made knowing it.
      const outer = p.asking[p.asking.length - 1];
      if (outer !== undefined && outer !== general && general.questions.length > 0) {
        const handed = new Map(general.params.flatMap((q, i) => (i < rest.length ? [[q, rest[i]] as const] : [])));
        for (const q of general.questions) {
          const of = substitute(q.of, handed, new Map());
          const text = ru.saidIn(p, [], of, outer.params)[0];
          const ask = text === undefined ? undefined : q.field === undefined ? text : `${q.field.fqn}@${text}`;
          if (ask === undefined || outer.asks.has(ask)) continue;
          outer.asks.add(ask);
          outer.questions.push({ of, field: q.field });
        }
      }
      const applies = ru.knowing(p, places, general.asks, carried);
      if (applies.text === "") return sent(general, wasMade === general ? "made" : "made before", []);
      const found = (p.instancesMade.get(fn) ?? []).find((c) => c.knowing === applies.text && sameArguments(c));
      if (found !== undefined) return sent(found, "made before", applies.facts);
      return made(applies.text, applies.facts, false, (instance) => sent(instance, "made", applies.facts), general, applies.about);
    };
    let wasMade: Specialized | undefined;
    const general = (p.instancesMade.get(fn) ?? []).find((c) => c.knowing === "" && sameArguments(c));
    if (general === undefined)
      return made("", [], true, (instance) => {
        wasMade = instance;
        return chosen(instance);
      });
    // Met while its own body is still being evaluated, the instance that knows nothing serves: it is right anywhere.
    return general.whole ? chosen(general) : sent(general, "open", []);
  };
  /**
   * True of a value made anew that holds nothing unknown: bits, or a structure whose every
   * entry is worked out and is such a value or a value that was there before. A specialized instance is
   * bound outside every other specialized instance, and is called from anywhere. A value it is made for
   * must not hold what only one place knows: an unknown of the specialized instance in whose body it was
   * made, or a function written there, which may read one.
   */
  const containedWalk = function* (p: NonNullable<typeof m.programs>, v: V, visiting: Set<V>): Walk<boolean> {
    const x = seen(v);
    if (x instanceof Bits || x instanceof Prim || x instanceof KernelPrim || x instanceof Quoted || x instanceof Key) return true;
    if (x instanceof Lazy || x instanceof Expr || x instanceof NameRef || x instanceof Param || x instanceof Sym || x instanceof CellV || x instanceof Refuted || x instanceof Decided) return false;
    if (!p.anew.has(x)) return true; // a structure or a function that was there before
    if (!(x instanceof Struct)) return false; // a function written during the specialization
    if (visiting.has(x)) return true;
    visiting.add(x);
    for (const [, e] of x.entries) if (!(yield* answer(containedWalk(p, e, visiting)))) return false;
    return true;
  };
  const contained = (p: NonNullable<typeof m.programs>, v: V, visiting: Set<V>): boolean => walked(containedWalk(p, v, visiting));
  /** True of a function as written that holds something put into it: an argument, or a parameter that is not its own. */
  const capturing = new WeakMap<Fn, boolean>();
  /**
   * `own` counts the parameters of the functions the walk is inside, one list shared by every level: a
   * function's parameters are added on entering it and taken off on leaving, so the work for a depth is
   * its own and not the depth of every level before it. The walk has no set of what it has visited. A
   * program can make a structure that holds itself, through a name of a block (`ones = [1, ones]`). This
   * walk meets such a structure as it is written, where the way round is a name, or as it was evaluated,
   * where the way round is a value put off: it stops at both, and at a cell. An expression, a structure
   * as written and a function are built from parts that already exist and do not change after, so through
   * those alone there is no way round. No program is known that brings this walk round.
   */
  const capturesWalk = function* (v: V, own: Map<Param, number>): Walk<boolean> {
    if (v instanceof Lazy) return true;
    if (v instanceof Param) return !own.has(v);
    if (v instanceof Expr) {
      if (yield* answer(capturesWalk(v.fn, own))) return true;
      for (const a of v.args) if (yield* answer(capturesWalk(a, own))) return true;
      return false;
    }
    if (v instanceof Struct) {
      if (settled.has(v)) return false;
      for (const [, e] of v.entries) if (yield* answer(capturesWalk(e, own))) return true;
      return false;
    }
    if (!(v instanceof Fn)) return false;
    if (own.size === 0) {
      let r = capturing.get(v);
      if (r === undefined) capturing.set(v, (r = yield* answer(capturesWalk(v.body, withParams(new Map(), v.params, 1)))));
      return r;
    }
    withParams(own, v.params, 1);
    const r = yield* answer(capturesWalk(v.body, own));
    withParams(own, v.params, -1);
    return r;
  };
  const withParams = (own: Map<Param, number>, params: readonly Param[], by: 1 | -1): Map<Param, number> => {
    for (const q of params) {
      const n = (own.get(q) ?? 0) + by;
      if (n === 0) own.delete(q);
      else own.set(q, n);
    }
    return own;
  };
  const captures = (v: V, own: readonly Param[]): boolean => walked(capturesWalk(v, withParams(new Map(), own, 1)));
  /** In what an opened function was given, an argument of a specialized instance that is not known: the same as no value. */
  const UNKNOWN_ARGUMENT = new Param("kernel.unknown");

  /**
   * A function's body evaluated with its parameters unknown, under a budget. Nothing is
   * performed: an effect stays in what is left. A call to a function being opened is opened
   * under decided conditions, as a run would open it, and under a condition not decided goes
   * to a specialized instance made for the arguments that are known: see `specializedFor`. The answer is a function
   * of the same parameters whose body is what is left, with the specialized instances bound by name in a
   * block around it, of the module that made the original. A budget that does not cover the
   * whole gives no function.
   */
  /** The expressions left in what a specialization made, each counted once: a measure of its size. */
  const partsLeft = (bodies: readonly V[]): number => {
    const seen = new Set<V>();
    let n = 0;
    const walk = function* (v: V): Walk<void> {
      if (!(v instanceof Lazy || v instanceof Expr || v instanceof Struct || v instanceof Fn) || seen.has(v)) return;
      seen.add(v);
      // A value evaluated ahead and left unfinished holds what is left of it, as one that is done does.
      if (v instanceof Lazy) yield walk(v.value);
      else if (v instanceof Expr) {
        n += 1;
        // A loop that was split gives its structure. Only its own turns and the reading of a call from outside may call it.
        if (v.fn instanceof Param && instancesNamed.get(v.fn)?.instance.split !== undefined && !loopCalls.has(v)) throw new KernelFault("specializing, a loop that was split is called where its answer is wanted");
        for (const x of [v.fn, ...v.args]) yield walk(x);
      } else if (v instanceof Struct) {
        if (!settled.has(v)) for (const [, e] of v.entries) yield walk(e);
      } else yield walk(v.body);
    };
    for (const b of bodies) walked(walk(b));
    return n;
  };
  const specialized = (f: Fn, allowed: number, scope: ScopeV): Step => {
    const [outer, wasAhead, wasSpeculative, wasFinals, wasUnsure, wasForcing] = [m.budget, m.ahead, m.speculative, m.finals, m.unsure, m.forcing];
    m.unsure = 0;
    m.forcing = false;
    m.budget = Math.min(outer, m.spent + allowed);
    m.ahead = true;
    m.speculative = true;
    const mineFinals = (m.finals = new Set());
    const spentBefore = m.spent;
    const wasPrograms = m.programs;
    const mine: Programs = (m.programs = { before: Lazy.made, ranges: [], within: 0, anew: new WeakSet(), scopes: new Map(), current: undefined, facts: [], standsFor: new Map(), asking: [], using: [], answers: new WeakMap(), keys: new WeakMap(), unkeyed: new WeakSet(), said: new WeakMap(), instancesMade: new Map(), made: [], finals: mineFinals });
    // The body is evaluated with parameters of its own. What is left may hold the original
    // function, as a call to itself that was not opened, and the two must not share theirs.
    const params = f.params.map((p) => new Param(p.name));
    const body = substitute(f.body, new Map(f.params.map((p, i) => [p, params[i]] as const)), new Map());
    const openedBefore = m.opened;
    m.opened = { fn: f, given: undefined, up: openedBefore, unsure: m.unsure, within: m.programs, body: m.programs?.current };
    if (observed()) ru.did(f, { what: "begun", function: out(f), allowed });
    let outcome: "made" | "limit" | "refuted" | undefined;
    /** The steps the specialization took, as its end tells them. */
    let took = 0;
    let left: V;
    try {
      left = tk.run(ev.evaluate(body, scope));
      // What is left unevaluated is specialized too. An entry of a structure that nothing
      // needed here, or an argument nothing read, is still as it was written: a call in it is
      // a call of the function as written. A run may need it. So each is evaluated ahead now,
      // as under a condition not decided, since a run may also not need it: a call in it to a
      // function being opened goes to a specialized instance. Evaluating one may leave more, in what it
      // leaves or in a specialized instance it makes; they are taken in turn until none is left. It performs
      // nothing, and a refutation it comes to is held until something needs the value.
      const taken = new Set<Lazy>();
      const seenParts = new Set<V>();
      const leftUnevaluated = (v: V, found: Lazy[]): void => walked(leftWalk(v, found));
      const leftWalk = function* (v: V, found: Lazy[]): Walk<void> {
        if (v instanceof NameRef) {
          const b = bindingOf(v);
          if (b !== undefined && mine.scopes.has(b.scope) && !seenParts.has(b.binding.value as V)) yield leftWalk(b.binding.value as V, found);
          return;
        }
        if (!(v instanceof Lazy || v instanceof Expr || v instanceof Struct || v instanceof Fn)) return;
        if (v instanceof Lazy) {
          if (ev.ownerOf(mine, v) !== mine) return;
          if (!v.done && !v.busy && !m.finals?.has(v)) {
            if (!taken.has(v)) found.push(v);
            return;
          }
          if (seenParts.has(v)) return;
          seenParts.add(v);
          yield leftWalk(v.value, found);
          return;
        }
        if (seenParts.has(v)) return;
        seenParts.add(v);
        if (v instanceof Expr) for (const x of [v.fn, ...v.args]) yield leftWalk(x, found);
        else if (v instanceof Struct) {
          if (!settled.has(v)) for (const [, e] of v.entries) yield leftWalk(e, found);
        } else yield leftWalk(v.body, found);
      };
      for (;;) {
        // The top function's first, then each specialized instance's, in the order they were made.
        const bodies: V[] = [left, ...mine.made.filter((c) => c.left !== undefined).map((c) => c.left as V)];
        let any = false;
        for (const part of bodies) {
          const found: Lazy[] = [];
          seenParts.clear();
          leftUnevaluated(part, found);
          for (const l of found) {
            if (taken.has(l)) continue;
            taken.add(l);
            any = true;
            const wasUnsureHere = m.unsure;
            m.unsure = 1;
            m.forcing = true;
            m.collectors.push(new Map());
            try {
              tk.run(ev.evaluate(l, l.scope));
            } finally {
              m.collectors.pop();
              m.unsure = wasUnsureHere;
              m.forcing = false;
            }
          }
        }
        if (!any) break;
      }
      outcome = !(left instanceof Refuted) ? "made" : "refuted";
    } catch (e) {
      // The budget of the specialization ran out: the answer is "limit", as an attempt's is.
      if ((e instanceof LimitReached && m.spent < outer) || e instanceof RangeError) {
        outcome = "limit";
        ev.rest({ kind: "limit" });
        return failure("limit");
      }
      throw e;
    } finally {
      m.budget = outer;
      m.ahead = wasAhead;
      m.speculative = wasSpeculative;
      m.finals = wasFinals;
      m.unsure = wasUnsure;
      m.programs = wasPrograms;
      m.forcing = wasForcing;
      m.opened = openedBefore;
      // Counted whether it ended or not: a specialization that ran out of budget spent its steps too.
      m.specializing.instances += mine.made.length;
      took = m.spent - spentBefore;
      // Where a function is made, the end is told once it is written, with it (below).
      if (outcome !== undefined && outcome !== "made" && observed()) ru.did(f, { what: "ended", function: out(f), outcome, spent: took, instances: mine.made.length });
      if (wasPrograms === undefined) {
        m.specializing.calls += 1;
        m.specializing.steps += m.spent - spentBefore;
      }
    }
    // A body refuted whatever its parameters is a refutation of the whole.
    if (left instanceof Refuted) return left;
    const around = (v: Lazy): boolean => ev.ownerOf(mine, v) !== mine;
    // What is left may read a name of a block that was evaluated here: a function written in
    // the block, or a value that reads itself by its name. The scope the name is read in was
    // made while specializing; its unknowns are this specialization's own, and no call puts
    // a value in their place. So the name is written out: bound, under a name of its own, in
    // a block around the body in which its block was evaluated, to what is left of what it
    // was bound to.
    const writtenIn = (body: Specialized | undefined) => ({
      refuted: (r: Refuted) => refutedFrom.get(r),
      of: (ref: NameRef) => {
        const found = bindingOf(ref);
        const made = found === undefined ? undefined : mine.scopes.get(found.scope);
        if (found === undefined || made === undefined) return undefined; // a name of the program
        // A name of the body asked for may be read from a specialized instance: the instance read a
        // value of the body that holds a function made there, which calls a function of the body's
        // block by its name. The instance is bound inside the function made of the whole, in reach
        // of all the body's block can read, so the name is written out in the instance as well.
        // A name of one instance read from another body cannot be written out in either: a call of a
        // written instance whose block is a body's stays a call (`specializedFor`). Any other case
        // is a fault of the specializer, and is said, not passed over.
        if (made.owner !== body && made.owner !== undefined) throw new KernelFault(`specializing, the name ${ref.sym.fqn} of a block evaluated in one body is read from another`);
        const value = found.binding.value;
        const closed = value instanceof Fn ? close(value, found.scope) : undefined;
        // A value nothing has needed is still as the block wrote it. Tied here, it means the same, and what is written out names no free name.
        if (value instanceof Lazy && !value.done && !value.busy) value.value = tie(value.value, value.scope, new Map());
        return { id: found.binding, name: intern(`kernel.scope.${made.n}.${ref.sym.fqn}`), value: closed ?? value };
      },
    });
    m.specializing.parts += partsLeft([left, ...mine.made.filter((c) => c.left !== undefined).map((c) => c.left as V)]);
    let whole = asBody(left, around, writtenIn(undefined));
    if (mine.made.length > 0) {
      // The specialized instances are bound in a block around the body, each to a name, and each call to a
      // specialized instance, which held a stand-in until now, reads that name.
      const names = new Map(mine.made.map((c) => [c.ref, intern(c.ref.name)] as const));
      const memo = new Map<V, V>();
      const written = new Map(mine.made.map((c) => [c.ref, { params: c.params, body: asBody(c.left as V, around, writtenIn(c)), owner: c.fn.owner }] as const));
      const [top, kept] = inlinedInstances(whole, written);
      const bound = [...kept].map(([ref, c]) => {
        const instance = new Fn(c.params, substitute(c.body, names, memo));
        instance.owner = c.owner;
        writtenInstances.add(instance);
        const from = mine.made.find((m) => m.ref === ref);
        if (from !== undefined) writtenAsks.set(instance, new Set([...(from.general ?? from).asks].filter((a) => !from.knows.includes(a))));
        return [names.get(ref) as V, instance as V] as const;
      });
      whole = bound.length === 0 ? top : new Expr(kernelPrims.get("block") as V, [new Struct(bound), substitute(top, names, memo)]);
    }
    // What is written out is counted beside what was left: an instance put in place of its call, or dropped, is not written.
    m.specializing.written += partsLeft([whole]);
    const made = new Fn(params, whole);
    made.owner = f.owner;
    const closed = close(made, scope);
    if (observed()) ru.did(f, { what: "ended", function: out(f), outcome: "made", spent: took, instances: mine.made.length, made: out(closed) });
    return closed;
  };
  /** A written body's parts, where it has any to walk: a settled structure and a restored expression are whole. */
  const writtenParts = (v: V): V[] | undefined =>
    v instanceof Expr ? (restored.has(v) ? undefined : [v.fn, ...v.args]) : v instanceof Fn ? [v.body] : v instanceof Struct && !settled.has(v) ? v.entries.map(([, e]) => e) : undefined;
  /** One answer for each part of a written body, the parts' answers first. A part met again has the answer it had. */
  const folded = <T>(root: V, memo: Map<V, T>, leaf: (v: V) => T, join: (v: Expr | Struct | Fn, parts: T[]) => T): T => {
    const at = (v: V): T | undefined => (writtenParts(v) === undefined ? leaf(v) : memo.get(v));
    const first = at(root);
    if (first !== undefined) return first;
    const nodes: V[] = [root];
    const next: number[] = [0];
    const made: T[][] = [[]];
    for (;;) {
      const top = nodes.length - 1;
      const v = nodes[top] as Expr | Struct | Fn;
      const parts = writtenParts(v) as V[];
      if (next[top] < parts.length) {
        const c = parts[next[top]];
        const r = at(c);
        if (r === undefined) {
          nodes.push(c);
          next.push(0);
          made.push([]);
        } else {
          made[top].push(r);
          next[top]++;
        }
        continue;
      }
      const r = join(v, made[top]);
      memo.set(v, r);
      nodes.pop();
      next.pop();
      made.pop();
      if (top === 0) return r;
      made[top - 1].push(r);
      next[top - 1]++;
    }
  };
  /** A written part made again of the parts given, or itself where none differs. */
  const remade = (v: Expr | Struct | Fn, parts: V[]): V => {
    let r: V = v;
    if (v instanceof Expr) {
      if (parts.some((x, i) => x !== (i === 0 ? v.fn : v.args[i - 1]))) r = new Expr(parts[0], parts.slice(1));
    } else if (v instanceof Struct) {
      if (parts.some((x, i) => x !== v.entries[i][1])) r = new Struct(v.entries.map(([k], i) => [k, parts[i]] as const));
    } else if (parts[0] !== v.body) r = new Fn(v.params, parts[0]);
    return keep(v, r);
  };
  /** A pure primitive over bits is its value: an argument written in where a parameter stood can make it so. A refutation stays as written. */
  const folded1 = (v: V): V => {
    if (!(v instanceof Expr && v.fn instanceof Prim && v.fn.declaration.purity === "pure" && v.args.length > 0 && v.args.every((a) => a instanceof Bits))) return v;
    try {
      const r = tk.run(ev.evaluate(v, new ScopeV(undefined)));
      return r instanceof Bits ? r : v;
    } catch (e) {
      if (e instanceof LimitReached) throw e;
      return v;
    }
  };
  /** The most parts an instance called from more than one place may have and still be written in at each. */
  const SMALL_INSTANCE = 8;
  type Written = { readonly params: Param[]; readonly body: V; readonly owner: Fn["owner"] };
  /**
   * The specialized instances written in where they are called. An instance that does not come
   * to call itself, and is only ever called, is written in at a call: its body with each
   * parameter replaced by the argument. It is written in where it is called from one place, or
   * is small. An argument is evaluated when needed, and once, and stays so: a call whose
   * argument is an expression is written in only where the body uses that parameter at most
   * once, and not inside a function. The answer is the body with the calls written in, and the
   * instances still called by name, with the calls in them written in as well.
   */
  const inlinedInstances = (whole: V, written: Map<Param, Written>): [V, Map<Param, Written>] => {
    // What each body uses of the instances: which it calls, from how many places, and which it uses any other way.
    // Only the bodies the whole comes to count: an instance nothing calls is not written, and its calls are none.
    type Uses = { readonly uses: Set<Param>; readonly calls: Map<Param, number>; readonly held: Set<Param> };
    const usesOf = (body: V): Uses => {
      const [uses, calls, held] = [new Set<Param>(), new Map<Param, number>(), new Set<Param>()];
      const seen = new Set<V>();
      const stack: V[] = [body];
      if (body instanceof Param && written.has(body)) held.add(body), uses.add(body);
      while (stack.length > 0) {
        const v = stack.pop() as V;
        const parts = writtenParts(v);
        if (parts === undefined || seen.has(v)) continue;
        seen.add(v);
        parts.forEach((x, i) => {
          if (x instanceof Param && written.has(x)) {
            uses.add(x);
            if (v instanceof Expr && i === 0) calls.set(x, (calls.get(x) ?? 0) + 1);
            else held.add(x);
          } else stack.push(x);
        });
      }
      return { uses, calls, held };
    };
    const used = new Map<Param, Uses>();
    const sizes = new Map<Param, number>();
    const edges = new Map<Param, Set<Param>>();
    for (const [ref, c] of written) {
      used.set(ref, usesOf(c.body));
      edges.set(ref, (used.get(ref) as Uses).uses);
      const seen = new Set<V>();
      const stack: V[] = [c.body];
      while (stack.length > 0 && seen.size <= SMALL_INSTANCE) {
        const v = stack.pop() as V;
        if (seen.has(v)) continue;
        seen.add(v);
        for (const x of writtenParts(v) ?? []) stack.push(x);
      }
      sizes.set(ref, seen.size);
    }
    const calls = new Map<Param, number>();
    const held = new Set<Param>();
    const reached = new Set<Param>();
    const from: Uses[] = [usesOf(whole)];
    while (from.length > 0) {
      const u = from.pop() as Uses;
      for (const [ref, n] of u.calls) calls.set(ref, (calls.get(ref) ?? 0) + n);
      for (const ref of u.held) held.add(ref);
      for (const ref of u.uses) {
        if (reached.has(ref)) continue;
        reached.add(ref);
        from.push(used.get(ref) as Uses);
      }
    }
    const reaches = (from: Param, to: Param): boolean => {
      const seen = new Set<Param>();
      const stack = [...(edges.get(from) ?? [])];
      while (stack.length > 0) {
        const r = stack.pop() as Param;
        if (r === to) return true;
        if (seen.has(r)) continue;
        seen.add(r);
        stack.push(...(edges.get(r) ?? []));
      }
      return false;
    };
    const open = new Set<Param>();
    for (const ref of written.keys())
      if (!held.has(ref) && !reaches(ref, ref) && ((calls.get(ref) ?? 0) <= 1 || (sizes.get(ref) as number) <= SMALL_INSTANCE)) open.add(ref);
    if (open.size === 0) return [whole, written];
    // How often a body uses each of its parameters: twice stands for more than once, and for a use inside a function.
    const counts = new Map<Param, number[]>();
    const countsOf = (ref: Param): number[] => {
      const had = counts.get(ref);
      if (had !== undefined) return had;
      const c = written.get(ref) as Written;
      const n = c.params.length;
      const none = new Array<number>(n).fill(0);
      const r = folded<number[]>(done(ref), new Map(), (v) => (v instanceof Param && c.params.includes(v) ? none.map((_, i) => (c.params[i] === v ? 1 : 0)) : none), (v, parts) =>
        none.map((_, i) => Math.min(2, parts.reduce((sum, part) => sum + part[i], 0) * (v instanceof Fn ? 2 : 1))),
      );
      counts.set(ref, r);
      return r;
    };
    const plain = (v: V): boolean => !(v instanceof Expr || v instanceof Fn || (v instanceof Struct && !settled.has(v)));
    const within = (body: V): V =>
      folded<V>(body, new Map(), (v) => v, (v, parts) => {
        const r = folded1(remade(v, parts));
        if (!(r instanceof Expr && r.fn instanceof Param && open.has(r.fn))) return r;
        const c = written.get(r.fn) as Written;
        if (c.params.length !== r.args.length) return r;
        const uses = countsOf(r.fn);
        if (r.args.some((a, i) => uses[i] > 1 && !plain(a))) return r;
        // What the arguments make known in the body is worked out: a primitive over numbers now known.
        // A call in it whose argument is now a number may be written in where it could not be before.
        return within(folded<V>(substitute(done(r.fn), new Map(c.params.map((p, i) => [p, r.args[i]] as const)), new Map()), new Map(), (x) => x, (x, xs) => folded1(remade(x, xs))));
      });
    const finished = new Map<Param, V>();
    const done = (ref: Param): V => {
      let r = finished.get(ref);
      if (r === undefined) finished.set(ref, (r = within((written.get(ref) as Written).body)));
      return r;
    };
    const top = within(whole);
    // An instance still called by name is kept, with all it calls by name.
    const kept = new Map<Param, Written>();
    const keepFrom = (body: V): void => {
      const seen = new Set<V>();
      const stack: V[] = [body];
      while (stack.length > 0) {
        const v = stack.pop() as V;
        if (v instanceof Param && written.has(v) && !kept.has(v)) {
          const c = written.get(v) as Written;
          kept.set(v, { ...c, body: done(v) });
          stack.push(done(v));
          continue;
        }
        if (seen.has(v)) continue;
        seen.add(v);
        for (const x of writtenParts(v) ?? []) stack.push(x);
      }
    };
    keepFrom(top);
    return [top, new Map([...written.keys()].filter((ref) => kept.has(ref)).map((ref) => [ref, kept.get(ref) as Written] as const))];
  };
  /**
   * The specialized instances as they are written out, bound in the block around a function made. Each is what a
   * specialization made already: its body was evaluated knowing what it was made to know. Where the block is
   * evaluated again, in the specialization around the one that wrote it, such a function is not specialized
   * where it is made. Were it, its call to itself, met under its own conditions, would make a new instance
   * there, written out and specialized in its turn, knowing two facts more each time, with no end.
   */
  const writtenInstances = new WeakSet<Fn>();
  /**
   * True of a written instance and of each copy made of it: tied to the block that binds it, or written out
   * again, under a name, by a specialization that left a call of it. A copy is what the instance was.
   */
  const isWrittenInstance = (f: Fn): boolean => writtenInstances.has(writtenOf(f));
  /** What a written instance's body looks up that it was not made knowing: only of these can a call know more. */
  const writtenAsks = new WeakMap<Fn, ReadonlySet<string>>();
  /**
   * True of a scope whose names can be written out where the body now being evaluated is written:
   * a block made during the specialization, or during one around it, in that same body or in the
   * body asked for. A block of one specialized instance is not in reach of another body.
   */
  const nameable = (p: Programs, scope: ScopeV): boolean => {
    const made = p.scopes.get(scope);
    return made !== undefined ? made.owner === p.current || made.owner === undefined : false;
  };

  return {
    /** Hands this part the others. It is called once, before anything is evaluated. */
    wire: (parts: Parts): void => {
      ({ tk, ev, ru } = parts);
    },
    instanceNamed, specializedFor, captures, specialized, isWrittenInstance,
  };
}

export type Specializer = ReturnType<typeof makeSpecializer>;
