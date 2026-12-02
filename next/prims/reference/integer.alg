// What the reference definitions of the integer primitives share.
//
// An integer is 64 bits, two's complement, the most significant bit first.
// A truth value is one bit. Nothing here counts with arithmetic: a value is
// taken apart by halving it until one bit is left, and 64 halves six times.

// x where it is bits of exactly 64 bits; anything else is refused, as the
// host code refuses it. (`bits.length` refuses what is not bits.)
export word(x) => if bits.length(x) == 64 then x else refuse("an integer is 64 bits")

// Half of a count: its bits moved one place toward the least significant end.
half(n) => bits.slice(false ++ n, 0, 64)

// The more significant half of x, and the less significant half. The length
// of x is even.
upper(x) => bits.slice(x, 0, half(bits.length(x)))
lower(x) => bits.slice(x, half(bits.length(x)), half(bits.length(x)))

// x with every bit changed.
export flipped(x) =>
  if bits.length(x) == 1 then !x
  else flipped(upper(x)) ++ flipped(lower(x))

// The sum of a, b and the one bit carry, where a and b have the same length,
// a power of two: the carry out of the most significant place, then the
// sum's bits. So it is one bit longer than a. Where there is more than one
// bit, `low` is the sum of the lower halves: its first bit is the carry into
// the upper halves, and the rest are the lower bits of the answer.
// `then` puts `low` first: put off, the carries would be a chain 64 deep.
sum_with_carry(a, b, carry) =>
  if bits.length(a) == 1 then (if a == b then a else carry) ++ ((a != b) != carry)
  else
    low = sum_with_carry(lower(a), lower(b), carry)
    then(low, sum_with_carry(upper(a), upper(b), bits.slice(low, 0, 1)) ++ bits.slice(low, 1, bits.length(lower(a))))

// The sum of two integers and a carry of one bit, wrapping: the carry out is
// dropped.
export sum(a, b, carry) => bits.slice(sum_with_carry(word(a), word(b), carry), 1, 64)

// True where a is less than b, both read as whole numbers without a sign.
// They have the same length, a power of two. The more significant halves
// decide, unless they are the same.
below(a, b) =>
  if bits.length(a) == 1 then !a && b
  else if upper(a) == upper(b) then below(lower(a), lower(b))
  else below(upper(a), upper(b))

// The first bit of an integer: true where it is negative.
negative(x) => bits.slice(word(x), 0, 1)

// True where the integer a is less than the integer b. Where one of them is
// negative and the other is not, the negative one is the lesser; two of the
// same sign are in the order of their bits.
export less(a, b) => if negative(a) == negative(b) then below(a, b) else negative(a)
