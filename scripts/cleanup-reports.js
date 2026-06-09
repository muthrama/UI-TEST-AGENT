const fs = require('fs');
const path = require('path');

const targets = [
  'playwright-report',
  'test-results',
  'test-results-detailed'
];

let removed = 0;

for (const target of targets) {
  const fullPath = path.resolve(target);
  if (fs.existsSync(fullPath)) {
    fs.rmSync(fullPath, { recursive: true, force: true });
    removed += 1;
    console.log(`Removed ${target}`);
  }
}

if (removed === 0) {
  console.log('No generated report artifacts found.');
} else {
  console.log('Report cleanup complete.');
}