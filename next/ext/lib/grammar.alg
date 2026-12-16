// A grammar as a value, written in Allegretto.
//
// Whose: the kernel stream (lane R). Decisions: "Grammars are values",
// "Scannerless parsing", "A terminal is a function, so a grammar can
// define its own" (docs/plans/book-pass.md section 10).
//
// A grammar is {start, rules, state, reserved, space, space_reads,
// settled}.
// `rules` is a structure of rules keyed by the symbols of their names,
// and `start` is the name of the rule a text is read as. The other four
// are below. A rule is one of seven forms, each a structure with the
// entry `op`:
//
//   {op: `term, gives, name, ...}   a terminal
//   {op: `ref, gives, name}         the rule of that name
//   {op: `seq, gives, items}        each item in order
//   {op: `alt, gives, items}        any one of the items
//   {op: `star, gives, item}        the item, zero times or more
//   {op: `opt, gives, item}         the item, or nothing
//   {op: `turns, gives, rule, item, between, asks}
//                                   lines, between which the grammar may change
//   {op: `guard, gives, item, holds} nothing, where the item can be read
//                                   here (`holds` true) or cannot (false)
//
// The order of the items of an `alt` has no meaning. `items` is a
// structure with no keys. A rule may begin with itself.
//
// A terminal is a function. `match(text, at)` gives how many bytes of
// the text the terminal reads from the byte position `at`, or -1 where
// it reads nothing there; 0 is a terminal that matches and reads no
// byte. The rest of a terminal's entries say what the function is, for
// an analysis that cannot look inside one: `name` is what a failure
// calls it; `empty` is true where it can match and read no byte; and
// where `known` is true, `ranges` are the bytes it can start with
// (class.alg), so where the next byte is none of them it is not tried.
// A terminal with `known` false is always tried.
//
// A state is carried through a reading beside the position: `state` is
// the state a reading begins with. A state is a bits value, so that two
// can be compared. A terminal made with `stepper` reads the state and
// may change it: `step(text, at, state)` gives {read, state}, the bytes
// read and the state after, or [] where it reads nothing there.
//
// `space(text, at, state)` gives how many bytes of space there are at a
// position. A terminal made `spaced` reads the space after what it
// reads; a tree keeps where the terminal itself ended. `space_reads` is
// true where the space depends on the state.
//
// `reserved` holds sets of words by name. A terminal made with `unless`
// and the name of a set reads no word of that set. `with_reserved` adds
// words to a set, so a grammar that adds a word of its own keeps it out
// of every name.
//
// What a reading gives is made by the forms (engine.alg). A form made
// with `giving` has a function that makes something of what the form
// gives without one: so a form gives the description of an expression,
// and the names the function uses mean what they meant where it was
// written.
//
// `settled` is the names of the rules marked settled: a rule that is
// claimed to have one result at most wherever it is read.
//
// This module makes the forms, and the terminals most grammars need.
// The terminals read a text with the shipped primitives text.byte,
// text.span, text.starts and text.until, each one step. (Until chunk
// E10 they read with the kernel's primitives on bits, a byte at a time.)
import class

// The four shipped primitives a terminal stands on, each one step, bound here by other names: `text` is
// what the functions below call the text they read.
byte_at = text.byte
starts_at = text.starts
span_at = text.span
until_at = text.until

export grammar(start, rules) => {start: start, rules: rules, state: [], reserved: [], space: no_space, space_reads: false, space_part: [], space_looks: no_look, settled: []}
no_space = (text, at, state) => 0
no_look = (text, at, state) => 0
// The state a reading carries is parts by name, each a bits value. A
// grammar says which parts it has and what each begins as; a terminal
// made with `stepper` names the one part it reads and may change.
export with_part(g, name, begun) => {start: g.start, rules: g.rules, state: put(g.state, name, begun), reserved: g.reserved, space: g.space, space_reads: g.space_reads, space_part: g.space_part, space_looks: g.space_looks, settled: g.settled}
// What space is: a function of the text, a position and a part of the
// state, giving how many bytes are space there. `part` is the name of
// the part it is handed, or [] where it reads none.
export with_space(g, space, part) => {start: g.start, rules: g.rules, state: g.state, reserved: g.reserved, space: space, space_reads: kind(part) == `symbol, space_part: part, space_looks: [], settled: g.settled}
// How far the function for space looks: `looks(text, at, part)` is one
// past the farthest byte the function looks at there, read or not, and
// past the length of the text where it looks at the end. A grammar whose
// space does not say is taken to look to the end of the text
// (docs/plans/reading-once.md §3.2). `with_space` leaves it unsaid.
export with_space_looks(g, looks) => {start: g.start, rules: g.rules, state: g.state, reserved: g.reserved, space: g.space, space_reads: g.space_reads, space_part: g.space_part, space_looks: looks, settled: g.settled}
export with_reserved(g, name, words) => {start: g.start, rules: g.rules, state: g.state, reserved: put(g.reserved, name, added(words, 0, words_of(g.reserved, name, 0))), space: g.space, space_reads: g.space_reads, space_part: g.space_part, space_looks: g.space_looks, settled: g.settled}
// The grammar with other rules, and all else as it was.
export with_rules(g, rules) => {start: g.start, rules: rules, state: g.state, reserved: g.reserved, space: g.space, space_reads: g.space_reads, space_part: g.space_part, space_looks: g.space_looks, settled: g.settled}
// The grammar with the rules of these names marked settled, beside those marked already.
export with_settled(g, names) => {start: g.start, rules: g.rules, state: g.state, reserved: g.reserved, space: g.space, space_reads: g.space_reads, space_part: g.space_part, space_looks: g.space_looks, settled: added(names, 0, g.settled)}
// The words of the set of that name, or none where there is no such set.
export words_of(reserved, name, i) =>
  if i == count(reserved) then []
  else if key(reserved, i) == name then get(reserved, i)
  else words_of(reserved, name, i + 1)
added(words, i, out) => if i == count(words) then out else added(words, i + 1, put(out, [], words[i]))

export term(name, match, known, ranges, empty) => {op: `term, gives: [], name: name, match: match, step: [], part: [], stateful: false, spaced: false, unless: [], known: known, ranges: ranges, empty: empty, looks: []}
// A terminal that reads one part of the state, and may change it: `step(text, at, part)` gives
// {read, state}, the bytes read and the part after, or [] where it does not read.
export stepper(name, part, step, known, ranges, empty) => {op: `term, gives: [], name: name, match: [], step: step, part: part, stateful: true, spaced: false, unless: [], known: known, ranges: ranges, empty: empty, looks: []}
// The terminal t, reading the space after what it reads.
export spaced(t) => {op: `term, gives: t.gives, name: t.name, match: t.match, step: t.step, part: t.part, stateful: t.stateful, spaced: true, unless: t.unless, known: t.known, ranges: t.ranges, empty: t.empty, looks: t.looks}
// The terminal t, reading no word of the reserved set of that name.
export unless(t, set) => {op: `term, gives: t.gives, name: t.name, match: t.match, step: t.step, part: t.part, stateful: t.stateful, spaced: t.spaced, unless: set, known: t.known, ranges: t.ranges, empty: t.empty, looks: t.looks}
// The terminal t, saying how far it looks: `looks(text, at)`, or
// `looks(text, at, part)` for a terminal made with `stepper`, is one past
// the farthest byte the terminal looks at there, whether it reads or
// not, and past the length of the text where it looks at the end. What
// the terminal gives at `at` must be the same for every text with those
// first bytes; `same_cut` tries it. A terminal that does not say is
// taken to look to the end of the text (docs/plans/reading-once.md §3.2).
export looking(t, looks) => {op: `term, gives: t.gives, name: t.name, match: t.match, step: t.step, part: t.part, stateful: t.stateful, spaced: t.spaced, unless: t.unless, known: t.known, ranges: t.ranges, empty: t.empty, looks: looks}
// Whether a terminal that says how far it looks gives at `at` what it
// gives on the first bytes it says it looks at and `tail` after them.
// True where it says it looks past the end: no other text has those bytes.
export same_cut(t, text, at, tail) => same_cut_at(t, text, at, tail, t.looks(text, at))
same_cut_at(t, text, at, tail, seen) => seen * 8 > bits.length(text) || t.match(bits.slice(text, 0, seen * 8) ++ tail, at) == t.match(text, at)
export same_cut_step(t, text, at, part, tail) => same_step_at(t, text, at, part, tail, t.looks(text, at, part))
same_step_at(t, text, at, part, tail, seen) => seen * 8 > bits.length(text) || same_step(t.step(bits.slice(text, 0, seen * 8) ++ tail, at, part), t.step(text, at, part))
same_step(a, b) => count(a) == count(b) && (count(a) == 0 || (a.read == b.read && a.state == b.state))
// The names of the terminals of a grammar that do not say how far they look.
export silent(g) => silent_rules(g.rules, 0, [])
silent_rules(rules, i, out) => if i == count(rules) then out else silent_rules(rules, i + 1, silent_in(get(rules, i), out))
silent_in(f, out) =>
  if f.op == `term then (if kind(f.looks) == `function then out else put(out, [], f.name))
  else if f.op == `ref then out
  else if f.op == `seq || f.op == `alt then silent_items(f.items, 0, out)
  else if f.op == `turns then silent_in(f.between, silent_in(f.item, out))
  else silent_in(f.item, out)
silent_items(items, i, out) => if i == count(items) then out else silent_items(items, i + 1, silent_in(items[i], out))
// Every terminal of a grammar that says how far it looks, and the
// grammar's space where it says, tried by `same_cut` at every position
// of a text, with each of `tails` after the bytes looked at, and for a
// terminal that reads a part of the state with each of `parts`. Gives []
// where all hold, or {name, at} for the first that does not.
export unheld(g, text, parts, tails) => unheld_space(g, text, parts, tails, unheld_rules(g.rules, 0, text, parts, tails))
unheld_space(g, text, parts, tails, found) =>
  if count(found) > 0 || kind(g.space_looks) != `function then found
  else unheld_at({stateful: true, name: "space", step: (t, at, part) => {read: g.space(t, at, part), state: 0}, looks: g.space_looks}, text, 0, if g.space_reads then parts else [[]], tails)
unheld_rules(rules, i, text, parts, tails) => if i == count(rules) then [] else unheld_or(unheld_in(get(rules, i), text, parts, tails), rules, i, text, parts, tails)
unheld_or(found, rules, i, text, parts, tails) => if count(found) > 0 then found else unheld_rules(rules, i + 1, text, parts, tails)
unheld_in(f, text, parts, tails) =>
  if f.op == `term then (if kind(f.looks) == `function then unheld_at(f, text, 0, if f.stateful then parts else [[]], tails) else [])
  else if f.op == `ref then []
  else if f.op == `seq || f.op == `alt then unheld_items(f.items, 0, text, parts, tails)
  else if f.op == `turns then unheld_two(unheld_in(f.item, text, parts, tails), f.between, text, parts, tails)
  else unheld_in(f.item, text, parts, tails)
unheld_two(found, f, text, parts, tails) => if count(found) > 0 then found else unheld_in(f, text, parts, tails)
unheld_items(items, i, text, parts, tails) => if i == count(items) then [] else unheld_next(unheld_in(items[i], text, parts, tails), items, i, text, parts, tails)
unheld_next(found, items, i, text, parts, tails) => if count(found) > 0 then found else unheld_items(items, i + 1, text, parts, tails)
unheld_at(f, text, at, parts, tails) =>
  if at * 8 > bits.length(text) then []
  else if held_each(f, text, at, parts, 0, tails) then unheld_at(f, text, at + 1, parts, tails)
  else {name: f.name, at: at}
held_each(f, text, at, parts, i, tails) => i == count(parts) || (held_tails(f, text, at, parts[i], tails, 0) && held_each(f, text, at, parts, i + 1, tails))
held_tails(f, text, at, part, tails, i) => i == count(tails) || (held_one(f, text, at, part, tails[i]) && held_tails(f, text, at, part, tails, i + 1))
held_one(f, text, at, part, tail) => if f.stateful then same_cut_step(f, text, at, part, tail) else same_cut(f, text, at, tail)
export ref(name) => {op: `ref, gives: [], name: name}
export seq(items) => {op: `seq, gives: [], items: items}
export alt(items) => {op: `alt, gives: [], items: items}
export star(item) => {op: `star, gives: [], item: item}
export opt(item) => {op: `opt, gives: [], item: item}
export guard(item, holds) => {op: `guard, gives: [], item: item, holds: holds}
// Lines read in turns with the grammar: the item, then the item again
// after `between`, as often as there is one. It gives what the item
// gave each time, as a structure with no keys. `asks(value)` is [] or
// [what is asked]: where a line asks, whoever began the reading is
// handed what is asked and gives the grammar the lines after it are
// read in (engine.alg). The change ends with the lines. `rule` is the
// name of the rule this form is, by which it is found in that grammar.
export turns(rule, item, between, asks) => {op: `turns, gives: [], rule: rule, item: item, between: between, asks: asks}
// The form with its lines written as a sequence and a repetition: what
// it reads, for whatever asks what a form can begin with, name or reach.
export spelled(g) => if g.op == `turns then seq([g.item, star(seq([g.between, g.item]))]) else g

// The form g, giving what the function f makes of what it gave before:
// f(value, at), with `at` the place the form read. A form given a
// function twice gives what the second makes of what the first made.
export giving(g, f) => given(g, if kind(g.gives) == `function then after(g.gives, f) else f)
after(first, second) => (value, at) => second(first(value, at), at)
given(g, f) =>
  if g.op == `term then {op: `term, gives: f, name: g.name, match: g.match, step: g.step, part: g.part, stateful: g.stateful, spaced: g.spaced, unless: g.unless, known: g.known, ranges: g.ranges, empty: g.empty, looks: g.looks}
  else if g.op == `ref then {op: `ref, gives: f, name: g.name}
  else if g.op == `seq || g.op == `alt then {op: g.op, gives: f, items: g.items}
  else if g.op == `guard then {op: `guard, gives: f, item: g.item, holds: g.holds}
  else if g.op == `turns then {op: `turns, gives: f, rule: g.rule, item: g.item, between: g.between, asks: g.asks}
  else {op: g.op, gives: f, item: g.item}

// The byte of a text at a byte position, or -1 at its end.
export byte(text, at) => if at * 8 >= bits.length(text) then -1 else byte_at(text, at)
// How many bytes of a text, from a position on, are of a class written as pairs of bytes (class.alg): one step.
export spans(text, at, pairs) => if at * 8 > bits.length(text) then 0 else span_at(text, at, pairs)
// How many bytes of a text, from a position on, stand before the next place the text `stop` begins, or before
// the end of the text where it begins nowhere: one step.
export reach(text, at, stop) => if at * 8 > bits.length(text) then 0 else until_at(text, at, stop)

// ---- Terminals ----

// The text t, written out. Its name is the text.
export lit(t) => looking(term(t, literal(t, bits.length(t)), true, class.with_range(class.no_ranges, first_byte(t), first_byte(t)), bits.length(t) == 0), (text, at) => at + bits.length(t) / 8)
first_byte(t) => if bits.length(t) == 0 then 0 else bits.int(bits.slice(t, 0, 8))
literal(t, n) => (text, at) => if at * 8 <= bits.length(text) && starts_at(text, at, t) then n / 8 else -1
starts(text, i, t, n) => i + n <= bits.length(text) && bits.slice(text, i, n) == t

// One byte or more of a class, as many as there are. `pairs` is the
// class as a text of pairs of bytes (class.alg).
export run(name, pairs) => looking(term(name, (text, at) => at_least(spans(text, at, pairs), 1), true, class.pairs(pairs), false), (text, at) => at + spans(text, at, pairs) + 1)
// The same, and no byte at all is a match too.
export many(name, pairs) => looking(term(name, (text, at) => spans(text, at, pairs), false, class.no_ranges, true), (text, at) => at + spans(text, at, pairs) + 1)
// Exactly one byte of a class.
export one(name, pairs) => looking(term(name, single(class.made(class.pairs(pairs))), true, class.pairs(pairs), false), (text, at) => at + 1)
counted(c, least) => (text, at) => at_least(span(text, c, at, 0), least)
at_least(n, least) => if n >= least then n else -1
span(text, c, at, n) => if class.has(c, byte(text, at + n)) then span(text, c, at, n + 1) else n
single(c) => (text, at) => if class.has(c, byte(text, at)) then 1 else -1

// The bytes before the next place the text `stop` begins, or to the end
// of the text where it begins nowhere. It reads no byte where `stop`
// begins at once.
export until(name, stop) => looking(term(name, before(stop, bits.length(stop)), false, class.no_ranges, true), until_looks(before(stop, bits.length(stop)), if bits.length(stop) == 0 then 1 else bits.length(stop) / 8))
until_looks(match, more) => (text, at) => at + match(text, at) + more
before(stop, n) => (text, at) => if n == 0 then gap(text, stop, n, at, 0) else reach(text, at, stop)
gap(text, stop, n, at, k) =>
  if (at + k) * 8 >= bits.length(text) || starts(text, (at + k) * 8, stop, n) then k
  else gap(text, stop, n, at, k + 1)

// The end of the text: it matches there, and reads nothing.
export end = looking(term("the end of the text", (text, at) => if at * 8 == bits.length(text) then 0 else -1, false, class.no_ranges, true), (text, at) => at + 1)
