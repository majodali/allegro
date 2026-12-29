// Cases of src/test/effects.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:effects:Stage E: curried function-type return parses right-recursively
// realises: test:effects:Stage E: function-type used as Array element type
// end: completed
// -- effects:Stage E: curried function-type return parses right-recursively

add(x: Int, y: Int): Int => x + y
apply_curried(f: (Int) => (Int) => Int, a: Int, b: Int): Int =>
  (f(a))(b)
make_adder(n: Int): (Int) => Int =>
  (x: Int): Int => x + n
zz4 = apply_curried(make_adder, 3, 4)
print(zz4)
// expect: 7

// -- effects:Stage E: function-type used as Array element type

inc(x: Int): Int => x + 1
dbl(x: Int): Int => x * 2
fns: Array[(Int) => Int] = [inc, dbl]
zz6 = fns[0](5) + fns[1](5)
print(zz6)
// expect: 16
