// What the reference definitions of the text primitives share.
//
// A text is bits, read a byte at a time. A place in a text is a count of
// bytes from its start, and is an integer: 64 bits, as integer.alg has it.
// A count of bytes is an integer too.
import integer

// x as the host code holds its bytes: whole bytes. Where the length of x is
// no whole number of bytes, zero bits are put before it until it is: the
// last three bits of a length are zero where it is a multiple of eight.
// What is not bits is refused. (`bits.length` refuses it.)
export held(x) => if bits.slice(bits.length(x), 61, 3) == bits.slice(0, 0, 3) then x else held(false ++ x)

// The count of bytes of t, which is whole bytes: the count of its bits,
// moved three places toward the least significant end.
export size(t) => bits.slice(0, 0, 3) ++ bits.slice(bits.length(t), 0, 61)

// The count of bits before the place i: i moved three places toward the
// most significant end. i is at least zero and at most the size of a text.
export bit(i) => bits.slice(i, 3, 61) ++ bits.slice(0, 0, 3)

// The byte of t at the place i, as an integer from 0 to 255. t is whole
// bytes, and i is at least zero and less than size(t).
export byte(t, i) => bits.slice(0, 0, 56) ++ bits.slice(t, bit(i), 8)

// `at` where it is a place in t or the end of t; refused where it is no
// integer, is before the start, or is beyond the end. t is whole bytes.
export place(at, t) =>
  if integer.less(at, 0) || integer.less(size(t), at) then refuse("the position is outside the text")
  else at

// The number after x, wrapping to zero after the greatest. The length of x
// is a power of two. Where there is more than one bit, the less significant
// half goes up by one, and where that wraps to zero the more significant
// half goes up by one as well.
export after(x) =>
  if bits.length(x) == 1 then !x
  else
    half = bits.slice(false ++ bits.length(x), 0, 64)
    low = after(bits.slice(x, half, half))
    if low == bits.slice(0, 0, half) then after(bits.slice(x, 0, half)) ++ low else bits.slice(x, 0, half) ++ low

// The integer a less the integer b, wrapping. In two's complement, a - b is
// a + (b with every bit changed) + 1. `then` puts a and the changed b
// first, so that the sum does not find them put off at the bottom of its
// halving.
export difference(a, b) =>
  changed = integer.flipped(b)
  then(a, then(changed, integer.sum(a, changed, true)))
