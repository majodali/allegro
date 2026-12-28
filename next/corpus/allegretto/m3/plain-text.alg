// A text with no interpolation is unchanged.
// Allegretto has no interpolation, so the text
// is the text written.
// realises: test:types-battery:interpolation: no interpolation is unchanged
capability output
output.write("plain string")
// expect: plain string
// end: completed
