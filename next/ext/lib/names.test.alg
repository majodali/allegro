// Tests of next/ext/lib/names.alg: each node, given to the rules of meaning.
capability output
import allegretto
import engine
import meaning
import names

p = engine.prepared(allegretto.language)
tree(text) => engine.parse(p, text)
own = tree("is_failure(x) => false\n")
nothing = {shipped: [], modules: [], own: own}
nowhere = {source: "", start: {index: 0, line: 1, column: 1}, end: {index: 0, line: 1, column: 1}}
ex(text) => tree(text ++ "\n").items[0].expr
bound_to(n, v) => {header: false, k: `binding, name: {name: n, at: nowhere}, value: v, exported: true, at: nowhere}
text_of(items) => {headers: [], items: items, at: nowhere}
module(items) => meaning.module_of(text_of(items), nothing)
made(items) => build(module(items).description, {})()

// A name that must be bound: read where it is, a finding where it is not. A name of the kernel's is not bound.
claim(made([bound_to("r", names.fetch(`a, nowhere)), bound_to("a", ex("3"))]).r == 3)
claim(is_failure(module([bound_to("r", names.fetch(`a, nowhere))])) && module([bound_to("r", names.fetch(`a, nowhere))]).findings[0].message == "the name a is bound nowhere in the text")
claim(is_failure(module([bound_to("r", names.fetch(`count, nowhere))])))

// A name read where it is bound and bound where it is not: the form says what it writes each way. Here a pattern
// of one name: bound, the value is compared with it; not bound, the name is bound to the value.
compared(n) => {k: `list, items: [ex("`compared"), n], at: nowhere}
binding(s) => {k: `lambda, params: [{name: spelling(s), at: nowhere}], body: names.named(s, nowhere), at: nowhere}
pattern = names.fetch_or_bind(`n, [], compared, binding, nowhere)
claim(made([bound_to("r", pattern), bound_to("n", ex("4"))]).r[1] == 4)
claim(made([bound_to("r", pattern)]).r(9) == 9)

// Two names bound to the parts of one value.
pair = names.bind([`a, `b], ex("[1, 2]"), (held, i) => {k: `index, object: held, index: ex(int.text(i)), at: nowhere}, true, nowhere)
claim(made([pair]).a == 1 && made([pair]).b == 2)

output.write("names: ok")
// expect: names: ok
// end: completed
// summary: decided
