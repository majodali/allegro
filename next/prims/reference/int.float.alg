// int.float: a signed 64-bit integer as the nearest binary64 float, ties to
// even.
//
// A float keeps 53 binary digits of a number: its first 1 and the 52 after
// it, the fraction. An integer has up to 64, so up to 11 are dropped, and the
// float is rounded by them.
import integer
import floats

// True where every bit of h is 0. h is at most 64 bits.
all_zeros(h) => h == bits.slice(0, 0, bits.length(h))

// The count of 0 bits before the first 1 of x, as bits: 6 bits for an x of
// 64 bits, one for each halving. The length of x is a power of two, and x is
// not all zeros. Where the upper half is all zeros, the count is half the
// length and the count of the lower half: that is a 1 before the lower
// half's count. Otherwise it is the upper half's count, after a 0.
zeros_before(x) =>
  if bits.length(x) == 1 then bits.slice(x, 0, 0)
  else if all_zeros(integer.upper(x)) then true ++ zeros_before(integer.lower(x))
  else false ++ zeros_before(integer.upper(x))

// The float nearest the whole number of the bits `magnitude`, which are 64
// and not all zeros, with the sign given. `shift` is the count of zeros
// before the first 1, and `digits` is `magnitude` moved that many places up,
// so that the
// first 1 is its first bit: then come the 52 bits of the fraction and the 11
// bits dropped. The first 1 stands for 2 to the power 63 less `shift`, and a
// float's exponent number is 1023 more than its power: 1086 less `shift`,
// where
// `a + flipped(b) + 1` is a less b. `truncated` is the float of the digits
// kept; rounding steps it to the next float or leaves it, by the last digit
// kept, the first dropped, and whether any of the ten after it is a 1.
// `then` puts `magnitude`, `shift` and `exponent_number` first: two of them
// may hold a
// sum, and put off, one sum would be worked inside another, a chain deeper
// than the reference kernel answers for on a small stack.
nearest(negative, magnitude) =>
  shift = bits.slice(0, 0, 58) ++ zeros_before(magnitude)
  digits = bits.slice(magnitude ++ 0, shift, 64)
  exponent_number = integer.sum(1086, integer.flipped(shift), true)
  truncated = negative ++ bits.slice(exponent_number, 53, 11) ++ bits.slice(digits, 1, 52)
  odd = bits.slice(digits, 52, 1)
  half = bits.slice(digits, 53, 1)
  more = bits.slice(digits, 54, 10) != bits.slice(0, 0, 10)
  then(magnitude, then(shift, then(exponent_number, floats.stepped(truncated, floats.rounds_away(odd, half, more)))))

// Zero is the float of all zero bits. Any other integer is rounded from its
// sign and its magnitude: the magnitude of a negative integer is its
// negation, and the least integer, whose negation wraps to itself, has then
// the bits of its magnitude, 2 to the 63rd.
export definition(x) =>
  if integer.word(x) == 0 then 0.0
  else if bits.slice(x, 0, 1) then nearest(true, integer.negated(x))
  else nearest(false, x)
