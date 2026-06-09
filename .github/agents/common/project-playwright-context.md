# Project Playwright Context

Shared context for template agents:
- Base URL is environment-driven via `PROJECT_BASE_URL`
- Tests should be independent and deterministic
- Prefer stable selectors and explicit assertions
- Use read-only MCP retrieval for design/docs lookups when needed
