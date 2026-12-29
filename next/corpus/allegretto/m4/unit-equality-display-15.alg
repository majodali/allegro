// A case of src/test/types-construction.ts, restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:error: formatValue shows error
// end: completed
// -- types-construction:error: formatValue shows error
zz1 = error "bad"
print(zz1)
// expect: error(bad)
