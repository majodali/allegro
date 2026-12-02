// float.int: a binary64 float truncated toward zero to a signed 64-bit
// integer; refused where it is not a number, is infinite, or does not fit.
import integer
import floats

// The whole part of the magnitude of a float whose exponent number is from 1023
// to 1085, as an integer: the float is at least 1 and below 2 to the 63rd.
// The float's digits are a 1 and the 52 bits of the fraction; with the
// exponent number 1023 only the 1 is whole, and each exponent more makes one
// more digit whole. `whole_digits` is their count, the exponent number less
// 1022, from 1 to 63: `a + flipped(b) + 1` is a less b. The digits stand
// after 64 zeros and before 11 more, and the answer is the 64 bits that end
// with the last whole digit.
whole(x) =>
  whole_digits = integer.sum(floats.exponent_number(x), integer.flipped(1022), true)
  bits.slice(0 ++ true ++ floats.fraction(x) ++ bits.slice(0, 0, 11), whole_digits, 64)

// The integer nearest zero from a float whose exponent number is from 1023 to
// 1085: its whole part, negated where the float is negative. `then` puts the
// whole part first, so that its sum is over before the negation's begins.
truncated(x) =>
  magnitude = whole(x)
  then(magnitude, if floats.sign(x) then integer.negated(magnitude) else magnitude)

// The cases, by the float's exponent number. Below 1023 the float is between
// -1 and 1, and truncates to 0. Up to 1085 its whole part fits. At 1086 and
// above the float is 2 to the 63rd or more in magnitude, an infinity or a
// NaN: of these only -2 to the 63rd, the least integer, fits. What is not a
// float is refused by `exponent_number`, which the first test reads.
export definition(x) =>
  if integer.less(floats.exponent_number(x), 1023) then 0
  else if integer.less(floats.exponent_number(x), 1086) then truncated(x)
  else if x == -9223372036854775808.0 then -9223372036854775808
  else refuse("the float is not a number or is outside the signed 64-bit range")
