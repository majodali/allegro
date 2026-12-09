# What is known, asked in one place — a proposal

Whose: the kernel stream (lane R). Opened 2026-12-09. A proposal;
nothing of it is built. It follows
`docs/records/book-pass/conforming-type.md` §13.3 and §17: the
three things taken at one time, of which this record designs the
first, and the place the other two will ask through. What it says
of the kernel was read in `next/kernel/machine.ts` on 2026-12-09.

## 1. The outcome wanted

The specializer asks what is known in one place. Today that place
answers by looking a fact up. A rule can be added there, one at a
time, and each rule is small, listed, and told in the trace. The
first rule added answers what a call of a specialized instance
gives back.

With it, the recursive program of the measure (`counted`) stops
checking the types of its parameters on every turn.

## 2. Ruled before this record

- The maintainer, 2026-12-09: inference is built in steps, behind
  one narrow place, in host code first; nothing general is built
  in host code. ("I agree with the incremental encapsulated
  inference approach - go ahead and design it.")
- The same day: the three things are taken at one time and start
  now. What an instance gives back; when a call is unfolded where
  it is written; whether a function is specialized where it is
  made.
- The maintainer's sketch of recursion, of the same day, is the
  frame for §6: paths, the segments before and after a recursive
  call, the type a function returns taken from the paths that do
  not call it again.

## 3. What there is today

A fact is a record the specialization in progress holds: what it
is about (an expression as it was left), the value known of it,
and a field's name where it is a fact of a field. Facts are in
force for a branch, a claim, or the body of an instance.

Facts are read and written in these places.

| Place | Does |
|---|---|
| `learnt` | writes: a branch or a claim puts facts in force. It has three rules of its own: a comparison with a known value says the value; a field written says the field; a conditional of true and false says its condition |
| `consulted` | reads: an expression left is looked up by its key. Three callers |
| `fieldKnown` | reads: a field of a value not known is looked up. One caller, the primitive that reads a field |
| `fieldOf`, in `specializedFor` | reads by shape: an argument that is a field written in view carries that field. It makes a fact for the instance |
| `knowing` | chooses which facts in force apply to a call, by matching each against what the function's body looked up |
| the answers kept of a part | an answer is kept with the facts it used, and serves where they hold |

So there are three ways in to read (`consulted`, `fieldKnown`,
`fieldOf`), and each reads only what is written exactly so.
Nothing is derived. `fieldOf` is already a rule in all but name:
it reads the shape of an expression and concludes a fact.

## 4. The one place

One function answers every question the specializer has of what
is known. It is called `asked` here.

### 4.1 The questions

There are two, and they are the two the kernel asks today.

1. **What is this expression's value?** Of an expression as it
   was left.
2. **What does this value carry in this field?** Of a value that
   is not known, and a field's name.

A third is the second asked of every field at once: **which
fields of this value are known?** It is what a call asks of each
argument it hands over (`fieldOf` today).

### 4.2 The answer

An answer is a value, with the facts it rests on. Or it is
nothing: the place does not know.

- The value is one that cannot grow without end, as a fact's is
  today: a value that was there before the specialization.
- The facts it rests on are noted as used, as today, so that an
  answer kept of a part serves only where they hold.
- Nothing is the usual answer, and is always right.

### 4.3 The rules

The place tries, in order: the facts in force, by key, as today;
then each rule. A rule is a function of the question that gives
an answer or nothing.

A rule is held to four things.

1. **It is right.** Its answer is what evaluating would give,
   wherever evaluating gives anything. This is the whole of the
   trust placed in it: a wrong rule makes a wrong program.
2. **It ends, and its cost is counted.** A rule is one look at
   the question and at most a fixed number of questions of its
   own. It searches for nothing. Each asking is a step.
3. **It says what it rests on.** The facts and the instances'
   answers it read.
4. **It is told.** The trace says which rule answered, and from
   what.

Rules are listed in one table in the kernel, each with a name and
a sentence. The first three:

| Rule | Question | Answers |
|---|---|---|
| a fact in force | either | what the fact says. Today's lookup |
| a field written in view | a field of `write(v, held)` | `held`, for that field; for any other field, what `v` carries. Today's `fieldOf`, moved here |
| what an instance gives back | a field of a call of a specialized instance | what the instance's body was found to give (§5) |

### 4.4 What an instance is made knowing

Today knowledge applies to a call where a fact in force matches,
word for word, something the function's body looked up. With
rules, an answer may come from facts that match nothing the body
asked.

So the choice changes in one way. Of each thing the body of the
instance that knows nothing asked, the call asks the one place.
Each answer becomes a plain fact the new instance is made
knowing. The instance does not derive it again, and how instances
are told apart does not change: by the answers they were made
knowing.

### 4.5 What stays out

- `learnt` keeps its three rules. They write facts; the one place
  reads. Whether they move is asked in §8.
- No rule about numbers, comparisons or belonging to a type is
  proposed here. Each is a later rule, proposed with the program
  that needs it.
- No fact of a new form. "One of these types" is not sayable
  today and is not made sayable here.

### 4.6 The way to Allegro

A rule is a function of a question to an answer or nothing. Each
of those is plain data: an expression, a field's name, a value, a
list of facts. So a rule can later be an Allegro function, handed
the question as data and run under a budget, as an attempt is.

Two things must be decided before one is. Neither is decided
here.

- **Who may add a rule.** A rule is trusted as the kernel is.
- **Whether a rule's answer can be used without trust**: taken,
  and a claim that it holds left in what is made. The program is
  then right whatever the rule says, and pays for the check.

## 5. What an instance gives back

### 5.1 The outcome

A call sent to a specialized instance is left as a call. Asked
what its answer carries in a field, the one place answers from
what the instance's body was found to give.

### 5.2 What a body gives

When the body of an instance has been evaluated, what is left of
it is read once, and what it gives is kept on the instance: a
list of fields with the value each carries.

What a part gives is read by its shape.

| What is left | Gives |
|---|---|
| a value that is known | each field it carries |
| a field written, `write(v, held)`, with `held` a value that was there before | `held` for that field; what `v` gives for the others |
| a conditional not decided | what both branches give alike: the fields both give, with the same value |
| a conditional with one branch refuted | what the other branch gives |
| a call of an instance whose body is done | what that instance gives |
| a call of the instance whose body is open | see §6 |
| an unknown of the instance, with a fact of a field in force | that field |
| a block, or one thing after another | what its last part gives |
| anything else | nothing |

What both branches give alike is called the **join** of the two.
It is the only way two branches are put together here: a field
one branch gives and the other does not is not given.

### 5.3 Why it is right

- An instance made knowing some facts is called only where they
  hold. So what its body gives under them, every call of it gives.
- What a body gives is said of an answer. A call that does not
  come back, or is refuted, gives no answer, and nothing said of
  its answer is used.
- An argument is put off until it is needed. What a call gives is
  asked only by a part that needs the answer, so a call that is
  never needed is never asked of.

### 5.4 What it does for `counted`

    count(n: Int, acc: Int): Int => if n == 0 then acc else count(n - 1, acc + 1)

Today, from the trace
(`docs/records/book-pass/conforming-type.md` §16.3): `n - 1` goes
to an instance made knowing the type of `n`. The call of `count`
hands over that instance's answer, and nothing is known of it.

With this: the instance of `n - 1` gives the type `Int`, by the
shape of what its body leaves. The call of `count` asks which
fields its arguments carry, and is told. Its instance is made
knowing the type of both. The check of each parameter's type is
then decided inside it.

This is expected, and is to be measured, not promised. The trace
says whether it happened.

### 5.5 A known answer

Where what is left of a body is a value that is known and
performs nothing, the call could be the value. This is not
proposed here: it is the question of when a call is unfolded,
which is the second of the three things.

## 6. A function that calls itself

A call met inside the body it is a call of goes to the instance
whose body is open. That body is not done, so what it gives is
not known yet.

### 6.1 The rule

1. The body is evaluated with such a call giving nothing.
2. When the body is done, what it gives is read as in §5.2, with
   one difference: a branch that is a call of the open instance
   itself is left out of the join. What is read is what the paths
   that do not call again give. Where such a call stands inside
   something else, as the value a field is written on, the
   reading is done again with the call giving what was just
   found, until two readings agree. A reading evaluates nothing.
3. If nothing asked the one place about such a call's answer
   while the body was evaluated, that is what the instance gives.
   The plain case is a function whose every recursive call is its
   answer: the calling again adds nothing and takes nothing away.
4. If something did ask, the body is evaluated once more, with
   such a call giving what step 2 found. What it then gives is
   read again. A field given the first time and not the second is
   dropped, and the body is evaluated again; and so on until
   nothing is dropped.

### 6.2 Why it ends, and why it is right

What step 2 finds is a finite list of fields. Each round after it
keeps the list or drops from it. So there are at most as many
rounds as fields, and for one field, the type, at most two.

When a round drops nothing, the list is what the body gives on
the assumption that a call of itself gives the list. That is a
proof by induction on the depth of the calls: the paths that do
not call again give it, and a path that calls again gives it if
the calls inside give it.

This is the maintainer's sketch for the simple case, with one
thing added: the check of step 4. Without it the type of a
function whose value is worked out after the call (`1.5 * f(n -
1)`, with a base of `0`) would be taken from the base alone, and
be wrong.

### 6.3 What it does not do

- **A type that grows.** `f(n) => if n == 0 then [] else [n, f(n
  - 1)]` gives a structure, and no field of it is the same on
  both paths. The join is nothing, which is right and says
  little. A type that describes such a value is a later matter.
- **Parameters that change type between calls.** The recursive
  call is then sent to another instance, which knows nothing and
  gives nothing. Right, and says little.
- **A function with no path that does not call again.** It gives
  nothing. Under putting off, such a function may still give a
  value (`ones() => [1, ones()]`); nothing is said of it.
- **Several functions that call one another.** Each is an
  instance; a call of an open instance that is not the innermost
  gives nothing in this first form.
- **A union of types.** Not sayable; see §4.5.

Each of these gives nothing where it cannot say, and nothing is
always right.

### 6.4 The cost

A function whose recursive calls are its answer costs nothing
more. Any other costs one more evaluation of its body, or more
where a field is dropped. That is counted against the steps the
specialization was given, as the body's first evaluation is.

## 7. The two other things

They are designed after §5 and §6 are built and measured, with
the trace. What is known of them now:

- **When a call is unfolded where it is written.** §5.5 is one
  case. The maintainer's view is that several instances of one
  recursive function arise only from devirtualizing and unfolding
  at a call. One case to hold against it: the parser engine
  specialized over a grammar becomes one instance for each rule
  of the grammar, calling one another as the rules do.
- **Whether a function is specialized where it is made.** In
  `counted` it costs 4,000 of 17,034 steps and makes nothing.

## 8. The order of building

1. **The one place**, with the first two rules: no change in what
   any program does or costs. The tests that hold are the present
   ones, and the trace tells which rule answered.
2. **What an instance gives back** (§5). Measured on `counted`
   and `walked`.
3. **A function that calls itself** (§6). Measured on a function
   whose value is worked out after the call.
4. A proposal for the two other things (§7), from what the trace
   then shows.

Each is a pull request. A new test is written in the one form
(`next/ext/standard/specialization-case.ts`), with a loose
condition on the trace.

## 9. Asks

1. **Is the one place built as §4 says**: two questions, an
   answer with what it rests on, rules in one listed table, each
   held to the four things of §4.3?
2. **Is a call made knowing the answers to what the body asked**
   (§4.4), in place of the facts that match word for word?
3. **Is the join what both branches give alike** (§5.2), and a
   union of types left for later?
4. **Is a function that calls itself handled as §6.1 says**: the
   paths that do not call again first, then checked by evaluating
   again where anything asked?
5. **Do the three rules of `learnt` stay where they are** for now
   (§4.5)? Recommended: yes; they move when a rule that writes is
   first needed.
6. **Is the order of §8 the order?**
7. **Are the two questions of §4.6 left open** until a rule is
   first wanted in Allegro? Recommended: yes.

## 10. Terms introduced

- **The one place** (`asked`): the single function through which
  the specializer asks what is known.
- **A rule**: a function of a question that gives an answer or
  nothing, listed by name in the kernel.
- **What an instance gives**: the fields the answer of any call
  of the instance carries, with the value of each.
- **The join** of two branches: what both give alike.
