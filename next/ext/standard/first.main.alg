// A text read as the standard language. It writes no `use`: whoever
// runs it says what it is read as. A value written out carries its
// type, and a sign is a method of its first operand's type.
capability output
import standard
three = 1 + 2
output.write(int.text(three))
output.write(standard.type_of(three).name)
greeting = "good " ++ "day"
output.write(greeting)
output.write(standard.type_of(greeting).name)
output.write(int.text(10 - 4 - 3))
output.write(int.text(2 * 3 + 7 % 4))
output.write(float.text(1.5 + 2.25))
output.write(standard.type_of(1 < 2).name)
// A minus before a number written out is part of the number, and the least integer can be written.
output.write(int.text(-9223372036854775808))
output.write(int.text(3 - -2))
output.write(int.text(-three))
// expect: 3
// expect: Int
// expect: good day
// expect: String
// expect: 3
// expect: 9
// expect: 3.75
// expect: Bool
// expect: -9223372036854775808
// expect: 5
// expect: -3
