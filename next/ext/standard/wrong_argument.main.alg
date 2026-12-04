// A function with types handed an argument that is not of its type: the claim on entry fails.
capability output
import standard
Int = standard.Int
add(a: Int, b: Int): Int => a + b
output.write(int.text(add(1, 2)))
output.write(int.text(add(1, "two")))
// expect: 3
// refuted: a claim that is not true
