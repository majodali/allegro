# The members of the six types in the present tree: a census

> **Status: for review** — written 2026-12-04 by the worker of chunk
> D1 (the census of the six types' members) of the fourth
> harness-decided trial, `docs/plans/harness-decided-trials.md` §12.
> No source changed. Nothing here is built.
>
> **Reader**: the review session, then the worker of each pull request
> of D2 (the members, a program at a time). Assumed known: §12 of the
> plan, `docs/records/book-pass/m4-types-slice.md` with its rulings
> (§8), `docs/records/book-pass/m4-types-surface.md` §10, and the
> header of `next/ext/standard/lib/types.alg`.
>
> **What it rests on**: `src/types-std.ts`, `src/primitives.ts`,
> `lib/*.alg`, the suite under `src/test/`, and the programs under
> `tests/`, read on 2026-12-04 at the head of `main`. Behaviour was
> checked by running single programs with `npx tsx src/index.ts`.
> Neither the suite nor the score was run.

## 1. Outcome

The present tree has 77 named members on the six types, one rule for
the entries of an object, and six rules for what a value shows. The
five programs of the score hold 37 of the 77, the entries rule and 4
of the 6 rules. The first four programs need 29 members, 9 of which
`next/ext/standard/lib/types.alg` already has. D2 builds 20.

| Held by | Members |
|---|---|
| a pin or test the suite runs | 48 |
| a pin the suite does not run (`tests/stdlib.alg`) | 4 |
| nothing | 25 |

Key to the three counts: 48, 4 and 25 sum to the 77 members of the present tree, by what holds them anywhere in the suite. 37 of the 77 are those the five programs call in the present tree. 29 are those the first four programs need in the new tree's names (`Bool.not` replaces the primitive `!`, and `Array.get` and `Object.get` fall away); 9 of the 29 are built and 20 are not. Members held through a library (`lib/units.alg`, `lib/grammar-analyzer.alg`) count as held and are marked.

Five things the review session should know before it reads on.

- The present tree names members the new one does not, and the new
  one names members the present tree lacks (§7). Two pins need a name
  the new `types.alg` lacks: `+` on two texts is `String.add`
  (§6, `tests/types.alg:19`).
- `tests/objects.alg:46` (`person["name"]`) cannot be held inside the
  boundary: `at` of `next/ext/standard/lib/standard.alg` refuses what
  is not an array (§8, question 1).
- The suite pins `1 == 1.0` as true (`src/test/equality-laws.ts:180,181,183`; the test is titled at line 179).
  The ruling of the slice record makes it false. None of the five
  programs pins it.
- `neq`, `and` and `or` are never called by the sign they would stand
  for. `!=` is the negation of the equality protocol. `!`, `&&` and
  `||` are primitives (§4.4).
- `tests/stdlib.alg` is not run by the suite
  (`docs/plans/rebuild-acceptance.md`, the paragraph on the two programs the suite does not run).
  Its pins hold nothing until it is run.

## 2. How the census was made

A member is what a value of the type answers to when it is read with
a dot, or by a sign, in the present tree.

- **Where the members are.** `buildType` builds each type from a table
  of methods: `intMethods`, `floatMethods`, `stringMethods`,
  `boolMethods`, `objectMethods` (`src/types-std.ts`, lines 2629,
  2832, 2712, 2873 and 3184) and `arrayMethods` (line 3112, built as a
  generic type at line 4117). Values of `Array[T]` have the same members.
- **Kinds.** `getterNames` (line 1866) makes a member named `length`
  a getter, which is read with no call. That is the computed member of
  the new tree. Every other table entry is a method. An object also
  answers to its own entries, through the fallback
  `Object.__getMember` (line 3471); that is the field of the new tree.
- **Signs.** A sign calls the method of the type of its first operand
  (`PRIM_TO_METHOD`, `src/types-std.ts` line 3550): `add`, `sub`,
  `mul`, `div`, `mod`, `lt`, `gt`, `lte`, `gte`. `==` and `!=` go
  through the equality protocol (line 2189).
- **What is a pin and what is a test.** A pin is a `// expect:` line of
  a program under `tests/`. A test is a `test(...)` of `src/test/`.
  A program is run by the suite where `fileTest` names it
  (`src/test/types-core.ts` lines 442 to 447, `language.ts` lines 639
  and 647, `proofs.ts` lines 326, 413, 773 and 774).
- **The score's programs.** `L` is `tests/logical.alg`, `T` is
  `tests/types.alg`, `O` is `tests/objects.alg`, `D` is
  `tests/dot-access.alg`, `A` is `tests/arrays.alg`. A line number
  after a program names the line of the call. The pin follows on the
  next line, or on the same one.
- **Paths.** `TC` is `src/test/types-core.ts`, `TB` is
  `src/test/types-battery.ts`, `EL` is `src/test/equality-laws.ts`,
  `G2L` is `src/test/grammar2-language.ts`, `G2E` is
  `src/test/grammar2-engine.ts`, `LG` is `src/test/language.ts`, `PR`
  is `src/test/proofs.ts`.
- **A limit.** A member is held when the search found a pin or test
  that calls it, directly or through a library the program imports. A
  member found by nothing is marked held by nothing. A call that
  reaches a member only inside a library is marked so. Anything a
  search by name cannot see (a member read through a variable the test
  builds at run time) may have been missed.

## 3. Counts

| Type | Methods | Computed | Field | Named members | Held by a run pin or test | Held by an unrun pin | Held by nothing | Held by the five |
|---|---|---|---|---|---|---|---|---|
| `Int` | 14 | 0 | 0 | 14 | 12 | 0 | 2 | 8 |
| `Float` | 25 | 0 | 0 | 25 | 8 | 4 | 13 | 3 |
| `String` | 17 | 1 | 0 | 18 | 16 | 0 | 2 | 16 |
| `Bool` | 6 | 0 | 0 | 6 | 2 | 0 | 4 | 1 |
| `Array` | 7 | 1 | 0 | 8 | 7 | 0 | 1 | 7 |
| `Object` | 6 | 0 | 1 rule | 6 | 3 | 0 | 3 | 2 |
| Total | 75 | 2 | 1 rule | 77 | 48 | 4 | 25 | 37 |

The field of an `Object` is a rule and not a named member: any entry
of the object is read by its name. It is held by `O` and `A`, and is
in no count above.

By kind, the present tree has 75 methods, 2 computed members
(`String.length`, `Array.length`) and 1 field rule. It has no member
named `shown`. What a value shows is `formatValue`
(`src/primitives.ts`, line 89), which §5 lists as six rules.

The score's five programs pin 96 lines: `L` 19, `T` 12, `O` 10, `D` 23,
`A` 32.

## 4. The members

Each row says: the name in the present tree, its kind, what it takes
and gives, what holds it, and which of the five programs pin it. A
dash in the last column means none of the five. "Held by nothing" is
said in the fourth column.

### 4.1 `Int`

| Member | Kind | Takes, gives | Held by | Five |
|---|---|---|---|---|
| `add` | method; sign `+` | `Int`, `Int` to `Int` | `TC:45`; `T:10`; `O:17`; `A:42,102,122` | T O A |
| `sub` | method; sign `-` | `Int`, `Int` to `Int` | `TC:53`; `tests/functions.alg:31` (run by `TC:447`) | none |
| `mul` | method; sign `*` | `Int`, `Int` to `Int` | `TC:59`; `T:10`; `O:17`; `A:26,59,106` | T O A |
| `div` | method; sign `/` | `Int`, `Int` to `Int`, cut toward zero; a zero divisor refuses with `Int.div: division by zero` | theorem lines only: `tests/proofs-combinators-demo.alg:18,19,28` (`PR:326`), `tests/proofs-tactics-demo.alg:21,22` (`PR:413`); the refusal is held by nothing | none |
| `mod` | method; sign `%` | `Int`, `Int` to `Int`; a zero divisor refuses | `A:88` | A |
| `eq` | method; sign `==`, called by the equality protocol for two values of one type | `Int`, `Int` to `Bool` | `T:45`; `A:70,82,98`; `TC:144`; `tests/functions.alg:31` | T A |
| `neq` | method; no sign calls it, `!=` is derived | `Int`, `Int` to `Bool` | held by nothing | none |
| `lt` | method; sign `<` | `Int`, `Int` to `Bool` | `TC:65`; `T:42`; `L:27,30,33,48`; `A:154` | L T A |
| `gt` | method; sign `>` | `Int`, `Int` to `Bool` | `L:27,30,33,44,48`; `A:35,47` | L A |
| `lte` | method; sign `<=` | `Int`, `Int` to `Bool` | `tests/functions.alg:36`; `tests/invariant-demo.alg:18` (`LG:639`) | none |
| `gte` | method; sign `>=` | `Int`, `Int` to `Bool` | `A:126,154` | A |
| `toString` | method | `Int` to `String` | `D:22`; `TC:78`; `G2L:716`; `tests/fn-type-demo.alg:25` (`LG:647`) | D |
| `abs` | method | `Int` to `Int` | held by nothing. `math.abs` of `lib/math.alg` is a function of its own and does not call it | none |
| `toFloat` | method | `Int` to `Float` | inside `lib/units.alg:187`: `tests/units-core.alg:7,38` (`PR:773`) | none |

`Int` arithmetic goes through a JavaScript number, so a result past
2^53 loses precision. No pin reaches it.

### 4.2 `Float`

| Member | Kind | Takes, gives | Held by | Five |
|---|---|---|---|---|
| `add` | method; sign `+` | `Float`, `Float` to `Float` | `TC:203`; `T:28`; `tests/units-core.alg:14`, also inside `lib/units.alg` (`q_add`) | T |
| `sub` | method; sign `-` | `Float`, `Float` to `Float` | `tests/units-core.alg:16`, only inside `lib/units.alg` (`q_sub`, `self.mag - ...`); no direct hold | none |
| `mul` | method; sign `*` | `Float`, `Float` to `Float` | `TC:210`; `tests/units-core.alg:18`, also inside `lib/units.alg` (`q_mul`, `self.mag * o.mag`) | none |
| `div` | method; sign `/` | `Float`, `Float` to `Float`; a zero divisor refuses with `Float.div: division by zero` | `TC:216`; `T:31`; `tests/units-core.alg:10`, also inside `lib/units.alg` (`q_div`) | T |
| `mod` | method; sign `%` | `Float`, `Float` to `Float`; a zero divisor refuses | held by nothing | none |
| `eq` | method; called by `==` for two floats | `Float`, `Float` to `Bool` | `EL:180,181,182` (assertions on `1 == 1.0`, `1.0 == 1`, `2 == 1.0`: after the coercion the two floats meet in `Float.eq`; the title is line 179); `tests/units-core.alg:33`, also inside `lib/units.alg` (`q_eq`) | none |
| `neq` | method; no sign calls it | `Float`, `Float` to `Bool` | held by nothing | none |
| `lt` | method; sign `<` | `Float`, `Float` to `Bool` | held by nothing | none |
| `gt` | method; sign `>` | `Float`, `Float` to `Bool` | `TC:222`; `tests/units-core.alg:32`, also inside `lib/units.alg` (`q_gt`) | none |
| `lte` | method; sign `<=` | `Float`, `Float` to `Bool` | held by nothing | none |
| `gte` | method; sign `>=` | `Float`, `Float` to `Bool` | held by nothing | none |
| `toString` | method | `Float` to `String` | `D:26`; `TC:228`; `G2L:721` | D |
| `sqrt` | method | `Float` to `Float` | `tests/stdlib.alg:6` through `math.sqrt`; not run | none |
| `pow` | method | `Float`, `Float` to `Float` | `tests/units-core.alg:38` (`s.pow(2)`), only inside `lib/units.alg` (`u_pow`); `tests/stdlib.alg:7` not run | none |
| `abs` | method | `Float` to `Float` | held by nothing | none |
| `floor` | method | `Float` to `Int` | `tests/stdlib.alg:9` through `math.floor`; not run | none |
| `ceil` | method | `Float` to `Int` | `tests/stdlib.alg:10`; not run | none |
| `round` | method | `Float` to `Int` (half up) | `tests/stdlib.alg:11`; not run | none |
| `sin`, `cos`, `tan` | methods | `Float` to `Float` | held by nothing | none |
| `log`, `log2`, `log10`, `exp` | methods | `Float` to `Float` | held by nothing | none |

The table lists 25 members: 18 rows of one, then 3 and 4 in the last two.
`1.5 + 2.5` shows as `4`: the shown text of a float is the shortest
text of the number, with no `.0` (`T:28`, pin `4`).

### 4.3 `String`

A text is read as UTF-16 code units in the present tree. Every
position and length below counts them. All pins are ASCII.

| Member | Kind | Takes, gives | Held by | Five |
|---|---|---|---|---|
| `add` | method; sign `+` | `String`, `String` to `String`. Handed a non-text it reads the bits as text and checks nothing: `"a" + 1` prints `a` and raw bytes | `TC:130`; `T:19`; `D:36`; `tests/functions.alg:41` | T D |
| `eq` | method; sign `==` | `String`, `String` to `Bool` | `L:59,60,63,66,69`; `EL:90` (`"a" == 1` is false) | L |
| `neq` | method; no sign calls it | `String`, `String` to `Bool` | held by nothing. `L:60` uses `!=`, which the protocol derives | none |
| `length` | computed member | to `Int` | `D:5,8`; `TC:71`; `G2L:706`; `TB:818` (`~Sized` needs a member named `length`) | D |
| `slice` | method | `start`, optional `end` to `String` | `D:12`; `TC:84`; `G2L:711` | D |
| `indexOf` | method | `String` to `Int`, `-1` where absent | `D:15,18`; `TC:90`; `G2L:731` | D |
| `trim` | method | to `String` | `D:40`; `TC:96` | D |
| `startsWith` | method | `String` to `Bool` | `D:44,50`; `TC:102` | D |
| `endsWith` | method | `String` to `Bool` | `D:47` | D |
| `includes` | method | `String` to `Bool` | `D:54,57` | D |
| `split` | method | `String` to an `Array` of `String` | `D:84`; `TC:108`; `G2L:736,741` | D |
| `replace` | method | `search`, `replacement`, optional `count` to `String`; no count replaces all | `D:61,65`; `TC:113` | D |
| `toUpperCase` | method | to `String` | `D:69`; `TC:119` | D |
| `toLowerCase` | method | to `String` | `D:72` | D |
| `charAt` | method | `Int` to `String`; out of range gives `""` | `D:76`; the empty result is held by nothing | D |
| `repeat` | method | `Int` to `String`; a negative count refuses | `D:80`; the refusal is held by nothing | D |
| `toCharCodes` | method | to an `Array` of `Int` | `D:89`; `TC:125` | D |
| `toString` | method | to the same text | held by nothing | none |

### 4.4 `Bool`

| Member | Kind | Takes, gives | Held by | Five |
|---|---|---|---|---|
| `and` | method | `Bool`, `Bool` to `Bool` | held by nothing. `and` is a reserved word, so `x.and(y)` does not parse; `&&` is the primitive `typed_and` (`src/primitives.ts:2308`) | none |
| `or` | method | `Bool`, `Bool` to `Bool` | held by nothing. As `and`; `||` is `typed_or` (line 2417) | none |
| `not` | method | `Bool` to `Bool` | no pin calls it. `true.not()` runs and gives `false`. `!` is the primitive `typed_not` (line 2450); `L:20,23,44` and `T:48` are held by that. In the new tree `!` is this method, so L and T need it (`L:20,23,44`, `T:48`) | none |
| `eq` | method; sign `==` | `Bool`, `Bool` to `Bool` | `EL:90` (`true == true`, `true == 1`) | none |
| `neq` | method; no sign calls it | `Bool`, `Bool` to `Bool` | held by nothing | none |
| `toString` | method | `Bool` to `String` | `D:30`; `TC:248`; `G2L:726`; `EL:122` | D |

### 4.5 `Array`

| Member | Kind | Takes, gives | Held by | Five |
|---|---|---|---|---|
| `length` | computed member | to `Int` | `A:6,11,22,36,50,70`; `D:85,90`; `O:42`; `TC:268`; `TB:72,83,90,129` | D O A |
| `get` | method; the call of `a[i]` | `Int` to the element; an index out of range refuses with `Array.get: index N out of bounds` | `A:15,18,27`; `TC:274`; `G2L:741,755`; the refusal is held by nothing | A |
| `concat` | method | `Array` to `Array` | `A:72,85`; `G2L:800` | A |
| `slice` | method | `start`, optional `end` to `Array` | `A:22,72,85,86,100`; `TC:285` | A |
| `map` | method | a function to an `Array` of its answers | `A:26,47,60,116`; `TC:411`; `G2L:765` | A |
| `filter` | method | a function to an `Array` | `A:35,47,126`; `TC:417`; `G2L:805` | A |
| `reduce` | method | a function and a first value to one value | `A:42,122`; `TC:423` | A |
| `toString` | method | to `[Array(n)]` as untyped bits, which print as `Bits(...)` | held by nothing | none |

An array has no `eq`. `==` on two arrays is the kernel structural
equals (`EL:28,122`).

### 4.6 `Object`

| Member | Kind | Takes, gives | Held by | Five |
|---|---|---|---|---|
| entries | field: an entry of the object, read by its name (`o.x`) | to the entry's value | `O:9,11,18,20,25,27,32,37`; `A:116,122,126`; `TC:304,316,339`; `G2L:775,810` | O A |
| `keys` | method | to an `Array` of the names, in the order written; the names carry no type | `O:41`; `TC:321`; `lib/grammar-analyzer.alg:40,54` (`G2E:400`) | O |
| `values` | method | to an `Array` of the values | held by nothing | none |
| `get` | method; the call of `o["name"]` | `String` to the value; a missing name refuses | `O:46`; `TC:310`; `lib/grammar-analyzer.alg:54,96` | O |
| `has` | method | `String` to `Bool` | `lib/grammar-analyzer.alg:42,94` (`G2E:400,441`) | none |
| `tryGet` | method | `String` to the value, or `none` | held by nothing | none |
| `toString` | method | to `{Object(n)}` as untyped bits | held by nothing | none |

In the present tree a method is found before an entry: `{keys: 1}.keys`
reads the method. The ruling for the new `member` is the reverse
order (field, computed member, method). No pin has an entry named as
a method.

## 5. What each type shows

`print` writes what `formatValue` gives (`src/primitives.ts:89`). The
new tree calls that the type's method `shown`.

| Type | What the present tree prints | Pinned by | Five |
|---|---|---|---|
| `Int` | the signed 64-bit number in decimal | `TC:156`; `T:6,10`; `O:9`; `D:5`; `A:11` | T O D A |
| `Float` | the text of the number, so `4`, `3.5`, `3.14` | `TC:196,203,216`; `T:24,28,31` | T |
| `String` | the text itself | `TC:151`; `L:50,53`; `T:15,19`; `O:25`; `D:12` | L T O D A |
| `Bool` | `true` or `false` | `TC:235,242`; `L:5` to `69`; `T:35,38,42,45,48`; `D:44` to `58` | L T D |
| `Array` | `[a, b]`, each element as it shows, at most 10 and then `...` | `TC:255,262,285`; `tests/stdlib.alg:34` not run. The cut at 10 is held by nothing | none |
| `Object` | `{k: v, ...}`, at most 5 entries and then `...` | `src/boundary-tests.ts:1706` (`{x: 1, y: 2}`). The cut at 5 is held by nothing | none |

## 6. What each of the first four programs needs

The names are the new tree's: a sign calls the method of the type of
its first operand, `!=` is the method `not` applied to the answer of
`eq`, and `!` is `not`. A member marked **in** is already in
`next/ext/standard/lib/types.alg`; one marked **build** is not.

**`tests/logical.alg`** (19 pins, 19 held at the start). Needs 6:
`Bool.shown` in, `Bool.not` in (`L:20,23,44`), `Int.gt` in, `Int.lt`
in, `String.eq` in (`L:59`), `String.shown` in. `&&` and `||` are
`both` and `either` of `standard.alg`, with no member of a type.
Nothing to build.

**`tests/types.alg`** (12 pins, 3 held). Needs 12: `Int.shown` in,
`Int.add` in, `Int.mul` in, `Int.lt` in, `Int.eq` in, `Bool.not` in (for
`3 != 4`), `Bool.shown` in, `String.shown` in, `Float.shown` in,
`Float.add` in, `Float.div` in, and **build** `String.add`
(`T:19`, `"hello" + " " + "world"`, which is the first pin that fails).

**`tests/objects.alg`** (10 pins, 8 held). Needs `Int.add` in,
`Int.mul` in, `Int.shown` in, `String.shown` in, the field read of
`member` in, and **build** `Object.keys` (`O:41`) and `Array.length`
(`O:42`). The last pin, `person["name"]` (`O:46`), is parked (§8,
question 1).

**`tests/dot-access.alg`** (23 pins, 0 held). Needs, to **build**: the
computed member `String.length` (`D:5,8`) and the methods
`String.slice`, `String.indexOf`, `String.trim`, `String.startsWith`,
`String.endsWith`, `String.includes`, `String.replace`,
`String.toUpperCase`, `String.toLowerCase`, `String.charAt`,
`String.repeat`, `String.split`, `String.toCharCodes` (14 members of
`String`); `Int.toString`, `Float.toString`, `Bool.toString`;
`String.add` (`D:36`) and `Array.length` (`D:85,90`) if the programs
before it did not. `Int.shown`, `String.shown` and `Bool.shown` are in.
`split` and `toCharCodes` give typed arrays, so `Array.length` needs
the array to carry its type.

Together the first four need 29 members: `Int` 6 (`add`, `mul`, `eq`,
`lt`, `gt`, `toString`), `Float` 3 (`add`, `div`, `toString`),
`String` 16, `Bool` 2 (`not`, `toString`), `Array` 1 (`length`),
`Object` 1 (`keys`). The new tree has 9: `Int` `add`, `mul`, `eq`,
`lt`, `gt`; `Float` `add`, `div`; `String` `eq`; `Bool` `not`. D2
builds 20: `String.add` and the 14 above, `Int.toString`,
`Float.toString`, `Bool.toString`, `Array.length` and `Object.keys`.

`tests/arrays.alg` (the fifth, 32 pins) needs `Array.length`,
`Array.slice`, `Array.concat`, `Array.map`, `Array.filter` and
`Array.reduce`, the `Int` members `add`, `mul`, `mod`, `eq`, `lt`,
`gt` and `gte`, the entries of an object, and the forms of chunk
N2c (matching) and N2d (the forms that add a rule): `when`, `of`,
`error` and the word `and`.

## 7. Names that differ from the new tree

The new `types.alg` and `standard.alg` chose some names that the
present tree does not use. A D2 worker takes the new tree's name.

| The present tree | The new tree |
|---|---|
| `lte`, `gte` | `le`, `ge` (`sign_name` of `standard.alg`) |
| `neq` | none; `!=` is `not` applied to `eq` |
| no `neg`; `-x` is `0 - x` on untyped bits and gives nonsense for a float (`-2.5` held in a variable prints `-4612811918334230528`) | `neg` on `Int` and `Float`, already built; no pin of the present suite holds it |
| `String.add` for `+`; no `concat` | `String.concat` for `++`, built; `add` for `+` is **not** built |
| `Bool.and`, `Bool.or` | none; `both` and `either` |
| no member `shown` | `shown` on each type |
| `Array.get`, `Object.get` for `a[i]`, `o[k]` | `at` of `standard.alg`, which reads an array only |
| `==` after a coercion: `1 == 1.0` is true | `==` between two types is false |

## 8. Parked questions

Each is a question the rulings do not answer. None is decided here.

1. **`person["name"]` on an object.** `tests/objects.alg:46` and the
   test `TC:310` need `o[k]` on an object. `at` in
   `next/ext/standard/lib/standard.alg` reads arrays only and refuses
   the rest. The file is outside the trial's boundary. It would need
   `at` to ask the type of the value for a method (for example `get`),
   or to accept an object. Who changes `at`, and how, is open.
2. **Optional arguments.** `String.slice(start)` and
   `slice(start, end)`, `replace(search, with)` and
   `replace(search, with, count)` (`D:61,65`), `Array.slice` with one
   or two arguments (`A:72,22`). The census does not know whether the
   new kernel applies a function to fewer arguments than it names.
3. **`toString` and `shown`.** The present tree has both. `toString`
   of `Int`, `Float` and `Bool` is pinned by `D:22,26,30` and gives the
   same text `print` shows. Whether `toString` is a method that applies
   `shown` is not ruled. `toString` of `String`, `Array` and `Object`
   is held by nothing.
4. **The unit of a text.** The present `length`, `slice`, `indexOf`,
   `charAt` and `toCharCodes` count UTF-16 code units; `toUpperCase`
   and `toLowerCase` follow Unicode. A text of the new tree is bytes.
   Every pin is ASCII, so the pins do not say.
5. **`1 == 1.0`.** `EL:180` (`1 == 1.0`), `EL:181` (`1.0 == 1`) and `EL:183` (`1 != 1.0` is false) pin it as true; `EL:182` pins `2 == 1.0` as false and `EL:184` pins `1 != 2.0` as true; the test is titled at line 179. It is true through the kernel
   `Int` to `Float` coercion. The ruling (§8, ask 6 of the slice
   record) makes it false in this trial. The score does not pin it,
   and the census lists the pin so no D2 worker takes it from the
   suite.
6. **The cuts in what an array and an object show.** The present
   `shown` of an array stops at 10 elements and an object's at 5
   entries and ends in `...`. Nothing pins either. Whether the new
   `shown` carries them is open.
7. **Division by zero and the range of `Int`.** `Int.div`, `Int.mod`,
   `Float.div` and `Float.mod` refuse a zero divisor.
   No typed test holds the refusal or its wording
   (`src/test/base.ts:198,202` run bare Allegretto). `Int` loses
   precision past 2^53. The census leaves both to the review session.
8. **Mixed `Int` and `Float`, and `String` with a non-text.** The
   present tree adds the bits (`1 + 1.5`) or reads them as text
   (`"a" + 1`) and refuses nothing. The ruling makes them refuse. No
   pin of the present suite holds the old behaviour.
9. **The order of method and field on an object.** The present tree
   reads a method before an entry. The ruling reads an entry first.
   No pin crosses the two. It is noted so no D2 worker copies the
   present order.
10. **Types made with `Type.define`.** The members here are those of
    the six types. A type a program defines has no `length` computed
    member unless it names one. `TB:818` shows that the loose check
    `~Sized` reads `length` of a `String` by name, and
    `tests/interfaces.alg:10` reads `toString` of `Int` and `String`
    by name. Interfaces are outside the slice.

## 9. What the census leaves out

- The members of the types themselves, not of their values:
  `Type.define`, `Interface.define`, `Int.distinct`, the constructor
  call `Float(x)` that `lib/math.alg` uses, `Array[T]` and
  `Array.params`. The slice record keeps constructors and interfaces
  with the review session.
- `None`, `Error`, `Function` and the other types of `src/types-std.ts`.
- What is not a member: the signs `&&`, `||` and `!` as primitives, and
  the forms `if`, `when`, `of`, `error`, `instanceof`.
- Behaviour of the six types that the suite pins through a form of
  another chunk, such as `when` over `arr.length` (`A:134`).

## 10. Asks

No asks. Question 1 of §8 needs a ruling before the pull request of
D2 for `tests/objects.alg` can hold all 10 of its pins.

## 11. Terms introduced

- **held by nothing**: a member the present tree has and no pin of a
  program under `tests/` and no test of `src/test/` calls; by rule 22
  of `docs/plans/harness-decided-trials.md` §12 it is listed and left.
