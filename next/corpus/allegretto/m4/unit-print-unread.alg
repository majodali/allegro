// A binding nothing reads performs no effect (ruled 2026-12-30): the rule that a binding is evaluated when
// something reads it is kept. A text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). The case named is a case of milestone 4.
// language: standard
// realises: test:language:B-153: a named binding's print runs once
// end: completed
x = print("hi")
y = [x, x]
print("end")
// expect: end
