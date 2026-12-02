// float.ge: true where the first binary64 float is greater than or equal to
// the second; false where either is not a number. a is at least b where b is
// at most a.
import floats
export definition(a, b) => floats.at_most(b, a)
