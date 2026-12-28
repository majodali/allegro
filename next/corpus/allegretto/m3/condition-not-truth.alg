// A condition is a truth value. A number as a condition is a refutation:
// 1 is not taken as true.
//
// realises: test:grammar2-language:grammar2/base: if-then-else selects branch
capability output
output.write(int.text(if true then 42 else 0))
// expect: 42
output.write(int.text(if 1 then 42 else 0))
output.write("never printed")
// end: refuted: a condition that is neither true nor false
