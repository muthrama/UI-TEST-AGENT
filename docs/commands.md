# Commands

## Setup

- `npm run setup:project` - install dependencies and browsers
- `npm run setup:full` - install and validate in one step
- `npm run setup:validate` - verify template readiness

## Validation

- `npm run validate:all` - template integrity check
- `npm run validate:docs` - docs-focused validation entry point
- `npm run validate:agents` - agent configuration validation entry point
- `npm run validate:mcp` - MCP configuration validation entry point
- `npm run validate:its` - intelligent testing system validation (docs + agent/skill boundaries)
- `npm run verify:architecture` - end-to-end architecture verification (validation + starter test)

## Testing

- `npm run test` - full test run with HTML reporter
- `npm run test:quick` - fast line-reporter execution
- `npm run test:sample` - run the built-in starter test only
- `npm run test:debug` - Playwright debug mode
- `npm run test:ui` - Playwright UI mode
- `npm run mcp:sample` - run one real MCP initialize/list/call flow
- `npm run compare:local-vs-mcp` - compare one local test run against MCP flow timing

## Reporting

- `npm run report` - open the latest HTML report
- `npm run report:open` - alias for opening the report

## Agent Help

- `npm run agents:list` - print the six agent names
- `npm run agents:help` - print the intended agent roles
- `npm run docs:help` - print the documentation map

## Notes

Use the planner, generator, healer, runner, and analyst agents through chat. The scripts above are the command surface that supports their workflow.

For zip-based onboarding, run: `npm run setup:full`, then `npm run test:sample`, then `npm run validate:agents`.