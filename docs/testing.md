# Testing

## Test Flow

1. Write a scenario plan in `specs/`.
2. Generate a test in `tests/`.
3. Run the test with `npm run test:sample` or `npm run test:quick`.
4. Heal only the failing slice if something breaks.
5. Use the analyst when you want patterns and trends.

## Quality Rules

- Keep tests deterministic.
- Prefer stable selectors.
- Avoid arbitrary waits.
- Keep one responsibility per test case.
- Clean up state after each test where state is modified.

## Sample Coverage

The included sample test is intentionally self-contained so a new user can verify the template without a backend.

## When A Real App Needs Login

Describe the login/session flow generically:

- Where the login page lives
- Whether storage state is used
- How first-run sign-in works
- How to refresh or recreate session state