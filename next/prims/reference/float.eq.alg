// float.eq: true where two binary64 floats are equal as numbers: zero equals
// negative zero, and what is not a number equals nothing.
import floats
export definition(a, b) => floats.equal(a, b)
