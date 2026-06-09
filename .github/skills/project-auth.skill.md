---
name: project-auth
description: "Authentication and session-handling conventions for tests."
tags: [auth, session]
---

# Auth and Session

- Prefer storage-state or saved-session login where available.
- If the website requires sign-in, keep the flow generic and describe it as login/session handling rather than project-specific terminology.
- Keep credentials and secrets out of source control.
- Ensure tests fail with clear auth errors when setup is missing.
- If login is manual on first run, document the exact steps and keep them optional for users who already have session state.
