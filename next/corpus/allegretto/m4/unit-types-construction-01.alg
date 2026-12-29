// Cases of src/test/types-construction.ts, each restated as a program that prints the value the case holds:
// a text of the standard language, read by the engine in the usual configuration
// (next/ext/standard/configuration.ts). Each case named is a case of milestone 4.
// language: standard
// realises: test:types-construction:structural type: ~Type in annotation
// realises: test:types-construction:when: literal match — hit
// realises: test:types-construction:when: literal match — miss
// realises: test:types-construction:when: literal string match
// realises: test:types-construction:when: wildcard always matches
// realises: test:types-construction:when: binding captures value
// realises: test:types-construction:when: multi-case literal
// realises: test:types-construction:when: negative literal
// realises: test:types-construction:when: typed mode preserves types
// realises: test:types-construction:when: true/false literal match
// realises: test:types-construction:of: type of typed int
// realises: test:types-construction:of: type of typed string
// realises: test:types-construction:when: struct destruct — extract fields
// realises: test:types-construction:none: literal has None type
// realises: test:types-construction:none: formatValue
// realises: test:types-construction:error: does not propagate through if condition
// realises: test:types-construction:error: error of non-error returns none
// realises: test:types-construction:error: error of error returns the error value
// realises: test:types-construction:error: type of returns Error type context
// realises: test:types-construction:error: when/is can inspect error
// realises: test:types-construction:instanceof: int is Int
// realises: test:types-construction:instanceof: string is String
// realises: test:types-construction:instanceof: int is not String
// realises: test:types-construction:instanceof: bool is Bool
// realises: test:types-construction:instanceof: object is Object
// realises: test:types-construction:instanceof: Any matches everything
// realises: test:types-construction:instanceof: none is None
// realises: test:types-construction:instanceof: in if condition
// realises: test:types-construction:subtypeof: Type subtypeof Type
// realises: test:types-construction:subtypeof: Int not subtypeof String
// end: completed
// -- types-construction:structural type: ~Type in annotation

f(x: ~Int) => x
zz140 = f(42)
print(zz140)
// expect: 42

// -- types-construction:when: literal match — hit

zz144 = when 42 is 42 then 1 else 0
print(zz144)
// expect: 1

// -- types-construction:when: literal match — miss

zz145 = when 42 is 99 then 1 else 0
print(zz145)
// expect: 0

// -- types-construction:when: literal string match

zz146 = when "hello" is "hello" then 1 else 0
print(zz146)
// expect: 1

// -- types-construction:when: wildcard always matches

zz147 = when 42 is _ then 99 else 0
print(zz147)
// expect: 99

// -- types-construction:when: binding captures value

zz148 = when 42 is y then y + 1 else 0
print(zz148)
// expect: 43

// -- types-construction:when: multi-case literal


v = 2
zz151 = when v
  is 1 then 10
  is 2 then 20
  is 3 then 30
print(zz151)
// expect: 20

// -- types-construction:when: negative literal

zz154 = when 0 - 5 is -5 then 1 else 0
print(zz154)
// expect: 1

// -- types-construction:when: typed mode preserves types

zz155 = when 42 is _ then 99 else 0
print(zz155)
// expect: 99

// -- types-construction:when: true/false literal match

zz156 = when true is true then 1 else 0
print(zz156)
// expect: 1

// -- types-construction:of: type of typed int

zz157 = type of 42
print(zz157)
// expect: Int

// -- types-construction:of: type of typed string

zz158 = type of "hello"
print(zz158)
// expect: String

// -- types-construction:when: struct destruct — extract fields

p = {x: 10, y: 20}
zz160 = when p is {x, y} then x + y else 0
print(zz160)
// expect: 30

// -- types-construction:none: literal has None type

zz164 = none
print(zz164)
// expect: none

// -- types-construction:none: formatValue

zz165 = none
print(zz165)
// expect: none

// -- types-construction:error: does not propagate through if condition

zz166 = if true then 42 else error "bad"
print(zz166)
// expect: 42

// -- types-construction:error: error of non-error returns none

zz167 = error of 42
print(zz167)
// expect: none

// -- types-construction:error: error of error returns the error value

zz168 = error of (error "bad")
print(zz168)
// expect: bad

// -- types-construction:error: type of returns Error type context

zz169 = type of (error "bad")
print(zz169)
// expect: Error

// -- types-construction:error: when/is can inspect error


result = error "bad"
e = error of result
zz170 = when e
  is none then "ok"
  is msg then "error: " + msg
print(zz170)
// expect: error: bad

// -- types-construction:instanceof: int is Int

zz171 = 42 instanceof Int
print(zz171)
// expect: true

// -- types-construction:instanceof: string is String

zz172 = "hello" instanceof String
print(zz172)
// expect: true

// -- types-construction:instanceof: int is not String

zz173 = 42 instanceof String
print(zz173)
// expect: false

// -- types-construction:instanceof: bool is Bool

zz174 = true instanceof Bool
print(zz174)
// expect: true

// -- types-construction:instanceof: object is Object

zz175 = {x: 1} instanceof Object
print(zz175)
// expect: true

// -- types-construction:instanceof: Any matches everything

zz176 = 42 instanceof Any
print(zz176)
// expect: true

// -- types-construction:instanceof: none is None

zz177 = none instanceof None
print(zz177)
// expect: true

// -- types-construction:instanceof: in if condition

zz178 = if 42 instanceof Int then "yes" else "no"
print(zz178)
// expect: yes

// -- types-construction:subtypeof: Type subtypeof Type

zz179 = Type subtypeof Type
print(zz179)
// expect: true

// -- types-construction:subtypeof: Int not subtypeof String

zz180 = Int subtypeof String
print(zz180)
// expect: false
