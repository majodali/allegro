// The bound of capabilities, written in Allegretto.
//
// Whose: the kernel stream (lane R). Chunk K18 of docs/plans/book-pass.md;
// the design is docs/records/book-pass/k18-capability-bounds-proposal.md.
//
// What a function holds is the parts of capabilities in what evaluating
// it ahead leaves, with its parameters unknown. The kernel has both
// halves: `specialize` evaluates ahead, and `describe` gives what is
// left as data, in which a part of a capability is the form
// {form: `capability, capability, part}. Nothing here is the kernel's.
//
// `right` is the inspection right. A check's configuration hands it to
// the module that states bounds; a text that is not handed it can state
// none. `budget` is the steps evaluating ahead may take.
//
// A bound is a claim, decided by the kernel as any claim is:
//
//   claim(bounds.within(right, sq, [], 10000))
//   claim(bounds.within(right, log, [{capability: "output", part: "write"}], 10000))
//
// A parameter's bound is the same claim, made where the argument is
// handed, about the argument.

// The parts of capabilities `f` holds, each once, in the order they are
// met: [{capability: "output", part: "write"}, ...]. Refused where
// evaluating ahead did not end within the budget.
export held(right, f, budget) => held_in(right, specialize(f, budget))
held_in(right, made) => if kind(made) == `function then found(describe(right, () => made), []) else refuse(no_end)
no_end = "evaluating the function ahead did not end within the budget"

// True where every part `f` holds is among `allowed`. Where evaluating
// ahead did not end, nothing can tell: the claim is undecided, not true.
export within(right, f, allowed, budget) => within_in(right, specialize(f, budget), allowed)
within_in(right, made, allowed) => if kind(made) == `function then all_among(found(describe(right, () => made), []), allowed, 0) else undecided(no_end)

// The parts of capabilities in a description, added to `out`.
found(d, out) => if kind(d) != `structure then out else entries(d, 0, if is_part(d) then added(out, d) else out)
entries(d, i, out) => if i == count(d) then out else onward(d, i, found(d[i], out))
// What one entry added is counted before the next is read, so no entry
// waits on all the entries before it: the reference kernel evaluates on
// the host's stack, and a long description would outrun it.
onward(d, i, got) => if count(got) < 0 then got else entries(d, i + 1, got)
is_part(d) => count(d) > 0 && named(key(d, 0), `form) && d.form == `capability
// An entry with no key has [] for its key, which is told apart from no symbol.
named(k, name) => kind(k) == `symbol && k == name
added(out, d) => if among(out, d, 0) then out else put(out, [], {capability: d.capability, part: d.part})

among(list, p, i) => i < count(list) && ((list[i].capability == p.capability && list[i].part == p.part) || among(list, p, i + 1))
all_among(parts, allowed, i) => i == count(parts) || (among(allowed, parts[i], 0) && all_among(parts, allowed, i + 1))
