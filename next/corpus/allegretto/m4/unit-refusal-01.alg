// Cases of src/test/effects.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:effects:Stage E: function-type rejects non-function arg at call site
// end: refuted: a claim that is not true
// -- effects:Stage E: function-type rejects non-function arg at call site
apply1(f: (Int) => Int, x: Int): Int => f(x)
apply1(42, 5)
