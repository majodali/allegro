// Cases of src/test/totality.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:totality:Tail-recursive typed function returns correctly
// end: completed
// -- totality:Tail-recursive typed function returns correctly

countdown(n: Int): Int =>
  if n == 0 then 0 else countdown(n - 1)
zz92 = countdown(5)
print(zz92)
// expect: 0
