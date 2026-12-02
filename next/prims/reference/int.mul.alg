// int.mul: the product of two 64-bit integers, wrapping.
// The second integer is taken apart by halving, as a whole number without a
// sign, and the first is added once for each of its bits that is 1, moved to
// that bit's place. Reading the second without a sign is right because the
// product wraps.
import integer

// Zeros, n of them. n is at most 64.
zeros(n) => bits.slice(0, 0, n)

// The integer x with its bits moved n places toward the most significant
// end: the first n are dropped and n zeros follow. n is at most 64.
moved(x, n) => bits.slice(x ++ zeros(n), n, 64)

// The integer a times b, wrapping. b is some bits read as a whole number
// without a sign, and their number is a power of two. The upper half of b
// counts for as many places more as the lower half has bits.
// `then` puts the two products first: put off, they would be read deep inside
// the sum.
times(a, b) =>
  if b == zeros(bits.length(b)) then 0
  else if bits.length(b) == 1 then a
  else
    low = integer.lower(b)
    by_upper = times(moved(a, bits.length(low)), integer.upper(b))
    by_lower = times(a, low)
    then(by_upper, then(by_lower, integer.sum(by_upper, by_lower, false)))

// `then` reads a where b is 0 and the product would not.
export definition(a, b) => then(integer.word(a), times(a, integer.word(b)))
