// A type with no method for a sign refuses: nothing falls back to the
// operation on bits.
capability output
output.write("a" + "b")
// refuted: no add on String
