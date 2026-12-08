// bits.int: the bits of a value of at most 64 bits, read as a whole number
// with the most significant bit first, as a signed 64-bit integer. A value
// of 64 bits is that integer; fewer bits have zero bits before them.
// Refused for more than 64 bits.
// With 64 zero bits put before x, the last 64 bits are the integer, and
// they start as many bits in as x has.
import integer

export definition(x) =>
  if integer.less(64, bits.length(x)) then refuse("bits.int takes at most 64 bits")
  else bits.slice(0 ++ x, bits.length(x), 64)
