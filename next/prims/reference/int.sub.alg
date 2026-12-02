// int.sub: the difference of two 64-bit integers, wrapping.
// In two's complement, a - b is a + (b with every bit changed) + 1.
// `then` puts the changed b first, so that the sum does not find it put off
// at the bottom of its halving.
import integer
export definition(a, b) =>
  changed = integer.flipped(b)
  then(changed, integer.sum(a, changed, true))
