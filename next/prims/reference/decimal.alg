// What the reference definitions of int.text and text.int share: a number
// is written in tens.
import integer

// The sum of the integers a and b, wrapping. `then` puts the two first, so
// that the sum does not find them put off at the bottom of its halving.
export total(a, b) => then(a, then(b, integer.sum(a, b, false)))

// Ten times the integer x, wrapping: eight times x and twice x, added.
export tenfold(x) => total(integer.moved(x, 3), integer.moved(x, 1))
