// float.mul: the product of two binary64 floats, rounded to nearest, ties to
// even. Where either is a NaN the host gives that NaN, and of two the second:
// `nan_of` in float_arithmetic.alg says where the host does not hold to that.
// `numbers` reads both, so what is not a float is refused.
import floats
import float_arithmetic
export definition(a, b) => if floats.numbers(a, b) then float_arithmetic.product(a, b) else float_arithmetic.nan_of(b, a)
