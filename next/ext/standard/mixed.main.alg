// A whole number and one with a fraction have no sum: the method of the
// first operand's type refuses, and names both types.
capability output
output.write(float.text(1 + 1.5))
// refuted: no + of Int and Float
