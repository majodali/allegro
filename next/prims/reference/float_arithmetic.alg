// What the reference definitions of float.add, float.sub, float.mul and
// float.div share: IEEE 754 binary64 arithmetic, rounded to nearest, ties to
// even.
//
// A number is held here as an exponent and 64 digits. The digits are read in
// binary with the point after the first, and the number is that times 2 to
// the power (exponent less 1023). So where the first digit is 1, the exponent
// is the exponent number of the float that begins with the same digits. A
// float keeps 53 digits, so a float's digits come first and the eleven after
// them are room to round by.
//
// The last digit may also stand for digits dropped below it: it is set where
// any of them was a 1. The number is then not the one written but one near
// it, on either side, by less than the last place. Rounding reads the digit
// after the last one kept (the half) and whether any digit after that is a
// 1. So a last digit that stands for dropped digits rounds as they would,
// wherever it comes after the half. Moving the digits down keeps this:
// `lowered` sets the last digit again where a 1 falls off.

import integer
import floats

// ---- What is not a number ----

// The NaN given where an operation on numbers has no answer: the difference
// of two infinities, zero times an infinity, zero divided by zero, an
// infinity divided by an infinity. It is the NaN an x86-64 processor gives,
// the usual NaN with the sign set, and the host's on such a processor. Which
// NaN an operation gives is a parked ask of the plan
// (docs/plans/reference-definitions-trial.md, section 7, ask 4).
made_nan = floats.negated(0x7FF8000000000000)

// A NaN as the host gives it back from an operation: its sign and fraction
// kept, and the first bit of the fraction set.
quiet(x) => bits.slice(x, 0, 12) ++ true ++ bits.slice(x, 13, 51)

// What an operation gives where one of its two floats is a NaN, or both: the
// one named first here where it is a NaN, and otherwise the second. Which of
// its floats an operation names first is the host's way, and each definition
// says it. One case is not settled by the host: of two NaNs with different
// bits, its sum and its product give the second at first, and afterward the
// first or the second, by how its engine has compiled the code. The
// definitions give the second. Its difference and quotient always give the
// first. This case is part of the same parked ask.
export nan_of(first, second) => if floats.is_nan(first) then quiet(first) else quiet(second)

// ---- Numbers: taken from a float, moved, and rounded to a float ----

// The size of a finite float as a number. A float at or above the least
// power of two has a 1 before its fraction. Below it, a zero or a subnormal,
// it has a 0 there and counts as if its exponent number were 1.
number(x) =>
  if floats.exponent(x) == integer.zeros(11) then {exponent: 1, digits: false ++ floats.fraction(x) ++ integer.zeros(11)}
  else {exponent: floats.exponent_number(x), digits: true ++ floats.fraction(x) ++ integer.zeros(11)}

// The same number with a 1 as its first digit: the digits are moved up past
// the zeros before their first 1, and the exponent is less by as many.
// The digits are not all zeros. `integer.zeros_before` gives the count as
// six bits.
// `then` puts the count first, so that the exponent's difference does not
// find it put off.
normal(exponent, digits) =>
  shift = integer.zeros(58) ++ integer.zeros_before(digits)
  then(shift, {exponent: integer.difference(exponent, shift), digits: bits.slice(digits ++ 0, shift, 64)})

// The size of a finite float that is not zero, as a number whose first digit
// is 1.
normal_of(x) => normal(number(x).exponent, number(x).digits)

// Digits with the last one set where `dropped` is true: something below them
// was a 1.
noted(digits, dropped) => if dropped then bits.slice(digits, 0, 63) ++ true else digits

// Digits moved down: `places` zeros come before them and the first 64 are
// kept. Where a 1 falls off the end, the last digit is set. `places` is an
// integer, zero or more; past 64 every digit has fallen off, as at 64.
lowered(digits, places) =>
  n = if integer.less(64, places) then 64 else places
  spread = integer.zeros(n) ++ digits
  noted(bits.slice(spread, 0, 64), bits.slice(spread, 64, n) != integer.zeros(n))

// The float of a sign, 11 bits of exponent and digits, rounded to nearest,
// ties to even. The first digit is not looked at: the exponent says whether
// it is a 1. The next 52 are the fraction, and the float is rounded by the
// eleven after them. Rounding up from a fraction of all ones carries into
// the exponent, and from the greatest finite float gives infinity.
nearest(negative, exponent, digits) =>
  odd = bits.slice(digits, 52, 1)
  half = bits.slice(digits, 53, 1)
  more = bits.slice(digits, 54, 10) != integer.zeros(10)
  floats.stepped(negative ++ exponent ++ bits.slice(digits, 1, 52), floats.rounds_away(odd, half, more))

// An infinity and a zero, each with the sign given.
infinity(negative) => negative ++ bits.slice(0x7FF0000000000000, 1, 63)
zero(negative) => negative ++ integer.zeros(63)

// The float nearest a number whose first digit is 1, with the sign given.
// An exponent above 2046 is past every finite float: infinity. From 1 to
// 2046 it is the float's own exponent. At 0 and below the number is under
// the least power of two a float's exponent reaches, and the float is a
// subnormal or a zero: its exponent bits are zeros and its digits stand one
// place down for an exponent of 0, and one more for each below that. So what
// is too small for a subnormal to hold is rounded away there.
settled(negative, n) =>
  if integer.less(2046, n.exponent) then infinity(negative)
  else if integer.less(0, n.exponent) then nearest(negative, bits.slice(n.exponent, 53, 11), n.digits)
  else nearest(negative, integer.zeros(11), lowered(n.digits, integer.difference(1, n.exponent)))

// The float nearest a number, with the sign given. Digits that are all zeros
// give a zero. Where the last digit stands for something dropped, fewer than
// ten zeros stand before the first 1, so that the last digit comes after the
// half: the sum, the product and the quotient below give at most two.
// `then` puts the exponent first, so that its sum is over before the
// rounding's begins.
export rounded(negative, exponent, digits) =>
  if digits == 0 then zero(negative)
  else
    n = normal(exponent, digits)
    then(n.exponent, settled(negative, n))

// ---- The sum ----

// The sum of two finite floats, where `greater` is not the lesser in size.
// `above` and `below` are their digits as numbers of one exponent, the
// greater's and one more: each one's digits are moved down a place to leave
// room for a carry, and the lesser's are moved down further by the
// difference of the exponents. With the same sign the two are added, and
// with different signs `below` is taken from `above`. The sign is the
// greater's. Two of the same size and different signs give zero, not
// negative zero.
// Where the lesser's digits fall off the end, the last digit of `below`
// stands for them: that happens only where the exponents differ by more than
// ten, and then the first 1 of the answer is among its first three digits.
// `above` ends in ten zeros, so the total's last digit is then a 1, and the
// true total lies less than a last place from the one written, on either
// side. A place where rounding turns, a float or halfway between two, is an
// even number of last places, so the true total and the one written round
// alike.
// `then` puts each value first that a sum reads.
finite_sum(greater, lesser) =>
  x = number(greater)
  y = number(lesser)
  gap = integer.difference(x.exponent, y.exponent)
  exponent = integer.sum(x.exponent, 1, false)
  above = lowered(x.digits, 1)
  below = then(gap, lowered(lowered(y.digits, 1), gap))
  negative = floats.sign(greater)
  total = if negative == floats.sign(lesser) then integer.sum(above, below, false) else integer.difference(above, below)
  if floats.size(greater) == floats.size(lesser) && negative != floats.sign(lesser) then 0.0 else then(exponent, then(below, then(total, rounded(negative, exponent, total))))

// The sum of two floats that are numbers. An infinity and anything finite,
// or two infinities of one sign, give the infinity; two infinities of
// different signs have no sum.
export sum(a, b) =>
  if !floats.is_finite(a) then (if floats.is_finite(b) || a == b then a else made_nan)
  else if !floats.is_finite(b) then b
  else if integer.less(floats.size(a), floats.size(b)) then finite_sum(b, a)
  else finite_sum(a, b)

// ---- The product ----

// Long multiplication of the whole number a by the bits b, the last bit of b
// first. `partial` is the sum so far, 64 bits. At each bit of b, a is added
// to it where the bit is 1; the last bit of the sum is then a finished digit
// of the product, and the sum goes on without it, one place down. It gives
// the last sum and the finished digits, as many as b has bits: the sum
// followed by the digits is a times b, and what `partial` held at first on
// top of that. a is 64 bits and less than 2 to the 63rd, and `partial` is at
// most a, so no sum passes 64 bits. The number of b's bits is a power of
// two, and they are worked half by half, the lower half first.
// `then` puts each sum first: put off, they would be a chain 64 deep.
multiplied(a, b, partial) =>
  if bits.length(b) == 1 then finished(if b then integer.sum(partial, a, false) else partial)
  else
    low = multiplied(a, integer.lower(b), partial)
    high = multiplied(a, integer.upper(b), low.partial)
    then(low.partial, then(high.partial, {partial: high.partial, digits: high.digits ++ low.digits}))

// A sum after one bit of the multiplier: its last bit is a finished digit,
// and the rest go on, one place down.
finished(total) => {partial: false ++ bits.slice(total, 0, 63), digits: bits.slice(total, 63, 1)}

// The product of two numbers whose first digits are 1, as a float with the
// sign given. The digits are multiplied as whole numbers, x's moved down a
// place so that a sum has room, into 128 bits: the 64 of the last sum and 64
// finished below them. The two powers of two add: the exponents' sum less
// 1023. A product of two numbers from 1 to 2 has two digits before the
// point, and x's digits were moved down a place, so the first of the 128
// bits stands two powers above that: the exponents' sum less 1021. The upper
// 64 bits are the digits, and the last of them stands for the lower 64.
// `then` puts each value first that a sum reads.
finite_product(negative, x, y) =>
  both = integer.sum(x.exponent, y.exponent, false)
  exponent = then(both, integer.difference(both, 1021))
  wide = multiplied(lowered(x.digits, 1), y.digits, 0)
  digits = noted(wide.partial, wide.digits != 0)
  then(x.exponent, then(y.exponent, then(exponent, then(wide.partial, rounded(negative, exponent, digits)))))

// The product of two floats that are numbers. It is negative where one of
// them is. An infinity times zero has no product; times anything else it is
// an infinity. Zero times anything finite is zero.
export product(a, b) =>
  if !floats.is_finite(a) || !floats.is_finite(b) then (if floats.size(a) == 0 || floats.size(b) == 0 then made_nan else infinity(floats.sign(a) != floats.sign(b)))
  else if floats.size(a) == 0 || floats.size(b) == 0 then zero(floats.sign(a) != floats.sign(b))
  else finite_product(floats.sign(a) != floats.sign(b), normal_of(a), normal_of(b))

// ---- The quotient ----

// The quotient of two numbers whose first digits are 1, as a float with the
// sign given. Each number's first 53 digits are divided as whole numbers,
// the divisor's taken twice: x's is then less than it, as the long division
// of integer.alg asks of a remainder. Carried on through 64 zeros after x's
// digits, it gives the quotient of the digits with one place before the
// point, which is above a half and below 2. The last digit stands for a
// remainder that is not zero. The power of two is the difference of the two,
// so the exponent is the difference of the exponents and 1023.
// `then` puts each value first that a sum reads.
finite_quotient(negative, x, y) =>
  gap = integer.difference(x.exponent, y.exponent)
  exponent = then(gap, integer.sum(gap, 1023, false))
  parts = integer.divided(integer.zeros(64), lowered(y.digits, 10), lowered(x.digits, 11))
  digits = noted(parts.quotient, parts.remainder != 0)
  then(x.exponent, then(y.exponent, then(exponent, then(parts.remainder, rounded(negative, exponent, digits)))))

// The quotient of two floats that are numbers. It is negative where one of
// them is. An infinity by an infinity, and zero by zero, have no quotient.
// An infinity by anything finite, and anything but zero by zero, give an
// infinity. Anything finite by an infinity, and zero by anything else, give
// zero.
export quotient(a, b) =>
  if !floats.is_finite(a) then (if floats.is_finite(b) then infinity(floats.sign(a) != floats.sign(b)) else made_nan)
  else if !floats.is_finite(b) then zero(floats.sign(a) != floats.sign(b))
  else if floats.size(b) == 0 then (if floats.size(a) == 0 then made_nan else infinity(floats.sign(a) != floats.sign(b)))
  else if floats.size(a) == 0 then zero(floats.sign(a) != floats.sign(b))
  else finite_quotient(floats.sign(a) != floats.sign(b), normal_of(a), normal_of(b))
