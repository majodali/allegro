// text.int: the signed 64-bit integer a UTF-8 text writes in decimal
// digits, with an optional leading minus; refused for any other text or a
// number that does not fit.
// The host code decodes the text as UTF-8 before it reads it. Decoding
// changes nothing of a text of digits and a minus, and whatever else it
// gives is no digit, with one exception: it drops a byte order mark at the
// start of the text.
import integer
import bytes
import decimal

// True where the bits t begin with the bits `start`.
begins(t, start) => !integer.less(bits.length(t), bits.length(start)) && bits.slice(t, 0, bits.length(start)) == start

// The bits t after its first n bits. t has at least n bits.
rest(t, n) => bits.slice(t, n, integer.difference(bits.length(t), n))

// The text t without the byte order mark, the three bytes EF BB BF, where
// it begins with one. A second mark stays, and is no digit.
unmarked(t) => if begins(t, bits.slice(0xEFBBBF, 40, 24)) then rest(t, 24) else t

// The integer a digit's byte writes; any other byte is refused. `byte` is
// an integer from 0 to 255: "0" is 48 and "9" is 57.
digit_value(byte) => if integer.less(byte, 48) || integer.less(57, byte) then refuse("the text is not a whole number") else integer.difference(byte, 48)

// The number the digits of t write, where the digits before the place i
// write `so_far`: ten times that and the next digit, to the end of t. It is
// 64 bits read as a whole number without a sign. t is whole bytes, at most
// 19 of them, and 19 digits write less than 2 to the 64th. A byte that is
// no digit is refused.
// `then` puts each number first: put off, they would be a chain as deep as
// t is long.
number(t, i, so_far) =>
  if i == bytes.size(t) then so_far
  else
    next = decimal.total(decimal.tenfold(so_far), digit_value(bytes.byte(t, i)))
    then(next, number(t, bytes.after(i), next))

// True where every byte of the text t is "0": only such a text is the same
// with a "0" put after it as with a "0" put before it.
all_zeros(t) => t ++ "0" == "0" ++ t

// The number the digits t write, 64 bits read as a whole number without a
// sign; refused where t is empty, holds a byte that is no digit, or writes
// ten to the 19th or more. t is whole bytes.
// Only the last 19 bytes, 152 bits, are counted. The bytes before them must
// all be "0": a higher digit there writes ten to the 19th or more, and any
// other byte is no digit.
unsigned(t) =>
  if bits.length(t) == 0 then refuse("the text is not a whole number")
  else if !integer.less(152, bits.length(t)) then number(t, 0, 0)
  else
    before = integer.difference(bits.length(t), 152)
    if all_zeros(bits.slice(t, 0, before)) then number(bits.slice(t, before, 152), 0, 0) else refuse("the number is outside the signed 64-bit range")

// The integer that the magnitude `size` writes, after a minus or after
// none; refused where it does not fit. `size` is 64 bits read as a whole
// number without a sign, and may be 2 to the 63rd or more. The answer is
// its bits, negated after a minus. It fits where, read as an integer, it
// has the sign the text wrote or is zero: so the least integer is answered,
// and one more than the greatest is refused.
signed(size, minus) =>
  answer = if minus then integer.negated(size) else size
  if integer.less(answer, 0) == minus || answer == 0 then answer else refuse("the number is outside the signed 64-bit range")

// `bytes.held` refuses what is not bits. `then` puts the magnitude first,
// so that it is not found put off inside the negation.
export definition(t) =>
  plain = unmarked(bytes.held(t))
  minus = begins(plain, "-")
  size = unsigned(if minus then rest(plain, 8) else plain)
  then(size, signed(size, minus))
