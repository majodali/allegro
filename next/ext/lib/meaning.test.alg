// Tests of next/ext/lib/meaning.alg. That the module is the one the
// bootstrap gives, by identity, for every text of the corpus, is
// next/ext/modules.ts and its test; here are the rules' own parts.
capability output
import allegretto
import engine
import meaning

p = engine.prepared(allegretto.language)
tree(text) => engine.parse(p, text)
// No shipped primitive and no imported module. Of Allegretto's own
// functions, the one every statement is written with, here of one line:
// a statement claims that its value is no failure.
own = tree("is_failure(x) => false\n")
nothing = {shipped: [], modules: [], own: own}
module(text) => meaning.module_of(tree(text), nothing)

// A module is a function of no parameter where the text has no header line.
m = module("x = 2\nexport y = [x, x]\n")
claim(!is_failure(m) && m.keys == 0 && count(m.declares) == 0)
claim(m.description.form == `function && m.description.parameters == 0)
// The kernel builds the function, and applied it yields what the text exports.
claim(count(build(m.description, {})().y) == 2 && build(m.description, {})().y[1] == 2)

// Each header line is a parameter: the keys first, and `declares` says what each of the others is.
h = module("capability output\ninput n\nkey k\nexport f() => n\n")
claim(!is_failure(h) && h.keys == 1 && h.description.parameters == 3)
claim(count(h.declares) == 2 && h.declares[0].role == "capability" && h.declares[0].name == "output" && h.declares[1].role == "input" && h.declares[1].name == "n")

// A parameter is written by how many functions out it is and its place: `a` of the outer function, from the inner, is one out.
f = module("export f(a, b) => (c) => b\n")
inner = f.description.body.arguments[0].entries.f.body
claim(inner.form == `function && inner.body.form == `param && inner.body.function == 1 && inner.body.index == 1)

// A name nothing binds is a finding, with its place; so is a name bound twice in one block.
u = module("x = 1\n[x, nowhere]\n")
claim(is_failure(u) && u.failure == `not_a_module && count(u.findings) == 1)
claim(u.findings[0].message == "the name nowhere is bound nowhere in the text" && u.findings[0].at.start.line == 2 && u.findings[0].at.start.column == 5)
t = module("x = 1\nx = 2\nx\n")
claim(is_failure(t) && t.findings[0].message == "the name x is bound twice in one block" && t.findings[0].at.start.line == 2)
// Every finding of a text is given, not the first alone.
claim(count(module("[a, b, c]\n").findings) == 3)

// An operator stands for a shipped primitive, named by its hash: where the primitive is not given, the text is refused.
claim(is_failure(module("1 + 2\n")) && module("1 + 2\n").findings[0].message == "the name int.add is bound nowhere in the text")
claim(!is_failure(meaning.module_of(tree("1 + 2\n"), {shipped: [{name: "int.add", hash: "sha256:00"}], modules: [], own: own})))

// A module that is imported and not supplied is a finding.
i = module("import lib\nlib.f()\n")
claim(is_failure(i) && count(i.findings) == 1)

// An import supplied: its declarations are met from this module's own header lines, and the import is declared with its identity.
lib = {name: "lib", declares: [{role: "capability", name: "output"}], identity: "sha256:00"}
g = meaning.module_of(tree("capability output\nimport lib\nlib.f()\n"), {shipped: [], modules: [lib], own: own})
claim(!is_failure(g) && count(g.declares) == 2 && g.declares[1].role == "module" && g.declares[1].name == "lib" && g.declares[1].identity == "sha256:00")
// The same import where this module holds no `output` is refused.
claim(is_failure(meaning.module_of(tree("import lib\nlib.f()\n"), {shipped: [], modules: [lib], own: own})))

// ---- What a notation's parts read ----
// A part a notation made reads a binding of its module with a node `from`. The module is declared, though the text
// imports nothing, and is bound a second time under a name no text can write.
nowhere = {source: "", start: {index: 0, line: 1, column: 1}, end: {index: 0, line: 1, column: 1}}
reads_f = {headers: [], items: [{header: false, k: `statement, expr: {k: `from, module: "m", name: "f", at: nowhere}, at: nowhere}], at: nowhere}
supplied = {shipped: [], modules: [{name: "m", declares: [], identity: "sha256:11"}], own: own}
w = meaning.module_of(reads_f, supplied)
claim(count(meaning.needed(reads_f)) == 1 && meaning.needed(reads_f)[0] == "m")
claim(!is_failure(w) && w.description.parameters == 1 && count(w.declares) == 1 && w.declares[0].role == "module" && w.declares[0].name == "m" && w.declares[0].identity == "sha256:11")
// The block around the module's own binds the name: "use m".
claim(w.description.body.form == `apply && spelling(key(w.description.body.arguments[0].entries, 0)) == "use m")
// Not supplied, the module is a finding, as an import's is.
claim(is_failure(meaning.module_of(reads_f, nothing)))
// A text that imports the module too declares it once.
imports_m = {headers: [{header: true, k: `import, name: {name: "m", at: nowhere}, pairs: [], without: [], at: nowhere}], items: reads_f.items, at: nowhere}
both = meaning.module_of(imports_m, supplied)
claim(!is_failure(both) && both.description.parameters == 1 && count(both.declares) == 1 && count(meaning.needed(imports_m)) == 1)
// A line `use` is passed over: whoever read the text has made its change.
uses = {headers: [{header: true, k: `use, name: {name: "m", at: nowhere}, path: [], changing: [], pairs: [], without: [], at: nowhere}], items: tree("1\n").items, at: nowhere}
claim(!is_failure(meaning.module_of(uses, nothing)) && meaning.module_of(uses, nothing).description.parameters == 0 && count(meaning.needed(uses)) == 0)

// ---- Names a notation's part asks about ----
// A part of the tree is written here as a notation's form would give it. `ex` is a part read from a text.
ex(text) => tree(text ++ "\n").items[0].expr
bound_to(n, v) => {header: false, k: `binding, name: {name: n, at: nowhere}, value: v, exported: true, at: nowhere}
text_of(items) => {headers: [], items: items, at: nowhere}
made(items) => build(meaning.module_of(text_of(items), nothing).description, {})()
asking(symbols, parts, then) => {k: `use_bindings, symbols: symbols, parts: parts, then: then, at: nowhere}
// How many of the names asked about are bound, and how many are not. `a` is bound later in the block, and counts:
// the block is read whole before the node is answered. `count` is a name of the kernel's and does not count. A
// name asked about twice is one name.
tally = asking([`a, `b, `a, `count], [], (b, u) => ex("[" ++ int.text(count(b)) ++ ", " ++ int.text(count(u)) ++ "]"))
claim(made([bound_to("r", tally), bound_to("a", ex("1"))]).r[0] == 1 && made([bound_to("r", tally), bound_to("a", ex("1"))]).r[1] == 2)
// A name bound in a block around the node counts, and so does the name being defined, inside its own definition.
claim(made([bound_to("a", asking([`a, `q], [], (b, u) => ex(int.text(count(b)))))]).a == 1)
claim(made([bound_to("r", {k: `block, items: [{header: false, k: `statement, expr: tally, at: nowhere}], sync: false, at: nowhere}), bound_to("b", ex("1"))]).r[0] == 1)
// A name found not bound may be bound by what the function gives: here as the parameter of a function, which
// reads beside it a name that was bound.
binds = asking([`a, `b], [], (b, u) => {k: `lambda, params: [{name: spelling(u[0]), at: nowhere}], body: ex("[" ++ spelling(b[0]) ++ ", " ++ spelling(u[0]) ++ "]"), at: nowhere})
claim(made([bound_to("r", binds), bound_to("a", ex("1"))]).r(5)[0] == 1 && made([bound_to("r", binds), bound_to("a", ex("1"))]).r(5)[1] == 5)
// The same node where both are bound gives a function of the other name.
claim(made([bound_to("r", asking([`b, `a], [], (b, u) => ex(int.text(count(u))))), bound_to("a", ex("1")), bound_to("b", ex("2"))]).r == 0)
// What the function gives may read the names asked about and what its parts read, and nothing else: a finding.
strays = meaning.module_of(text_of([bound_to("r", asking([`a], [], (b, u) => ex("z"))), bound_to("z", ex("1"))]), nothing)
claim(is_failure(strays) && count(strays.findings) == 1 && strays.findings[0].message == "a notation's part reads the name z, which its node does not show")
claim(made([bound_to("r", asking([`a], [ex("z")], (b, u) => ex("z"))), bound_to("z", ex("7"))]).r == 7)
// A module too: one read through a part is needed before the text, as any `from` is; one the parts do not show is a finding.
from_m = {k: `from, module: "m", name: "f", at: nowhere}
shows = text_of([bound_to("r", asking([], [from_m], (b, u) => from_m))])
claim(count(meaning.needed(shows)) == 1 && !is_failure(meaning.module_of(shows, supplied)))
hides = meaning.module_of(text_of([bound_to("r", asking([], [], (b, u) => from_m))]), supplied)
claim(is_failure(hides) && hides.findings[0].message == "a notation's part reads the module m, which its node does not show")
// The function may give a finding of its own.
refuses = meaning.module_of(text_of([bound_to("r", asking([`a], [], (b, u) => {k: `finding, message: "the name a is needed here", at: nowhere}))]), nothing)
claim(is_failure(refuses) && refuses.findings[0].message == "the name a is needed here")

// ---- Several names bound to one value ----
// A line binds `a` and `b` to the parts of one value. The value is held once, under a name made from the line's
// place, which no text can write.
third_line = {source: "", start: {index: 9, line: 3, column: 1}, end: {index: 9, line: 3, column: 1}}
pair = {header: false, k: `bind, names: [{name: "a", at: nowhere}, {name: "b", at: nowhere}], value: ex("[1, 2]"), each: (held, i) => {k: `index, object: held, index: ex(int.text(i)), at: nowhere}, exported: true, at: third_line}
claim(made([pair]).a == 1 && made([pair]).b == 2)
has_key(entries, text, i) => i < count(entries) && (spelling(key(entries, i)) == text || has_key(entries, text, i + 1))
claim(has_key(meaning.module_of(text_of([pair]), nothing).description.body.arguments[0].entries, "<3:1>", 0))
// Each name reads the value held, by that name: the value is written once.
entry_at(entries, text, i) => if spelling(key(entries, i)) == text then get(entries, i) else entry_at(entries, text, i + 1)
of_a = entry_at(meaning.module_of(text_of([pair]), nothing).description.body.arguments[0].entries, "a", 0)
claim(of_a.form == `apply && of_a.arguments[0].form == `name && spelling(of_a.arguments[0].name) == "<3:1>")
// The names are names of the block like any other: one bound again is a finding, and a line above may read one.
again = meaning.module_of(text_of([pair, bound_to("a", ex("3"))]), nothing)
claim(is_failure(again) && again.findings[0].message == "the name a is bound twice in one block")
claim(made([bound_to("r", ex("[b, a]")), pair]).r[0] == 2)
// In a block inside the module as well.
claim(made([bound_to("r", {k: `block, items: [{header: false, k: `bind, names: [{name: "a", at: nowhere}], value: ex("[4]"), each: pair.each, exported: false, at: third_line}, {header: false, k: `statement, expr: ex("a"), at: nowhere}], sync: false, at: nowhere})]).r == 4)

output.write("done")
// expect: done
// end: completed
// summary: decided
