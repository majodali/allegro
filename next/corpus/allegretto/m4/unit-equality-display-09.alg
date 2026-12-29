// A case of src/test/equality-laws.ts, restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:equality-laws:E2 coercion: differently-parameterized generic shapes do NOT coerce
// end: completed
// -- equality-laws:E2 coercion: differently-parameterized generic shapes do NOT coerce
zz1 = [1, 2] == [1.0, 2.0]
print(zz1)
// expect: false
