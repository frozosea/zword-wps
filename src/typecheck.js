'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const { execFile } = require('node:child_process');

const MAX_SPEC_BYTES = 1024 * 1024;
const MAX_CZT_BYTES = 32 * 1024 * 1024;
const CZT_DOWNLOAD_URL = 'https://sourceforge.net/projects/czt/files/czt/nightly/201509120020/czt.jar/download';
// SHA-256 of the pinned standalone CZT JAR published by SourceForge.
const CZT_SHA256 = '5065a9203614927b24237ee1e1f8b2d6cdba90abdaefdc1e35b0f2897c452d22';
const CZT_SETUP_ERROR = 'Не удалось загрузить CZT с официального сервера. Проверьте подключение к интернету и повторите проверку.';
const CZT_TOO_LARGE_ERROR = 'Размер загруженного файла CZT превышает допустимый предел.';
const CZT_INVALID_ARCHIVE_ERROR = 'Загруженный файл CZT не является корректным архивом JAR.';
let cztDownloadPromise = null;

function expandHome(value, home) {
  const candidate = String(value).trim().replace(/^(?:"(.*)"|'(.*)')$/, (_match, doubleQuoted, singleQuoted) => doubleQuoted ?? singleQuoted);
  if (candidate === '~') return home;
  if (candidate.startsWith('~/') || candidate.startsWith('~\\')) return path.join(home, candidate.slice(2));
  return candidate;
}

function cztCachePath({ env = process.env, home = os.homedir(), platform = process.platform } = {}) {
  if (platform === 'win32') {
    const localAppData = env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
    return path.join(localAppData, 'ZWord', 'CZT', 'czt.jar');
  }
  if (platform === 'darwin') return path.join(home, 'Library', 'Application Support', 'ZWord', 'CZT', 'czt.jar');
  return path.join(env.XDG_CACHE_HOME || path.join(home, '.cache'), 'zword', 'czt.jar');
}

function cztJarCandidates({ env = process.env, home = os.homedir(), platform = process.platform } = {}) {
  const homeDir = path.resolve(home);
  const candidates = [];
  const add = (value) => {
    if (!value) return;
    const expanded = expandHome(value, homeDir);
    const resolved = path.resolve(expanded);
    if (!candidates.includes(resolved)) candidates.push(resolved);
  };

  add(env.CZT_JAR);
  if (env.CZT_HOME) {
    const cztHome = expandHome(env.CZT_HOME, homeDir);
    add(path.extname(cztHome).toLowerCase() === '.jar' ? cztHome : path.join(cztHome, 'czt.jar'));
  }
  add(path.join(env.XDG_DATA_HOME || path.join(homeDir, '.local', 'share'), 'czt', 'czt.jar'));
  add(path.join(env.XDG_CACHE_HOME || path.join(homeDir, '.cache'), 'czt', 'czt.jar'));
  add(path.join(homeDir, '.local', 'share', 'czt', 'czt.jar'));
  add(path.join(homeDir, '.cache', 'czt', 'czt.jar'));

  if (platform === 'darwin') {
    add(path.join(homeDir, 'Library', 'Application Support', 'CZT Word Integration', 'czt.jar'));
    add(path.join(homeDir, 'Library', 'CZT', 'czt.jar'));
  }
  if (platform === 'win32') {
    add(path.join(env.APPDATA || path.join(homeDir, 'AppData', 'Roaming'), 'CZT', 'czt.jar'));
    add(path.join(env.LOCALAPPDATA || path.join(homeDir, 'AppData', 'Local'), 'CZT', 'czt.jar'));
  }
  add(cztCachePath({ env, home: homeDir, platform }));
  return candidates;
}

function resolveCztJar(options = {}) {
  const jar = cztJarCandidates(options).find((candidate) => {
    try {
      return fs.statSync(candidate).isFile();
    } catch {
      return false;
    }
  });
  if (!jar) throw new Error('CZT JAR не найден. Запустите проверку типов при подключении к интернету или задайте CZT_JAR.');
  return path.resolve(jar);
}

async function readLimitedResponse(response, maxBytes) {
  const declaredLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) throw new Error(CZT_TOO_LARGE_ERROR);
  if (!response.body) throw new Error('The CZT download returned an empty response.');

  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new Error(CZT_TOO_LARGE_ERROR);
    }
    chunks.push(Buffer.from(value));
  }
  return Buffer.concat(chunks, size);
}

async function downloadCztJar({
  cachePath,
  env = process.env,
  home = os.homedir(),
  platform = process.platform,
  fetchImpl = globalThis.fetch,
  downloadUrl = CZT_DOWNLOAD_URL,
  sha256 = CZT_SHA256
} = {}) {
  if (typeof fetchImpl !== 'function') throw new Error(CZT_SETUP_ERROR);
  const targetPath = cachePath || cztCachePath({ env, home, platform });

  let response;
  try {
    response = await fetchImpl(downloadUrl, { redirect: 'follow', signal: AbortSignal.timeout(45_000) });
  } catch {
    throw new Error(CZT_SETUP_ERROR);
  }
  if (!response.ok) throw new Error(CZT_SETUP_ERROR);

  let finalUrl;
  try {
    finalUrl = new URL(response.url || downloadUrl);
  } catch {
    throw new Error(CZT_SETUP_ERROR);
  }
  const officialSourceForgeHost = finalUrl.hostname === 'sourceforge.net'
    || finalUrl.hostname === 'downloads.sourceforge.net'
    || finalUrl.hostname.endsWith('.dl.sourceforge.net');
  if (finalUrl.protocol !== 'https:' || !officialSourceForgeHost) throw new Error(CZT_SETUP_ERROR);

  let bytes;
  try {
    bytes = await readLimitedResponse(response, MAX_CZT_BYTES);
  } catch (error) {
    if (error.message === CZT_TOO_LARGE_ERROR) throw error;
    throw new Error(CZT_SETUP_ERROR);
  }
  const digest = createHash('sha256').update(bytes).digest('hex');
  if (digest !== sha256) throw new Error('Downloaded CZT failed its SHA-256 verification and was not installed.');
  if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new Error(CZT_INVALID_ARCHIVE_ERROR);

  await fs.promises.mkdir(path.dirname(targetPath), { recursive: true, mode: 0o700 });
  const temporaryPath = `${targetPath}.${randomUUID()}.tmp`;
  try {
    await fs.promises.writeFile(temporaryPath, bytes, { mode: 0o600, flag: 'wx' });
    await fs.promises.rename(temporaryPath, targetPath);
  } finally {
    await fs.promises.rm(temporaryPath, { force: true });
  }
  return targetPath;
}

async function ensureCztJar(options = {}) {
  try {
    return resolveCztJar(options);
  } catch {}

  if (!cztDownloadPromise) {
    cztDownloadPromise = downloadCztJar(options).finally(() => { cztDownloadPromise = null; });
  }
  const downloadedPath = await cztDownloadPromise;
  return path.resolve(downloadedPath);
}

function classifyResult(exitCode, stdout, stderr, processError) {
  const output = [stdout, stderr].filter(Boolean).join('\n').trim();
  const noSections = /No Z sections found/i.test(output);
  const explicitDiagnostic = /(?:^|\n)\s*(?:ERROR\b|Error:|Fatal:|Exception in thread\b)/m.test(output);
  const countedErrors = /\b\d+\s+(?:warning|warnings)\s+and\s+(\d+)\s+errors?\b/i.exec(output);
  const summaryErrorCount = countedErrors ? Number(countedErrors[1]) > 0 : false;
  const failed = Boolean(processError) || exitCode !== 0 || noSections || explicitDiagnostic || summaryErrorCount;
  return {
    ok: !failed,
    exitCode,
    stdout,
    stderr,
    output: output || (processError ? processError.message : 'CZT завершил проверку без диагностик.'),
    ...(processError ? { processError: processError.message } : {})
  };
}

async function runCzt(latex, options = {}) {
  if (typeof latex !== 'string' || !latex.trim()) throw new Error('Пустая Z-спецификация.');
  if (Buffer.byteLength(latex, 'utf8') > MAX_SPEC_BYTES) throw new Error('Z-спецификация превышает 1 MiB.');
  const java = options.java || process.env.JAVA_BIN || 'java';
  const jar = options.jar || await ensureCztJar();
  const directory = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'zword-'));
  const input = path.join(directory, `${randomUUID()}.tex`);
  await fs.promises.writeFile(input, latex, { encoding: 'utf8', mode: 0o600, flag: 'wx' });

  try {
    const processResult = await new Promise((resolve) => {
      execFile(java, ['-jar', jar, input], {
        cwd: directory,
        timeout: 45_000,
        maxBuffer: 2 * 1024 * 1024,
        windowsHide: true
      }, (error, stdout, stderr) => {
        const exitCode = error && Number.isInteger(error.code) ? error.code : error ? 1 : 0;
        resolve({ error, stdout: stdout || '', stderr: stderr || '', exitCode });
      });
    });
    if (processResult.error && processResult.error.code === 'ENOENT') {
      throw new Error('Java не найден. Установите Java 17 или новее и перезапустите ZWord.');
    }
    return classifyResult(processResult.exitCode, processResult.stdout, processResult.stderr, processResult.error);
  } finally {
    await fs.promises.rm(directory, { recursive: true, force: true });
  }
}

module.exports = {
  CZT_DOWNLOAD_URL,
  CZT_SHA256,
  MAX_SPEC_BYTES,
  cztCachePath,
  cztJarCandidates,
  classifyResult,
  downloadCztJar,
  ensureCztJar,
  resolveCztJar,
  runCzt
};
