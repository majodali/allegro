// text.until: the count of bytes of a text, from a position on, before the
// next place a second text begins, or to the end of the text where it
// begins nowhere. Refused for a position before the start or beyond the
// end, or a second text that is empty.
import integer
import bytes

// The first place from `from` on where `stop` begins in t, or the size of t
// where it begins at none. `last` is the last place with room for `stop`
// before the end of t: the size of t less the size of `stop`, which is
// below zero where `stop` is the longer. t and `stop` are whole bytes.
found(t, from, stop, last) =>
  if integer.less(last, from) then bytes.size(t)
  else if bits.slice(t, bytes.bit(from), bits.length(stop)) == stop then from
  else found(t, bytes.after(from), stop, last)

export definition(t, at, second) =>
  whole = bytes.held(t)
  stop = bytes.held(second)
  from = bytes.position(at, whole)
  last = integer.difference(bytes.size(whole), bytes.size(stop))
  end = found(whole, from, stop, last)
  if bits.length(stop) == 0 then refuse("the text to stop at is empty") else integer.difference(end, from)
