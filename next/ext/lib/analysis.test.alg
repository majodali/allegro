// Tests of next/ext/lib/analysis.alg.
capability output
import analysis
import class
import grammar

lit = grammar.lit
ref = grammar.ref
seq = grammar.seq
alt = grammar.alt

// A small language: a call or a name, a number, a bracketed list.
//   value  = call | name | number | list
//   call   = name "(" value ")"
//   list   = "[" items "]"
//   items  = (value more*)?
//   more   = "," value
//   blank  = space?           can read no byte
//   padded = blank value      begins with what value begins with
g = grammar.grammar(`value, {
  value: alt([ref(`call), ref(`name), ref(`number), ref(`list)]),
  call: seq([ref(`name), lit("("), ref(`value), lit(")")]),
  name: grammar.run("a name", "az"),
  number: grammar.run("a number", "09"),
  list: seq([lit("["), ref(`items), lit("]")]),
  items: grammar.opt(seq([ref(`value), grammar.star(ref(`more))])),
  more: seq([lit(","), ref(`value)]),
  blank: grammar.opt(lit(" ")),
  padded: seq([ref(`blank), ref(`value)]),
  either: alt([ref(`blank), ref(`number)]),
  ahead: alt([seq([grammar.guard(lit("x"), false), ref(`name)]), ref(`number)])
})
p = analysis.prepared(g)

claim(p.start == `value)
claim(count(p.rules) == count(g.rules))

// Which rules can read no byte.
no_table = []
claim(analysis.can_be_empty(grammar.star(lit("a")), no_table))
claim(analysis.can_be_empty(grammar.opt(lit("a")), no_table))
claim(analysis.can_be_empty(grammar.guard(lit("a"), true), no_table))
claim(!analysis.can_be_empty(lit("a"), no_table))
claim(analysis.can_be_empty(seq([]), no_table))
claim(!analysis.can_be_empty(alt([]), no_table))
claim(analysis.can_be_empty(grammar.many("space", "  "), no_table))

// The items of value: what each can begin with. 97 is a, 48 is 0, 91 is [.
items = p.rules.value.items
claim(count(items) == 4)
claim(class.has(items[0].set, 97) && !class.has(items[0].set, 48) && !items[0].open)
claim(class.has(items[1].set, 122) && class.size(items[1].set) == 26)
claim(class.has(items[2].set, 48) && class.size(items[2].set) == 10)
claim(class.has(items[3].set, 91) && class.size(items[3].set) == 1)
claim(items[0].g.op == `ref && items[0].g.name == `call)

// A sequence whose first item can read no byte begins with the next too:
// padded begins with a space, and with all that value begins with.
// 26 letters, 10 digits, the bracket and the space.
begin_padded = analysis.prepared(grammar.grammar(`s, {
  s: alt([ref(`padded), lit("!")]),
  padded: seq([ref(`blank), ref(`value)]),
  blank: grammar.opt(lit(" ")),
  value: alt([grammar.run("a name", "az"), grammar.run("a number", "09"), lit("[")])
})).rules.s.items[0]
claim(class.size(begin_padded.set) == 38 && class.has(begin_padded.set, 32) && !begin_padded.open)

// An item that can read no byte is tried whatever the next byte is.
claim(p.rules.either.items[0].open && !p.rules.either.items[1].open)
// So is an item that begins with a terminal that does not say how it starts.
unknown = analysis.prepared(grammar.grammar(`s, {s: alt([seq([grammar.until("some", "!"), lit("!")]), lit("a")])}))
claim(unknown.rules.s.items[0].open)
// A guard reads no byte, so what follows it is what the item begins with.
claim(class.has(p.rules.ahead.items[0].set, 97) && !p.rules.ahead.items[0].open)

// A star and an option know what their item can begin with. 44 is the comma.
claim(g.rules.items.op == `opt && p.rules.items.op == `opt)
claim(class.size(p.rules.items.set) == 37 && !p.rules.items.open)
claim(class.has(p.rules.items.item.items[1].set, 44) && class.size(p.rules.items.item.items[1].set) == 1)
claim(p.rules.items.item.items[1].op == `star && !p.rules.items.item.items[1].open)
claim(analysis.prepared(grammar.grammar(`s, {s: grammar.star(grammar.opt(lit("a")))})).rules.s.open)

// A rule two items of one alt both begin with is remembered: name, with
// which both call and name begin. No other is.
claim(count(p.kept) == 1 && p.kept[0].name == `name && !p.kept[0].grows)
claim(p.rules.call.items[0].kept)
claim(!p.rules.list.items[1].kept && !p.rules.more.items[1].kept)
// Through other rules too: a and b both begin with c, which begins with d.
deep = analysis.prepared(grammar.grammar(`s, {
  s: alt([ref(`a), ref(`b)]),
  a: seq([ref(`c), lit("1")]),
  b: seq([ref(`c), lit("2")]),
  c: seq([ref(`d), lit("+")]),
  d: lit("d"),
  e: seq([ref(`s), ref(`s)])
}))
claim(count(deep.kept) == 2 && deep.kept[0].name == `c && deep.kept[1].name == `d)
// One item that reaches a rule twice does not make it remembered.
twice = analysis.prepared(grammar.grammar(`s, {s: alt([seq([grammar.opt(ref(`a)), ref(`a)]), lit("z")]), a: lit("a")}))
claim(count(twice.kept) == 0)
// A grammar where no two items begin with the same rule remembers none.
plain = analysis.prepared(grammar.grammar(`s, {s: alt([ref(`a), ref(`b)]), a: lit("a"), b: seq([lit("b"), ref(`a)])}))
claim(count(plain.kept) == 0)

// A rule that names itself is no trouble to the analysis.
loop = analysis.prepared(grammar.grammar(`s, {s: alt([seq([lit("("), ref(`s), lit(")")]), lit("x")])}))
claim(class.has(loop.rules.s.items[0].set, 40) && class.size(loop.rules.s.items[0].set) == 1)

// A rule that can begin with itself, straight or through others or after
// what can read no byte; and one that only holds itself further on.
turns = analysis.prepared(grammar.grammar(`a, {
  a: alt([seq([ref(`a), lit("+")]), lit("x")]),
  b: seq([ref(`c), lit("1")]),
  c: alt([ref(`b), lit("y")]),
  d: seq([grammar.opt(lit("-")), ref(`d)]),
  e: seq([lit("("), ref(`e), lit(")")]),
  f: seq([ref(`a), ref(`e)])
}))
claim(turns.rules.f.items[0].grows && turns.rules.b.items[0].grows && turns.rules.c.items[0].g.grows && turns.rules.d.items[1].grows)
claim(!turns.rules.e.items[1].grows && !turns.rules.f.items[1].grows)
claim(turns.top.op == `ref && turns.top.name == `a && turns.top.grows)
// What a rule that begins with itself can begin with is what its other items begin with.
claim(class.has(turns.rules.a.items[0].set, 120) && class.size(turns.rules.a.items[0].set) == 1)

// A rule that reads the state or changes it, itself or through another,
// is not remembered; nor one with a spaced terminal where space reads the state.
step = grammar.stepper("a step", `count, (text, at, n) => {read: 0, state: n}, false, class.no_ranges, true)
twice_begun(rules) => grammar.grammar(`s, put(rules, `s, alt([seq([ref(`a), lit("1")]), seq([ref(`a), lit("2")])])))
claim(count(analysis.prepared(twice_begun({a: lit("a")})).kept) == 1)
claim(count(analysis.prepared(twice_begun({a: seq([lit("a"), step])})).kept) == 0)
claim(count(analysis.prepared(twice_begun({a: seq([lit("a"), ref(`b)]), b: grammar.opt(step)})).kept) == 0)
spaced_rule = twice_begun({a: grammar.spaced(lit("a"))})
claim(count(analysis.prepared(spaced_rule).kept) == 1)
claim(count(analysis.prepared(grammar.with_space(spaced_rule, (text, at, state) => 0, `count)).kept) == 0)
claim(count(analysis.prepared(grammar.with_space(spaced_rule, (text, at, state) => 0, [])).kept) == 1)
// The state and the space of the grammar are handed on.
claim(analysis.prepared(grammar.with_part(spaced_rule, `count, 5)).state.count == 5)

// The words a terminal does not read, by their length in bytes.
worded = analysis.prepared(grammar.with_reserved(grammar.grammar(`s, {s: grammar.unless(grammar.run("a name", "az"), `words), t: grammar.run("a name", "az")}), `words, ["if", "else", "of", "when"]))
claim(count(worded.rules.s.words) == 5 && count(worded.rules.s.words[2]) == 2 && count(worded.rules.s.words[4]) == 2 && count(worded.rules.s.words[3]) == 0)
claim(worded.rules.s.words[2][1] == "of" && worded.rules.s.words[4][0] == "else")
claim(count(worded.rules.t.words) == 0)

// A form with a function for what it gives is marked, and keeps it.
acting = analysis.prepared(grammar.with_settled(grammar.grammar(`s, {
  s: seq([grammar.giving(ref(`t), (v, at) => 1), ref(`t), grammar.giving(grammar.star(lit("a")), (v, at) => 2), grammar.opt(grammar.giving(lit("b"), (v, at) => 3))]),
  t: grammar.giving(alt([lit("x"), grammar.giving(grammar.guard(lit("y"), true), (v, at) => 4)]), (v, at) => 5)
}), [`t]))
claim(acting.rules.s.items[0].acts && acting.rules.s.items[0].gives(0, 0) == 1 && !acting.rules.s.items[1].acts && !acting.rules.s.acts)
claim(acting.rules.s.items[2].acts && acting.rules.s.items[2].gives(0, 0) == 2 && !acting.rules.s.items[3].acts && acting.rules.s.items[3].item.acts)
claim(acting.rules.t.acts && acting.rules.t.gives(0, 0) == 5 && !acting.rules.t.items[0].g.acts && acting.rules.t.items[1].g.acts && acting.rules.t.items[1].g.gives(0, 0) == 4)
// A rule the grammar marks settled is marked wherever it is named.
claim(acting.rules.s.items[0].settles && acting.rules.s.items[1].settles && !acting.top.settles)

// ---- What is wrong with a grammar ----
// In the first grammar above nothing reaches blank, padded, either or ahead.
claim(count(analysis.faults(g)) == 4 && analysis.faults(g)[0] == "nothing reaches the rule blank")
sound = grammar.with_reserved(grammar.grammar(`s, {s: seq([ref(`a), grammar.star(alt([ref(`b), ref(`s)]))]), a: grammar.unless(grammar.run("a name", "az"), `words), b: grammar.opt(grammar.guard(ref(`a), false))}), `words, ["if"])
claim(count(analysis.faults(sound)) == 0)
// A rule named that the grammar has not, wherever in a form it is named.
missing = analysis.faults(grammar.grammar(`s, {s: seq([lit("a"), grammar.opt(grammar.star(grammar.guard(alt([ref(`t), ref(`s)]), true)))])}))
claim(count(missing) == 1 && missing[0] == "the rule s names the rule t, which the grammar has not")
// The start.
claim(analysis.faults(grammar.grammar(`t, {s: lit("a")}))[0] == "the grammar begins with the rule t, which it has not" && count(analysis.faults(grammar.grammar(`t, {s: lit("a")}))) == 1)
// A rule nothing reaches from the start: u and v reach each other, and nothing reaches them.
apart = analysis.faults(grammar.grammar(`s, {s: ref(`a), a: lit("a"), u: ref(`v), v: seq([ref(`u), ref(`a)])}))
claim(count(apart) == 2 && apart[0] == "nothing reaches the rule u" && apart[1] == "nothing reaches the rule v")
// A reserved set a terminal names that the grammar has not.
unset = analysis.faults(grammar.grammar(`s, {s: grammar.unless(grammar.run("a name", "az"), `words)}))
claim(count(unset) == 1 && unset[0] == "the rule s names the reserved set words, which the grammar has not")

// What no grammar means is refused when a grammar is prepared; a rule
// nothing reaches is not, and is no error.
claim(count(analysis.errors(g)) == 0 && count(analysis.errors(sound)) == 0)
claim(count(analysis.errors(grammar.grammar(`s, {s: ref(`a), a: lit("a"), u: ref(`v), v: ref(`w)}))) == 1)
claim(attempt(analysis.prepared(grammar.grammar(`s, {s: seq([lit("a"), ref(`t)])})), 100000).reason == "the rule s names the rule t, which the grammar has not")
claim(attempt(analysis.prepared(grammar.grammar(`t, {s: lit("a")})), 100000).reason == "the grammar begins with the rule t, which it has not")
claim(attempt(analysis.prepared(grammar.grammar(`s, {s: grammar.unless(grammar.run("a name", "az"), `words)})), 100000).reason == "the rule s names the reserved set words, which the grammar has not")
claim(analysis.prepared(grammar.grammar(`s, {s: ref(`a), a: lit("a"), u: ref(`a)})).start == `s)

// ---- Lines read in turns with the grammar ----
//   text  = lines
//   lines = line (";" line)*        between which the grammar may change
//   line  = "a" | "(" lines ")"
turning = grammar.grammar(`text, {
  text: ref(`lines),
  lines: grammar.turns(`lines, ref(`line), lit(";"), v => []),
  line: alt([lit("a"), seq([lit("("), ref(`lines), lit(")")])])})
turned = analysis.prepared(turning)
claim(count(analysis.faults(turning)) == 0)
// The lines begin with what a line begins with, and a line after the first with what stands between.
claim(turned.rules.lines.op == `turns && turned.rules.lines.rule == `lines && class.has(turned.rules.lines.set, 59) && !class.has(turned.rules.lines.set, 97) && !turned.rules.lines.open)
claim(turned.rules.lines.more.op == `seq && turned.rules.lines.item.op == `ref)
// The rule of a line is remembered, shared or not, so that a reading made
// after another can take the lines two texts share. It touches no state
// here, so what is remembered holds in any state.
claim(count(turned.kept) == 1 && turned.kept[0].name == `line && turned.rules.lines.item.kept && !turned.rules.lines.item.begun && turned.rules.lines.item.line)
// A line that touches the state is remembered for the state the grammar begins with.
stepping_line = analysis.prepared(grammar.with_part(grammar.grammar(`text, {
  text: ref(`lines),
  lines: grammar.turns(`lines, ref(`line), lit(";"), v => []),
  line: grammar.stepper("an a", `n, (text, at, part) => [], false, class.no_ranges, false)}), `n, 0))
claim(count(stepping_line.kept) == 1 && stepping_line.rules.lines.item.kept && stepping_line.rules.lines.item.begun && stepping_line.rules.lines.item.line)
// A rule remembered because it is shared is not marked so.
claim(!p.rules.call.items[0].line)
// Lines whose item is no rule of its own remember nothing for it.
claim(count(analysis.prepared(grammar.grammar(`text, {text: grammar.opt(ref(`lines)), lines: grammar.turns(`lines, lit("a"), lit(";"), v => [])})).kept) == 0)
// What holds the lines begins with what a line begins with: an option of them is tried at the letter, and not at what stands between.
optional = analysis.prepared(grammar.grammar(`text, {text: grammar.opt(ref(`lines)), lines: grammar.turns(`lines, lit("a"), lit(";"), v => [])}))
claim(class.has(optional.rules.text.set, 97) && !class.has(optional.rules.text.set, 59))
// They read a byte where a line does, and a rule they name that the grammar has not is an error.
claim(!analysis.can_be_empty(turning.rules.lines, {line: false, lines: false, text: false}))
claim(count(analysis.errors(grammar.grammar(`lines, {lines: grammar.turns(`lines, ref(`absent), lit(";"), v => [])}))) == 1)
claim(count(analysis.errors(grammar.grammar(`lines, {lines: grammar.turns(`lines, lit("a"), ref(`absent), v => [])}))) == 1)

output.write("analysis: ok")
// expect: analysis: ok
// end: completed
// summary: decided
