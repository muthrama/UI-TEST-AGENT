# Auth and Session

This template treats login/session handling as a generic website concern.

## Standard Language

Use wording like:

- login
- session state
- saved session
- first-run authentication
- session refresh

Avoid project-specific terminology unless the target app requires it.

## Recommended Pattern

- If a website supports persisted state, store it in a dedicated file.
- If the first run must be interactive, document that clearly.
- If the session expires, define the recovery step.

## What To Avoid

- Hard-coding secrets in the repository
- Hidden login steps that no one can reproduce
- Treating authentication as a one-off manual trick