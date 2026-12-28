// A remainder by zero is a refutation.
// The reason is "division by zero",
// the shipped primitive int.mod's.
// realises: test:base:modulo by zero
capability output
output.write(int.text(1 % 0))
// end: refuted: division by zero
