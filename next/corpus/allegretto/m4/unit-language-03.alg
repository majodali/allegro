// Cases of src/test/language.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:language:guard: multi-case fallthrough to wildcard
// end: completed
// -- language:guard: multi-case fallthrough to wildcard


classify(n) => when n
  is x and x > 0 then "positive"
  is x and x < 0 then "negative"
  is _ then "zero"
zz80 = classify(0)
print(zz80)
// expect: zero
