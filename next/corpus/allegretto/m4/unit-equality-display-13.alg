// A case of src/test/types-construction.ts, restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:error: an error value carries the error field and a type
// end: completed
// -- types-construction:error: an error value carries the error field and a type
zz1 = error "something went wrong"
print(zz1)
// expect: error(something went wrong)
