// Cases of src/test/modules.ts and src/test/types-core.ts, restated as a program: a text of the standard
// language, read by the engine in the usual configuration (next/ext/standard/configuration.ts).
// A binding whose value is a marked binding's is not marked by that.
// The module it imports, mymod.alg beside it, marks three of its bindings `export`.
// Each case named is a case of milestone 4.
// language: standard
// realises: test:types-core:B-097 V1: y = x does NOT export y (the aliasing wart is dead)
// end: refuted: the structure has no entry keyed alias
import mymod
print(mymod.alias)
