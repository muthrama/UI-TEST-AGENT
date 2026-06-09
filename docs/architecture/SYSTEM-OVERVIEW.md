# System Overview

The template is built around a small set of predictable parts.

## Core Parts

- `specs/` for business-level test plans
- `tests/` for executable Playwright tests
- `docs/` for setup, architecture, testing, and reporting guidance
- `reports/` for human-readable notes and result summaries
- `scripts/` for setup, validation, cleanup, and helper commands
- `.github/` for agent and testing rules

## Flow

1. Install dependencies and browsers.
2. Validate the template structure.
3. Write a scenario plan.
4. Generate or edit a test.
5. Run the test.
6. Review the report.
7. Clean generated artifacts when needed.

## Design Principles

- The template must work on a fresh clone.
- Documentation should explain what to do before explaining how to customize.
- Generated artifacts should be easy to clean.
- Login/session guidance should remain generic until the target app is known.