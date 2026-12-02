// What the reference definitions of the integer primitives share.
//
// An integer is 64 bits, two's complement, the most significant bit first.
// A truth value is one bit. Nothing here counts with arithmetic: a value is
// taken apart by halving it until one bit is left, and 64 halves six times.

// x where it is bits of exactly 64 bits; anything else is refused, as the
// host code refuses it. (`bits.length` refuses what is not bits.)
export word(x) => if bits.length(x) == 64 then x else refuse("an integer is 64 bits")

// Half the length of x. A length is a count, which is itself 64 bits: its
// half is its bits moved one place toward the least significant end.
half_length(x) => bits.slice(false ++ bits.length(x), 0, 64)

// The more significant half of x, and the less significant half. The length
// of x is even.
upper(x) => bits.slice(x, 0, half_length(x))
lower(x) => bits.slice(x, half_length(x), half_length(x))

// x with every bit changed, where the length of x is a power of two.
changed(x) =>
  if bits.length(x) == 1 then !x
  else changed(upper(x)) ++ changed(lower(x))

// An integer with every bit changed. What is not an integer is refused.
export flipped(x) => changed(word(x))

// The sum of a, b and the one bit carry, where a and b have the same length,
// a power of two: the carry out of the most significant place, then the
// sum's bits. So it is one bit longer than a. Where there is more than one
// bit, `low` is the sum of the lower halves: its first bit is the carry into
// the upper halves, and the rest are the lower bits of the answer.
// `then` puts `low` first. Put off, the carries would be a chain 64 deep,
// and the reference kernel, which evaluates by calling itself, gives no
// answer for a chain that deep.
sum_with_carry(a, b, carry) =>
  if bits.length(a) == 1 then (if a == b then a else carry) ++ ((a != b) != carry)
  else
    low = sum_with_carry(lower(a), lower(b), carry)
    then(low, sum_with_carry(upper(a), upper(b), bits.slice(low, 0, 1)) ++ bits.slice(low, 1, half_length(a)))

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

// The first bit of an integer: true where it is negative. What is not an
// integer is refused.
negative(x) => bits.slice(word(x), 0, 1)

// True where the integer a is less than the integer b. Where one of them is
// negative and the other is not, the negative one is the lesser; two of the
// same sign are in the order of their bits. Both are integers by then:
// `negative` has refused what is not.
export less(a, b) => if negative(a) == negative(b) then below(a, b) else negative(a)
