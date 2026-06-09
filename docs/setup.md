# Setup

## One-Command Install

Run:

```bash
npm run setup:full
```

This installs dependencies, downloads browsers, and validates the template baseline.

## What It Checks

- Required template files exist
- Playwright dependency is installed
- Sample test is present
- MCP configuration is optional, not mandatory

## What To Change For A Real Project

1. Set `PROJECT_BASE_URL` in your environment.
2. Replace `.vscode/mcp.json` if your project uses a different MCP endpoint.
3. Add your own `specs/` documents.
4. Replace the sample test with app-specific coverage.

## If Login Is Required

Some websites require a first-run sign-in. In that case, document:

- How to reach the login page
- Whether session state is stored
- Which environment variable or file holds the saved session
- What a user should do when the session expires