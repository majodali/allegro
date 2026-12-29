// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:when: no match throws
// end: refuted: no pattern fits 5
// -- types-construction:when: no match throws

when 5
  is 1 then 10
  is 2 then 20
