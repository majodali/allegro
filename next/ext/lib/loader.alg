// The module loader, written in Allegretto.
//
// Decisions: "A module is an extension that arrives as a file",
// "The loader reaches files through a capability",
// "The parser engine and the module loader are written in
// Allegretto".
//
// `load(file, given)` gives the module a text is:
//
//   {module, identity, declares,         the module function, its
//    warnings}                           identity, what it declares, and
//                                        the warnings of every text
//                                        loaded, each {file, message}
//   {failure: `not_loaded, findings}     each finding {file, message}
//
// It reads the text through the capability `files`, has the reader read
// it in turns with the grammar (reader.alg), loads every module the
// text needs first, has the meaning rules write the module's function
// (meaning.alg), builds it, and makes the module through the capability
// `modules`, which gives its identity; the kernel's `made` gives the
// module of an identity. Loading a text performs two kinds of effect
// and no other: it reads texts, and it makes modules.
//
// Where a module is found. `import m`, and `use m.a`, name the text
// `m.alg` beside the text that names it. Where there is none, m is one
// of the platform's modules, which are handed over already made
// (`given.platform`). Where it is neither, that is a finding, at the
// line that names it. A text of the program's own hides a platform
// module of the same name.
//
// One text is one module. A text loaded through two imports is read
// once: what is loaded is carried along, and found again by its file.
// (A module that a `use` line loads is the exception, until the reader
// can hand on what it loaded: it is read again where the text also
// needs it. The kernel makes the same module of the same text, so the
// second is the first.) A text that needs itself, through whatever
// others, is refused, with the files of the circle.
//
// A module used for its notation is instantiated with every capability
// and input it declares withheld: reading one refuses. The kernel
// supplies its imports, as for any module.
//
// `given` is what the loader is handed and does not find:
//
//   platform   the platform's modules, each {name, module, identity,
//              declares}, `declares` the capabilities and inputs
//   shipped    the shipped primitives, each {name, hash} (meaning.alg)
//   own        the tree of the functions Allegretto writes for itself,
//              as `own_read` gives it for their text
//   names      the kernel's primitives a text may name (meaning.alg)
//   made       the kernel's primitive `made`, handed over as a value
//              until a text may name it
//   language   where there is one, the path of a notation, each name
//              {name}: the texts are read in Allegretto's grammar
//              changed by it (reader.alg, `begun`). With none they are
//              read as Allegretto
//   kept       where there is one, what `language` gave for the same
//              language and directory at an earlier loading
//   handed     where there is one, the tree of a text of header lines
//              and bindings, as `own_read` gives it: what every text
//              is handed that it does not write ("What a text is
//              handed" below)
capability files
capability modules
import meaning
import reader

// ---- Loading a text ----

export load(file, given) => loaded_or(in_language(file, with_own(given), if has_language(given, 0) then given.language else [], given))
has_given(given, name, i) => i < count(given) && (key(given, i) == name || has_given(given, name, i + 1))
// The tree of Allegretto's own functions, which `given.own` is: whoever starts the loader reads it once and hands it at every loading.
export own_read(text) => reader.read(text, "", no_notations)
loaded_or(r) => if is_failure(r) then r else {module: r.entry.module, identity: r.entry.identity, declares: r.entry.declares, warnings: all_warnings(r.loaded, 0, [])}
// The warnings of every text loaded, each {file, message}, in the order the texts were loaded.
all_warnings(loaded, i, out) => if i == count(loaded) then out else all_warnings(loaded, i + 1, joined(loaded[i].warnings, 0, out))
with_own(given) => {platform: given.platform, shipped: given.shipped, own: given.own, names: given.names, made: given.made, begun: reader.allegretto_begun, language: [], handed: [], below: []}
// What the texts of a loading are given: the plain reading, with the reading begun in the language, the
// language's own file, and what a text is handed.
for_texts(file, plain, begun, language, given) =>
  {platform: plain.platform, shipped: plain.shipped, own: plain.own, names: plain.names, made: plain.made, begun: begun, language: language, plain: plain,
   handed: if has_given(given, `handed, 0) then given.handed else [],
   before: if has_given(given, `before, 0) then given.before else [],
   below: if has_given(given, `handed, 0) then files_below(file, given.handed.headers, 0, []) else []}
has_language(given, i) => i < count(given) && (key(given, i) == `language || has_language(given, i + 1))
// The language the texts are read as: the notation a path names, as a `use` line names one. Its module is found
// as any module is, beside the text loaded or among the platform's. That module's own text, and the texts it
// needs, are read as Allegretto: a notation is written in the language below it.
in_language(file, plain, path, given) =>
  if count(path) == 0 then loading(file, for_texts(file, plain, plain.begun, [], given), [], [])
  else with_language(file, plain, path, if has_kept(given, 0) then given.kept else language_in(file, plain, path), given)
// The language's module is loaded once, before the text, and the loading of the text begins with it loaded.
// Only that module is carried over: a text the language needs was read as Allegretto, and the same text
// needed by the text loaded is read again, as the language.
with_language(file, plain, path, k, given) =>
  loading(file, for_texts(file, plain, k.begun, {file: beside(file, path[0].name)}, given), [], k.loaded)
// What a loading needs of its language: {begun, loaded}, the reading begun in the changed grammar and the
// language's module as loaded. Whoever starts loadings may ask for it once, keep it, and hand it back as
// `given.kept` at a later loading of a text in the same directory with the same language. It is theirs to
// see that every text read for it is still the same: nothing here can tell.
export language(file, given) => language_in(file, with_own(given), given.language)
// A reading of one text in a language kept, for whoever starts loadings to hold with the language and hand
// back as `given.before`: the texts of a later loading in that language are read after it, and what they
// share with it from their first byte is not read again. It is theirs to
// hand it back only with the `kept` it was made from.
export held(file, text, kept) => reader.held(kept.begun, text, file)
language_in(file, plain, path) => kept_of(file, path, found(file, plain, [], path[0].name, []))
kept_of(file, path, r) => {begun: reader.begun(picked(bare(r, file, path[0].name), path, 1)), loaded: if is_failure(r) then [] else found_file(r.loaded, beside(file, path[0].name), 0)}
has_kept(given, i) => i < count(given) && (key(given, i) == `kept || has_kept(given, i + 1))
for_file(file, given) => if (count(given.language) > 0 && file == given.language.file) || has(given.below, file, 0) then given.plain else given
no_notations = {notation: path => refuse("Allegretto's own functions use no notation")}

// What loading gives: {entry, loaded}, `loaded` everything loaded so
// far, or the failure. An entry is {file, name, module, identity,
// declares, warnings}. `above` is the files being loaded, this one last.
loading(file, given, above, loaded) =>
  if count(found_file(loaded, file, 0)) > 0 then {entry: found_file(loaded, file, 0)[0], loaded: loaded}
  else if has(above, file, 0) then not_loaded(file, "the texts need each other in a circle: " ++ circle(above, file, 0))
  else from_text(file, for_file(file, given), put(above, [], file), loaded, files.read(file))
from_text(file, given, above, loaded, text) =>
  if is_failure(text) then (if text.failure == `absent then not_loaded(file, "there is no such text") else not_loaded(file, text.reason))
  else from_tree(file, given, above, loaded, if has_given(given, `before, 0) && count(given.before) > 0 then reader.read_after(given.begun, given.before, text, file, {notation: notation_in(file, given, above, loaded)}) else reader.read_in(given.begun, text, file, {notation: notation_in(file, given, above, loaded)}))
from_tree(file, given, above, loaded, tree) =>
  if is_failure(tree) then not_loaded(file, tree.findings[0].message)
  else with_handed(file, given, above, loaded, if count(given.handed) == 0 then tree else handed_to(tree, given.handed))
with_handed(file, given, above, loaded, tree) => with_needs(file, given, above, tree, needs(file, given, above, meaning.needed(tree), tree, 0, {entries: [], loaded: loaded}))
with_needs(file, given, above, tree, n) =>
  if is_failure(n) then n
  else from_meaning(file, given, n, meaning.module_of(tree, {shipped: given.shipped, own: given.own, modules: n.entries, names: given.names}))
from_meaning(file, given, n, m) =>
  if is_failure(m) then {failure: `not_loaded, findings: in_file(file, m.findings, 0, [])}
  else recorded(file, given, n, m, attempt(modules.make(build(m.description, {}), m.keys, declared(m.declares, 0)), long))
// `modules.make` gives the identity, which is data; the kernel's `made` gives the module recorded under it.
recorded(file, given, n, m, identity) =>
  if is_failure(identity) then not_loaded(file, "the kernel makes no module of it: " ++ identity.reason)
  else entered({file: file, name: name_of(file), module: given.made(identity), identity: identity, declares: plain_declares(m.declares, 0, []), warnings: in_file(file, m.warnings, 0, [])}, n.loaded)
entered(entry, loaded) => {entry: entry, loaded: put(loaded, [], entry)}
long = 2000000000

not_loaded(file, message) => {failure: `not_loaded, findings: [{file: file, message: message}]}
in_file(file, findings, i, out) => if i == count(findings) then out else in_file(file, findings, i + 1, put(out, [], {file: file, message: where(findings[i].at) ++ findings[i].message}))
where(at) => if kind(at) == `structure && count(at) == 3 then int.text(at.start.line) ++ ":" ++ int.text(at.start.column) ++ ": " else ""
has(l, x, i) => i < count(l) && (l[i] == x || has(l, x, i + 1))
found_file(loaded, file, i) => if i == count(loaded) then [] else if loaded[i].file == file then [loaded[i]] else found_file(loaded, file, i + 1)
circle(above, file, i) => if above[i] == file then listed(above, i) ++ ", " ++ file else circle(above, file, i + 1)
listed(above, i) => if i + 1 == count(above) then above[i] else above[i] ++ ", " ++ listed(above, i + 1)

// ---- What a text is handed ----

// Whoever begins a loading may hand every text lines it does not write: capabilities and inputs it declares,
// modules it imports, names it binds. They are a text of Allegretto, read once, whose tree is `given.handed`.
// A line of it stands in a text as if the text wrote it first, unless the text declares or binds that name
// itself: then the text's line is the only one. So a text may always say for itself what it is handed, and a
// loading that hands nothing asks every text to. A statement among the lines handed is left out: a text is
// handed names, and nothing is done for it.
//
// A module the lines import is written in the language below: it is read as Allegretto, and is handed
// nothing. Otherwise it would import itself.
handed_to(tree, h) => {headers: joined(tree.headers, 0, unwritten(h.headers, written(tree), 0, [])), items: joined(tree.items, 0, unwritten(h.items, written(tree), 0, [])), at: tree.at}
// The names a text declares or binds at its top level.
written(tree) => bound_by(tree.items, 0, bound_by(tree.headers, 0, []))
bound_by(lines, i, out) =>
  if i == count(lines) then out
  else if lines[i].k == `bind then bound_by(lines, i + 1, each_name(lines[i].names, 0, out))
  else if lines[i].k == `statement || lines[i].k == `arrow || lines[i].k == `use then bound_by(lines, i + 1, out)
  else bound_by(lines, i + 1, put(out, [], lines[i].name.name))
each_name(names, i, out) => if i == count(names) then out else each_name(names, i + 1, put(out, [], names[i].name))
unwritten(lines, names, i, out) =>
  if i == count(lines) then out
  else if lines[i].k == `statement || lines[i].k == `arrow || lines[i].k == `use || lines[i].k == `bind || has(names, lines[i].name.name, 0) then unwritten(lines, names, i + 1, out)
  else unwritten(lines, names, i + 1, put(out, [], lines[i]))
joined(a, i, out) => if i == count(a) then out else joined(a, i + 1, put(out, [], a[i]))
files_below(file, headers, i, out) =>
  if i == count(headers) then out
  else files_below(file, headers, i + 1, if headers[i].k == `import then put(out, [], beside(file, headers[i].name.name)) else out)

// ---- What a text needs ----

// Each module the text needs, loaded, in the order the meaning rules name them: {entries, loaded}, each of
// `entries` as the meaning rules take a module, {name, declares, identity}.
needs(file, given, above, names, tree, i, out) =>
  if i == count(names) then out
  else needed(file, given, above, names, tree, i, out, found(file, given, above, names[i], out.loaded))
needed(file, given, above, names, tree, i, out, r) =>
  if is_failure(r) then (if r.failure == `nowhere then not_loaded(file, where(place_of(tree.headers, names[i], 0, tree.at)) ++ "the module " ++ names[i] ++ " is found neither as " ++ beside(file, names[i]) ++ " nor among the platform's modules") else r)
  else needs(file, given, above, names, tree, i + 1, {entries: put(out.entries, [], {name: names[i], declares: r.entry.declares, identity: r.entry.identity}), loaded: r.loaded})
place_of(headers, name, i, otherwise) => if i == count(headers) then otherwise else if headers[i].name.name == name then headers[i].at else place_of(headers, name, i + 1, otherwise)

// The module of a name, for the text of a file: the text beside it, or the platform's module, or {failure: `nowhere}.
found(file, given, above, name, loaded) => found_beside(given, name, loaded, loading(beside(file, name), given, above, loaded))
found_beside(given, name, loaded, r) =>
  if !is_failure(r) then r
  else if absent(r) then of_platform(given.platform, name, loaded, 0)
  else r
absent(r) => count(r.findings) == 1 && r.findings[0].message == "there is no such text"
of_platform(platform, name, loaded, i) =>
  if i == count(platform) then {failure: `nowhere}
  else if platform[i].name == name then {entry: platform[i], loaded: loaded}
  else of_platform(platform, name, loaded, i + 1)

// The file `name.alg` in the directory of a file, and the name of a file's module.
beside(file, name) => directory(file, bits.length(file) / 8) ++ name ++ ".alg"
directory(file, n) => if n == 0 then "" else if bits.slice(file, (n - 1) * 8, 8) == "/" then bits.slice(file, 0, n * 8) else directory(file, n - 1)
name_of(file) => without_ending(bits.slice(file, bits.length(directory(file, bits.length(file) / 8)), bits.length(file) - bits.length(directory(file, bits.length(file) / 8))))
without_ending(t) => if bits.length(t) > 32 && bits.slice(t, bits.length(t) - 32, 32) == ".alg" then bits.slice(t, 0, bits.length(t) - 32) else t

// ---- What a module declares, as the capability and the meaning rules take it ----

// One line for each declaration: its role, its name, and for an import its identity.
declared(d, i) => if i == count(d) then "" else d[i].role ++ " " ++ d[i].name ++ (if count(d[i]) == 3 then " " ++ d[i].identity else "") ++ "\n" ++ declared(d, i + 1)
// The capabilities and inputs: what an importing module hands.
plain_declares(d, i, out) => if i == count(d) then out else plain_declares(d, i + 1, if d[i].role == "module" then out else put(out, [], {role: d[i].role, name: d[i].name}))

// ---- A notation ----

// The function the reader is handed: from the path of a `use` line in the text of `file` to the notation.
// It refuses where the module is not loaded or has no such value.
notation_in(file, given, above, loaded) => path => picked(bare(found(file, given, above, path[0].name, loaded), file, path[0].name), path, 1)
picked(v, path, i) => if i == count(path) then v else picked(get(v, symbol(path[i].name)), path, i + 1)
// The module with every capability and input withheld.
bare(r, file, name) =>
  if !is_failure(r) then applied(r.entry.module, withheld(r.entry.declares, 0))
  else if r.failure == `nowhere then refuse("the module " ++ name ++ " is found neither as " ++ beside(file, name) ++ " nor among the platform's modules")
  else refuse(r.findings[0].file ++ ": " ++ r.findings[0].message)
withheld(declares, i) =>
  if i == count(declares) then []
  else {h: refuse("the " ++ declares[i].role ++ " " ++ declares[i].name ++ " is not handed to a module read for its notation"), t: withheld(declares, i + 1)}
applied(f, l) =>
  if count(l) == 0 then f()
  else if count(l.t) == 0 then f(l.h)
  else if count(l.t.t) == 0 then f(l.h, l.t.h)
  else if count(l.t.t.t) == 0 then f(l.h, l.t.h, l.t.t.h)
  else if count(l.t.t.t.t) == 0 then f(l.h, l.t.h, l.t.t.h, l.t.t.t.h)
  else if count(l.t.t.t.t.t) == 0 then f(l.h, l.t.h, l.t.t.h, l.t.t.t.h, l.t.t.t.t.h)
  else if count(l.t.t.t.t.t.t) == 0 then f(l.h, l.t.h, l.t.t.h, l.t.t.t.h, l.t.t.t.t.h, l.t.t.t.t.t.h)
  else refuse("a module read for its notation declares more than six capabilities and inputs")
