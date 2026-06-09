# Template Testing Instructions

You are working in a reusable Playwright template project.

## Critical Rules
All agents must follow `.github/TESTING-RULES.md`.

## Agent Names
- @Project-Test-Planner
- @Project-Test-Generator
- @Project-Test-Healer
- @Project-Test-Runner
- @Project-Test-Runner-No-Tokens
- @Project-Test-Analyst

## Context
- Base URL from `PROJECT_BASE_URL` env var (default `https://example.test.local/`)
- Keep selectors stable and avoid arbitrary waits
- Keep login/session terminology generic for any site that requires authentication
- Keep MCP usage read-only unless user explicitly requests write operations
