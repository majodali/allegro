// int.text: a signed 64-bit integer as UTF-8 text: decimal digits, with a
// leading minus where negative.
// A number below zero is written as a minus and the number negated. The
// least integer has no positive counterpart, so its text is written out.
import integer
import bytes
import decimal

// The integer n with its bits moved `places` places toward the most
// significant end: n doubled that many times. `places` is at most 64.
doubled(n, places) => bits.slice(n ++ bits.slice(0, 0, places), places, 64)

// Whether the integer `amount` goes into the integer n, and what is left of
// n: n less the amount where it goes, n where it does not. Both are at
// least zero.
taken(n, amount) =>
  if integer.less(n, amount) then {goes: false, left: n}
  else {goes: true, left: bytes.difference(n, amount)}

// The digit of n at the place of `unit`, as a byte of text, and what is
// left of n below that place. `unit` is a power of ten, and n is at least
// zero and less than ten times `unit`.
// It is a long division of n by `unit` whose quotient is four bits: eight
// times the unit is taken from n where it goes, then four times, twice and
// once. The four bits are the digit, and they are the last four bits of
// its byte: "0" is the byte 0x30 and "9" the byte 0x39. Eight times the
// greatest unit, 1000000000000000000, is still an integer.
// `then` puts what is left first each time, in order, so that no
// comparison finds it put off.
digit(n, unit) =>
  eight = taken(n, doubled(unit, 3))
  four = taken(eight.left, doubled(unit, 2))
  two = taken(four.left, doubled(unit, 1))
  one = taken(two.left, unit)
  byte = bits.slice("0", 0, 4) ++ eight.goes ++ four.goes ++ two.goes ++ one.goes
  then(eight.left, then(four.left, then(two.left, then(one.left, {text: byte, left: one.left}))))

// The digits of n from the place of `unit` up, as text, and what is left
// of n below that place. The text begins with no zero, unless it is the
// one digit at the place of `unit`. n is at least zero and `unit`
// is a power of ten. Where n has digits above that place, they come first.
// The greatest place of an integer is that of 1000000000000000000: ten
// times that is no integer, and is not asked for.
// `then` puts what is left above first, so that the digit here does not
// find it put off.
places(n, unit) =>
  if unit == 1000000000000000000 || integer.less(n, decimal.tenfold(unit)) then digit(n, unit)
  else
    above = places(n, decimal.tenfold(unit))
    here = digit(above.left, unit)
    then(above.left, {text: above.text ++ here.text, left: here.left})

// `integer.less` refuses what is not an integer.
export definition(x) =>
  if !integer.less(x, 0) then places(x, 1).text
  else if x == -9223372036854775808 then "-9223372036854775808"
  else "-" ++ places(integer.negated(x), 1).text
