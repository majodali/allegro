// float.sub: the difference of two binary64 floats, rounded to nearest, ties
// to even: the sum of the first and the second negated. Where either is a
// NaN the host gives that NaN, not negated, and of two the first.
// `numbers` reads both, so what is not a float is refused.
import floats
import float_arithmetic
export definition(a, b) => if floats.numbers(a, b) then float_arithmetic.sum(a, floats.negated(b)) else float_arithmetic.nan_of(a, b)
