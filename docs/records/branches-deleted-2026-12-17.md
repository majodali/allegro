# Remote branches to delete, 2026-12-17

The maintainer confirmed on 2026-12-17 that the old `claude/` branches with no open pull
request are deleted, all but `claude/instance-answer-opened`, which stays by the ruling that
left it unmerged. The session's access refuses the deletion of a remote branch, so the
maintainer deletes them. Each is listed with the commit it stood at, so that it can be made
again with `git push origin <commit>:refs/heads/<name>` while the host still holds the commit.
The branches under `majodali/` and `archive/` are the maintainer's and are left.

| Branch | Commit | What it held |
|---|---|---|
| `claude/carry-structures` | `75a84b4fc6452c3a760ecf9a54e126ebd9bb64f7` | a trial of B-174, marked not for merge |
| `claude/d2a-types-alg` | `1681a7d104858cb0a9fc5531933d0ce2b0a48c9d` | merged; holds nothing main lacks |
| `claude/element-facts` | `bd262a26ab1d92adea99ce105d9f6579ed9aa946` | two commits on a call of a function to itself |
| `claude/harness-rulings` | `4c96c9ff03178d6c674feff7ff28b4691ada54c9` | one merge commit |
| `claude/held-nothing-not-made-here` | `2035ede9e03cc749759bc1b41adc57b58ef3051e` | one commit of B-174 |
| `claude/kernel-structures-bits` | `2eb9f13ff412cbc76902ec08eda263cd7d119830` | a history from before 2026-11-15 that main does not hold as commits |
| `claude/one-way-ahead` | `935981ea5852d17a20d8316f1a382400479c3265` | six commits of 2026-12-05 |
| `claude/reach-measured` | `a5f657bcc30ece4b50220ccb33319692d78ebe71` | the experiment of 2026-12-16, marked not for merge |
