const fs = require('fs');
const path = require('path');

const args = new Set(process.argv.slice(2));

const requiredPaths = [
  'package.json',
  'playwright.config.ts',
  'README.md',
  '.github/AGENTS.md',
  '.github/TESTING-RULES.md',
  'specs/sample-plan.md',
  'tests/sample/sample.spec.ts'
];

const docsPaths = [
  'docs/README.md',
  'docs/architecture/README.md',
  'docs/architecture/SYSTEM-OVERVIEW.md',
  'docs/architecture/AGENT-ARCHITECTURE.md',
  'docs/agents/README.md',
  'docs/agents/planner.md',
  'docs/agents/generator.md',
  'docs/agents/healer.md',
  'docs/agents/runner.md',
  'docs/agents/runner-no-tokens.md',
  'docs/agents/analyst.md',
  'docs/setup.md',
  'docs/commands.md',
  'docs/agents.md',
  'docs/testing.md',
  'docs/reporting.md',
  'docs/presentation.md',
  'docs/auth-session.md',
  'docs/mcp.md',
];

const agentPaths = [
  'README-AGENTS.md',
  '.github/AGENTS.md',
  '.github/copilot-instructions.md',
  '.github/agents/Project-Test-Planner.agent.md',
  '.github/agents/Project-Test-Generator.agent.md',
  '.github/agents/Project-Test-Healer.agent.md',
  '.github/agents/Project-Test-Runner.agent.md',
  '.github/agents/Project-Test-Runner-No-Tokens.agent.md',
  '.github/agents/Project-Test-Analyst.agent.md',
  '.github/skills/project-auth.skill.md',
  '.github/skills/project-mcp-routing.skill.md',
  '.github/skills/project-selector-rules.skill.md',
  '.github/skills/project-test-naming.skill.md',
  '.github/skills/project-utils-index.skill.md'
];

const reportPaths = [
  'reports/README.md',
  'scripts/cleanup-reports.js'
];

const skillFiles = [
  '.github/skills/project-auth.skill.md',
  '.github/skills/project-mcp-routing.skill.md',
  '.github/skills/project-selector-rules.skill.md',
  '.github/skills/project-test-naming.skill.md',
  '.github/skills/project-utils-index.skill.md'
];

const agentSkillExpectations = {
  '.github/agents/Project-Test-Planner.agent.md': ['project-selector-rules', 'project-test-naming', 'project-mcp-routing'],
  '.github/agents/Project-Test-Generator.agent.md': ['project-selector-rules', 'project-auth', 'project-test-naming', 'project-utils-index', 'project-mcp-routing'],
  '.github/agents/Project-Test-Healer.agent.md': ['project-selector-rules', 'project-auth', 'project-utils-index', 'project-mcp-routing'],
  '.github/agents/Project-Test-Runner.agent.md': ['project-selector-rules', 'project-test-naming', 'project-mcp-routing'],
  '.github/agents/Project-Test-Runner-No-Tokens.agent.md': ['project-selector-rules', 'project-test-naming'],
  '.github/agents/Project-Test-Analyst.agent.md': ['project-selector-rules', 'project-test-naming', 'project-mcp-routing']
};

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1] : '';
}

function parseSkillReferences(frontmatter) {
  const lines = frontmatter.split('\n');
  const skills = [];
  let inSkills = false;
  for (const line of lines) {
    if (/^skills:\s*$/.test(line.trim())) {
      inSkills = true;
      continue;
    }
    if (inSkills) {
      const item = line.match(/^\s*-\s+([A-Za-z0-9_-]+)/);
      if (item) {
        skills.push(item[1]);
        continue;
      }
      if (line.trim() !== '' && !line.startsWith(' ')) {
        inSkills = false;
      }
    }
  }
  return skills;
}

function readFileSafe(filePath) {
  try {
    return fs.readFileSync(path.resolve(filePath), 'utf8');
  } catch {
    return '';
  }
}

const missingPaths = requiredPaths.filter((entry) => !fs.existsSync(path.resolve(entry)));

if (args.size === 0 || args.has('--docs')) {
  missingPaths.push(...docsPaths.filter((entry) => !fs.existsSync(path.resolve(entry))));
}

if (args.size === 0 || args.has('--agents')) {
  missingPaths.push(...agentPaths.filter((entry) => !fs.existsSync(path.resolve(entry))));
}

if (args.size === 0 || args.has('--mcp')) {
  const mcpConfigPath = path.resolve('.vscode/mcp.json');
  if (!fs.existsSync(mcpConfigPath)) {
    missingPaths.push('.vscode/mcp.json');
  }
}

if (args.size === 0 || args.has('--docs')) {
  missingPaths.push(...reportPaths.filter((entry) => !fs.existsSync(path.resolve(entry))));
}

try {
  require.resolve('@playwright/test');
} catch (error) {
  missingPaths.push('node_modules/@playwright/test');
}

if (args.size === 0 || args.has('--agents')) {
  const availableSkills = new Set();
  for (const skillPath of skillFiles) {
    const content = readFileSafe(skillPath);
    const frontmatter = parseFrontmatter(content);
    const nameMatch = frontmatter.match(/(^|\n)name:\s*([A-Za-z0-9_-]+)/);
    if (!frontmatter || !nameMatch || !/description:\s*.+/.test(frontmatter)) {
      missingPaths.push(`${skillPath} (invalid skill frontmatter)`);
      continue;
    }
    availableSkills.add(nameMatch[2]);
  }

  for (const [agentPath, expectedSkills] of Object.entries(agentSkillExpectations)) {
    const content = readFileSafe(agentPath);
    const frontmatter = parseFrontmatter(content);
    if (!frontmatter || !/name:\s*.+/.test(frontmatter) || !/description:\s*.+/.test(frontmatter) || !/tools:\s*\[/.test(frontmatter) || !/skills:\s*/.test(frontmatter)) {
      missingPaths.push(`${agentPath} (invalid agent frontmatter)`);
      continue;
    }

    const referencedSkills = parseSkillReferences(frontmatter);
    for (const skill of expectedSkills) {
      if (!referencedSkills.includes(skill)) {
        missingPaths.push(`${agentPath} (missing required skill: ${skill})`);
      }
      if (!availableSkills.has(skill)) {
        missingPaths.push(`${agentPath} (references undefined skill: ${skill})`);
      }
    }

    if (!/Boundaries:|Strict rules:/.test(content) || !/Route|redirect|BOUNDARY VIOLATION/i.test(content)) {
      missingPaths.push(`${agentPath} (missing explicit boundary and redirect guidance)`);
    }
  }
}

if (missingPaths.length > 0) {
  console.error('Template validation failed. Missing required files:');
  for (const entry of missingPaths) {
    console.error(`- ${entry}`);
  }
  process.exit(1);
}

console.log('Template validation passed.');
if (fs.existsSync(path.resolve('.vscode/mcp.json'))) {
  console.log('MCP config detected at .vscode/mcp.json.');
} else {
  console.log('Optional: create .vscode/mcp.json when you want project-specific MCP integration.');
}