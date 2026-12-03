// A text read as a language can still bring a notation with `use`, by
// the rule for any text: it only adds. The sign `:/` is the notation's;
// the `+` beside it is the language's.
capability output
use ratio.fractions
half = (1 + 2) :/ 4
output.write(int.text(half.top) ++ " over " ++ int.text(half.bottom))
// expect: 3 over 4
