// int.text: a signed 64-bit integer as UTF-8 text: decimal digits, with a
// leading minus where negative.
// A number below zero is written as a minus and the number negated. The
// least integer has no positive counterpart, so its text is written out.
// The digits are `decimal.places`.
import integer
import decimal

// `integer.less` refuses what is not an integer.
export definition(x) =>
  if !integer.less(x, 0) then decimal.places(x, 1).text
  else if x == -9223372036854775808 then "-9223372036854775808"
  else "-" ++ decimal.places(integer.negated(x), 1).text
