---
name: haiku-routing
description: >
  Save the main model's budget by delegating mechanical, low-reasoning work to a Haiku 5.5
  subagent instead of doing it on Opus/Sonnet. Use when a step is simple and self-contained —
  renaming or moving files, reading or summarizing a file, searching the codebase (grep/glob),
  trivial find-and-replace edits, scanning logs, listing directories, or extracting a value —
  especially during long sessions where context/token budget is running low. Keep hard reasoning,
  design, architecture, debugging, and anything multi-step on the main model.
---

# Haiku Routing

Route cheap, well-specified work to Haiku 5.5; keep the main model for thinking.

## Route to Haiku (spawn a subagent with model: "haiku")
Delegate when the task is mechanical and the "what" is already decided:
- File ops: rename, move, delete, list, read/summarize a single file.
- Search: grep/glob to find where something is.
- Trivial edits: a named find-and-replace, a version bump, adding a known import.
- Extraction: pull one value/field out of a file or log; scan logs for a pattern.
Give a precise one-task prompt with the exact file/pattern and change; no latitude. Run independent ones in parallel.

## Keep on the main model
- Judgment: design, architecture, API shape, naming.
- Debugging root causes, reading across many files to form a conclusion.
- Non-trivial code, reviews, security calls, anything multi-step or ambiguous.

## Rule of thumb
If the subtask is a single unambiguous instruction a junior could follow without questions, send it to Haiku. If it needs a decision, keep it.
