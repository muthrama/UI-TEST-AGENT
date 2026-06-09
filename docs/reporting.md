# Reporting

This template ships with Playwright HTML reporting and a simple command to open the latest run.

## Commands

- `npm run report` - open the latest HTML report
- `npm run report:open` - same as `npm run report`

## What To Present

When you share results with a team, include:

- what was executed
- what passed and failed
- the report location or screenshot evidence if needed
- any environment assumptions such as login state or base URL

## Good Practice

- Treat the report as the primary presentation layer for a test run.
- Use the analyst role to summarize trends or recurring failures.
- Keep manual summaries short and focused on action items.

## Retention

Use `npm run reports:clean` when you want to remove generated Playwright report artifacts and keep the workspace focused on the latest run.