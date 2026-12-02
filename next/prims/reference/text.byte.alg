// text.byte: the byte of a text at a position, as a signed 64-bit integer;
// minus one at the end of the text. Refused for a position before the start
// or beyond the end.
// Minus one is the integer whose every bit is one: zero with every bit
// changed.
import integer
import bytes

export definition(t, at) =>
  whole = bytes.held(t)
  from = bytes.position(at, whole)
  if from == bytes.size(whole) then integer.flipped(0) else bytes.byte(whole, from)
