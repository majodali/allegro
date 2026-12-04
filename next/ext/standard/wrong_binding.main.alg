// A value bound beside a type it is not of: the claim that it conforms fails.
capability output
import standard
label: standard.Int = "three"
output.write(label)
// refuted: a claim that is not true
