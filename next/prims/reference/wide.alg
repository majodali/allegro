// Whole numbers of 1024 bits, without a sign, the most significant bit
// first: what the reference definition of float.text counts with.
//
// Nothing here checks the width. A sum, a difference, a product or a moved
// number that would pass 1024 bits loses its bits beyond them, as an
// integer's wrap: the text that counts with these numbers shows that its
// own stay below.
//
// A sum is worked four bits at a time, each four looked up in a table of
// 512 bytes that is itself built from the sum of single bits. So a sum of
// 1024 bits costs about one and a half times integer.alg's of 64, and a
// number that is mostly zeros costs less.
import integer

zero128 = 0 ++ 0
zero256 = zero128 ++ zero128
zero512 = zero256 ++ zero256

// The wide number zero.
zero = zero512 ++ zero512

// Zeros, n of them. n is at most 1024.
zeros(n) => bits.slice(zero, 0, n)

// The wide number of the bits x read as a whole number without a sign. x is
// at most 1024 bits.
export wide(x) => bits.slice(zero ++ x, bits.length(x), 1024)

// The wide number x times 2 to the power n: its bits moved n places toward
// the most significant end, the first n dropped. n is an integer from 0 to
// 1024.
export doubled(x, n) => bits.slice(x ++ zero, n, 1024)

// The sum of three bits: the carry, then the sum's bit.
bit_sum(a, b, carry) => (if a == b then a else carry) ++ ((a != b) != carry)

// The sum of two digits of four bits and a carry of one bit, as a byte: at
// most 31, so the byte's fourth bit is the carry out and its last four the
// digit of the sum. Where `taking` is true, b's bits are changed first:
// a + (b changed) + 1 is a less b.
digit_sum(a, b, carry, taking) =>
  ones = bit_sum(bits.slice(a, 3, 1), bits.slice(b, 3, 1) != taking, carry)
  twos = bit_sum(bits.slice(a, 2, 1), bits.slice(b, 2, 1) != taking, bits.slice(ones, 0, 1))
  fours = bit_sum(bits.slice(a, 1, 1), bits.slice(b, 1, 1) != taking, bits.slice(twos, 0, 1))
  eights = bit_sum(bits.slice(a, 0, 1), bits.slice(b, 0, 1) != taking, bits.slice(fours, 0, 1))
  bits.slice(0, 0, 3) ++ eights ++ bits.slice(fours, 1, 1) ++ bits.slice(twos, 1, 1) ++ bits.slice(ones, 1, 1)

// The table of digit sums: the byte of `digit_sum` for every two digits and
// carry, 512 bytes in the order of the nine bits a, b, carry read as a whole
// number. `known` is the bits chosen so far.
entries(known, taking) =>
  if bits.length(known) == 9 then digit_sum(bits.slice(known, 0, 4), bits.slice(known, 4, 4), bits.slice(known, 8, 1), taking)
  else entries(known ++ false, taking) ++ entries(known ++ true, taking)

// The two tables: of sums, and of differences. `resting` is the carry that
// leaves a number as it is where the other is zero: no carry in a sum, and
// in a difference the 1 that is added.
sums = {bytes: entries(bits.slice(0, 0, 0), false), resting: false}
differences = {bytes: entries(bits.slice(0, 0, 0), true), resting: true}

// The byte of a table for two digits and a carry: it stands at the place
// (a, b, carry) read as a whole number, counted in bytes, which is that
// number times eight counted in bits.
entry(rule, a, b, carry) => bits.slice(rule.bytes, bits.slice(0, 0, 52) ++ a ++ b ++ carry ++ bits.slice(0, 0, 3), 8)

// The sum, or the difference, of two numbers of 16 bits and a carry: the
// carry out, then 16 bits. Four digits, the least significant first, each
// taking the carry of the one before.
four_digits(rule, a, b, carry) =>
  first = entry(rule, bits.slice(a, 12, 4), bits.slice(b, 12, 4), carry)
  second = entry(rule, bits.slice(a, 8, 4), bits.slice(b, 8, 4), bits.slice(first, 3, 1))
  third = entry(rule, bits.slice(a, 4, 4), bits.slice(b, 4, 4), bits.slice(second, 3, 1))
  fourth = entry(rule, bits.slice(a, 0, 4), bits.slice(b, 0, 4), bits.slice(third, 3, 1))
  bits.slice(fourth, 3, 5) ++ bits.slice(third, 4, 4) ++ bits.slice(second, 4, 4) ++ bits.slice(first, 4, 4)

// The sum, or the difference, of a and b with a carry: the carry out, then
// as many bits as a has. a and b have the same length, 16 bits doubled some
// times. Where b is all zeros and the carry is the resting one, the answer
// is a: so the cost follows the size of the lesser number, not 1024 bits.
// `low` is the answer for the lower halves: its first bit is the carry into
// the upper halves. `then` puts it first, as in integer.alg. The halves are
// taken here with `half` worked once, and not with `integer.upper` and
// `integer.lower`, which work it at each use: this is where float.text
// spends its steps, and with those two a float near the least takes about
// 1,930,000 steps of the 2,000,000 given, against about 1,350,000 so.
combined(rule, a, b, carry) =>
  if b == zeros(bits.length(b)) && carry == rule.resting then carry ++ a
  else if bits.length(a) == 16 then four_digits(rule, a, b, carry)
  else
    half = bits.slice(false ++ bits.length(a), 0, 64)
    low = combined(rule, bits.slice(a, half, half), bits.slice(b, half, half), carry)
    then(low, combined(rule, bits.slice(a, 0, half), bits.slice(b, 0, half), bits.slice(low, 0, 1)) ++ bits.slice(low, 1, half))

// The sum of two wide numbers. It is below 2 to the 1024th. `then` puts the
// table and the two numbers first, so that the sum does not find them put
// off at the bottom of its halving.
export sum(a, b) => then(sums.bytes, then(a, then(b, bits.slice(combined(sums, a, b, false), 1, 1024))))

// The wide number a less the wide number b, which is not greater.
export difference(a, b) => then(differences.bytes, then(a, then(b, bits.slice(combined(differences, a, b, true), 1, 1024))))

// Five times a wide number: four times it, and itself.
export fivefold(x) => sum(doubled(x, 2), x)

// Ten times a wide number: twice five times it.
export tenfold(x) => doubled(fivefold(x), 1)

// x with `step` done to it n times, where n is an integer at least zero:
// once where n is odd, and then twice over as many times as half of n. Half
// of n is its bits moved one place toward the least significant end.
// `then` puts each answer first, so that none is found put off.
repeated(step, x, n) =>
  if n == 0 then x
  else
    once = if bits.slice(n, 63, 1) then step(x) else x
    half = bits.slice(false ++ n, 0, 64)
    first = repeated(step, once, half)
    then(once, then(first, repeated(step, first, half)))

// The wide number 5 to the power n, where n is an integer from 0 to 440:
// 1 taken five times, n times over.
export power_of_five(n) => repeated(fivefold, wide(1), n)

// The wide number a times the bits b read as a whole number without a sign.
// b is taken two bits at a time: for each two, nothing, a, twice a or three
// times a is added, moved to their place. `triple` is three times a. The
// length of b is 2 doubled some times, and a half of b that is all zeros
// adds nothing. `then` puts the two products first.
multiplied(a, triple, b) =>
  if b == zeros(bits.length(b)) then zero
  else if bits.length(b) == 2 then (if bits.slice(b, 0, 1) then (if bits.slice(b, 1, 1) then triple else doubled(a, 1)) else a)
  else if integer.upper(b) == zeros(bits.length(integer.upper(b))) then multiplied(a, triple, integer.lower(b))
  else
    places = bits.length(integer.lower(b))
    by_upper = multiplied(doubled(a, places), doubled(triple, places), integer.upper(b))
    by_lower = multiplied(a, triple, integer.lower(b))
    then(by_upper, then(by_lower, sum(by_upper, by_lower)))

// The wide number a times the integer b, which is at least zero. The product
// is below 2 to the 1024th.
export product(a, b) => multiplied(a, sum(doubled(a, 1), a), integer.word(b))
