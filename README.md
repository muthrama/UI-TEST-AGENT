# Playwright AI Template

**Generic Playwright testing with AI agents, reporting, and optional read-only MCP support**

Reusable template for any web project with:
- Playwright test execution
- Agent-driven planning, generation, healing, and analysis
- Architecture, agent, and report documentation for a fresh project
- Optional MCP integrations when a project needs them

This template stays generic by design. The agent roles, docs, commands, and MCP wiring are preserved, while the project-specific app details are supplied later by the user.

## Prerequisites

Before you start, make sure you have:

| Requirement | Version | Purpose |
|---|---|---|
| Node.js | 18+ | Runtime |
| Git | any | Source control |
| VS Code | latest | Editor + AI agents |
| GitHub Copilot | latest | AI agent chat |
| GitHub Copilot Chat | latest | Agent picker and chat workflows |

> Note: no pipeline or CI toolchain is required for the base template. Local test execution should work without extra infrastructure.

If your project needs authentication, document the login/session flow in [docs/auth-session.md](docs/auth-session.md) instead of hard-coding project-specific language here.

---

## Quick Setup

**Just want to get started? Begin here:**

```bash
# 1. Install and validate
npm run setup:full

# 2. Verify the starter test
npm run test:sample

# 3. Open the docs you will use most often
# - docs/README.md
# - docs/architecture/README.md
# - docs/agents/README.md
```

> Important: `setup:full` installs dependencies, downloads browsers, and validates the template baseline.

That is enough to confirm the template is working on a fresh clone.

## Zip Handoff Checklist

If you share this project as a zip file, recipients should follow this exact sequence:

1. Extract the zip.
2. Open the root folder in VS Code.
3. Install recommended extensions when prompted (especially GitHub Copilot and GitHub Copilot Chat).
4. Run `npm run setup:full`.
5. Run `npm run test:sample`.
6. Run `npm run validate:agents`.

What this confirms:
- Playwright is installed and browser binaries are ready.
- The starter test executes successfully.
- All six agents and required skills are present with boundary rules.

> Auth expired later? Re-run your project’s session refresh step or recreate storage state as documented in [docs/auth-session.md](docs/auth-session.md).

---

## Architecture Diagram

```mermaid
flowchart TB
    U[User Commands] --> A[AI Agent Layer]
    A --> M[MCP Tool Provider Layer]
    M --> W[Hybrid Wrapper Layer]
    W --> P[Playwright Test Layer]
    P --> S[Target Application Layer]

    subgraph Agents[Specialist Agents]
        G[Generator]
        H[Healer]
        PL[Planner]
        R[Runner]
        RN[Runner No Tokens]
        AN[Analyst]
    end

    U --> Agents
    Agents --> A
```

The template is intentionally layered so each concern stays separate:
- commands start with the user
- specialist agents coordinate the work
- MCP is optional and read-only by default
- Playwright handles browser-level execution
- the target application stays outside the template itself

---

## AI Agents - Your Testing Assistants

Six specialist agents handle the main testing tasks. Each one has a narrow, clear purpose.

### Test Planner - Plan what to test
**Agent**: `Project-Test-Planner`  
**What it does**: Explores web applications and creates test plans and scenario documents.

**Sample Requests**:
```text
Project-Test-Planner analyze the homepage and create a test plan
Project-Test-Planner what edge cases should I test for filtering?
Project-Test-Planner explore the app and suggest test scenarios
```

### Test Generator - Create test code
**Agent**: `Project-Test-Generator`  
**What it does**: Converts test plans into working Playwright test files.

**Sample Requests**:
```text
Project-Test-Generator create tests from specs/sample-plan.md
Project-Test-Generator generate a test for login flow validation
Project-Test-Generator implement tests for the search feature
```

### Test Healer - Fix failing tests
**Agent**: `Project-Test-Healer`  
**What it does**: Analyzes failing tests and applies targeted fixes.

**Sample Requests**:
```text
Project-Test-Healer fix the failing test in the sample suite
Project-Test-Healer this test keeps timing out, can you help?
Project-Test-Healer replace brittle waits with proper assertions
```

### Test Runner No Tokens - Quick execution
**Agent**: `Project-Test-Runner-No-Tokens`  
**What it does**: Fast local execution with no AI or MCP usage.

**Sample Requests**:
```text
Project-Test-Runner-No-Tokens run the sample test quickly
Project-Test-Runner-No-Tokens execute the smoke tests
Project-Test-Runner-No-Tokens validate the navigation tests
```

### Test Runner - Smart execution
**Agent**: `Project-Test-Runner`  
**What it does**: Execution with richer context when you want more assistance.

**Sample Requests**:
```text
Project-Test-Runner run tests with detailed insights
Project-Test-Runner execute and analyze the failing tests
Project-Test-Runner run comprehensive testing with reporting
```

### Test Analyst - Analyze results
**Agent**: `Project-Test-Analyst`  
**What it does**: Reviews test reports and identifies failure patterns in read-only mode.

**Sample Requests**:
```text
Project-Test-Analyst analyze the latest test failures
Project-Test-Analyst why are my tests flaky?
Project-Test-Analyst what patterns do you see in recent runs?
```

### How to Use Agents
1. In VS Code Chat, choose the right agent for the job.
2. Give the agent the smallest useful task.
3. Hand off from Planner -> Generator -> Runner -> Analyst -> Healer when needed.

---

## Quick Commands

### Essential Commands
```bash
# Run the built-in starter test
npm run test:sample

# Run the quick local suite
npm run test:quick

# Open the latest HTML report
npm run report

# Clean generated report artifacts
npm run reports:clean
```

### Setup Commands
```bash
npm run setup:project     # Install dependencies and browsers
npm run setup:full        # Complete setup with validation
npm run setup:validate    # Check the template structure
```

### Troubleshooting
```bash
npm run validate:docs     # Check the docs layer
npm run validate:agents   # Check agent docs and guidance
npm run validate:mcp      # Check MCP configuration
npm run mcp:sample        # Prove MCP request/response path is working
npm run validate:its      # Validate intelligent testing docs + agent/skill boundaries
```

If something fails, use `Project-Test-Healer` for targeted repair or `Project-Test-Analyst` for read-only investigation.

---

## Intelligent Testing Systems

### 1. Skills System
Shared skills provide consistent, reusable intelligence across all agents:
- Centralized domain guidance in `.github/skills/`
- Role-specific skill loading per agent frontmatter `skills:`
- Common rules for selectors, naming, auth/session, MCP routing, and utilities
- Reduced duplication and drift across agents

### 2. Learning & Improvement
The template improves quality over repeated runs through explicit feedback loops:
- Report-first review and failure pattern analysis via `Project-Test-Analyst`
- Plan -> Generate -> Run -> Heal -> Analyze handoff cycle
- Stable naming and scenario IDs for easier trend tracking
- Validation scripts that prevent role/skill drift over time

### 3. Self-Healing Mechanisms
Healing stays safe and targeted instead of broad rewrites:
- `Project-Test-Healer` focuses on minimal fixes only
- Anti-pattern correction (for example replacing brittle waits)
- Re-run and verify after each repair step
- Strict redirection when the task belongs to another agent

### 4. CSS-First -> Semantic -> Cache Flow
Selector strategy follows a deterministic waterfall before using costly paths:
- CSS/data-testid/role-first approach from shared selector rules
- Semantic fallback when stable selectors are unavailable
- Reuse known-good patterns in future updates and docs
- Keep app-specific selector details out of the base template

```mermaid
flowchart TD
    A[Test Request] --> B[Skills System]
    B --> C[Learning and Improvement]
    C --> D[Self-Healing Mechanisms]
    D --> E[CSS-First -> Semantic -> Cache]
    E --> F[Validated Test Outcome]
    F --> C
```

Verification commands for these systems:

```bash
npm run validate:agents   # skills + boundaries + redirect rules
npm run validate:its      # intelligent systems docs + agent/skill checks
npm run test:quick        # execution proof on current template tests
```

---

## Architecture & Verification

### Systematically Verified
This template includes built-in checks to verify architecture claims:
- Node dependencies and Playwright availability
- Required docs and architecture pages
- Agent files, skill definitions, and boundary contracts
- MCP configuration presence and guidance
- Starter and quick test execution capability

```bash
npm run setup:validate
npm run validate:all
npm run verify:architecture
```

### Project Structure
Core folders and responsibilities:
- `specs/` -> scenario plans and test documentation
- `tests/` -> executable Playwright tests
- `.github/agents/` -> six specialist agent definitions
- `.github/skills/` -> shared skill contracts used by agents
- `docs/architecture/` -> architecture and handoff documentation
- `scripts/` -> setup, validation, and report cleanup helpers

### Enterprise-Ready Characteristics
- Clear agent specialization with strict boundary redirects
- Deterministic setup and validation for zip handoff users
- Token-aware execution options (`Runner` vs `Runner-No-Tokens`)
- Reusable documentation model for planning, testing, and reporting

---

## Execution Flow Examples

### Example 1: Standard Test Run
```bash
npm run test:quick

Template execution flow:
- validate the starter structure
- run the sample test
- generate an HTML report
- open the report if needed
```

### Example 2: New Test Generation
```text
Project-Test-Generator "Create a test from specs/sample-plan.md"

Flow:
- Planner writes the scenario
- Generator converts it into test code
- Runner executes it
- Analyst reviews the result
```

### Example 3: Healing Cycle
```text
Project-Test-Healer "Fix the failing sample test"

Flow:
- inspect the failure
- apply a minimal repair
- rerun the test
- verify the report
```

### Example 4: Planning Cycle
```text
Project-Test-Planner "Map the main user journey"

Flow:
- explore the application
- identify key user actions
- write the scenario plan
- hand off to the generator
```

### Example 5: Fast Iteration Cycle
```text
Project-Test-Runner-No-Tokens "Run the current smoke test"

Flow:
- execute the test locally
- inspect the report
- apply the healer if needed
- repeat until stable
```

---

## Template Architecture

This template is split into a small set of clear layers:

- [docs/architecture/README.md](docs/architecture/README.md) for the architecture index
- [docs/architecture/SYSTEM-OVERVIEW.md](docs/architecture/SYSTEM-OVERVIEW.md) for the template flow
- [docs/architecture/AGENT-ARCHITECTURE.md](docs/architecture/AGENT-ARCHITECTURE.md) for the agent model
- [docs/agents/README.md](docs/agents/README.md) for per-agent pages
- [docs/reporting.md](docs/reporting.md) for report usage
- [docs/presentation.md](docs/presentation.md) for result presentation

## Documentation Map

- [docs/README.md](docs/README.md) - documentation index
- [docs/architecture/README.md](docs/architecture/README.md) - architecture overview
- [docs/agents/README.md](docs/agents/README.md) - agent reference library
- [docs/setup.md](docs/setup.md) - installation and customization path
- [docs/commands.md](docs/commands.md) - command reference
- [docs/testing.md](docs/testing.md) - test workflow and conventions
- [docs/reporting.md](docs/reporting.md) - report usage and result presentation
- [docs/presentation.md](docs/presentation.md) - how to summarize and present results
- [docs/auth-session.md](docs/auth-session.md) - login/session handling guidance
- [docs/mcp.md](docs/mcp.md) - optional read-only MCP setup

## Pro Tips

- Pick the smallest agent that fits the task.
- Keep selectors stable and avoid arbitrary waits.
- Treat the HTML report as the main presentation layer for test results.
- Keep project-specific app details out of the base template until the target is known.

---

## Agent Set

- Project-Test-Planner
- Project-Test-Generator
- Project-Test-Healer
- Project-Test-Runner
- Project-Test-Runner-No-Tokens
- Project-Test-Analyst
