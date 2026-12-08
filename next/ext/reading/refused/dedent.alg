// A block's second line set further in than its first.
capability output
f(x) =>
  y = x + 1
    y * 2
output.write(int.text(f(1)))
