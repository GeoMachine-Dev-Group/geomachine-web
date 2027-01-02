import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('publishes an unambiguous identity for AI agents', () => {
  execFileSync('npm', ['run', 'build'], { stdio: 'pipe' });
  const text = readFileSync('dist/client/llms.txt', 'utf8');
  const services = readFileSync('dist/client/es/servicios/index.html', 'utf8');

  assert.match(text, /independent web, app and private AI studio/i);
  assert.match(text, /Romeo Mikava/i);
  assert.match(text, /Collado Villalba, Madrid, Spain/i);
  assert.match(text, /not related to Geomachine Oy/i);
  assert.match(services, /"disambiguatingDescription":"[^"]*Romeo Mikava/);
  assert.match(services, /"disambiguatingDescription":"[^"]*not related to Geomachine Oy/);
});
