// A member is asked of a value's type. A text has none of that name:
// nothing reads an entry of the bits.
capability output
row = [1, 2]
output.write("abc".length)
// refuted: no member length on String
