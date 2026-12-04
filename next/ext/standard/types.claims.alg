// Claims about next/ext/standard/lib/types.alg: each is of one method or one computed member of a type.
// Run by next/ext/standard/types.test.ts on the modules as shipped built. It is no `.test.alg`: those are run
// by next/ext/ext.test.ts with the acceptance stream's runner, which has no platform modules to import.
// Written in Allegretto, as the module is: `typed` gives a value its type, and a method is applied to values.
capability output
import types
import value

int(n) => value.typed(n, types.Int)
text(t) => value.typed(t, types.String)
name_of(v) => value.type_of(v).name

// Every type has a name, its methods and its computed members.
claim(types.Int.name == "Int" && types.Float.name == "Float" && types.String.name == "String")
claim(types.Bool.name == "Bool" && types.Object.name == "Object" && types.Array.name == "Array")
// Each holds exactly what it holds now: Array one computed member (`length`) and no method; Object one method (`keys`) and no computed member.
claim(count(types.Array.computed) == 1 && count(types.Array.methods) == 0)
claim(count(types.Object.methods) == 1 && count(types.Object.computed) == 0)

// Int: a sign gives an Int, a comparison a Bool, and what it shows is a String.
claim(types.Int.methods.add(int(2), int(3)) == 5 && name_of(types.Int.methods.add(int(2), int(3))) == "Int")
claim(types.Int.methods.lt(int(2), int(3)) && name_of(types.Int.methods.lt(int(2), int(3))) == "Bool")
claim(types.Int.methods.shown(int(42)) == "42" && name_of(types.Int.methods.shown(int(42))) == "String")
// String: joined with a String, and shown as itself.
claim(types.String.methods.concat(text("a"), text("b")) == "ab")
claim(types.String.methods.shown(text("a")) == "a")
// Bool.
claim(types.Bool.methods.shown(types.truth(1 < 2)) == "true")
claim(!types.Bool.methods.not(types.truth(1 < 2)))

// Array: its length is a computed member, an Int worked out from the value.
claim(types.Array.computed.length(value.typed([7, 8, 9], types.Array)) == 3)
claim(name_of(types.Array.computed.length(value.typed([], types.Array))) == "Int" && types.Array.computed.length(value.typed([], types.Array)) == 0)
// Object: its keys are an Array of the names of its entries, in the order written.
xy_keys = types.Object.methods.keys(value.typed({x: 1, y: 2}, types.Object))
claim(name_of(xy_keys) == "Array")
claim(count(xy_keys) == 2)
claim(xy_keys[0] == `x && xy_keys[1] == `y)
claim(count(types.Object.methods.keys(value.typed({}, types.Object))) == 0)

output.write("held")
