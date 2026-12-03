# What this project needs of the project-orchestrator

> **Status: answered, three needs open** — written 2026-12-02 by the review session
> at the maintainer's request. It writes out the needs that §11.3 of
> `docs/plans/book-pass.md` names in one sentence. The maintainer
> confirmed the list the same day and handed it to
> `majodali/project-orchestrator`, which answers with questions or
> feedback. It binds nothing there until that project takes it up.
>
> **Reader**: the maintainer, and whoever plans the orchestrator's
> next work. Assumed known: §11.3 of `docs/plans/book-pass.md`, and
> the two trial plans, `docs/plans/reference-definitions-trial.md`
> and `docs/plans/harness-decided-trials.md`.
>
> **What it rests on**: the orchestrator's documents as read on
> 2026-12-02; its service repository was not read. A need marked
> *seen* was met or missed in this project's own work; one marked
> *read* answers something the orchestrator's documents say.

## 1. The three gates

Ruled 2026-12-02: the orchestrator serves this project first, on the
acceptance stream's case work, after three things.

1. Its pilot on `majodali/methodology-tools` has run real tasks.
2. It is promoted to C2, the class of this project. Its own
   classification says it must be before it orchestrates one.
3. It has a mode in which the owner approves each pull request (§3
   below).

The needs below are what it must also hold to do that work here.

## 2. Who may change which files

- **Lanes with files owned** (*seen*). Each task belongs to a lane,
  and a lane owns paths. A pull request whose files fall outside its
  lane fails a check. Here the table is
  `scripts/analyze/lanes.json` and the check is `npm run lint:lanes`.
  The orchestrator has no notion of a lane.
- **A fence for each task** (*seen*, both trials). A task's plan
  names the files it may touch and what must not change: existing
  test conditions, the kernel's interface, anything ruled. The check
  is by machine, not by the worker's word.
- **The oracle is not the worker's to edit** (*seen*). What proves a
  task done is written before the work and lies outside its fence.

## 3. Who merges

- **A merge rule for each task, of two** (*seen*). Either the owner
  approves the pull request, or it merges on green checks and a
  reviewer's pass. The orchestrator has only the second. This
  project uses the second only under a plan the owner ruled
  beforehand, with an oracle and a budget.
- **Never a rebase or a forced push** (*seen*). A branch takes
  `main` by a merge.
- **No task is cut from a task not yet merged** (*seen*, the first
  trial's rework).

## 4. Counts that only fall

- **Baselines** (*seen*). Four committed counts here may only fall.
  One is lowered in a commit of its own, made after the branch has
  `main` in it and the measure is run again. Two tasks lowering one
  file must conflict, so that the second measures again. The
  orchestrator has no such notion.
- **Tests are not weakened** (*seen*). A condition of an existing
  test changes only by the owner's word, and the pull request says
  so.

## 5. The shared documents

- **Not the only writer of the backlog** (*read*). The orchestrator
  is to become the only writer of its project's backlog. Here two
  streams and the owner write it, each its own items and its own
  lane's row, and the changelog has a section for each stream. It
  must write within those rules, or the rules change by a ruling
  first.
- **A state change does not run the whole gate** (*read*). The
  orchestrator commits to `main` at each change of state. Here a
  commit to `main` runs checks of several minutes. Either its state
  lives where no check watches, or the checks are filtered by path.

## 6. Review

All *seen*, in the two trials.

- A reviewer is given the diff and the plan, and nothing of the
  worker's account.
- A reviewer runs the oracle itself and reports what it printed.
- A mend is read by another reviewer than the one whose finding it
  answers.
- The session that hands out the work writes no code and no mend.
- A reviewer of a higher level reads each chunk against the
  project's goals, by questions the plan fixes.
- Every review round is kept in full where the owner can read it.

## 7. What is the owner's

- **A ruling is the owner's** (*seen*). A new rule, a new term, a
  changed test condition. A task that meets one parks the question
  and goes on with the rest. It does not decide, and it does not
  stop.
- **One report at the end, in four parts** (*seen*): asks, what is
  already covered, what changed, terms introduced.
- **A budget** (*seen*): days or pull requests, after which the work
  stops and reports.

## 8. What is measured

All *seen*; the first trial could not report some of these.

- The owner's attention, in minutes.
- Pull requests opened, merged, held and reverted; review rounds;
  findings by kind; rework.
- Usage for each pull request and each role. The first trial spent
  about four tenths of a week's subscription in under five hours and
  could not say where.
- A model for each role, named in the brief and in no file of the
  repository.

## 9. The machine it runs on

- **Heavy jobs one at a time** (*seen*). The whole suite, a corpus
  comparison and a fault probe do not share one container: the
  process is killed for want of memory.
- **A fault probe runs on a copy of the tree**, never in place
  (*seen*).

## 10. What the orchestrator gets from this project

By the same ruling: its state model is a named specification for
milestone 7's planning model, and after milestone 7 its core is
written as a model on this platform. Nothing of that is owed before
then.

## 11. The orchestrator's answer

Added 2026-12-03. `majodali/project-orchestrator` recorded this list
on its plan as the line P6 (adoption by Allegro), and answered each
need. Nothing of the answer is built yet. Three words below are the
orchestrator's and are not taken into this project's vocabulary: a
*node* is a unit of its plan, a *fence* is a node's list of
permitted paths with exclusions, and an *acceptance check* is paths
with a command, outside the fence, written before the work: what
this document calls the oracle.

| Need | Answer | State |
|---|---|---|
| §1, the three gates | gates 1 and 2 are nodes of P6's plan; each node carries a merge rule, and this project's default is "owner approves" | met |
| §2, lanes | it builds none; `npm run lint:lanes` stays this project's check | met by this project |
| §2, a fence for each task | each node carries a fence; the service reads the pull request's files and refuses the task's close if one is outside | met |
| §2, the oracle | held as an acceptance check; a pull request that touches it is refused | met |
| §3, a merge rule of two | on each node | met |
| §3, no rebase; no task cut from one not merged | not enforced yet; they stay this project's rules until P6's plan covers them | met by this project |
| §4, baselines | no answer | **open** |
| §4, tests are not weakened | existing tests are protected by leaving them out of the fence | **open in part** |
| §5, the backlog | it writes neither the backlog nor the changelog for now; a task's pull request updates its own item, row and section | met for now |
| §5, a state change | its state lives in a repository of its own and never commits to this project's `main` | met |
| §6, review | all six: the reviewer gets the diff, the criteria, the acceptance check and the check results, runs the check, and is a new session each time; the session that hands out work writes no code; the parent node's verification is the higher level; every report is kept | met |
| §7, the owner's | a parked decision blocks only its node's merge; a budget sits on a parent node; one report of four parts ends a run | met |
| §8, what is measured | attention by kind, time and the owner's estimate; pull requests, rounds, findings, rework; usage by pull request and role; models named in no file | met |
| §9, the machine | it enforces neither rule; this project writes both in its own instructions | met by this project |

**The three open needs**, which the maintainer agreed are gaps and
took back to the orchestrator on 2026-12-03:

1. *Baselines.* A count that may only fall cannot be an acceptance
   check as described: lowering one means editing its file, and a
   pull request that touches an acceptance check is refused. The need
   stands as §4 states it.
2. *Tests are not weakened.* Leaving a test file out of the fence
   protects a file the task does not touch. A task that adds a test
   to an existing file has that file inside its fence, and its
   existing conditions are then unprotected. The need is a check on
   the change to a test file, not on its path.
3. *The backlog giving way to the orchestrator's state.* The answer
   says the owner intends this, by a later ruling. Two things here
   read the backlog's ids, the lane check and the stream-plan check,
   and the kernel stream is not run by the orchestrator. Both need a
   plan before that ruling.

**What this project does**, by the maintainer's word of 2026-12-03:
the two rules of §9 go into `CLAUDE.md`, in a pull request of its
own.

