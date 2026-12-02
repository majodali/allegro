// int.sub: the difference of two 64-bit integers, wrapping.
// In two's complement, a - b is a + (b with every bit changed) + 1.
import integer
export definition(a, b) => integer.sum(a, integer.flipped(integer.word(b)), true)
