// What `print` gives is no typed value (ruled 2026-12-30): a function typed to answer an Int answers with `print(x)`;
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:effects:Stage F3a: print fires when the function is actually called at runtime
// end: refuted: a value with no type: no function of the standard language made it
f(x: Int): Int =>
  print(x)
print(f(42))
// expect: 42
