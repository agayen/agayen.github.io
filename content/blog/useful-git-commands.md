---
title: Useful git commands, from basic to advanced
date: 2026-12-03
summary: The git commands I use most, from everyday basics to history rewriting and recovery, with a note on which ones can lose work and how to get it back.
tags: [git, tooling, productivity]
---

Most of git is a few commands used every day. The rest are for the moments when something has gone wrong, a branch is tangled, or a bug has to be traced back through months of history. This post goes from the everyday basics to the advanced commands, with a warning wherever a command can throw work away. For the same toolchain behind this site, see [how this site is built](/blog/building-this-site).

## Basics: see what is happening

```bash
git status                 # what changed, what is staged, which branch you are on
git diff                   # unstaged changes
git diff --staged          # changes that are staged for the next commit
git log --oneline --graph --decorate --all
```

Run `git status` often. It is the cheapest way to avoid committing the wrong files.

## Basics: save work

```bash
git add -p                 # stage hunks one by one, so you commit only what you meant to
git commit -m "Explain the why in one line"
git commit --amend         # change the last commit's message or add a forgotten file
```

`git add -p` is worth learning early. It lets you split one messy working tree into several clean commits.

To stop tracking a file without deleting it from disk, use `git rm --cached <file>` and add the file to `.gitignore`.

## Basics: branches

```bash
git switch -c feature/login    # create a branch and switch to it
git switch main                # switch back
git branch -d feature/login    # delete a merged branch
```

`git switch` and `git restore` replace the older `git checkout` for most uses. They do the same jobs with clearer names.

## Remotes

```bash
git remote -v                       # where the remote points
git fetch --prune                   # download changes and remove deleted remote branches
git pull --rebase                   # update your branch, replaying your commits on top
git push -u origin feature/login    # push and remember the upstream branch
```

`git fetch` only downloads. Nothing in your working tree changes until you merge or rebase. That makes it the safe first step when you are not sure what the remote has.

## Undo: the safe way

```bash
git restore --staged <file>    # unstage a file, keep the changes
git restore <file>             # discard the changes in a file (cannot be undone)
git revert <sha>               # add a new commit that undoes an earlier one
```

`git revert` is the right choice for a commit that is already shared. It adds history rather than rewriting it, so teammates do not get surprised.

## Undo: rewriting your own history

```bash
git reset --soft HEAD~1    # undo the last commit, keep its changes staged
git reset --mixed HEAD~1   # undo the last commit, keep its changes unstaged (the default)
git reset --hard HEAD~1    # undo the last commit and DISCARD its changes
```

Use `reset` for commits that only exist on your machine. Do not use it on commits that others have already pulled.

`--hard` removes uncommitted changes as well. Git does not warn you about that, so check `git status` first.

## Getting lost work back

Git keeps a log of where `HEAD` has been, even after a reset:

```bash
git reflog
git reset --hard <sha-from-reflog>    # return to the state at that point
```

Commits that are no longer on any branch can usually be recovered this way for a long time. Uncommitted changes that were discarded with `git restore` or `reset --hard` cannot be recovered this way, which is why committing or stashing first is a good habit.

## Stash: park work for a while

```bash
git stash push -m "half-done login form"   # save uncommitted changes
git stash push -u                          # include untracked files too
git stash list
git stash pop                              # apply the newest stash and remove it
git stash apply stash@{1}                  # apply a specific stash and keep it
```

## Rebase: a clean history

```bash
git rebase main                 # replay your branch on top of the latest main
git rebase -i HEAD~3            # edit the last three commits interactively
```

In the interactive editor, `pick` keeps a commit, `reword` changes its message, `squash` merges it into the one above, `fixup` does the same but drops its message, and `drop` removes it.

For small fixes to an earlier commit, mark the fix with `--fixup` and let git place it for you:

```bash
git commit --fixup <sha>
git rebase -i --autosquash main
```

Rebasing changes commit IDs. Only rebase branches that you have not shared, or coordinate with the people who use them.

## Cherry-pick and find the bad commit

```bash
git cherry-pick <sha>          # copy one commit onto the current branch
```

When a bug appears and you do not know which commit caused it, `git bisect` finds it with a binary search:

```bash
git bisect start
git bisect bad                 # the current commit is broken
git bisect good v1.2.0         # this older commit worked
git bisect run ./test.sh       # let a script decide good or bad at each step
git bisect reset               # return to where you started
```

## Search the history

```bash
git log -S "retryCount" --oneline    # commits that added or removed this string
git log -G "fetch\(.*timeout" --oneline   # commits whose diff matches this regex
git log --author="Name" --since="2 weeks ago" --oneline
git blame -L 40,60 src/lib/blog.ts   # who last changed lines 40 to 60, and in which commit
git show <sha>                        # the full change for one commit
```

`git log -S` is often the fastest way to find when a piece of code was added or removed.

## Compare branches

```bash
git diff main...feature        # changes on feature since it split from main
git diff main feature          # the difference between the two branch tips
```

The three-dot form compares against the common ancestor. It shows what the feature branch changed, not what main changed since.

## Worktrees: two checkouts at once

```bash
git worktree add ../project-hotfix hotfix/cache   # a second working folder on another branch
git worktree list
git worktree remove ../project-hotfix
```

A worktree lets you fix a hotfix without stashing the feature you are in the middle of.

## Clean up untracked files

```bash
git clean -nd    # dry run: show what would be deleted
git clean -fd    # delete untracked files and folders
```

Always run the dry run first. `git clean` does not move files to a trash folder.

## Force push, safely

```bash
git push --force-with-lease
```

A plain `--force` overwrites the remote even if someone else has pushed since you last looked. `--force-with-lease` refuses to overwrite a branch that has changed under you, which is almost always what you want after a rebase.

## Aliases worth adding

```bash
git config --global alias.lg "log --oneline --graph --decorate --all"
git config --global alias.st "status -sb"
git config --global alias.last "log -1 HEAD --stat"
```

Then `git lg` shows the branch graph, and `git st` gives a short status.

## The rule of thumb

Before any command that rewrites history or discards changes (`reset --hard`, `restore`, `clean -f`, `rebase`, `push --force`), run `git status` and `git log --oneline -5`. If the work matters, commit it or stash it first. Most of git's recovery tools only help with what has been committed.
