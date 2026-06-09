---
name: project-mcp-routing
description: "Read-only MCP tool routing guidance for project agents."
tags: [mcp, routing]
---

# MCP Routing

Server alias: `project-mcp` in `.vscode/mcp.json`.

Read-only usage policy:
- Use search tools for docs/framework/backend references.
- Do not use mutation/write tools by default.

Efficiency:
- Prefer specific indexes over broad search.
- Use one query + one refinement when needed.

Common read-only use cases:
- Framework/component behavior
- Documentation and setup guidance
- Backend contract or API shape lookup
- Accessibility and selector confidence checks
