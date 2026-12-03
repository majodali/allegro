// The nodes a notation's form gives to ask about names, and to bind
// several names to one value.
//
// Whose: the kernel stream (lane R). Chunk N2a of docs/plans/book-pass.md
// section 7. The rules that answer the nodes are next/ext/lib/meaning.alg,
// "Names a notation's part asks about"; what was ruled is
// docs/records/book-pass/m4-types-seam.md section 8.
//
// A form does not know which names are bound where it is written: a
// binding may come later in the block, or in a block around it. So a
// form asks, and is answered when the scope has been read.

// Asks which of `symbols` are bound. `then(bound, unbound)` is called
// with the two lists of symbols and gives the part of the tree that
// stands here. `parts` are the parts of the tree it places: what it
// gives may read no name and no module beyond the symbols and what the
// parts read.
export use_bindings(symbols, parts, then, at) => {k: `use_bindings, symbols: symbols, parts: parts, then: then, at: at}

// A finding, where `then` has no part to give.
export finding(message, at) => {k: `finding, message: message, at: at}

// The name, as a part of the tree: what a text that writes it reads.
export named(symbol, at) => {k: `name, name: spelling(symbol), at: at}

// Reads a name that must be bound: a finding where nothing binds it.
export fetch(symbol, at) => use_bindings([symbol], [], (bound, unbound) => if count(bound) == 1 then named(symbol, at) else finding("the name " ++ spelling(symbol) ++ " is bound nowhere in the text", at), at)

// Reads a name where it is bound, and otherwise lets the form bind it:
// `read(name)` is given the name as a part of the tree, and
// `binding(symbol)` the symbol to bind in what it writes.
export fetch_or_bind(symbol, parts, read, binding, at) => use_bindings([symbol], parts, (bound, unbound) => if count(bound) == 1 then read(named(symbol, at)) else binding(symbol), at)

// A line of a block that binds several names to one value. `names` are
// symbols. `each(held, i)` gives the part of the tree that takes the
// i-th name's value from the value held. The rules write the binding
// that holds the value: no notation invents a name for it.
export bind(names, value, each, exported, at) => {header: false, k: `bind, names: as_names(names, at, 0, []), value: value, each: each, exported: exported, at: at}
as_names(names, at, i, out) => if i == count(names) then out else as_names(names, at, i + 1, put(out, [], {name: spelling(names[i]), at: at}))
