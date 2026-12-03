// A module beside a text is read as the text is.
capability output
import helper
output.write(helper.doubled("ab"))
output.write(int.text(helper.doubled(4)))
// expect: abab
// expect: 8
