// A function with types that gives what is not of the type it states: the claim on exit fails.
capability output
import standard
name(n: standard.Int): standard.String => n
output.write(name(1))
// refuted: a claim that is not true
