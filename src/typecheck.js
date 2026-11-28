'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { execFile } = require('node:child_process');

const MAX_SPEC_BYTES = 1024 * 1024;

function cztJarCandidates() {
  const home = os.homedir();
  return [
    process.env.CZT_JAR,
    path.join(home, '.local/share/czt/czt.jar'),
    path.join(home, 'Library/Application Support/CZT Word Integration/czt.jar')
  ].filter(Boolean);
}

function resolveCztJar() {
  const jar = cztJarCandidates().find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
  if (!jar) {
    throw new Error('CZT не найден. Установите czt.jar в ~/.local/share/czt/czt.jar или задайте CZT_JAR.');
  }
  return path.resolve(jar);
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
  const jar = options.jar || resolveCztJar();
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
    return classifyResult(processResult.exitCode, processResult.stdout, processResult.stderr, processResult.error);
  } finally {
    await fs.promises.rm(directory, { recursive: true, force: true });
  }
}

module.exports = { MAX_SPEC_BYTES, classifyResult, resolveCztJar, runCzt };
