# Template Testing Rules

## Mandatory
- No `waitForTimeout` in tests.
- Prefer stable selectors (`data-testid`, role+name, then CSS fallback).
- Preserve test isolation and cleanup.
- Keep tests deterministic and environment-safe.

## Recommended
- Keep one responsibility per test case.
- Use explicit assertions for visible state changes.
- Keep retries low and investigate flaky behavior.
