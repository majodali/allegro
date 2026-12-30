// A case of src/test/equality-laws.ts, restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:equality-laws:E2 coercion: same-shape containers coerce their meta
// end: completed
// -- equality-laws:E2 coercion: same-shape containers coerce their meta
zz1 = {x: 1} == {x: 1.0}
print(zz1)
// expect: true

zz2 = {x: 2} == {x: 1.0}
print(zz2)
// expect: false
