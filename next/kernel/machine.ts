// The machine: the kernel, which evaluates with a stack of its own
// (docs/plans/book-pass.md section 9). It implements the kernel's
// interface (next/kernel/interface.ts).
//
// How evaluation goes. A value of kind bits, a function and a primitive
// evaluate to themselves. A structure evaluates its entries, in order. A
// symbol is a name: it evaluates to what its scope binds it to, and to a
// residual that waits on the name where nothing binds it yet. A cell
// evaluates to what it was filled with, and to itself until then. An
// expression applies what its function evaluates to.
//
// Arguments are evaluated when they are needed. A composed function is
// applied by putting its arguments, not yet evaluated, in place of its
// parameters in the body, and evaluating that. An argument is evaluated
// when something in the body needs its value, which in the end is a
// primitive function: a primitive function needs every argument, and
// runs when each is fully known. An argument is evaluated at most once,
// however often the body uses it, and in the scope where it was
// written. An argument nothing needs is never evaluated: an effect in it
// does not happen and a refutation in it marks nothing. No argument can
// be inspected: there is no value of an expression's kind that a
// function can look into.
//
// An effect happens when its value is needed. The statements of a body
// are a chain of `then`. A structure does not need its entries: each is
// evaluated when something reads it, at most once. A primitive function
// needs its arguments in full, left to right, so a structure handed to
// one has every entry evaluated first, in order. A caller of `evaluate`
// is given the value it asked for and no more: an entry of a structure
// in the result is evaluated when the caller evaluates it. There is no
// call for a whole value: a host that wants one evaluates the entries it
// reads. A function's free names are tied to the
// scope in which the function value is first evaluated, so a function
// means the same wherever it is later called.
//
// The kernel's own primitives, by name (chunk K4 fixed the list; chunk
// K17 added `register` and `carried`, for metadata fields, which are
// built in next/kernel/core.ts and described there):
//   "if"        if(condition, then, else). It needs its condition, which
//               must come to one of the kernel's two truth values, and
//               then only the branch taken. While the condition is
//               unknown the whole stays a residual and neither branch is
//               evaluated. A form that gives a branch more knowledge
//               makes the branch a function of the names its condition
//               tested, and applies it to values that carry the fact.
//   "claim"     claim(x). True records the outcome "decided". Anything
//               else fully known is a refutation. Unknown stays a residual.
//   "assume"    assume(x). Records the outcome "assumed" and does not
//               evaluate x. The record names the module whose code wrote
//               the call, from the mark on it, and the call itself. A
//               claim that rests on an assumption comes out assumed,
//               never decided. An assumption that `withdraw` has named
//               is evaluated as a claim.
//   "undecided" undecided(reason). The answer of what decides a claim when
//               it cannot tell. A claim on it is done, with the outcome
//               "undecided" and that reason; it refutes nothing, and what
//               follows the claim goes ahead.
//   "describe"  describe(right, function). A description of the function,
//               as plain data. `right` is a key of the module that made
//               the function, or the inspection right. Where the function
//               holds an unforgeable value the description holds its
//               public identity only. A description is a program that
//               means the same: the bindings the function reads from a
//               block, and an argument used more than once and not yet
//               evaluated, are the bindings of a block around it.
//   "build"     build(description, names). The function a description
//               describes, which is a function or a block around one.
//               `names` is a structure keyed by symbols: the
//               value for each name the description leaves free. A free
//               name with no value is a refutation, so a built function
//               reads nothing from the place it is built. A refutation
//               too where the description holds the identity of an
//               unforgeable value: nothing makes authority from data, and
//               a live value is supplied under a name.
//   "block"     block(bindings, body). The bindings are a structure keyed
//               by symbols. They are one group, in a scope of their own:
//               each may use any other, and itself, so a recursive
//               function is one value. A binding's value is evaluated
//               when needed, at most once. The block's value is its
//               body's. No value of the language is or holds a scope.
//   "then"      then(first, second). It needs its first argument to be
//               over, and then its value is the second. Over: the first's
//               value is known, and nothing evaluating it started still
//               goes on. This is the one way a text's
//               order becomes an order of effects. While the first
//               waits, the second is evaluated ahead with no effect
//               performed, so a refutation in it is found at once.
//               Where the first is refuted the second is not done; it
//               is evaluated ahead all the same, so a further refutation
//               in it is found and counted. The same holds for "also".
//   "also"      also(first, second). It starts the first, then starts the
//               second, and its value is the second's. The second does
//               not wait for the first to be over: an effect in it is
//               performed while the first still waits. What a block's
//               statements are a chain of. Where the second's value is
//               known and the first still waits, the value is given and
//               the first goes on as work of the evaluation, taken up by
//               `advance`. Two things hold the second back as `then`
//               does: a first that is refuted, and a first that is
//               itself a claim that waits, so a claim holds what is
//               written after it. A claim inside a function the first
//               calls holds nothing here.
//   "same"      same(a, b). Tells two bits values apart, or two symbols:
//               true where they are the same. Anything else is a
//               refutation; the kernel gives bits no other meaning.
//   "join"      join(a, b). The bits of a followed by the bits of b.
//   "length"    length(a). The number of bits, as 64 bits.
//   "slice"     slice(a, from, count). `count` bits of a from place
//               `from`, the first bit being place 0.
//   "apply"     apply(function, arguments). The function applied to the
//               entries of a structure that have no key, in order: what
//               `f(a, b)` gives, for a list `[a, b]` made by a program.
//               An entry is evaluated only where the function needs it.
//   "get"       get(structure, key). The entry keyed by a symbol, or at a
//               place counted from 0, or keyed by a key. The entry may
//               itself still wait.
//   "put"       put(structure, key, value). A new structure: the old one with
//               the entry added at its end, or in place of the entry
//               already under that key. The key is a symbol, one of the
//               module's keys for a private entry, or the empty structure
//               for an entry with no key. The value is not evaluated.
//   "key"       key(structure, place). The key of the entry there: a
//               symbol, or the empty structure where it has none.
//   "kind"      kind(value). What a value is, as a symbol: bits, symbol,
//               structure, function or key.
//   "symbol"    symbol(text). The symbol of that name, as data.
//   "spelling"  spelling(symbol). The symbol's name, as text.
//   "made"      made(identity). The module function this kernel made under
//               that identity, a text; a refutation where it made none.
//               Making a module is the host's (`Kernel.module`): this
//               finds one, as an import of that identity would.
//   "refuse"    refuse(reason). A refutation with that reason, a text. It is
//               how code says why it will not go on, and what a withheld
//               capability is: a refusal that happens when it is used.
//   "count"     count(structure). The number of entries, as 64 bits.
//               A place or a count outside the value is a refutation.
//               An entry keyed by a key is private: only `get` with that
//               key reads it. It has no place, is not counted, and is
//               not handed to a primitive function.
//   "attempt"   attempt(x, budget). Evaluates its first argument under a
//               budget of steps. Its answer is the value where there is
//               one. Where what was attempted was refuted, or reached
//               the limit, the answer is a failure, in the shape every
//               failure a program handles has: {failure: refuted,
//               reason: <text>} or {failure: limit}. A refutation
//               inside marks nothing outside.
// The truth values are the bits of length one: 1 is true, 0 is false.
// There is no quotation, and no argument can be inspected. A symbol that
// is data comes from a description, from a cell or from a primitive
// function.
//
// A description is a structure whose first entry is a symbol naming its
// form, all in the names `description.*`:
//   bits <bits>            symbol <symbol>          name <symbol>
//   param <depth> <index>  apply <fn> <args>        function <count> <body>
//   structure <entries>    kernel <name>            primitive <hash>
//   capability <name> <part>   key <module> <slot>  unknown
//   opaque <params>: a part another module wrote; only the parameters of
//                    the described function that it mentions are listed
// A parameter is named by its place, as in a module's content. The last
// four hold no value: they say what was there.
//
// How one evaluation asks for another. Nothing here calls itself on the
// host's stack to evaluate, so a deep recursion does not end at the
// host's limit. Evaluating gives a value at once or a call, and `run`
// keeps the calls that wait in a list of frames:
//   - a frame is a generator: what is to be done with a value once it is
//     known;
//   - a frame that ends by handing on another call is replaced by it, so a
//     call that is the value of its function's body takes no room, and a
//     loop written as a recursion runs in constant space;
//   - the body of a composed function is always evaluated from `run`, so
//     no chain of calls grows the host's stack.
//
// Values, what is known, marks, claims, descriptions and the part of the
// interface that evaluates nothing are in next/kernel/values.ts and
// next/kernel/core.ts.
//
// There are two ways not to know a value, and they are treated apart.
//   - A parameter left unknown: no answer will come during this
//     evaluation. What could be evaluated is, and the rest is left as an
//     expression.
//   - A cell not yet filled, the answer of an operation that takes time:
//     an answer will come. The computation stops where it stands. Its
//     frames, down to the nearest frame that does not need the value yet,
//     become a task, registered on the cell. When the cell is filled,
//     `advance` takes the task up at the point where it stopped. Nothing
//     is evaluated or counted twice.
// Ahead of what is done (what a `then` or a claim holds back, and what
// follows a refutation) nothing waits: there a cell is one more unknown.
//
// A count of steps limits two things. A budget is an evaluation's: every
// task of the evaluation counts against it, in whichever call it runs,
// and when it is spent the evaluation is over and its tasks are dropped.
// A slice is a call's: when it is spent the stack is kept as it stands,
// the call returns "paused", and the next call goes on with that task
// first.
//
// `first(a, b)` starts both and gives the value of whichever is known
// first. The work of the one that lost is dropped: its task is an
// orphan, and nothing is done for it unless something reads a value it
// was working out. A cell that such a value with a name waits for is
// kept, and reported apart from the cells waited for.
//
// Values are shared, since none ever changes. A structure made by putting
// an entry at the end of another holds the same list of entries. A part
// of a bits value is a view of it. Two bits values joined are kept as the
// two, and laid out once when something reads the bytes.
//
// `specialize` evaluates a function's body with its parameters unknown,
// ahead of what is done and with both branches of an unknown conditional,
// and gives a function whose body is what is left. `sample` evaluates a
// claim on the cases it is given, and records it as sampled.

// The machine is made of parts, each a file beside this one:
// machine-state.ts (the shared types and the state record),
// machine-tasks.ts, machine-evaluation.ts, machine-rules.ts,
// machine-specializer.ts and machine-observer.ts.

import type { CreateKernel } from "./interface.js";
import { makeState, type Parts } from "./machine-state.js";
import { makeTasks } from "./machine-tasks.js";
import { makeEvaluation } from "./machine-evaluation.js";
import { makeRules } from "./machine-rules.js";
import { makeSpecializer } from "./machine-specializer.js";
import { makeObserver } from "./machine-observer.js";

/** Creates a machine. It does nothing until it is called. */
export const createMachine: CreateKernel = () => {
  const m = makeState();
  // The parts are made in this order: each makes what it holds as it is made, and the kernel numbers
  // some of those values in the order they are made.
  const parts: Parts = {
    tk: makeTasks(m),
    ev: makeEvaluation(m),
    ru: makeRules(m),
    sp: makeSpecializer(m),
    ob: makeObserver(m),
  };
  // The functions of one part call those of another in rings. Each part is handed the others here,
  // before anything is evaluated.
  parts.tk.wire(parts);
  parts.ev.wire(parts);
  parts.ru.wire(parts);
  parts.sp.wire(parts);
  parts.ob.wire(parts);
  return parts.ob.kernel;
};
