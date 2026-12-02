// int.neg: a 64-bit integer negated, wrapping.
// In two's complement, -x is (x with every bit changed) + 1.
import integer
export definition(x) => integer.sum(integer.flipped(integer.word(x)), 0, true)
