---
name: project-selector-rules
description: "Selector strategy and anti-pattern guidance for Playwright tests."
tags: [selectors, testing]
---

# Selector Rules

Priority order:
1. data-testid
2. role + accessible name
3. stable CSS selector
4. semantic fallback when needed

Never use:
- waitForTimeout as a synchronization strategy
- brittle nth-selector chains without stable scope

Use explicit assertions and deterministic waits.
