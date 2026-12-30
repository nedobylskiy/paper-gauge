import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const build = mkdtempSync(join(tmpdir(), 'paper-gauge-'));
const executable = join(build, process.platform === 'win32' ? 'gauge.exe' : 'gauge');
const compiler = process.env.PAPER_CLI || 'paper';

before(() => {
  const args = ['build', 'tests/gauge.paper', '-o', executable];
  if (compiler.endsWith('.mjs')) {
    execFileSync(process.execPath, [compiler, ...args], { cwd: root });
  } else {
    execFileSync(compiler, args, { cwd: root });
  }
});
after(() => rmSync(build, { recursive: true, force: true }));

function run(...args) {
  return execFileSync(executable, args, { encoding: 'utf8' }).replaceAll('\r\n', '\n');
}

test('renders progress, narrow lines and safe UTF-8 labels', () => {
  assert.deepEqual(run('render').split('\n'), [
    '| [#####------] 50% Fetch / li',
    '0%',
    '100%',
    '/ [██░░] 50% Ж',
    '/ [##--] 50% 日',
    '- [###########] 100% abc',
    'true',
    '29%',
    '',
  ]);
});

test('is quiet when stdout is redirected', () => {
  assert.equal(run(), 'false\n');
});

test('redraws on refresh, clears on hide and drop, and leaves a final line', () => {
  const output = run('lifecycle');
  assert.equal(output, [
    '\r| [-----------] 0% Fetch',
    '\r' + ' '.repeat(24) + '\r/ [#####------] 50% Fetch / li',
    '\r' + ' '.repeat(30) + '\r',
    '\r/ [########---] 75% Done',
    '\r' + ' '.repeat(24) + '\r75%',
    '\r   \r100%\n',
    '\r| [------] 0% discar',
    '\r' + ' '.repeat(20) + '\r',
  ].join(''));
});
