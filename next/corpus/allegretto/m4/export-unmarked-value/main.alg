// Cases of src/test/modules.ts and src/test/types-core.ts, restated as a program: a text of the standard
// language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// A binding the module does not mark is no entry of what it yields.
// The module it imports, mymod.alg beside it, marks three of its bindings `export`.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:modules:module: export encapsulation — values
// realises: test:types-core:module export: typed module object exposes exports via dot
// end: refuted: the structure has no entry keyed secret
import mymod
print(mymod.secret)
