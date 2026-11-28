'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const {
  CZT_DOWNLOAD_URL,
  cztCachePath,
  cztJarCandidates,
  downloadCztJar,
  ensureCztJar,
  resolveCztJar,
  runCzt
} = require('../src/typecheck');

async function temporaryDirectory(t) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'zword-typecheck-test-'));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  return directory;
}

function responseFor(bytes) {
  return new Response(bytes, {
    status: 200,
    headers: { 'content-length': String(bytes.length) }
  });
}

test('finds CZT in a different user home without relying on this computer path', async (t) => {
  const home = await temporaryDirectory(t);
  const jar = path.join(home, '.local', 'share', 'czt', 'czt.jar');
  await fs.mkdir(path.dirname(jar), { recursive: true });
  await fs.writeFile(jar, 'jar');

  assert.equal(resolveCztJar({ env: {}, home, platform: 'linux' }), jar);
  assert.equal(cztJarCandidates({ env: {}, home, platform: 'linux' }).includes(jar), true);
});

test('supports quoted CZT_JAR and tilde paths', async (t) => {
  const home = await temporaryDirectory(t);
  const jar = path.join(home, 'tools', 'czt.jar');
  await fs.mkdir(path.dirname(jar), { recursive: true });
  await fs.writeFile(jar, 'jar');

  assert.equal(resolveCztJar({ env: { CZT_JAR: `"${jar}"` }, home }), jar);
  assert.equal(cztJarCandidates({ env: { CZT_JAR: '~/tools/czt.jar' }, home })[0], jar);
});

test('selects native cache locations for macOS, Windows, and Linux', () => {
  const home = '/test-home';
  assert.equal(cztCachePath({ env: {}, home, platform: 'darwin' }), path.join(home, 'Library', 'Application Support', 'ZWord', 'CZT', 'czt.jar'));
  assert.equal(cztCachePath({ env: { LOCALAPPDATA: '/test-local-app-data' }, home, platform: 'win32' }), path.join('/test-local-app-data', 'ZWord', 'CZT', 'czt.jar'));
  assert.equal(cztCachePath({ env: { XDG_CACHE_HOME: '/test-cache' }, home, platform: 'linux' }), path.join('/test-cache', 'zword', 'czt.jar'));
});

test('downloads CZT into the current user cache and verifies its digest', async (t) => {
  const home = await temporaryDirectory(t);
  const bytes = Buffer.from('PK\u0003\u0004 test jar');
  const digest = createHash('sha256').update(bytes).digest('hex');
  const fetchImpl = async (url, options) => {
    assert.equal(url, CZT_DOWNLOAD_URL);
    assert.equal(options.redirect, 'follow');
    return responseFor(bytes);
  };
  const jar = await ensureCztJar({ env: {}, home, platform: 'linux', fetchImpl, sha256: digest });

  assert.equal(jar, path.join(home, '.cache', 'zword', 'czt.jar'));
  assert.deepEqual(await fs.readFile(jar), bytes);
});

test('does not install a downloaded file with a bad checksum', async (t) => {
  const home = await temporaryDirectory(t);
  const bytes = Buffer.from('PK\u0003\u0004 broken jar');
  const jar = path.join(home, 'cache', 'czt.jar');

  await assert.rejects(downloadCztJar({
    cachePath: jar,
    fetchImpl: async () => responseFor(bytes),
    sha256: '0'.repeat(64)
  }), /SHA-256 verification/);
  await assert.rejects(fs.access(jar));
});

test('reports a missing Java runtime clearly', async (t) => {
  const home = await temporaryDirectory(t);
  const jar = path.join(home, 'czt.jar');
  await fs.writeFile(jar, 'jar');

  await assert.rejects(runCzt('\\begin{zsection}\\SECTION Test\\end{zsection}', {
    jar,
    java: path.join(home, 'missing-java')
  }), /Java не найден/);
});
