const { spawn } = require('child_process');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseSseJson(bodyText) {
  const trimmed = bodyText.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return JSON.parse(trimmed);
  }

  const lines = bodyText.split(/\r?\n/);
  const dataLines = lines
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trim());

  if (dataLines.length === 0) {
    throw new Error('No MCP data payload returned');
  }

  return JSON.parse(dataLines.join('\n'));
}

async function postMcp(mcpUrl, payload, sessionId) {
  const headers = {
    Accept: 'application/json, text/event-stream',
    'Content-Type': 'application/json',
  };

  if (sessionId) {
    headers['mcp-session-id'] = sessionId;
  }

  const response = await fetch(mcpUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`MCP HTTP ${response.status} ${response.statusText}`);
  }

  const body = await response.text();
  const returnedSessionId = response.headers.get('mcp-session-id') || sessionId || '';

  if (!body || body.trim() === '') {
    return {
      sessionId: returnedSessionId,
      result: {},
    };
  }

  const parsed = parseSseJson(body);

  if (parsed.error) {
    throw new Error(JSON.stringify(parsed.error));
  }

  return {
    sessionId: returnedSessionId,
    result: parsed.result,
  };
}

function pickCandidateCalls(tools) {
  const calls = [];

  const byName = new Map();
  for (const tool of tools) {
    byName.set(tool.name, tool);
  }

  if (byName.has('browser_navigate')) {
    calls.push({ name: 'browser_navigate', arguments: { url: 'https://example.com' } });
  }
  if (byName.has('browser_snapshot')) {
    calls.push({ name: 'browser_snapshot', arguments: {} });
  }
  if (byName.has('browser_tabs')) {
    calls.push({ name: 'browser_tabs', arguments: {} });
  }

  for (const tool of tools) {
    if (/navigate|snapshot|tabs|list/i.test(tool.name)) {
      if (!calls.find((c) => c.name === tool.name)) {
        calls.push({ name: tool.name, arguments: {} });
      }
    }
  }

  return calls;
}

async function run() {
  const startedAt = Date.now();
  const port = 8931 + Math.floor(Math.random() * 1000);
  const mcpUrl = `http://localhost:${port}/mcp`;

  const server = spawn('npx', ['@playwright/mcp', '--headless', '--isolated', '--port', String(port)], {
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
    env: process.env,
  });

  try {
    let sessionId = '';
    let init = null;

    // Allow server time to bind its HTTP endpoint.
    for (let i = 0; i < 10; i += 1) {
      try {
        const initialized = await postMcp(
          mcpUrl,
          {
            jsonrpc: '2.0',
            id: 1,
            method: 'initialize',
            params: {
              protocolVersion: '2024-11-05',
              capabilities: {},
              clientInfo: { name: 'ui-test-agent-mcp-smoke', version: '1.0.0' },
            },
          },
          ''
        );
        sessionId = initialized.sessionId;
        init = initialized.result;
        break;
      } catch {
        await sleep(700);
      }
    }

    if (!init) {
      throw new Error('MCP initialize failed after retries');
    }

    await postMcp(
      mcpUrl,
      {
        jsonrpc: '2.0',
        method: 'notifications/initialized',
        params: {},
      },
      sessionId
    );

    const listed = await postMcp(
      mcpUrl,
      {
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/list',
        params: {},
      },
      sessionId
    );
    const tools = listed.result.tools || [];

    if (tools.length === 0) {
      throw new Error('MCP connected but no tools were returned by tools/list');
    }

    let successfulCall = null;
    const candidates = pickCandidateCalls(tools);

    for (const call of candidates) {
      try {
        const called = await postMcp(
          mcpUrl,
          {
            jsonrpc: '2.0',
            id: 10,
            method: 'tools/call',
            params: call,
          },
          sessionId
        );
        successfulCall = { ...call, result: called.result };
        break;
      } catch {
        // Try next candidate.
      }
    }

    if (!successfulCall) {
      throw new Error('MCP connected but no candidate tool call succeeded');
    }

    console.log('MCP_SAMPLE_STATUS=PASS');
    console.log(`MCP_PROTOCOL=${init.protocolVersion || 'unknown'}`);
    console.log(`MCP_TOOLS_COUNT=${tools.length}`);
    console.log(`MCP_TOOL_CALLED=${successfulCall.name}`);
    console.log(`MCP_WALL_MS=${Date.now() - startedAt}`);
  } finally {
    if (!server.killed) {
      server.kill();
    }
  }
}

run().catch((error) => {
  console.error('MCP_SAMPLE_STATUS=FAIL');
  console.error(error.message);
  process.exit(1);
});
