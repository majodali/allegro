// Cases of src/test/types-core.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:module export: non-exported values don't have exported component
// end: completed
// -- types-core:module export: non-exported values don't have exported component

x = 42
zz237 = x
print(zz237)
// expect: 42
