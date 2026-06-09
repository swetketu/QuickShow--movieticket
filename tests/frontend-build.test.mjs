import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const repoRoot = process.cwd();
const clientDir = path.join(repoRoot, 'client');

test('frontend builds successfully', () => {
  const result = spawnSync('npm run build -- --logLevel silent', {
    cwd: clientDir,
    encoding: 'utf8',
    shell: true,
    maxBuffer: 10 * 1024 * 1024,
  });

  if (result.status !== 0) {
    throw new Error(
      `Client build failed.\nERROR:\n${result.error?.message ?? 'None'}\nSTDOUT:\n${result.stdout ?? ''}\nSTDERR:\n${result.stderr ?? ''}`,
    );
  }

  assert.equal(result.status, 0);
});
