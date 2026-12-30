// A case of src/test/equality-laws.ts, restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:equality-laws:E2 coercion: 1 == 1.0 flips true via the kernel Int→Float edge (§6 delta 4)
// end: completed
// -- equality-laws:E2 coercion: 1 == 1.0 flips true via the kernel Int→Float edge (§6 delta 4)
zz1 = 1 == 1.0
print(zz1)
// expect: true

zz2 = 1.0 == 1
print(zz2)
// expect: true

zz3 = 2 == 1.0
print(zz3)
// expect: false

zz4 = 1 != 1.0
print(zz4)
// expect: false

zz5 = 1 != 2.0
print(zz5)
// expect: true
