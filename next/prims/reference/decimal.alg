// What the reference definitions of int.text, text.int and float.text
// share: a number is written in tens.
import integer

// The sum of the integers a and b, wrapping. `then` puts the two first, so
// that the sum does not find them put off at the bottom of its halving.
export total(a, b) => then(a, then(b, integer.sum(a, b, false)))

// Ten times the integer x, wrapping: eight times x and twice x, added.
export tenfold(x) => total(integer.moved(x, 3), integer.moved(x, 1))

// Whether the integer `amount` goes into the integer n, and what is left of
// n: n less the amount where it goes, n where it does not. `n` and `amount`
// are at least zero.
export taken(n, amount) =>
  if integer.less(n, amount) then {goes: false, left: n}
  else {goes: true, left: integer.difference(n, amount)}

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
export digit_byte(n, unit) =>
  eight = taken(n, integer.moved(unit, 3))
  four = taken(eight.left, integer.moved(unit, 2))
  two = taken(four.left, integer.moved(unit, 1))
  one = taken(two.left, unit)
  byte = bits.slice("0", 0, 4) ++ eight.goes ++ four.goes ++ two.goes ++ one.goes
  then(eight.left, then(four.left, then(two.left, then(one.left, {text: byte, left: one.left}))))

// The digits of n from the place of `unit` up, as text, and what is left
// of n below that place. The text begins with no zero, unless it is the
// one digit at the place of `unit`. n is at least zero and `unit`
// is a power of ten. Where n has digits above that place, they come first.
// The greatest place of an integer is that of 1000000000000000000: ten
// times that is no integer, and is not asked for.
export places(n, unit) =>
  if unit == 1000000000000000000 || integer.less(n, tenfold(unit)) then digit_byte(n, unit)
  else
    above = places(n, tenfold(unit))
    here = digit_byte(above.left, unit)
    {text: above.text ++ here.text, left: here.left}
