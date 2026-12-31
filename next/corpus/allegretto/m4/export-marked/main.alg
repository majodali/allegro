// Cases of src/test/modules.ts and src/test/types-core.ts, restated as a program: a text of the standard
// language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// What the module marks is read through the import.
// The module it imports, mymod.alg beside it, marks three of its bindings `export`.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:modules:module: export encapsulation — values
// realises: test:modules:module: export encapsulation — functions
// realises: test:types-core:module export: typed module object exposes exports via dot
// realises: test:types-core:B-097 V1: export marks the BINDING, not the value (no component)
// realises: test:types-core:B-097 V1: y = x does NOT export y (the aliasing wart is dead)
// end: completed
import mymod
print(mymod.pub)
// expect: 42
print(mymod.square(5))
// expect: 25
print(mymod.pub_fn(4))
// expect: 8
