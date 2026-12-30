// What `print` gives is no typed value (ruled 2026-12-30): the last three pins of
// next/corpus/programs/tests/hof-effect-propagation-demo.alg, whose callback answers with `print(x)`;
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: pin:tests/hof-effect-propagation-demo.alg#4
// realises: pin:tests/hof-effect-propagation-demo.alg#5
// realises: pin:tests/hof-effect-propagation-demo.alg#6
// end: refuted: a value with no type: no function of the standard language made it
print_each(arr: Array[Int]): Array[Int] =>
  arr.map((x: Int): Int => print(x))
print_each([100, 200, 300])
// expect: 100
