// text.span: the count of bytes of a text, from a position on, that belong
// to a class. A class is a text of pairs of bytes, each pair the lowest and
// the highest byte of a range, and a byte belongs where it is in a range.
// Refused for a position before the start or beyond the end, or a class
// that is not pairs.
import integer
import bytes

// True where the byte b is in the range from `lowest` to `highest`: it is
// neither below the lowest nor above the highest. All three are integers
// from 0 to 255. A range whose lowest is above its highest holds no byte.
inside(b, lowest, highest) => !integer.less(b, lowest) && !integer.less(highest, b)

// True where the byte b, an integer from 0 to 255, is in a range of the
// class, looking from the pair at the place `pair` on. The class is whole
// pairs of bytes, and `pair` is the place of the first byte of one.
belongs(b, class, pair) =>
  if pair == bytes.size(class) then false
  else if inside(b, bytes.byte(class, pair), bytes.byte(class, bytes.after(pair))) then true
  else belongs(b, class, bytes.after(bytes.after(pair)))

// The first place from `from` on whose byte does not belong to the class,
// or the size of t where every byte from there on belongs. t is whole
// bytes.
ended(t, from, class) =>
  if from == bytes.size(t) then from
  else if belongs(bytes.byte(t, from), class, 0) then ended(t, bytes.after(from), class)
  else from

// `odd` is true where the class has an odd count of bytes: the last bit of
// the count is one.
export definition(t, at, ranges) =>
  whole = bytes.held(t)
  class = bytes.held(ranges)
  from = bytes.position(at, whole)
  odd = bits.slice(bytes.size(class), 63, 1)
  if odd then refuse("a class is pairs of bytes") else integer.difference(ended(whole, from, class), from)
