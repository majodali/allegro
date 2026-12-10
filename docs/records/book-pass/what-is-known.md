# What is known, asked in one place — a proposal

Whose: the kernel stream (lane R). Opened 2026-12-09. A proposal,
ruled the same day (§11); nothing of it is built yet. It follows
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

## 11. Ruled, 2026-12-09

The maintainer ruled all seven asks of §9 yes, and ratified the
four terms of §10. ("Yes to all seven asks, terms ratified, go
ahead and build.") The order of §8 is the order of building.

The maintainer's remarks on what the sketch leaves open, kept
here because the later steps rest on them:

- **The aim is the common cases.** Inference of this kind is not
  decidable in general. The approach covers many common cases,
  and cases and rules are added as a program needs them. A
  structure that grows can be decided with a broader language of
  types.
- **All that is known of a value, not its type alone.** "Type" in
  the sketch stands for everything known of a value.
- **Entries and exact types first.** An answer said in terms of
  the arguments, for the instance that knows nothing, waits until
  it is needed.
- **Putting off is not handled by the sketch** and must be. A
  recursive structure given out may come to be treated as an
  effect, and read where it is consumed. Effects and events are
  to be analysed too. Each is taken up when a use asks for it.
- **Reordering is an optimization**, optional, and always keeps
  the order of effects.
- **A path unfolds only the functions that are mutually recursive
  with the function it is a path of.**
- **Dispatch through a type's members** is where a member's
  record of the members that override it comes in. Where the
  function called cannot be determined, the path branches on the
  overrides.
- **Instances made by specializing do call one another**, as the
  parser engine over a grammar shows. The aim is the most general
  handling that what is built allows, with declarations to fill
  the gap.
- **Paths multiply only where they are recursive.** A path or a
  call that is not recursive need not be expanded. Answered in
  §11.1.
- **Lawful rewriting is needed**: associativity, and the rest.

### 11.1 Counting only the recursive paths

The maintainer asked what becomes of the concern that paths
multiply when only recursive paths are counted. Most of it goes.

- What a body gives is read over the body as it is left (§5.2): a
  conditional is joined where it stands. No path is listed, and
  the reading is as long as the body.
- A call that is not recursive is an instance with an answer of
  its own. The conditionals inside it split nothing outside it.
- What is kept across a recursive call belongs to the place of
  the call, not to a path. There are as many as there are places
  where the function calls itself.

So paths are listed for a person to read, and nothing is worked
out by listing them. What still multiplies is dispatch: a call
that may be any of several overriding members is as many places
as there are members that call back.

## 12. Built, 2026-12-09: the one place

Step 1 of §8. `asked` in `next/kernel/machine.ts` is the one place,
and `RULES` beside it is the table.

### 12.1 What is built

- **Two rules**, tried in this order: a field written in view,
  and a fact in force. Each has a name and a sentence.
- **Three readers go through it.** The lookup of an expression
  left (`consulted`). The primitive that reads a field, which had
  the first rule written into it and a lookup of its own
  (`fieldKnown`, now gone). And the call that asks which fields
  its arguments carry (`fieldOf`, now `fieldsOf`), which asks
  each rule that can list fields.
- **What the instance that knows nothing notes.** As before, with
  one thing said outright: an answer that rests on no fact is not
  noted. It is the same wherever the function is called, so no
  knowledge of a caller's bears on it.
- **The trace names the rule.** A line reads "answered by a fact
  in force" or "answered by a field written in view".

### 12.2 What is not built

§4.4 in full. A call is made knowing the facts in force that
match what the body asked, and the fields its arguments carry, as
before. Both now come through the one place. An answer a rule
would derive for something the body asked that is neither is not
found yet, and no rule yet derives one.

### 12.3 Measured

Nothing changes. `counted` specialized from its entry takes
17,008 steps, makes 103 instances and leaves 5,260 parts, before
and after. In its trace 13 answers are by a field written in view
and 2 by a fact in force.

### 12.4 Tests

No test is added: the step changes nothing a program does, and
the present tests hold that. The whole suite passes.

## 13. Built, 2026-12-09: what an instance gives back

Step 2 of §8, as §5 proposed it. In `next/kernel/machine.ts`:
`givesOf` reads what a body gives, `joined` is the join, and the
rule "what an instance gives back" is the first of `RULES`.

### 13.1 What is built

- **What a body gives is kept on the instance.** When the body
  of an instance is done, what is left of it is read once, by its
  shape, and nothing is evaluated. The fields found, each with
  its value, are the instance's.
- **Five shapes are read**, of the table of §5.2: a known value;
  a field written; a conditional not decided, by the join; a part
  refuted or a refusal, which gives no answer and takes nothing
  from the other branch; a call of an instance whose body is
  done.
- **Only a value that was there before is kept**: known, and not
  made during the specialization. So what an instance gives
  cannot grow.
- **The rule.** Asked what a call of an instance carries in a
  field, the one place answers from what the instance gives. The
  answer rests on no fact. The rule lists the fields too, so a
  call that hands such an answer over is made knowing them.
- **The trace says it.** The line of an instance done reads
  "its answer carries" and the fields. A lookup answered this way
  names the rule.

### 13.2 What is not built

- A field written gives that field alone. What the value written
  on gives for the other fields is not read.
- An unknown with a fact of a field in force, and a block, give
  nothing yet.
- A call of the instance whose body is open gives nothing: §6.

Each is a shape that gives nothing, which is always right.

### 13.3 A fault found, and mended

The step made the specializer fault on one program of the entry
tests, the one with three functions each specialized where it is
made. The cause was there before and no program had reached it.

A function specialized early is written out as a block of
instances. Evaluated again inside an instance of a later
specialization, the block is that instance's body's where one of
its instances holds an unknown of the body. A call of another
instance of the block, with more known, then made a new instance.
A new instance is bound outside every body. It called its
neighbour by a name only the body can read.

The mend: such a call stays a call of the instance as written.
It loses what the new instance would have decided, in this case
only.

### 13.4 Measured

`counted`, from its entry:

| | before | with this step |
|---|---|---|
| steps a call | 267 | 80 |
| steps to specialize | 17,008 | 25,864 |
| instances | 103 | 108 |
| parts left | 5,260 | 11,195 |

The function as written takes 771 steps a call.

What §5.4 expected happened. The call of `count` to itself goes
to an instance made knowing the type of both things it hands
over, and the check of each parameter is decided inside it.

Specializing costs more, and more is left. An instance made
knowing more is a second instance beside the one that knew
nothing, and both are written out. This is the cost §7 is to
weigh: the proposal of step 4 takes it up.

The three other programs of the entry tests are as they were,
from their entries: numbers 6,612 steps to specialize and 21 a
call, shapes 7,365 and 21, arrays 5,266 and 20.

### 13.5 Tests

- The case `counted` has two more conditions on its trace, both
  loose: some instance's answer is found to carry a field, and
  the call of the function to itself goes to an instance made
  knowing a field of each of the two things it hands over.
- The share of steps a call that `counted` must stay under, from
  its entry, stays 0.4 of the function as written. It takes 0.1;
  the figure is told, not held.
- The entry test of the program of shapes holds the mend of
  §13.3: it faults with the mend off.

The whole suite passes.

## 14. Built, 2026-12-09: a function that calls itself

Step 3 of §8. It is built simpler than §6.1 proposed it, and the
difference is an ask of its pull request: §14.2.

### 14.1 What is built

- **A path that is a call of the instance itself takes nothing
  from the join.** When the body of an instance is read, a branch
  whose answer is the answer of a call of that same instance is
  left out. What is read is what the paths that do not call again
  give.
- **Two more shapes are read.** An unknown of the instance gives
  each field the instance was made knowing of it. One thing after
  another gives what the last gives.
- **A rule for a conditional.** Asked what a conditional not
  decided carries in a field, the one place asks it of both
  branches and answers where they answer alike. A branch refuted
  takes nothing away. The rule is named "what both branches
  carry".
- **The body is evaluated once more, where it asked.** While a
  body is open, a question of what a call of its own instance
  carries is told nothing, and is noted. When the body is done
  and is found to give something, and such a question was noted,
  the body is evaluated a second time, now told. The trace says
  so, in a line of a new kind.

### 14.2 Where it differs from §6.1, and why

§6.1 supposed what the instance gives, evaluated under the
supposition, and dropped a field the second reading did not
give, round after round.

As built nothing is supposed, so nothing is dropped.

- The first evaluation is told nothing of a call of the instance
  itself. So what it leaves means what the body means, whatever
  the instance gives.
- What is read off it is then proved, by induction on the depth
  of the calls: a path that does not call again gives it by its
  shape, and a path that is a call of the instance gives it if a
  call one deeper does.
- The second evaluation is told a thing proved. It cannot make
  it false. So there is no check after it, and no third
  evaluation.

The case §6.2 feared, `1.5 * f(n - 1)` over a base of `0`, is
right without a check: the path that calls again is a call of
the multiplication, not of `f`, so it is joined and not left
out.

Nothing §6.1 would have found is lost. It too began from the
paths that do not call again, and could only keep or drop from
what they give.

**Ruled, 2026-12-09.** The maintainer confirmed the difference
("Confirmed"). §6.1 is as §14.1 and this section have it.

### 14.3 What is not built

- A call of itself that stands inside something else, as the
  value a field is written on (§6.1, step 2).
- Several functions that call one another: a call of an open
  instance that is not the one being read gives nothing.
- The rest of §6.3, as it says.

### 14.4 Measured

`counted`, from its entry:

| | before step 2 | with step 2 | with step 3 |
|---|---|---|---|
| steps a call | 267 | 80 | 49 |
| steps to specialize | 17,008 | 25,864 | 18,511 |
| parts left | 5,260 | 11,195 | 8,012 |

The function as written takes 771 steps a call.

The check of the answer's type, written `: Int` on `count`, is
now decided inside the instance: its answer is a conditional of
an unknown made knowing its type and a call of itself. Being
decided, it is no longer left, which is why specializing costs
less than with step 2 although the body is evaluated twice.

### 14.5 Tests

- The case `counted` has two more conditions on its trace: an
  instance whose body calls it is evaluated once more, and a
  field of a conditional is answered from its two branches. The
  first fails with the second evaluation off.
- Two cases are new. `summed` does work after the call, and
  `swapped` changes two things of two types about at each call.
  Of each the program answers as written and no body is
  evaluated a second time.

The whole suite passes.

## 15. Proposed, 2026-12-09: the two other things

Step 4 of §8: a proposal, from what the trace shows now that §5
and §6 are built. Nothing here is built. The asks are §15.4.

### 15.1 Whether a function is specialized where it is made

**What is done today.** A function first met as a value while a
specialization runs is specialized there, with its parameters
unknown, in 2,000 steps of its own. One that does not fit stays
as written.

**What the trace shows.** The four programs of the entry tests,
each specialized from its entry:

| Program | Specialized where made | Their steps | All steps | Outcome |
|---|---|---|---|---|
| numbers | `main`, `twice`, `add` | 6,000 | 6,612 | each as written |
| shapes | `main`, `area`, `grow` | 6,000 | 7,365 | each as written |
| arrays | `main`, `total` | 4,000 | 5,266 | each as written |
| arrays | the function written in `total` | 182 | | made |
| counted | `main`, `count` | 4,000 | 18,511 | each as written |

- Every function written with a name at the top of the program
  spends all 2,000 steps and is left as written. Nine of nine.
- The one function written inside a body is made, in 182 steps.
- Nothing in the four programs uses what the nine would have
  made. Each call of them is opened where it is written, or goes
  to an instance, and both evaluate the body again, knowing more.

**Why the nine do not fit**, as far as the trace shows. Each is
typed. With nothing known
of an argument, the check of each parameter's type and the
choice of each operation stay open, and the language's own text
that makes them is unfolded under conditions not decided until
the steps run out.

**Why they are met at all.** A function of the program is not
made by the specialization. These nine are met as if they were:
each is first needed while `entry` is specialized, so the line
that defines it is evaluated then. The kernel already holds that
a function bound by a name of the program is the program's; it
does not yet see these as such. This is read from one run, and
is confirmed when it is built.

**Proposed.**

1. A function written at the top of the program or of a module
   is not specialized where it is made, whenever it is first
   needed. Where a call of it is left, or it is left as a value,
   it is the function as written, as it is in all nine cases
   today.
2. A function written in a body being specialized is specialized
   where it is made, as today. It holds what the body knows, and
   the one measured fits.

Expected, to be measured: numbers specialized in about 600 steps
in place of 6,612, shapes in about 1,400, arrays in about 1,300,
counted in about 14,500. No change in the steps a call takes.

**What it gives up.** A named function with nothing known that
would fit in 2,000 steps, and is left as a value. None is
measured. If a program shows one, the answer is to specialize it
when it is found to be left, not when it is met.

### 15.2 When a call is unfolded where it is written

**What is done today**, as the kernel has it:

1. A call of a function that is not already being opened is
   opened where it stands, whatever is known and under whatever
   conditions. So a function that does not come to call itself
   is always unfolded.
2. A call of a function that is being opened, met under a
   condition not decided, goes to a specialized instance. So do a
   call of an instance written out before, and a call in a part
   that was put off.
3. When the function made is written out, an instance is put in
   place of its call where it is called from one place, or is
   small (8 parts), and does not call itself. An instance nothing
   calls is not written.

**What the trace shows.**

- numbers, shapes and arrays make no instance at the top. Every
  call is opened where it is written. Each takes 20 or 21 steps a
  call, against 611 to 1,355 as written.
- `counted` makes 54 instances. They are of functions that call
  themselves: the function that applies one thing to another,
  and the language's own walks over a list of members or
  parameters, one instance for each place in a list that is
  known.
- Of the 54, 50 are put in place of their call or dropped when
  the function is written out. Four stay called by a name. What
  is written is about 230 parts.
- Three of the 54 leave a plain value as their answer.
- Three instances are made beside one that knew nothing, for a
  call that knows more.

So the maintainer's view of §7 holds in what is measured:
instances arise only where a function calls itself, and several
instances of one function arise from what each call knows. And
little is left for a new rule of unfolding to gain here.

**Proposed.**

3. **A known answer is the value** (§5.5). Where the body of an
   instance leaves a value that is known and was there before
   the specialization, a call of the instance is that value while
   the specialization still runs. Whoever reads it can then
   decide more. Three instances of 54 in `counted`.
4. **No other change to when a call is unfolded, now.** The case
   to hold against the present rules is the parser engine
   specialized over a grammar (§7). It is measured, with the
   trace, before any rule is proposed for it.

### 15.3 A figure that misleads

"Parts left" counts what is left of the body and of every
instance before the function is written out. For `counted` it
says 8,012. What is written is about 230 parts, since 50 of 54
instances are put in place or dropped.

5. Proposed: the parts written are counted and told beside the
   parts left, in the same place.

### 15.4 Asks

1. A function written at the top of the program or of a module
   is not specialized where it is made (§15.1, 1). Recommended:
   yes.
2. A function written in a body being specialized still is
   (§15.1, 2). Recommended: yes.
3. A known answer is the value (§15.2, 3). Recommended: yes.
4. No other change to unfolding until the parser engine over a
   grammar is measured (§15.2, 4). Recommended: yes.
5. The parts written are told beside the parts left (§15.3).
   Recommended: yes.
6. The order: ask 1 first, as it is most of the cost; then 5;
   then 3; then the measuring of ask 4. Recommended: yes.

### 15.5 Terms introduced

No terms introduced.

### 15.6 Ruled, 2026-12-09, and two questions answered

The maintainer agreed asks 1, 3, 5 and 6, agreed ask 2 if it is
justified, and asked what ask 4 means.

**Ask 1, measured ahead of building.** With specializing where
made turned off altogether, in a run not kept: numbers is
specialized in 613 steps in place of 6,612, arrays in 1,123 in
place of 5,266, `counted` in 14,512 in place of 18,511. The
steps a call are the same in each: 21, 20 and 49.

**Ask 2, is it justified.** Not by what is measured. One case is
measured, the function written in `total` of arrays. It is made
in 182 steps, and the program takes 20 steps a call with it or
without it: the call that uses it is opened where it is written
and evaluates its body again.

The case it is for is a function handed back as a value, which
nothing calls while the specialization runs. Where it is made is
then the only place its body is evaluated knowing what the body
around it knows. No such program is measured yet. So ask 2
stands as today's behaviour, kept, and one such program is
measured when ask 1 is built. If it gains nothing there either,
the proposal becomes to drop it.

**Ask 3, is it what already happens.** Not while the
specialization runs. When the function is written out, a small
instance is put in place of its call, so the value does end up
there. But by then nothing more is decided. While the
specialization runs, whoever reads the call's answer sees a
call. Since §13 it can be told a field the answer carries; it
cannot be told the answer. Ask 3 gives it the answer.

**Ask 4, what it means.** Yes: a function that does not come to
call itself stays unfolded at every call of it, under any
condition. What that risks is size, where a large function is
called from many places. Nothing measured shows it. It is looked
for when the parser engine over a grammar is measured.

**A correction to §15.1, found on starting ask 1.** §15.1 says
the nine are functions of the program that the kernel fails to
see as such. That is wrong. The kernel does hold a value of the
program first needed in a specialization as the program's, and
that works. The nine reach the specialization another way: each
is met while the language's own functions that apply a typed
function are open inside the body of `entry`. To the kernel it
is a function written in a body being specialized, the same as
the one written in `total`.

So the kernel cannot tell ask 1 from ask 2 by where a function
is written. Three ways are open:

- **Drop specializing where made altogether.** Measured above:
  nothing is lost in the four programs. It loses the function
  handed back as a value, which is not measured.
- **Specialize a function when it is found left**, as a value or
  in a call that stays, when the function made is written out.
  It costs nothing where every call is opened or goes to an
  instance. It is more to build.
- **Tell the two apart by what the function holds**: one that
  holds nothing of the body it is met in gains nothing from
  being evaluated there, and is left. The nine hold nothing. The
  function written in `total` holds nothing either, and gained
  nothing.

The third is the smallest and keeps what the first would lose:
a function that holds an unknown or a value of the body is still
specialized where it is made. It is the recommendation, in place
of asks 1 and 2 as written.

**The third way, tried against the suite, in a run not kept.**
A function was left where it holds no unknown of the body and no
fact is in force. The kernel's own tests pass, 1,212. Of the
language's, five fail, and they answer the maintainer's question
of what specializing where made is for.

- Two are tests of `next/ext/specialize.test.ts` that hold it:
  a function made in a body and written in a structure, and one
  that reads values of the body around it. As written a call of
  each takes more than 80 steps; specialized where made, fewer
  than 30. With the rule tried, the first gains nothing (85 and
  85) and the second less (66 of 103). Neither holds an unknown.
  Each holds a value of the body that is known.
- Three are the entry tests of numbers, shapes and arrays. They
  ask that some instance is made, and with the rule none is: 613
  steps and no instance. That condition would be changed, which
  is an ask when it is built.

So the rule as first said is too wide, and ask 2 is justified by
tests the suite already holds. The rule is to be: a function
that holds nothing of the body it is met in, neither an unknown
nor a value the body knows, is not specialized where it is made.
The nine are such: each is the program's own text, unchanged.
How the kernel tells this is found when it is built, and the two
tests above hold what must be kept.

### 15.7 Ruled, 2026-12-09: from the entry only

The maintainer confirmed ask 4: a function that does not come to
call itself is always unfolded. And asked of ask 2: is
specializing where a function is written better than
specializing from the entry alone? "If not, I recommend using
entry driven specialization only for all functions."

**Measured.** The three functions of `next/ext/specialize.test.ts`
that are made in a body, each with the function that uses it put
under one entry, and the entry specialized. Steps a call:

| The function made | As written | The maker specialized, where made on | The entry specialized, where made on | The entry specialized, where made off |
|---|---|---|---|---|
| handed back, holding the body's unknown | 102 | 14 | 12 | 12 |
| written in a structure | 86 | 16 | 10 | 10 |
| reads values of the body around it | 104 | 16 | 13 | 13 |

From the entry alone is as good with specializing where made off
as with it on, and better than specializing the maker by itself.
The call of the function made is opened where it is written, in
the entry, knowing all the maker knew.

**So it is not better, and the ruling is: from the entry only.**
No function is specialized where it is made. This replaces asks
1 and 2 of §15.4 and the three ways of §15.6.

**What it gives up.** A maker specialized by itself, whose
function is then called from outside any specialization. That
function is as written. Four tests of
`next/ext/specialize.test.ts` hold exactly this and no longer
hold; they are said again from an entry, which is an ask of the
pull request that builds it. The entry tests' condition that
some instance is made goes too.

The order of §15.4, ask 6, stands with this as its first step.

## 16. Built, 2026-12-10: from the entry only

The ruling of §15.7. No function is specialized where it is
made. A function made while a specialization runs stays as
written, and a call of it met in the specialization is opened
there or goes to an instance.

### 16.1 What is built

- **The specializing is gone.** A function met as a value while
  a specialization runs is the function as written. The code
  that evaluated its body there, in 2,000 steps of its own, is
  removed from `next/kernel/machine.ts`.
- **A call is carried into a conditional.** While a function is
  specialized, a call of a conditional not decided is the
  conditional of the two calls. A call of one thing after
  another is the first, and then the call of the second. This
  was needed: see §16.3.

### 16.2 Measured

Each program specialized from its entry. The steps a call are
what they were.

| Program | Steps to specialize, before | Now | Steps a call |
|---|---|---|---|
| numbers | 6,612 | 613 | 21 |
| shapes | 7,365 | 1,965 | 21 |
| arrays | 5,266 | 1,123 | 20 |
| counted | 18,511 | 14,512 | 49 |

### 16.3 Tests said again, as the maintainer confirmed

Seven tests of `next/ext/specialize.test.ts` specialized a maker
by itself and called the function it handed back from outside.
That is what the ruling gives up. Each is said again from an
entry: the maker and the function that uses what it makes are
under one function, and that function is specialized. The
conditions are the same as before.

- Four are of a function made in a body: handed back holding
  the body's unknown; written in a structure; reading values of
  the body; reading a value that takes more steps than 2,000. A
  call of each took fewer than 30 steps, or 60 for the last, and
  does from the entry: 12, 10, 13 and 25.
- Three are of a function made where a fact is in force: in a
  branch, after a claim, and bound in a block in a branch. A
  call of each took fewer than 16 steps. From the entry it first
  took 22 or 23: the call was a call of a conditional, and was
  not met in the branch. Carrying the call into the conditional
  (§16.1) makes it 10.

The maintainer was told of four and of the entry tests'
condition, and confirmed those. The three of the second group
were found after. They are the same kind, and are named here and
in the pull request.

The entry tests of numbers, shapes and arrays asked that some
instance was made. Each now makes none: every call is opened
where it is written. That condition is dropped.

Six more tests of that file specialize a maker by itself. Their
conditions still hold, and they are left as they are.

### 16.4 What is left

- A specialization still carries the word for where it was
  begun, and parts of it serve only a function made where it was
  written. They are reached by nothing now and are removed in a
  step of their own.
- The parts written, the known answer, and the measuring of the
  parser engine over a grammar: §15.4, ask 6.

### 16.5 Ruled, 2026-12-10

Both asks of the pull request are confirmed by the maintainer:
the three tests of the second group are said again from an entry
as the four were, and a call of a conditional, or of one thing
after another, is carried inside it (§16.1).

## 17. Built, 2026-12-10: the parts written, beside the parts left

Ask 5 of §15.4, ruled 2026-12-09.

### 17.1 What is built

What `specialize` took now says one figure more: the parts
written. It counts the expressions of the function as it is
written out, each once. An instance put in place of its call is
counted where it is put. An instance dropped is not counted.

The parts left are counted as before, and both are told in the
same place: the result of a call, the result of a run, the line
the trace tool prints, and the report of each entry test.

### 17.2 Measured

| | numbers | shapes | arrays | `counted` |
|---|---|---|---|---|
| parts left | 33 | 47 | 47 | 8,024 |
| parts written | 38 | 52 | 51 | 174 |

For the three programs that make no instance, a few more are
written than are left: writing out binds what the body holds in
a block around it. For `counted`, 174 parts are written of 8,024
left.

Where a program specializes the language's own functions early,
several times, more is written than is left: numbers 40,037
written and 17,605 left. Each function written out is counted by
itself, and what one holds of another is counted in both. The
figure says the size of each function as it stands, not the size
of them together.

### 17.3 Test

Each entry test now asks that something is written out, and that
it is under the same loose guard as the parts left. The figures
are told, not held.

## 18. Built, 2026-12-10: a known answer is the value

Ask 3 of §15.4, ruled 2026-12-09.

### 18.1 What is built

Where the body of an instance left a value, and the value is
known and was there before the specialization, a call of the
instance is that value. The call is not written. Whoever reads
the value can decide more with it.

The body left the value needing nothing of what the call hands
over. An argument is evaluated only where it is needed, so
nothing the call would have done is lost.

It holds only of an instance whose body is done. A call met while
the body is open stays a call.

The trace says it on the line of the call: the call goes to the
instance, its answer is known, and the call is that value.

### 18.2 Measured

`counted`, from its entry:

| | before | now |
|---|---|---|
| steps a call | 49 | 33 |
| steps to specialize | 14,512 | 8,028 |
| instances | 54 | 56 |
| parts left | 8,024 | 3,910 |
| parts written | 174 | 81 |

Numbers, shapes and arrays make no instance and are as they
were.

### 18.3 Test

The case `counted` has one condition more: some call of an
instance whose answer is known is that value. It was seen to
fail with the rule off.

## 19. Measured, 2026-12-10: the parser engine over a grammar

Ask 4 of §15.4, ruled 2026-12-09: measured before any new rule
of unfolding is proposed.

### 19.1 What was measured

The reader that is the engine with Allegretto's whole grammar
prepared, and what `specialize` makes of that reader. Twelve
texts of the corpus (`next/corpus/allegretto/m2/`) are read by
both. The trace of the specialization is counted by kind and by
function. A run of each reader over one text is counted by the
calls it opens.

### 19.2 Figures

| | the engine | the function made |
|---|---|---|
| steps, twelve texts | 683,234 | 396,119 |
| steps, one text | 38,965 | 22,393 |
| calls opened, one text | 6,539 | 2,258 |
| conditionals evaluated, one text | 7,263 | 3,883 |

Both give the same tree for all twelve. The function made takes
58 in a hundred of the engine's steps.

Specializing takes 183,651 steps. It makes 1,001 instances, of
60 functions. 744 are written out by a name and 257 are put in
place of their call or dropped. 34,289 parts are left and 32,646
are written.

The three steps built since §15 change none of these figures:
`main` gives the same.

### 19.3 What the trace shows

- **One instance for each function and each part of the grammar
  it is given.** The functions that read a sequence and link its
  items have 252 and 200 instances; the two that read one item
  have 81 and 77. Every instance but one knows nothing but its
  known arguments. The instances call one another as the rules
  do. This is the case §7 named, and it is as §7 said.
- **Of 6,131 calls met, 4,634 go to an instance.** 1,001 are made
  for the call, 3,404 meet an instance made before, and 229 meet
  one whose body is open.
- **1,497 stay a call because nothing is known.** Nearly all are
  of functions that walk a list of results: the results of a
  reading are not known until a text is read. Staying a call is
  right for these.
- **No instance leaves a known answer**, and no body is evaluated
  once more.

### 19.4 Where the steps left go

Of the 2,258 calls the function made opens over one text, 1,145
are of instances. The others are of functions as written. Most
walk results: one puts a result before a list of results (333
calls), others lay out or reverse the values of a result.
Nothing of the grammar is in them.

So what is left is work on results, which the grammar does not
decide. A rule of unfolding does not remove it.

### 19.5 One thing found

A function that does not call itself can still stay a call. Two
causes were found. (The first telling of this section named only
the first, and gave it for both. Corrected the same day, from a
count of which test of the kernel leaves each call.)

**An argument evaluated after.** A call written in an argument
that nothing needs while the body is specialized is evaluated
after, standing outside the calls that were open when it was
written. There every call stays a call, whether or not the
function is being opened (the kernel's rule for a value left
unevaluated). The function that gives the greater of two numbers
stays a call at 524 places so.

**An argument evaluated inside the function it was handed to.**
An argument is evaluated when it is first needed, and that is
inside the body of the function it was handed to. Where the
argument itself calls that function, the call is met while the
function's body is open. The kernel takes a call of a function
whose body is open for a function that calls itself, and sends
it to an instance. The function that reads one byte of the text
is taken so 126 times.

Both depart from the ruling that a function which does not call
itself is always unfolded (2026-12-09).

**A mend tried, and not kept.** An argument is evaluated with the
calls that were open where it was written, in place of those
open where it is needed. Measured on the engine only:

| | as it is | with the mend |
|---|---|---|
| the byte function taken for calling itself | 126 | 0 |
| instances | 1,001 | 899 |
| steps to specialize | 183,651 | 156,154 |
| steps, twelve texts, the function made | 396,119 | 397,610 |

The function is then unfolded and specializing costs less. The
suite was not run on the mend.

**Why the function made is not faster, as far as it is traced.**
Unfolding a call in place does not add steps by itself. Two
things explain the figure, and neither is that.

- The 125 calls of the byte function that the function made
  opens over one text were never calls of its instance. They are
  calls from functions that run as written: the function that
  reads blanks, handed on as a value, and the functions of
  layout. Nothing is known where those are called, so they stay
  as written, and inside them the byte function is called as any
  function is. Unfolding at the instance's places could not
  remove them. (An earlier telling here said the function made
  calls the instance 125 times. That was wrong.)
- The mend changes the test for every argument, not for this
  function alone. Over one text the function made opens 22 calls
  more with it, of 2,258: 18 more of instances and 4 more of
  functions that walk results. Which calls these are is not
  traced.

**Unfolding the byte function alone**, measured the same day by
an experiment that exempts that one function from the test:

| | as it is | the byte function unfolded |
|---|---|---|
| steps, twelve texts, the function made | 396,119 | 395,977 |
| calls opened, one text | 2,258 | 2,249 |
| steps to specialize | 183,651 | 184,401 |
| parts written | 32,646 | 33,083 |

Fewer steps, a larger function, and a little more to specialize.
So unfolding does not add steps. In the kernel a call of a
function costs one step beside its body: `b + 1` takes one step
and `succ(b)`, with `succ(n) => n + 1`, takes two.

(An earlier telling here said that with the mend the function
that gives the greater of two numbers is taken for calling itself
at 23 places. That was wrong: the count matched functions by the
names of their parameters, and another function has the same two.
That one and a partner do call one another. Corrected in §21.)

### 19.6 The size

§15.6 said always unfolding a function that does not call itself
risks size, and that it would be looked for here. Nothing shows
it: 744 instances are written in 32,646 parts, about 44 each.

### 19.7 Asks

1. No new rule of unfolding is proposed from this case (§19.3,
   §19.4). Recommended: confirm.
2. The call that stays a call though its function does not call
   itself (§19.5): measure what unfolding it gains, with a rule
   that still ends, and propose from the figure. Measured the
   same day, in §19.5: no gain in steps. Recommended now: not
   pursued for steps.
3. After that, the older order: lists, what is known of an
   element, a program's exact types, the bound on a path's facts.
   Recommended: yes.

### 19.8 Terms introduced

No terms introduced.

### 19.9 Ruled, 2026-12-10

Ask 1 is confirmed: no new rule of unfolding. Ask 3 is confirmed:
the older order follows. Of ask 2 the maintainer asked for an
example, given here. After the measurements of §19.5 the
maintainer said the amount is tiny and asked only from interest:
ask 2 is not pursued.

**The example.** In `next/ext/lib/allegretto.alg`:

    blank(text, at) => blank_on(text, at, byte(text, at))
    blank_on(text, at, b) =>
      if b == 32 || b == 9 || b == 13 then blank(text, at + ...)
      else if b == 47 then comment(text, at, byte(text, at + 1))
      else at

`blank`, `blank_on` and `comment` call one another, so a call of
`blank` goes to an instance. `byte` is of another module and
calls none of them:

    byte(text, at) => if at * 8 >= bits.length(text) then -1 else byte_at(text, at)

The first telling here said the call of `byte` inside the
instance of `blank` is evaluated after the call it was written
in. That was wrong: see §19.5, the second cause. A call of `byte`
is taken for a function calling itself where an argument of
`byte` holds another call of `byte`, as in `byte(text, p)` with
`p` given as `blank(text, at)`.

**The maintainer's question, 2026-12-10**: would `blank` written
as one function, with `b = byte(text, at)` bound in its body,
specialize to fewer steps? Measured: no. The twelve texts take
396,119 steps either way, and specializing 183,651. A name bound
in a body is evaluated when first needed, as an argument is, so
the two forms are the same to the specializer.

## 20. Removed, 2026-12-10: what served a function specialized where it is made

The clean-up §16.4 named. Nothing a program does or costs
changes.

Removed from the kernel:

- the word a specialization carried for where it was begun, and
  each choice made on it;
- the facts handed to a function made from where it was written;
- the specialization around another, and the lending of a value
  of an enclosing body to the one inside;
- the record of what was made of a function where it was made.

A specialization now ends in one of three ways: a function made,
the budget reached, or refuted. The trace's fourth, "as written",
is told by nothing now. The word stays in the kernel's interface,
which the trace tool reads.

About 100 lines of `next/kernel/machine.ts` go. The whole suite
passes as before.

## 21. Built, 2026-12-10: a call of the function itself is told by where it is written

Ruled 2026-12-10: the test for a function that calls itself is
mended now, and not left for a later round.

### 21.1 The test

A call is a call of the function itself where it is written
inside the body of the function it calls, counting the bodies
unfolded on the way to it. Where the call is evaluated plays no
part.

It is a fact of a call and not of a function. The maintainer's
case: `f(a, g) => if a then g(g) else 0` calls itself only where
it is handed itself. Handed itself, its body writes `g(g)`, a
call of `f` written in `f`'s body: caught. Handed a function not
known, `g(g)` cannot be unfolded at all and stays a call.

### 21.2 What is built

The kernel asked whether the function's body is open at the
moment the call is met. An argument is evaluated when it is
first needed, inside the function it was handed to, so a call
written in the argument was met with that function open.

Now a value put off holds the functions that were being opened
where it was written, and is evaluated among those, wherever it
is first needed. The functions being opened are kept as a chain,
so holding them costs nothing: a first build that copied the
list ran out of memory on a body nested 100,000 deep.

### 21.3 Measured

The parser engine over Allegretto's grammar:

| | before | now |
|---|---|---|
| the byte function taken for calling itself | 126 | 0 |
| instances | 1,001 | 899 |
| steps to specialize | 183,651 | 156,154 |
| steps, twelve texts, the function made | 396,119 | 397,610 |

The function made opens 22 calls more of 2,258 over one text.
They are not traced one by one. No function was found taken
wrongly for calling itself: the one looked at calls a partner
that calls it back. A ring of functions that call one another is
now cut at another member in places, and the instances fall
elsewhere.

`counted` from its entry: 31 steps a call in place of 33;
specializing takes 13,171 steps in place of 8,028 and makes 110
instances in place of 56. Numbers, shapes and arrays are as they
were.

### 21.4 What is not mended

The second cause of §19.5 stands: a call in an argument that is
evaluated only after the body is done stays a call, whatever the
function. The function that gives the greater of two numbers
stays a call at 513 places so.

Dropping that rule was tried. Specializing the engine then ran
to its budget of 1,000,000 steps. The cause is not the test for
a function calling itself. The engine's loop over what is still
to read hands on a list that grows by one known part each turn.
Each call then knows a little more than the one before, and a
new instance is made for each, without end. The rule kept this
from happening by leaving such a call as a call. This is read
from the trace of that run, where one function of the loop has
1,024 instances, each made for an argument known in part; it is
not followed call by call.

So that rule guards against a known argument that grows at each
turn, and it is wider than it need be. Narrowing it asks for a
rule of its own: when what is known of an argument grows from
one call of a function to the next, the growth is taken as not
known. That is a proposal to make, not a mend to slip in.

### 21.5 Test

`next/ext/specialize.test.ts`: a function handed an argument
that calls it is not taken for one that calls itself. On `main`
before this, the same program makes an instance of the function
that reads a byte; now it makes none.

### 21.6 Asks

1. The test of §21.1. Recommended: confirm.
2. `counted` takes two steps a call fewer and 5,143 steps more
   to specialize (§21.3). Recommended: accept; the gain a call
   is the condition, and the cost is under the guard.
3. The rule of §21.4, for an argument evaluated after: a
   proposal of its own, next. Recommended: yes.

### 21.7 Terms introduced

No terms introduced. "A call of the function itself" is used as
§21.1 says.

### 21.8 Ruled, 2026-12-10

All three asks are confirmed by the maintainer: the test of
§21.1 stands; what `counted` costs to specialize is accepted; and
the rule for an argument evaluated after (§21.4) is taken up
next, as a proposal of its own.

## 22. Found, 2026-12-10: why the rule for an argument evaluated after cannot yet go

§21.4 said the rule guards against a known argument that grows
at each turn. That was not the cause. What was found, by probes
that are not in the repository:

### 22.1 Two known structures are never the same argument

An instance made before serves a call where the call's known
arguments are the same as the instance's. Two known values are
the same where they are one value, or are bits alike. Two
structures made at two evaluations are two values, though every
entry is alike. An empty list written in a body is made again at
each evaluation.

So a call that hands over `[]` finds no instance made before and
gets a new one, each time. With the rule of §21.4 dropped, one
function of the engine has 1,387 instances that differ only in
which empty list they were handed, and the count grows with the
budget: 3,452 instances in a million steps, 6,142 in two, 13,065
in four.

The same fault costs something with the rule in force. With two
empty structures taken as the same argument, and nothing else
changed, specializing the engine makes 797 instances in place of
899, in 154,503 steps in place of 156,154. The function made is
the same.

### 22.2 With that mended, the rule still cannot go

With empty structures taken as the same and the rule dropped,
specializing the engine makes 742 instances and still runs to a
budget of a million steps. The steps go to unfolding in the
values evaluated after: 283,952 conditions are met there and
both branches of each are followed. Which calls are unfolded so,
and whether it would end, is not traced.

### 22.3 Asks

1. Two known structures whose entries are alike are the same
   argument (§22.1). Recommended: yes, built next, comparing
   entry by entry to a bounded depth.
2. The rule for an argument evaluated after stays until §22.2 is
   traced. Recommended: yes; I trace it after ask 1 is built.

### 22.4 Terms introduced

No terms introduced.

### 22.5 Ruled and built, 2026-12-10

The maintainer confirmed both asks: "Both asks confirmed, go
ahead".

Built in `next/kernel/machine.ts`, beside the test for the same
argument. Two known structures are the same argument where they
have the same keys in the same order and, under each, the same
information or structures alike in turn. The comparison goes
four structures deep. Below that two structures are the same
only where they are one.

One limit is stated, not mended. An entry that nothing has
evaluated yet is the same only as itself. A nested structure
written in place is such an entry, so `{h: 1, t: []}` written
twice is still two arguments. Bits written in place are compared.

Measured, specializing the parser engine over Allegretto's
grammar:

| | before | after |
|---|---|---|
| instances made | 899 | 797 |
| steps of `specialize` | 156,154 | 154,503 |
| steps of the function made, twelve texts | 397,610 | 397,610 |

Comparing the empty structures alone gives the same figures as
comparing entry by entry: in the engine the structures handed
over alike are all empty lists.

The test is in `next/ext/specialize.test.ts`: a function that
calls itself is called five times, twice with an empty list,
twice with structures whose entries are alike and once with one
that differs. Three instances are made. Without the build five
are made and the test fails.

### 22.6 Traced so far, 2026-12-10: where the steps go with the rule dropped

Measured on a copy with §22.5 built and the rule dropped. Nothing
of the copy is kept.

- No new instances are behind it. Of 39,737 calls sent to an
  instance in the first million steps, 38,870 go to one made
  before.
- The steps go to the values evaluated after the body. With the
  rule kept, 4,930 such values are evaluated, in 113,250 of the
  154,503 steps. With the rule dropped, 40,012 are evaluated in
  the first million steps, and those take 958,909 of them.
- One written expression is evaluated many times, at the same
  cost each time. The body of `body_of` in
  `next/ext/lib/engine.alg` is evaluated 67 times so, and 3,826
  steps is the cost met most often.
- Calls are met under as many as fourteen conditions not decided.

My reading, not yet shown by a direct probe: with the rule kept,
a call in such a value goes to one instance of the function,
which all its callers share. With the rule dropped the function
is unfolded at each call, and so is each function its body
calls, and the arguments left in what is unfolded are evaluated
after in their turn. The work then grows with the number of
paths through the calls, not with the number of functions.

Whether it ends is not known. A run with a budget of forty
million steps was stopped after 26 minutes without an end.

### 22.7 Probed, 2026-12-10: the reading holds, and a bound makes it end

A count of the calls met in values evaluated after, on a copy.
Nothing of the copy is kept.

- With the rule kept, 4,113 calls of 101 functions stay calls
  there.
- With the rule dropped, 124,386 calls are unfolded there in the
  first million steps. One function is unfolded 8,712 times.

So the reading of §22.6 holds: the work is the unfolding of the
same functions again and again.

A bound was then tried: in a value evaluated after, a call is
unfolded only where fewer than so many calls are already unfolded
around it in that value. A bound of 0 is the rule as it stands.
One text of the twelve is run by the function made.

| bound | steps of `specialize` | instances | parts left | steps of the function made | calls it makes |
|---|---|---|---|---|---|
| 0 | 154,503 | 797 | 28,608 | 22,456 | 2,280 |
| 1 | 156,787 | 804 | 30,346 | 22,378 | 2,222 |
| 2 | 170,670 | 815 | 40,171 | 21,424 | 1,675 |
| 3 | 187,491 | 913 | 47,750 | 21,321 | 1,628 |
| 4 | 188,258 | 998 | 51,422 | 21,086 | 1,425 |
| 6 | 206,312 | 922 | 60,416 | 21,008 | 1,389 |
| 8 | 227,256 | 934 | 70,983 | 21,001 | 1,384 |
| 10 | 243,850 | 942 | 78,889 | 20,999 | 1,382 |
| none | over 4,000,000, no end seen | | | | |

What it shows:

- The gain is there: 6 in 100 fewer steps and 39 in 100 fewer
  calls at a bound of 4.
- It levels off at 4. From 4 to 10 the function made saves 87
  steps and grows by half again.
- The function made grows with every step of the bound: 1.8
  times the parts at 4, 2.8 times at 10.
- Why no bound at all does not end within four million steps,
  when a bound of 10 ends in 243,850, is not traced.

That non-recursive functions are always unfolded is a ruling
(2026-12-09). In a value evaluated after it cannot hold without
a bound as things stand.

### 22.8 Asks

1. **A bound in place of the rule.** In a value evaluated after,
   a call is unfolded where fewer than four calls are unfolded
   around it, and stays a call otherwise. Recommended: yes, at 4,
   where the gain levels off. The other choice is to keep the
   rule as it stands, which is a bound of 0.
2. **Why no bound does not end is traced only if you want it.**
   Recommended: not now. The bound holds either way.
3. **The limit of §22.5 is left**: an entry not yet evaluated is
   the same only as itself. Recommended: yes.

### 22.9 Terms introduced

No terms introduced.

### 22.10 Traced, 2026-12-10: the functions unfolded there call each other in a ring

The maintainer asked whether the bound answers a cost that passes
a threshold. Traced on a copy; nothing of the copy is kept.

- The cost does not grow steadily. A bound of 10 ends in 243,850
  steps. Bounds of 11, 12, 14, 20 and 40 all run past three
  million.
- The unfolding is never more than 22 calls deep, so it is not an
  endless chain.
- The same chain of calls is unfolded many times over: one chain
  188 times in the first 600,000 steps at a bound of 11.
- The chains run through `rule`, `ruled`, `settled`, `body_of`,
  `read` and `plain` of `next/ext/lib/engine.alg`. Those call
  each other in a ring: `read` calls `plain`, which calls `rule`,
  and so on round to `body_of`, which calls `read`.

A call is told to be of the function itself only when the ring
closes: when a function is met that is already being unfolded.
Until then each member of the ring is unfolded as if it called
nothing of the kind. In a value evaluated after, nothing is known
to decide a condition, so every way round the ring is followed.

So these are recursive functions, and the ruling that
non-recursive functions are always unfolded does not speak of
them. The bound of §22.7 mostly measured how far round the ring
to unfold them.

Tried in its place: in a value evaluated after, a call stays a
call where the function is in a ring of calls, read from what is
written, and is unfolded otherwise. No bound.

| | the rule today | the ring test | a bound of 4 |
|---|---|---|---|
| steps of `specialize` | 154,503 | 176,649 | 188,258 |
| instances | 797 | 865 | 998 |
| parts left | 28,608 | 40,396 | 51,422 |
| steps of the function made, one text | 22,456 | 22,158 | 21,086 |
| calls it makes, one text | 2,280 | 2,054 | 1,425 |
| steps of the function made, twelve texts | 397,610 | 392,592 | not run |

With the ring test the twelve texts give the same trees as the
engine. It ends with no bound, and every function that is in no
ring is unfolded. What the bound of 4 gains beyond it is from
unfolding recursive functions a few turns, which is another
question.

Reading what is written misses a function handed over as a
value and called by its parameter's name, the case the
maintainer set aside on 2026-12-10.

### 22.11 Asks, in place of §22.8

1. **The ring test in place of the rule.** In a value evaluated
   after, a call stays a call where the function is in a ring of
   calls as written, and is unfolded otherwise. Recommended: yes,
   built in a pull request of its own. No bound is asked for.
2. **Unfolding recursive functions a few turns** is not taken up.
   Recommended: yes, leave it; it gains 5 in 100 steps here for a
   function a quarter larger again.
3. **The limit of §22.5 is left**: an entry not yet evaluated is
   the same only as itself. Recommended: yes.

"Ring" is used here as plain English for functions that call
each other round to the first; it is not put forward as a term.

### 22.12 Ruled, 2026-12-10

The maintainer: "Agreed on all three. The ring test is better
than the depth bound. There might still be cases where unfolding
unrelated functions causes similar issues - we'll just keep an
eye out and deal with them when we find them."

So: the ring test takes the place of the rule, built next in a
pull request of its own; unfolding recursive functions a few
turns is left; the limit of §22.5 is left. No bound is built. A
case where unfolding functions in no ring costs as much is dealt
with when one is found.

## 23. Built, 2026-12-10: in a value evaluated after, only a function in a ring of calls stays a call

Ruled in §22.12. This section is the build and what it showed.

### 23.1 What is built

In `next/kernel/machine.ts`. In a value evaluated after the body
is done, a call stays a call where the function is in a ring of
calls, and is unfolded otherwise. The ring is read from the
bodies as written: the functions a body names, and those they
name in turn. It is read once for each function.

A function handed over as a value and called by its parameter's
name is not seen, as §22.10 says.

### 23.2 A correction: what the values evaluated after are

I told the maintainer in session that most are arguments of
calls that stay calls, and gave an example of one. Both were
wrong. The example's argument is evaluated while the body is
specialized. Counted in the engine, of 6,796 values evaluated
after:

| made as | count |
|---|---|
| an entry of a structure that nothing read | 5,478 |
| an argument of a call of a composed function | 1,154 |
| other | 164 |

### 23.3 Measured

Specializing the parser engine over Allegretto's grammar:

| | before | after |
|---|---|---|
| steps of `specialize` | 154,503 | 176,649 |
| instances made | 797 | 865 |
| parts left | 28,608 | 40,396 |
| steps of the function made, twelve texts | 397,610 | 392,592 |
| steps of the function made, one text | 22,456 | 22,158 |
| calls it makes, one text | 2,280 | 2,054 |

The twelve texts give the same trees as the engine.

### 23.4 Two tests held figures that changed

Both are in `next/ext/specialize.test.ts`. Each changed figure
is an ask (§23.5).

**A function made that takes more steps.** The case hands on a
structure with an entry `h: byte(c.text, at)` that nothing reads.
The condition of the same body tests `byte(c.text, at)`. Before,
the entry was a call and was never run. Unfolded, it is the
condition's own expression. Equal expressions in one body are
worked out once, so the two are held as one value, and holding it
costs a step each turn. Over the case's two runs the function
made takes 52 steps in place of 47; the function as written takes
75. Had anything read the entry, the byte would now be read once
in place of twice.

So unfolding can add a step. It does so here through the rule
that equal expressions are worked out once, where one of the two
is never needed.

**A specialization that needs more steps.** Specializing `facts`
of `next/ext/lib/analysis.alg` took 927 steps and the test
allowed 2,000. It now takes 4,462. The function made runs the
test's reading in 22,658 steps in place of 23,686. The function
as written takes 21,869: the function made was slower than it
before, and is still.

### 23.5 Asks

1. The bound on the first case goes from 47 to 52 steps.
   Recommended: yes. The other choice is to hold an expression as
   one value only where both uses are sure to be needed, which is
   a change to another rule.
2. The second test allows 20,000 steps in place of 2,000.
   Recommended: yes. What the test holds, that the function made
   answers as written, is unchanged.
3. That the function made of `facts` is slower than the function
   as written is looked into after this. Recommended: yes, as its
   own item; it was so before this build.

### 23.6 Terms introduced

No terms introduced.

### 23.7 Ruled, 2026-12-10

The maintainer: "All asks confirmed as recommended".

So: the bound on the first case is 52 steps; the second test
allows 20,000 steps; why the function made of `facts` is slower
than the function as written is looked into as its own item.

Ruled with it, from the session: the tool stream's first four
requests (`docs/plans/trace-observer.md` §5.1) are taken up
next, ahead of lists, in one proposal and one pull request; its
last three wait for a proposal of their own.

### 23.8 A correction, 2026-12-10: the function made of `facts` is not slower

§23.4 and ask 3 of §23.5 say the function made of `facts` is
slower than the function as written. It is not. The measure was
wrong.

The test's reading hands both functions the grammar by a name of
the program. The first run that reads the name pays for
evaluating it, 1,832 steps, and the kernel remembers the value.
I ran the function made first and counted that cost against it.

Each run again, in turn, in one kernel:

| | steps |
|---|---|
| the function as written | 21,869 |
| the function made, with the ring test | 20,826 |

By the same subtraction the function made before the ring test
took 21,854 steps, as good as the function as written.

So the function made is 5 in 100 faster than the function as
written, and the item of ask 3 is closed: there is nothing to
look into. The rest of §23.4 stands; the steps of `specialize`,
927 and 4,462, do not rest on this measure.

## 24. Found and mended, 2026-12-10: a structure with an entry left unevaluated was taken for a known answer

A fault of mine, on `main` since §18 was built. A function made
answered wrongly. It is mended here and held by a test.

### 24.1 What was seen

The program, in the standard language:

```
Sq = Type.define({side: Int})
Rect = Type.define({side: Int, other: Int})
either(n: Int, a: Int) => if n == 0 then Sq(a) else Rect(a, a)
picked(n, a) => either(value.typed(n, Int), value.typed(a, Int)).side + 1
fast = spec(picked)
```

As written, `picked(1, 5)` gives 6 and `picked(0, 4)` gives 5.
The function made, `fast`, printed nothing for either.

### 24.2 The cause

§18 writes a call's answer in where the call stands, when the
instance's body came to a value that is known. The test asked
that the answer be a value settled before the call. It did not
ask what the value holds.

A structure can be made with its entries not yet evaluated. Each
such entry is an expression over what that instance was handed.
The structure itself is a value, so the test took it for a known
answer. The next call of the instance was handed something else,
and was given the first call's structure.

Seen directly: in the run above, one answer was taken as known
that held an entry not evaluated. It was a structure of two
entries, both unevaluated expressions. With the rule of §18
switched off, the function made prints 6 and 5.

### 24.3 The mend

In `next/kernel/machine.ts`, where an answer is taken as known:
the answer must also be known in full. A structure is known in
full when every entry is evaluated and is itself known in full.
The kernel had this test already (`knownInFull`), and uses it for
an argument.

### 24.4 Measured

The parser engine is specialized as before: 176,649 steps of
`specialize`, and the function made takes 392,592 steps over the
twelve texts. Nothing there relied on such an answer.

### 24.5 The test

`next/ext/standard/specialized.test.ts`: "a function made answers
as written where a branch gives a structure made of what it was
handed". It runs the program above, as written and as made, with
both branches. It fails with the mend taken out.

No condition of a test before this one is changed.

### 24.6 Asks

No asks. The mend narrows a rule to what §18 states: a known
answer.

### 24.7 Terms introduced

No terms introduced.
