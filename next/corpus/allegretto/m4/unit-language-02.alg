// Cases of src/test/language.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:language:guard: multi-case fallthrough to second
// realises: test:language:guard + nested: combined
// end: completed
// -- language:guard: multi-case fallthrough to second


classify(n) => when n
  is x and x > 0 then "positive"
  is x and x < 0 then "negative"
  is _ then "zero"
zz79 = classify(0 - 3)
print(zz79)
// expect: negative

// -- language:guard + nested: combined


p = {x: 5, y: 10}
zz88 = when p is {x, y} and x + y > 10 then "big" else "small"
print(zz88)
// expect: big
