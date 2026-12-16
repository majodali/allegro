// Blocks by indentation, as terminals that read a state.
//
// Whose: the kernel stream (lane R). Decision: "Offside rule through
// stateful indent terminals" (docs/plans/book-pass.md section 10).
//
// The state is the columns of the blocks being read, the innermost
// first, each a number of 64 bits: `begun` is the state of a text whose
// outermost block is in the first column. The column of a line is the
// number of bytes before what the line has, so a tab counts as one.
//
// `made(blank)` gives the terminals for a language. `blank(text, at)` is
// the language's own: the position after the spaces and comments on one
// line, never past the end of a line.
//
//   space      for grammar.with_space: the space on this line, and where
//              the line ends there and the next line with anything on it
//              is deeper than the block, the space up to what it has. So
//              a line carries on the one before it by being deeper than
//              its block, and needs no form of its own.
//   newline    the end of a line, up to the next line with anything on
//              it, where that line is at the block's column.
//   indent     reads nothing: holds at the first thing on a line that is
//              deeper than the block. That column is the new block's.
//   indent_from  the same, for a grammar whose words read no space before
//              a block: it stands at the end of a line, reads up to what
//              the next line with anything on it has, where that is
//              deeper than the block, and that column is the new block's.
//   dedent     reads nothing: holds at the end of a line where the next
//              line with anything on it is less deep than the block, or
//              there is none. The block before is the block again.
//   sameline   reads nothing: holds where something came before on this
//              line.
//   ending     the empty lines and comments up to the end of the text.
//
// A block is `indent`, its statements with `newline` between, `dedent`.
// A text that ends inside three blocks has three `dedent` at its end.
import class
import grammar

byte = grammar.byte

export begun = 0
// The name of the part of the state these terminals keep: grammar.with_part(g, offside.part, offside.begun).
export part = `layout
top(st) => bits.int(bits.slice(st, 0, 64))

// The position of what the next line with anything on it has, from the
// beginning q of a line; -1 where no line has anything.
content(text, blank, q) => content_at(text, blank, blank(text, q))
content_at(text, blank, r) =>
  if byte(text, r) == 10 then content(text, blank, r + 1)
  else if byte(text, r) == -1 then -1
  else r
// The column of a position: the bytes between it and the beginning of its line.
column(text, r) => r - line_start(text, r)
line_start(text, r) => if r == 0 || byte(text, r - 1) == 10 then r else line_start(text, r - 1)
// True where nothing but spaces and tabs is before a position on its line.
leads(text, at) =>
  if at == 0 || byte(text, at - 1) == 10 then true
  else if byte(text, at - 1) == 32 || byte(text, at - 1) == 9 then leads(text, at - 1)
  else false

// The terminals with nothing said of how far they look: the engine takes
// each to look to the end of the text.
export made(blank) => made_with(blank, [])
// The same, each saying how far it looks (`grammar.looking`), for a
// `blank` whose own look is known: `blank_looks(text, at)` is one past
// the farthest byte `blank(text, at)` looks at, which is past the
// position it gives. `space_looks` is the say of `space`, for
// `grammar.with_space_looks`.
export made_looking(blank, blank_looks) => made_with(blank, blank_looks)
made_with(blank, looks) => said(looks, {
  space: (text, at, st) => space_to(text, blank, at, st, blank(text, at)),
  newline: grammar.stepper("a new line", part, (text, at, st) => line_to(text, blank, at, st, blank(text, at)), false, class.no_ranges, false),
  indent: grammar.stepper("a deeper line", part, (text, at, st) => deeper(text, at, st), false, class.no_ranges, true),
  indent_from: grammar.stepper("a deeper line", part, (text, at, st) => deeper_from(text, at, st, content(text, blank, at + 1)), false, class.no_ranges, false),
  dedent: grammar.stepper("the end of a block", part, (text, at, st) => shallower(text, blank, st, blank(text, at)), false, class.no_ranges, true),
  sameline: grammar.term("more on the line", (text, at) => if leads(text, at) || byte(text, at) == 10 || byte(text, at) == -1 then -1 else 0, false, class.no_ranges, true),
  ending: grammar.term("the end of the text", (text, at) => if content(text, blank, at) < 0 then bits.length(text) / 8 - at else -1, false, class.no_ranges, true)}, blank)
said(looks, o, blank) =>
  if kind(looks) != `function then {space: o.space, space_looks: [], newline: o.newline, indent: o.indent, indent_from: o.indent_from, dedent: o.dedent, sameline: o.sameline, ending: o.ending}
  else {
    space: o.space,
    space_looks: (text, at, st) => ahead(text, blank, looks, at, blank(text, at)),
    newline: grammar.looking(o.newline, (text, at, st) => ahead(text, blank, looks, at, blank(text, at))),
    indent: grammar.looking(o.indent, (text, at, st) => at + 1),
    indent_from: grammar.looking(o.indent_from, (text, at, st) => if byte(text, at) == 10 then content_seen(text, blank, looks, at + 1) else at + 1),
    dedent: grammar.looking(o.dedent, (text, at, st) => ahead(text, blank, looks, at, blank(text, at))),
    sameline: grammar.looking(o.sameline, (text, at) => at + 1),
    ending: grammar.looking(o.ending, (text, at) => content_seen(text, blank, looks, at))}
// How far the terminals look. A column is reckoned from bytes before a
// position, so it adds nothing. Where space ends at the end of a line,
// the look goes on to the next line with anything on it, or past the
// end of the text where there is none.
ahead(text, blank, looks, at, p) => if byte(text, p) == 10 then content_seen(text, blank, looks, p + 1) else farther(looks(text, at), p + 1)
content_seen(text, blank, looks, q) => content_seen_at(text, blank, looks, q, blank(text, q))
content_seen_at(text, blank, looks, q, r) =>
  if byte(text, r) == 10 then content_seen(text, blank, looks, r + 1)
  else if byte(text, r) == -1 then bits.length(text) / 8 + 1
  else farther(looks(text, q), r + 1)
farther(a, b) => if a > b then a else b

space_to(text, blank, at, st, p) => if byte(text, p) == 10 then carried(text, at, st, p, content(text, blank, p + 1)) else p - at
carried(text, at, st, p, r) => if r >= 0 && column(text, r) > top(st) then r - at else p - at

line_to(text, blank, at, st, p) => if byte(text, p) == 10 then level(text, at, st, content(text, blank, p + 1)) else []
level(text, at, st, r) => if r >= 0 && column(text, r) == top(st) then {read: r - at, state: st} else []

deeper(text, at, st) =>
  if leads(text, at) && byte(text, at) != 10 && byte(text, at) != -1 && column(text, at) > top(st) then {read: 0, state: column(text, at) ++ st}
  else []

deeper_from(text, at, st, r) =>
  if byte(text, at) == 10 && r >= 0 && column(text, r) > top(st) then {read: r - at, state: column(text, r) ++ st}
  else []

shallower(text, blank, st, p) =>
  if bits.length(st) <= 64 then []
  else if byte(text, p) == -1 then left(st)
  else if byte(text, p) == 10 then out_of(text, st, content(text, blank, p + 1))
  else []
out_of(text, st, r) => if r < 0 || column(text, r) < top(st) then left(st) else []
left(st) => {read: 0, state: bits.slice(st, 64, bits.length(st) - 64)}
