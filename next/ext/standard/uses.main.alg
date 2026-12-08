// A text read as a language can still bring a notation with `use`, by
// the rule for any text: it only adds. The sign `:/` is the notation's;
// the `+` beside it is the language's. What the notation's module gives
// carries no type: its texts are written out one by one, since `++` is
// a method of a type.
capability output
use ratio.fractions
half = (1 + 2) :/ 4
output.write(int.text(half.top))
output.write(int.text(half.bottom))
// expect: 3
// expect: 4
