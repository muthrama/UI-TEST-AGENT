# Agent Quick Reference

This template includes six specialized agents:

- Project-Test-Planner: planning only
- Project-Test-Generator: creates tests from plans
- Project-Test-Healer: fixes failing tests
- Project-Test-Runner: AI/MCP-enhanced execution
- Project-Test-Runner-No-Tokens: local no-AI execution
- Project-Test-Analyst: read-only report analysis

All agents should follow `.github/TESTING-RULES.md`.

## Recommended Workflow

1. Use Project-Test-Planner to write a scenario plan in `specs/`.
2. Use Project-Test-Generator to turn the plan into executable tests.
3. Use Project-Test-Runner or Project-Test-Runner-No-Tokens to execute the tests.
4. Use Project-Test-Healer if a test is failing and needs a surgical fix.
5. Use Project-Test-Analyst when you need to interpret results without modifying files.

## Shared Principles

- Keep selectors stable and deterministic.
- Keep login/session handling generic for any website that requires sign-in.
- Use read-only MCP lookups when they help with structure or selector confidence.
