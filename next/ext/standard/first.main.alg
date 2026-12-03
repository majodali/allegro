// A text read as the stand-in standard language. It writes no `use`:
// whoever runs it says what it is read as. `+` is by what its operands
// are, and a literal carries what it is.
capability output
import standard
three = 1 + 2
output.write(int.text(three))
output.write(spelling(standard.is_a(three)))
greeting = "good " + "day"
output.write(greeting)
output.write(spelling(standard.is_a(greeting)))
output.write(int.text(10 - 4 - 3))
output.write(spelling(standard.is_a(10 - 4)))
// A sign the notation leaves alone is Allegretto's.
output.write(int.text(2 * 3))
// expect: 3
// expect: number
// expect: good day
// expect: text
// expect: 3
// expect: number
// expect: 6
