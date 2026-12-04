// A field of a value by its name, `error`, a text with parts in braces,
// and `none`.
capability output
import standard
shout(b) => if b then "yes" else "no"
n = 6
output.write((type of n).name)
failed = error "no such thing"
output.write(error of failed)
output.write((type of failed).name)
output.write(shout(error of n == none))
output.write((type of none).name)
name = "world"
output.write("hello {name}")
output.write("{n} times {n + 1} is {n * (n + 1)}")
output.write("a brace \{ and {1 < 2}, and none is { none }")
output.write((type of "{n}").name)
// expect: Int
// expect: no such thing
// expect: Error
// expect: yes
// expect: None
// expect: hello world
// expect: 6 times 7 is 42
// expect: a brace { and true, and none is none
// expect: String
