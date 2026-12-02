// What the reference definitions of int.text and text.int share: a number
// is written in tens.
import integer

// The sum of the integers a and b, wrapping. `then` puts the two first, so
// that the sum does not find them put off at the bottom of its halving.
export total(a, b) => then(a, then(b, integer.sum(a, b, false)))

// Ten times the integer x, wrapping: eight times x and twice x, added.
// Twice x is its bits moved one place toward the most significant end, and
// eight times x is its bits moved three places.
export tenfold(x) => total(bits.slice(x, 3, 61) ++ bits.slice(0, 0, 3), bits.slice(x, 1, 63) ++ false)
