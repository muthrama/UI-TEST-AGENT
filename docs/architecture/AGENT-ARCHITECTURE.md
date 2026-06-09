# Agent Architecture

The template preserves six specialist agents with clean handoff boundaries.

## Agent Roles

- Planner: creates scenarios and plans
- Generator: turns approved plans into tests
- Healer: fixes broken tests with minimal change
- Runner: executes with richer context when useful
- Runner No Tokens: executes locally without AI overhead
- Analyst: reviews outputs and explains patterns

## Shared Contract

- Planner does not write test code.
- Generator does not invent the overall strategy.
- Healer does not redesign the test suite.
- Runner does not become a planning agent.
- Runner No Tokens stays free of MCP and AI usage.
- Analyst stays read-only.

## Handoff Pattern

1. Planner defines the scenario.
2. Generator implements the test.
3. Runner executes it.
4. Healer addresses failures.
5. Analyst summarizes the outcome.

## Why This Structure Works

- It keeps responsibilities clear.
- It makes prompts smaller and more predictable.
- It lets teams choose speed or richer assistance without changing the template shape.