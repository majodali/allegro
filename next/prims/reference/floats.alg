// What the reference definitions of the float primitives share.
//
// A float is 64 bits, IEEE 754 binary64, the most significant bit first: one
// bit of sign, 11 bits of exponent, 52 bits of fraction. The bits after the
// sign, read as a whole number, grow as the float's magnitude grows: from
// the two zeros, through the finite floats, to the infinities, and past them
// to what is not a number (NaN). So floats are put in order by comparing
// integers. A float is read here as its three parts, or as its sign and the
// 63 bits after it.

import integer

// x where it is bits of exactly 64 bits; anything else is refused, as the
// host code refuses it. (`bits.length` refuses what is not bits.)
export float(x) => if bits.length(x) == 64 then x else refuse("a float is 64 bits")

// The three parts of a float: the sign, one bit, true where the float is
// negative; the exponent, 11 bits; the fraction, 52 bits. What is not a float
// is refused.
export sign(x) => bits.slice(float(x), 0, 1)
export exponent(x) => bits.slice(float(x), 1, 11)
export fraction(x) => bits.slice(float(x), 12, 52)

// A float's exponent as an integer, from 0 to 2047. It is 1023 more than the
// power of two of the float's first binary digit; 0 where the float is below
// the least such power (a zero or a subnormal), and 2047 where it is an
// infinity or a NaN.
export exponent_number(x) => bits.slice(0, 0, 53) ++ exponent(x)

// A float without its sign, as the integer of the same bits: never negative,
// and greater where the float is farther from zero.
export size(x) => false ++ bits.slice(float(x), 1, 63)

// The size of the two infinities. Every finite float has a lesser size, and
// every NaN, with either sign and any fraction, a greater one.
infinite = 0x7FF0000000000000

// True where a float is not a number.
export is_nan(x) => integer.less(infinite, size(x))

// True where a float is a number and no infinity.
export is_finite(x) => integer.less(size(x), infinite)

// A float with its sign changed: the first bit is changed and the other 63
// are kept, whatever they are. So the negation of a zero is the other zero,
// and that of a NaN is a NaN with the same fraction.
export negated(x) => !sign(x) ++ bits.slice(float(x), 1, 63)

// Where a float that is a number stands among the numbers, as an integer:
// its size, negated where the float is negative. A greater float has a
// greater place, and the two zeros have the same place, 0.
export place(x) => if sign(x) then integer.negated(size(x)) else size(x)

// True where neither of two floats is a NaN. Both are read, so what is not a
// float is refused also where the other is a NaN: `++` reads both sides,
// where `||` would stop at the first.
export numbers(a, b) => (is_nan(a) ++ is_nan(b)) == (false ++ false)

// True where two floats are equal as numbers: zero equals negative zero, and
// a NaN equals nothing, itself included.
export equal(a, b) => numbers(a, b) && place(a) == place(b)

// True where the float a is less than the float b; false where either is a
// NaN.
export less(a, b) => numbers(a, b) && integer.less(place(a), place(b))

// True where the float a is less than or equal to the float b; false where
// either is a NaN.
export at_most(a, b) => numbers(a, b) && !integer.less(place(b), place(a))

// True where rounding to the nearest goes away from zero: `half` is the
// first bit dropped, `more` is true where a later dropped bit is 1, and
// `odd` is the last bit kept. Above the half it goes away; at the half
// exactly, a tie, it goes to the even one.
export rounds_away(odd, half, more) => half && (more || odd)

// The float next to x away from zero where `away` is true, and x where it is
// false. x is finite. The bits after the sign count the floats in order of
// size, so the next one is one more: a fraction of all ones carries into the
// exponent, and the greatest finite float goes to infinity.
export stepped(x, away) => sign(x) ++ bits.slice(integer.sum(size(x), 0, away), 1, 63)
