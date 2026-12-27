// This project bundles browser code from devDependencies. Include the build graph.
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

function outcome(status, report) {
  const counts = report?.metadata?.vulnerabilities;
  const levels = ['info', 'low', 'moderate', 'high', 'critical'];
  if (
    !counts ||
    report.error ||
    !levels.every((k) => Number.isSafeInteger(counts[k]) && counts[k] >= 0) ||
    levels.reduce((sum, k) => sum + counts[k], 0) !== counts.total
  )
    return 'unknown';
  if (counts.high || counts.critical) return 'blocked';
  return status === 0 ? 'checked' : 'unknown';
}
if (process.argv.includes('--test')) {
  const clean = { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 };
  const report = (vulnerabilities) => ({ metadata: { vulnerabilities } });
  assert.equal(outcome(0, report(clean)), 'checked');
  assert.equal(outcome(1, report({ ...clean, high: 1, total: 1 })), 'blocked');
  assert.equal(outcome(0, report({ ...clean, critical: 1, total: 1 })), 'blocked');
  assert.equal(outcome(0, report({ ...clean, moderate: 1, total: 1 })), 'checked');
  assert.equal(outcome(1, report(clean)), 'unknown');
  assert.equal(outcome(1, {}), 'unknown');
  assert.equal(outcome(0, report({})), 'unknown');
  console.log('Verified clean, advisory and unavailable service decisions.');
} else {
  const result = spawnSync(
    'npm',
    [
      'audit',
      '--include=dev',
      '--include=optional',
      '--ignore-scripts',
      '--json',
      '--audit-level=high',
    ],
    { encoding: 'utf8', timeout: 90000, maxBuffer: 8000000 },
  );
  let report;
  try {
    report = JSON.parse(result.stdout);
  } catch {
    /* An incomplete response is unknown. */
  }
  const state = outcome(result.status, report);
  if (state === 'unknown') {
    console.warn(
      'INCOMPLETE advisory review. Check npm service availability and retry. Promotion blocked.',
    );
    if (process.env.CI === 'true' || process.argv.includes('--require-result'))
      process.exitCode = 1;
  } else {
    const { critical, high, moderate, low, info } = report.metadata.vulnerabilities;
    console.log('npm audit across build and bundled dependencies', {
      critical,
      high,
      moderate,
      low,
      info,
    });
    if (critical + high + moderate + low + info > 0)
      console.warn('Triage affected paths with npm audit locally.');
    if (state === 'blocked') process.exitCode = 1;
  }
}
