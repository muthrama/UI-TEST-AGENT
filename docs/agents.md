# Agents

This template includes six specialized agents.

## Planner

Use for exploring a website, defining scenarios, and creating business-level test plans in `specs/`.

## Generator

Use for turning approved plans into executable Playwright tests in `tests/`.

## Healer

Use for fixing failing tests with minimal, targeted changes.

## Runner

Use for execution with richer MCP-aware context when useful.

## Runner No Tokens

Use for local execution when you want speed and no AI overhead.

## Analyst

Use for read-only review of test output, logs, and execution trends.

## Shared Boundaries

- Planner writes plans, not code.
- Generator writes tests, not plans.
- Healer fixes existing tests, not new strategy.
- Runner executes, it does not edit files.
- Runner No Tokens never uses MCP or AI tools.
- Analyst reads and explains; it does not mutate.