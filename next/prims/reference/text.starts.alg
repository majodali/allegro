// text.starts: true where a text, from a position on, begins with a second
// text. Refused for a position before the start or beyond the end.
// `left` is the count of bytes from the position to the end of the text.
// Where the second text has more bytes than that, the text does not begin
// with it there. Otherwise it does where the bytes from the position on, as
// many as the second text has, are the second text.
import integer
import bytes

export definition(t, at, second) =>
  whole = bytes.held(t)
  start = bytes.held(second)
  from = bytes.position(at, whole)
  left = integer.difference(bytes.size(whole), from)
  room = !integer.less(left, bytes.size(start))
  room && bits.slice(whole, bytes.bit(from), bits.length(start)) == start
