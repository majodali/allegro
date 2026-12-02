// float.le: true where the first binary64 float is less than or equal to the
// second; false where either is not a number.
import floats
export definition(a, b) => floats.at_most(a, b)
