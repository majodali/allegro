// Claims about next/ext/standard/lib/types.alg: each is of one method or one computed member of a type.
// Run by next/ext/standard/types.test.ts on the modules as shipped built. It is no `.test.alg`: those are run
// by next/ext/ext.test.ts with a runner that has no platform modules to import.
// Written in Allegretto, as the module is: `typed` gives a value its type, and a method is applied to values.
capability output
import types
import value

int(n) => value.typed(n, types.Int)
text(t) => value.typed(t, types.String)
name_of(v) => value.type_of(v).name

// Every type has a name and its members: its methods and its computed members in one collection.
claim(types.Int.name == "Int" && types.Float.name == "Float" && types.String.name == "String")
claim(types.Bool.name == "Bool" && types.Object.name == "Object" && types.Array.name == "Array")
// Each holds exactly what it holds now: Array one computed member (`length`) and seven methods (`eq`, `shown`, `slice`, `concat`, `map`, `filter`, `reduce`); Object three methods (`eq`, `shown`, `keys`) and no computed member.
claim(count(types.Array.members) == 8 && types.Array.members.length.kind == `computed && types.Array.members.slice.kind == `method)
// An array shows what each item shows, in brackets; an empty one shows the brackets.
claim(types.Array.members.shown.f(value.typed([int(1), int(2)], types.Array)) == "[1, 2]" && types.Array.members.shown.f(value.typed([], types.Array)) == "[]")
claim(count(types.Object.members) == 3 && types.Object.members.keys.kind == `method)
// Two arrays are equal where they have as many items and each equals the one in its place.
claim(types.Array.members.eq.f(value.typed([int(1), int(2)], types.Array), value.typed([int(1), int(2)], types.Array)))
claim(!types.Array.members.eq.f(value.typed([int(1), int(2)], types.Array), value.typed([int(1)], types.Array)))
// Two objects are equal where they have the same names and each entry equals the entry of its name.
claim(types.Object.members.eq.f(value.typed({x: int(1), y: int(2)}, types.Object), value.typed({y: int(2), x: int(1)}, types.Object)))
claim(!types.Object.members.eq.f(value.typed({x: int(1)}, types.Object), value.typed({y: int(1)}, types.Object)))

// Int: a sign gives an Int, a comparison a Bool, and what it shows is a String.
claim(types.Int.members.add.f(int(2), int(3)) == 5 && name_of(types.Int.members.add.f(int(2), int(3))) == "Int")
claim(types.Int.members.lt.f(int(2), int(3)) && name_of(types.Int.members.lt.f(int(2), int(3))) == "Bool")
claim(types.Int.members.shown.f(int(42)) == "42" && name_of(types.Int.members.shown.f(int(42))) == "String")
// String: joined with a String, and shown as itself.
claim(types.String.members.concat.f(text("a"), text("b")) == "ab")
claim(types.String.members.shown.f(text("a")) == "a")
// String.add is the sign `+` on two texts: a String, and the same text as concat gives.
claim(types.String.members.add.f(text("a"), text("b")) == "ab" && name_of(types.String.members.add.f(text("a"), text("b"))) == "String")
// Bool.
claim(types.Bool.members.shown.f(types.truth(1 < 2)) == "true")
claim(!types.Bool.members.not.f(types.truth(1 < 2)))

// Array: its length is a computed member, an Int worked out from the value.
claim(types.Array.members.length.get(value.typed([7, 8, 9], types.Array)) == 3)
claim(name_of(types.Array.members.length.get(value.typed([], types.Array))) == "Int" && types.Array.members.length.get(value.typed([], types.Array)) == 0)
// Object: its keys are an Array of the names of its entries, in the order written.
xy_keys = types.Object.members.keys.f(value.typed({x: 1, y: 2}, types.Object))
claim(name_of(xy_keys) == "Array")
claim(count(xy_keys) == 2)
claim(xy_keys[0] == `x && xy_keys[1] == `y)
claim(count(types.Object.members.keys.f(value.typed({}, types.Object))) == 0)

// String: a text is bytes, and a position and a count count bytes. A text written here holds no brace: Allegretto does not read one.
// slice takes a start and an end: the end past the text is the end of the text, and an end before the start is empty.
claim(types.String.members.slice.f(text("hello world"), int(0), int(5)) == "hello" && name_of(types.String.members.slice.f(text("hello"), int(0), int(2))) == "String")
claim(types.String.members.slice.f(text("hello"), int(1), int(99)) == "ello" && types.String.members.slice.f(text("hello"), int(3), int(1)) == "")
// indexOf is the place of the first match, -1 where there is none, and 0 for the empty text.
claim(types.String.members.indexOf.f(text("hello"), text("ll")) == 2 && name_of(types.String.members.indexOf.f(text("hello"), text("ll"))) == "Int")
claim(types.String.members.indexOf.f(text("hello"), text("xyz")) == -1 && types.String.members.indexOf.f(text("hello"), text("")) == 0)
claim(types.String.members.indexOf.f(text("hello"), text("o")) == 4 && types.String.members.indexOf.f(text("hello"), text("hellos")) == -1)
// includes, startsWith, endsWith: a Bool.
claim(types.String.members.includes.f(text("hello world"), text("world")) && !types.String.members.includes.f(text("hello"), text("xyz")))
claim(name_of(types.String.members.includes.f(text("hello"), text("e"))) == "Bool")
claim(types.String.members.startsWith.f(text("hello"), text("hel")) && !types.String.members.startsWith.f(text("hello"), text("xyz")))
claim(!types.String.members.startsWith.f(text("he"), text("hello")) && name_of(types.String.members.startsWith.f(text("hello"), text("h"))) == "Bool")
claim(types.String.members.endsWith.f(text("hello"), text("llo")) && !types.String.members.endsWith.f(text("hello"), text("hel")))
claim(!types.String.members.endsWith.f(text("lo"), text("hello")) && types.String.members.endsWith.f(text("hello"), text("")))
// trim takes the white space of both ends, and only of the ends.
claim(types.String.members.trim.f(text("  hello  ")) == "hello" && types.String.members.trim.f(text("\t a b \n")) == "a b")
claim(types.String.members.trim.f(text("   ")) == "" && types.String.members.trim.f(text("")) == "" && types.String.members.trim.f(text("x")) == "x")
// replace takes every match, in order. Its count is left out here, so it is called as a program calls it: with its defaults filled in.
claim(types.called(types.String.members.replace.f, [text("aabbcc"), text("b"), text("x")]) == "aaxxcc" && name_of(types.called(types.String.members.replace.f, [text("ab"), text("b"), text("x")])) == "String")
claim(types.called(types.String.members.replace.f, [text("abab"), text("ab"), text("")]) == "" && types.called(types.String.members.replace.f, [text("abc"), text("z"), text("x")]) == "abc")
claim(types.called(types.String.members.replace.f, [text("a.b"), text("."), text("--")]) == "a--b")
// With a count, the first matches only; and slice without an end runs to the end.
claim(types.called(types.String.members.replace.f, [text("aabbcc"), text("b"), text("x"), int(1)]) == "aaxbcc" && types.called(types.String.members.slice.f, [text("hello"), int(2)]) == "llo")
// Case: the letters of ASCII, and no other byte.
claim(types.String.members.toUpperCase.f(text("hello, w0rld")) == "HELLO, W0RLD" && types.String.members.toLowerCase.f(text("HELLO, W0RLD")) == "hello, w0rld")
claim(types.String.members.toUpperCase.f(text("[@`az")) == "[@`AZ" && types.String.members.toLowerCase.f(text("[@AZ")) == "[@az")
// charAt: the byte at a place, and the empty text past the end.
claim(types.String.members.charAt.f(text("hello"), int(1)) == "e" && types.String.members.charAt.f(text("hello"), int(5)) == "" && types.String.members.charAt.f(text("hello"), int(0)) == "h")
// repeat.
claim(types.String.members.repeat.f(text("ab"), int(3)) == "ababab" && types.String.members.repeat.f(text("ab"), int(0)) == "")
// split: an Array of Strings, the text between the places the other holds; an end with nothing after it gives an empty piece.
abc = types.String.members.split.f(text("a,b,c"), text(","))
claim(name_of(abc) == "Array" && count(abc) == 3 && abc[0] == "a" && abc[1] == "b" && abc[2] == "c" && name_of(abc[0]) == "String")
claim(count(types.String.members.split.f(text("a,"), text(","))) == 2 && types.String.members.split.f(text("a,"), text(","))[1] == "")
claim(count(types.String.members.split.f(text(""), text(","))) == 1 && count(types.String.members.split.f(text("abc"), text(","))) == 1)
claim(types.String.members.split.f(text("a--b"), text("--"))[1] == "b")
// With a count, the first matches only; and slice without an end runs to the end.
claim(types.called(types.String.members.replace.f, [text("aabbcc"), text("b"), text("x"), int(1)]) == "aaxbcc" && types.called(types.String.members.slice.f, [text("hello"), int(2)]) == "llo")
// toCharCodes: an Array of Int, the bytes.
codes_abc = types.String.members.toCharCodes.f(text("ABC"))
claim(name_of(codes_abc) == "Array" && count(codes_abc) == 3 && codes_abc[0] == 65 && codes_abc[2] == 67 && name_of(codes_abc[1]) == "Int")
claim(count(types.String.members.toCharCodes.f(text(""))) == 0)

// toString of Int, Float and Bool: the text each shows.
claim(types.Int.members.toString.f(int(42)) == "42" && name_of(types.Int.members.toString.f(int(42))) == "String" && types.Int.members.toString.f(int(-7)) == "-7")
claim(types.Float.members.toString.f(value.typed(3.14, types.Float)) == "3.14" && name_of(types.Float.members.toString.f(value.typed(3.14, types.Float))) == "String")
claim(types.Float.members.toString.f(value.typed(4.0, types.Float)) == "4")
claim(types.Bool.members.toString.f(types.truth(1 < 2)) == "true" && types.Bool.members.toString.f(types.truth(2 < 1)) == "false" && name_of(types.Bool.members.toString.f(types.truth(1 < 2))) == "String")

output.write("held")
