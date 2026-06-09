# MCP

MCP is optional in this template.

## Default Rule

Use read-only MCP lookups when they help with:

- component behavior
- documentation lookup
- backend contracts
- selector confidence

Do not make write/mutation tools part of the default workflow.

## Configuration

- Add your server in `.vscode/mcp.json`
- Keep endpoint details project-specific
- Preserve read-only usage unless a workflow explicitly requires something else

## Guidance

If a project does not need MCP, leave the placeholder config empty or remove it.

## Quick MCP Run Validation

Use these commands to prove MCP is not only configured but actually handling tool calls:

```bash
npm run validate:mcp      # config-level validation
npm run mcp:sample        # initialize + tools/list + one tools/call
```

To compare one local test run against MCP flow timing:

```bash
npm run compare:local-vs-mcp
```