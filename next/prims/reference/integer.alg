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
export upper(x) => bits.slice(x, 0, half_length(x))
export lower(x) => bits.slice(x, half_length(x), half_length(x))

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
export below(a, b) =>
  if bits.length(a) == 1 then !a && b
  else if upper(a) == upper(b) then below(lower(a), lower(b))
  else below(upper(a), upper(b))

// Zeros, n of them. n is at most 64.
export zeros(n) => bits.slice(0, 0, n)

// True where every bit of x is 0. x is at most 64 bits.
export all_zeros(x) => x == bits.slice(0, 0, bits.length(x))

// The count of 0 bits before the first 1 of x, as bits: 6 bits for an x of
// 64 bits, one for each halving. The length of x is a power of two, at most
// 128, and x is not all zeros. Where the upper half is all zeros, the count
// is half the length and the count of the lower half: that is a 1 before the
// lower half's count. Otherwise it is the upper half's count, after a 0.
export zeros_before(x) =>
  if bits.length(x) == 1 then bits.slice(x, 0, 0)
  else if all_zeros(upper(x)) then true ++ zeros_before(lower(x))
  else false ++ zeros_before(upper(x))

// The first bit of an integer: true where it is negative. What is not an
// integer is refused.
negative(x) => bits.slice(word(x), 0, 1)

// True where the integer a is less than the integer b. Where one of them is
// negative and the other is not, the negative one is the lesser; two of the
// same sign are in the order of their bits. Both are integers by then:
// `negative` has refused what is not.
export less(a, b) => if negative(a) == negative(b) then below(a, b) else negative(a)

// The integer a less the integer b, wrapping. In two's complement, a - b is
// a + (b with every bit changed) + 1. `then` puts the changed b first, so
// that the sum does not find it put off at the bottom of its halving: found
// there, it costs the reference kernel a third more of the host's stack.
export difference(a, b) =>
  changed = flipped(b)
  then(changed, sum(a, changed, true))

// The integer x with its bits moved n places toward the most significant
// end: the first n are dropped and n zeros follow. n is at most 64. Moved
// one place, x is doubled.
export moved(x, n) => bits.slice(x ++ bits.slice(0, 0, n), n, 64)

// An integer negated, wrapping. In two's complement, -x is (x with every bit
// changed) + 1.
export negated(x) => sum(flipped(x), 0, true)

// An integer without its sign, read as a whole number without a sign. The
// least integer, which has no positive counterpart, is then 2 to the 63rd,
// its own bits.
magnitude(x) => if negative(x) then negated(x) else x

// One place of a long division without signs. b is 64 bits, not zero and at
// most 2 to the 63rd, as a magnitude is. `partial` is twice a remainder plus
// the dividend's next bit, and less than twice b. Where b goes into it,
// the quotient's bit is 1 and b is taken away.
place(partial, b) =>
  if below(partial, b) then {quotient: false, remainder: partial}
  else {quotient: true, remainder: sum(partial, flipped(b), true)}

// Long division without signs of the bits a, the most significant first, by
// b, which is 64 bits, not zero and at most 2 to the 63rd, as a magnitude
// is. `rest` is the remainder of the bits before a, 64 bits and less than b:
// so its first bit is 0, and dropping it doubles `rest`. The length of a is
// a power of two. It gives a quotient as long as a and a remainder of 64
// bits. A caller that goes on past a whole number's last digit hands 64
// zeros as a and the number as `rest`: the quotient's digits are then those
// after the point.
// `then` puts each remainder first: put off, they would be a chain 64 deep.
export divided(a, b, rest) =>
  if bits.length(a) == 1 then place(bits.slice(rest, 1, 63) ++ a, b)
  else
    high = divided(upper(a), b, rest)
    low = divided(lower(a), b, high.remainder)
    then(high.remainder, then(low.remainder, {quotient: high.quotient ++ low.quotient, remainder: low.remainder}))

// The quotient of the integer a by the integer b, truncated toward zero and
// wrapping, and the remainder, which has a's sign; refused where b is zero.
// The two are divided without their signs. The quotient is negative where
// the signs differ, and the remainder where a is negative. What is not an
// integer is refused: b at once, by `word`, and a by `negative` when an
// entry of the answer is read.
export division(a, b) =>
  if word(b) == 0 then refuse("the divisor is zero")
  else
    parts = divided(magnitude(a), magnitude(b), 0)
    quotient = if negative(a) == negative(b) then parts.quotient else negated(parts.quotient)
    remainder = if negative(a) then negated(parts.remainder) else parts.remainder
    {quotient: quotient, remainder: remainder}
