// The text of next/corpus/programs/tests/modules.alg, as written below the convention lines: a
// text of the standard language, read by the engine in the usual
// configuration (next/ext/standard/configuration.ts). Each of its pins
// is a case of milestone 4.
// The module it imports, mymath.alg beside it, is the present tree's tests/lib/mymath.alg.
// language: standard
// realises: pin:tests/modules.alg#1
// realises: pin:tests/modules.alg#2
// realises: pin:tests/modules.alg#3
// realises: pin:tests/modules.alg#4
// realises: test:types-core:file: modules.alg
// end: completed
// Allegro Standard - Module / Import Tests
// Tests import syntax and dot access on imported modules.

import mymath

// Access module fields via dot notation
print(mymath.pi)
// expect: 3

print(mymath.e)
// expect: 2

// Use module functions
print(mymath.square(5))
// expect: 25

print(mymath.double(7))
// expect: 14
