// Cases of src/test/effects.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:effects:Stage E: single-param function-type annotation accepts matching arg
// realises: test:effects:Stage E: multi-param function-type annotation accepts matching arg
// realises: test:effects:Stage E: zero-param function-type annotation works
// realises: test:effects:Stage E: function-type as binding annotation accepts matching value
// realises: test:effects:Stage E: function-type compatible with return-type annotation
// realises: test:effects:Stage F3a: pure primitives still fold at compile time
// end: completed
// -- effects:Stage E: single-param function-type annotation accepts matching arg

inc(x: Int): Int => x + 1
apply1(f: (Int) => Int, x: Int): Int => f(x)
zz1 = apply1(inc, 41)
print(zz1)
// expect: 42

// -- effects:Stage E: multi-param function-type annotation accepts matching arg

add(x: Int, y: Int): Int => x + y
apply2(f: (Int, Int) => Int, a: Int, b: Int): Int => f(a, b)
zz2 = apply2(add, 3, 4)
print(zz2)
// expect: 7

// -- effects:Stage E: zero-param function-type annotation works

get_99(): Int => 99
run(f: () => Int): Int => f()
zz3 = run(get_99)
print(zz3)
// expect: 99

// -- effects:Stage E: function-type as binding annotation accepts matching value

id_int(x: Int): Int => x
y: (Int) => Int = id_int
zz5 = y(42)
print(zz5)
// expect: 42

// -- effects:Stage E: function-type compatible with return-type annotation

make_adder(n: Int): (Int) => Int =>
  (x: Int): Int => x + n
add5 = make_adder(5)
zz7 = add5(10)
print(zz7)
// expect: 15

// -- effects:Stage F3a: pure primitives still fold at compile time

sq(x: Int): Int => x * x
zz8 = sq(7)
print(zz8)
// expect: 49
