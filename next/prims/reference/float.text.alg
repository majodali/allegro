// float.text: a binary64 float as UTF-8 text: the shortest decimal that reads
// back as the same float, with no point for a whole number; nan, inf and
// -inf.
//
// A finite float that is not zero is a whole number of 53 bits times a power
// of two. Every number nearer to it than to the float before it and the float
// after it reads back as that float: half the gap to each is its room. The
// text holds the fewest digits that name a number in that room, and of those
// the digits nearest the float itself. The digits are worked out exactly, in
// whole numbers of 1024 bits (wide.alg), of which the widest met is below
// 800 bits: the float is held as `value` over `scale`, a number below 10, and
// each digit is the whole part, after which what is left is taken ten times.
// This is the free-format method of Steele and White, as hosts write a
// number.
import integer
import bytes
import decimal
import floats
import wide

// The count of 0 bits before the first 1 of x, as bits: 6 bits for an x of
// 64 bits, one for each halving. The length of x is a power of two, and x is
// not all zeros. (As in int.float.alg, where it is not exported.)
zeros_before(x) =>
  if bits.length(x) == 1 then bits.slice(x, 0, 0)
  else if integer.upper(x) == bits.slice(0, 0, bits.length(integer.upper(x))) then true ++ zeros_before(integer.lower(x))
  else false ++ zeros_before(integer.upper(x))

// The power of two that a float's last binary digit stands for is this
// number less 1075: the float's exponent number, and 1 where that is 0,
// since the floats below the least power (the subnormals) are spaced as
// those just above it.
spacing(x) => if floats.exponent_number(x) == 0 then 1 else floats.exponent_number(x)

// Four times the whole number of a float's binary digits, as an integer: the
// 52 bits of the fraction after a 1, or after a 0 for a subnormal, and two
// zeros. The float is this number times 2 to the power spacing(x) less 1077.
// In this unit half the gap to the next float is 2.
quadruple(x) => bits.slice(0, 0, 9) ++ (floats.exponent_number(x) != 0) ++ floats.fraction(x) ++ bits.slice(0, 0, 2)

// True where the float before x is nearer than the float after it: x is a
// power of two, and the floats below it are spaced half as far apart. Then
// half the gap below is 1 in the unit of `quadruple`, and otherwise 2. The
// least power of two is not such a float: the subnormals below it are spaced
// as it is.
steep(x) => floats.fraction(x) == bits.slice(0, 0, 52) && integer.less(1, floats.exponent_number(x))

// True where the last binary digit of a float is 0. Reading a text rounds a
// tie to such a float, so the two ends of its room read back as it; the ends
// of the room of a float whose last digit is 1 do not.
even(x) => !bits.slice(x, 63, 1)

// How far the power of two of a float's first binary digit is from 0, as an
// integer: the float is at least 2 to that power, or to minus that power
// where it is below 1, and less than twice that. For a subnormal the first 1
// of the fraction counts: after the 12 bits before the fraction and n zeros
// more, the power is -1023 less n.
distance(x) =>
  if floats.exponent_number(x) == 0 then decimal.total(1011, bits.slice(0, 0, 58) ++ zeros_before(bits.slice(0, 0, 12) ++ floats.fraction(x)))
  else if integer.less(floats.exponent_number(x), 1023) then bytes.difference(1023, floats.exponent_number(x))
  else bytes.difference(floats.exponent_number(x), 1023)

// The whole part of n times the logarithm of 2 to the base 10, for an
// integer n from 0 to 1650: 2 to the power n has that many digits and one
// more. Here n is at most 1074. The logarithm is 0.30102999..., and 78913
// over 2 to the 18th is 0.30102920...: near enough that the whole part is
// the same for these n. The product's last 18 bits are dropped.
tens(n) => bits.slice(wide.product(wide.wide(78913), n), 942, 64)

// A float of size 1 or more as a ratio. `power` is the first guess at the
// power of ten of its first digit: 0 for a float below 2, and otherwise the
// count of digits of the power of two at or below it, which is right or one
// too great. The float is quadruple(x) times 2 to the power `places`, and
// the ratio is that over 10 to the `power`: the twos that both hold are left
// out, so `scale` is 5 to the `power`, moved up where `places` is the less.
// `unit` is what 1 of `quadruple` has become.
great(x) =>
  power = if floats.exponent_number(x) == 1023 then 0 else decimal.total(tens(distance(x)), 1)
  places = bytes.difference(bytes.difference(spacing(x), 1077), power)
  fives = wide.power_of_five(power)
  then(power, then(places, then(fives, great_ratio(wide.wide(quadruple(x)), fives, places, power))))
great_ratio(four, fives, places, power) =>
  if integer.less(places, 0) then {value: four, scale: wide.doubled(fives, integer.negated(places)), unit: wide.wide(true), power: power}
  else {value: wide.doubled(four, places), scale: fives, unit: wide.doubled(wide.wide(true), places), power: power}

// A float of size below 1 as a ratio. Its first digit stands `down` places
// after the point, or one place more: the float is at least 1 over 2 to the
// power distance(x), and `down` is one less than the count of digits of that
// power of two. The float is quadruple(x) over 2 to the power 1077 less
// spacing(x), and the ratio is that times 10 to the `down`: the twos that
// both hold are left out, so `value` is quadruple(x) times 5 to the `down`,
// and `scale` a power of two. `unit` is what 1 of `quadruple` has become.
small(x) =>
  down = tens(distance(x))
  fives = wide.power_of_five(down)
  halvings = bytes.difference(bytes.difference(1077, spacing(x)), down)
  then(down, then(fives, then(halvings, {value: wide.product(fives, quadruple(x)), scale: wide.doubled(wide.wide(true), halvings), unit: fives, power: integer.negated(down)})))

// A float that is finite, not zero and not negative, as a ratio: it is
// `value` over `scale`, times 10 to the `power`. `unit` over `scale` is a
// quarter of the float's last binary digit, so the float's room reaches
// twice `unit` above `value`.
ratio(x) => if integer.less(floats.exponent_number(x), 1023) then small(x) else great(x)

// True where the wide number a is at least the end b of a float's room, and
// the end is in the room; or a is beyond b, where it is not.
reaches(a, b, closed) => if closed then !wide.below(a, b) else wide.below(b, a)

// Whether the wide number `amount` goes into r, and what is left of r.
taken(r, amount) =>
  if wide.below(r, amount) then {goes: false, left: r}
  else {goes: true, left: wide.difference(r, amount)}

// How many times `scale` goes into r, as a digit of four bits, and what is
// left of r. r is below ten times `scale`. Eight times the scale is taken
// from r where it goes, then four times, twice and once.
// `then` puts what is left first each time, in order.
whole(r, scale) =>
  eight = taken(r, wide.doubled(scale, 3))
  four = taken(eight.left, wide.doubled(scale, 2))
  two = taken(four.left, wide.doubled(scale, 1))
  one = taken(two.left, scale)
  then(eight.left, then(four.left, then(two.left, then(one.left, {digit: eight.goes ++ four.goes ++ two.goes ++ one.goes, left: one.left}))))

// A digit of four bits as a byte of text: "0" is the byte 0x30 and "9" the
// byte 0x39.
character(digit) => bits.slice("0", 0, 4) ++ digit

// True where the last digit is to be one more: the number one more in its
// last digit is in the room and is the nearer to the float. `low` is true
// where the digits so far are in the room, `high` where one more in the last
// is. Where both are, twice what is left against the scale tells the nearer,
// and at the middle the even digit is taken.
upward(left, scale, digit, low, high) =>
  if !low then high
  else if !high then false
  else if wide.doubled(left, 1) == scale then bits.slice(digit, 3, 1)
  else wide.below(scale, wide.doubled(left, 1))

// The digits of a float, as text, after those of `text`. The float is `text`
// and then `value` over `scale`, which is below 10; `unit` over `scale` is a
// quarter of the float's last binary digit at this place. After the digit
// here, `left` over `scale` is how far the digits so far are below the float.
// They are in the room where that is within the room below, `unit` or twice
// it; one more in the last digit is in the room where `left` and the room
// above, twice `unit`, reach the scale. Where neither is, the next digit is
// of ten times what is left. A float has at most 17 digits.
// `then` puts what is left and the text first, so that neither is put off.
digits(value, scale, unit, x, text) =>
  here = whole(value, scale)
  twice = wide.doubled(unit, 1)
  low = reaches(if steep(x) then unit else twice, here.left, even(x))
  high = reaches(wide.sum(here.left, twice), scale, even(x))
  last = if upward(here.left, scale, here.digit, low, high) then bytes.after(here.digit) else here.digit
  onward = text ++ character(here.digit)
  if low || high then text ++ character(last) else then(here.left, then(onward, digits(wide.tenfold(here.left), scale, wide.tenfold(unit), x, onward)))

// The digits of a float and the place of the point. Where the float's room
// reaches the scale, the guess at the power of ten was right: the first
// digit is the ratio's whole part, and the point stands after it, at the
// place `power` and 1. Where it does not, the power is one less: the digits
// are those of ten times the ratio, and the point stands at `power`.
figures(x, from) =>
  if reaches(wide.sum(from.value, wide.doubled(from.unit, 1)), from.scale, even(x)) then {text: digits(from.value, from.scale, from.unit, x, ""), point: decimal.total(from.power, 1)}
  else {text: digits(wide.tenfold(from.value), from.scale, wide.tenfold(from.unit), x, ""), point: from.power}

// The digit of the hundreds of the wide number n, which is below 1000, as
// text, and ten times what is left of n: the next digit is its hundreds.
place(n) =>
  here = whole(n, wide.wide(100))
  then(here.left, {text: character(here.digit), left: wide.tenfold(here.left)})

// An integer from 0 to 999 as text, with no zero before it.
short(n) =>
  first = place(wide.wide(n))
  second = place(first.left)
  third = place(second.left)
  if first.text != "0" then first.text ++ second.text ++ third.text else if second.text != "0" then second.text ++ third.text else third.text

// The text with its exponent written: the first digit, a point and the other
// digits where there are any, and the power of ten of the first digit, with
// its sign.
powered(text, power) =>
  shown = if bits.length(text) == 8 then text else bits.slice(text, 0, 8) ++ "." ++ bits.slice(text, 8, bytes.bit(bytes.difference(bytes.size(text), 1)))
  if integer.less(power, 0) then shown ++ "e-" ++ short(integer.negated(power)) else shown ++ "e+" ++ short(power)

// Zeros as text, n of them. n is at most 21.
nothings(n) => bits.slice("000000000000000000000", 0, bytes.bit(n))

// The digits laid out as a host lays them. `point` is the count of digits
// before the point; at 0 or below, the point stands before the digits, with
// that many zeros between. With a point from 1 to 21 the number is written
// out: the digits and zeros up to the point where they end before it, or the
// point among them. With a point from -5 to 0 it is "0." and the zeros and
// digits. Any other is written with its exponent.
laid(text, point) =>
  if integer.less(21, point) || integer.less(point, integer.negated(5)) then powered(text, bytes.difference(point, 1))
  else if integer.less(point, 1) then "0." ++ nothings(integer.negated(point)) ++ text
  else if integer.less(point, bytes.size(text)) then bits.slice(text, 0, bytes.bit(point)) ++ "." ++ bits.slice(text, bytes.bit(point), bytes.bit(bytes.difference(bytes.size(text), point)))
  else text ++ nothings(bytes.difference(point, bytes.size(text)))

// The text of a float that is finite and not negative.
written(x) =>
  if x == 0.0 then "0"
  else
    found = figures(x, ratio(x))
    then(found.text, laid(found.text, found.point))

// `floats.is_nan` refuses what is not a float. An infinity is the float
// whose exponent number is 2047 that is not a NaN; a negative float is
// written as a minus and the float without its sign.
export definition(x) =>
  if floats.is_nan(x) then "nan"
  else if floats.exponent_number(x) == 2047 then (if floats.sign(x) then "-inf" else "inf")
  else if floats.sign(x) then "-" ++ written(floats.negated(x))
  else written(x)
