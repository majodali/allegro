// A class of bytes, written in Allegretto.
//
// Whose: the kernel stream (lane R). What the parser engine stands on
// (docs/plans/book-pass.md section 10.4): a terminal says which bytes it
// can start with as a class, and the engine tests one byte of the text
// against a class before it tries an alternative.
//
// A class is 256 bits, one for each byte, 1 where the byte belongs. So
// asking whether a byte belongs is one part taken and one comparison.
//
// A class is made from ranges. A range is {lo, hi}: the bytes from lo to
// hi, both among them. `ranges` is a list of them in any order, which
// may overlap: [] or {lo, hi, t} with t the ranges that follow.
//
// Lesson (C2b of docs/plans/harness-decided-trials.md section 11; the
// record is docs/records/book-pass/reading-cost-measure.md, cost 4).
// `made` is called for each item of a prepared grammar that has a
// class, on short lists. It once sorted the ranges, merged those that
// touch and laid the runs out; the sorting and merging were most of its
// calls. Now it writes each range over the class as it comes. The class
// is the union of the ranges, so `made` must not depend on the order of
// the list: a later change must not bring a sort back. The engine
// still makes the class again for a set it has made before: that is for
// analysis.alg, which calls `made` for each item and lies outside this
// lane's files.

zeros = 0 ++ 0 ++ 0 ++ 0
ones = -1 ++ -1 ++ -1 ++ -1

export nothing = zeros
export every = ones

// True where the byte b belongs to the class c. No byte below 0 belongs:
// the engine reads the end of a text as the byte -1.
export has(c, b) => b >= 0 && bits.slice(c, b, 1) == true

// No ranges, and the ranges l with one more.
export no_ranges = []
export with_range(l, lo, hi) => {lo: lo, hi: hi, t: l}

// The ranges of a text of pairs of bytes, each pair the lowest and the
// highest byte of a range: "azAZ__" is the letters and the underscore.
export pairs(t) => pairs_from(t, 0, no_ranges)
pairs_from(t, i, l) =>
  if i >= bits.length(t) then l
  else pairs_from(t, i + 16, with_range(l, byte_at(t, i), byte_at(t, i + 8)))
byte_at(t, i) => bits.int(bits.slice(t, i, 8))

// The ranges of both lists.
export both(a, b) => if count(a) == 0 then b else both(a.t, with_range(b, a.lo, a.hi))

// The class of a list of ranges: each range is written over a class of
// no bytes, in the list's order. A byte outside a range keeps its bit, so
// ranges in any order, overlapping or touching, give the one class.
export made(l) => stamped(l, zeros)
stamped(l, c) => if count(l) == 0 then c else stamped(l.t, stamp(c, l.lo, l.hi))
// The class c with the bytes lo to hi added: c before lo, ones for lo to
// hi, c after hi. One line: the layout takes no `++` at a line's end, and
// a helper for the ones costs a call more for each range.
stamp(c, lo, hi) => bits.slice(c, 0, lo) ++ bits.slice(ones, 0, hi - lo + 1) ++ bits.slice(c, hi + 1, 255 - hi)

// How many bytes belong to the class c.
export size(c) => size_from(c, 0, 0)
size_from(c, b, n) => if b == 256 then n else size_from(c, b + 1, if has(c, b) then n + 1 else n)
