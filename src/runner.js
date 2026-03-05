const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const projectRoot = path.resolve(__dirname, '..');

function parseCaseLines(output) {
  const lines = String(output || '').replace(/\r/g, '').split('\n');
  const caseResults = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('✔ ') && !trimmed.startsWith('✖ ')) {
      continue;
    }

    const ok = trimmed.startsWith('✔ ');
    const rawName = trimmed.slice(2).trim();
    const name = rawName.replace(/\s+\([^)]*\)\s*$/, '').trim();
    if (!name) {
      continue;
    }

    caseResults.push({ name, ok });
  }

  return caseResults;
}

function parseTestNamesFromFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return [];
  }

  const src = fs.readFileSync(filePath, 'utf8');
  const names = [];
  const pattern = /\b(?:test|it)\s*\(\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/g;
  let match = pattern.exec(src);

  while (match) {
    const value = match[2]
      .replace(/\\n/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (value) {
      names.push(value);
    }
    match = pattern.exec(src);
  }

  return names;
}

function collectCaseResults(testFiles) {
  const caseResults = [];
  const stderrChunks = [];
  let ok = true;

  for (const file of testFiles) {
    const runDirect = spawnSync(process.execPath, [file], {
      cwd: projectRoot,
      encoding: 'utf8'
    });
    const directOutput = `${runDirect.stdout || ''}\n${runDirect.stderr || ''}`.replace(/\r/g, '');
    let parsed = parseCaseLines(directOutput);
    let status = runDirect.status;

    if (!parsed.length) {
      const runTestFlag = spawnSync(process.execPath, ['--test', file], {
        cwd: projectRoot,
        encoding: 'utf8'
      });
      const flagOutput = `${runTestFlag.stdout || ''}\n${runTestFlag.stderr || ''}`.replace(/\r/g, '');
      parsed = parseCaseLines(flagOutput);
      status = typeof status === 'number' ? status : runTestFlag.status;
    }

    const fileName = path.basename(file);
    const fileOk = status === 0;
    ok = ok && fileOk;

    if (runDirect.error && runDirect.error.message) {
      stderrChunks.push(runDirect.error.message);
    }

    if (parsed.length) {
      for (const item of parsed) {
        caseResults.push({
          file: fileName,
          name: item.name,
          ok: item.ok
        });
      }
      continue;
    }

    const fallbackNames = parseTestNamesFromFile(file);
    if (fallbackNames.length) {
      for (const name of fallbackNames) {
        caseResults.push({
          file: fileName,
          name,
          ok: fileOk
        });
      }
      continue;
    }

    caseResults.push({
      file: fileName,
      name: fileName,
      ok: fileOk
    });
  }

  const passedCount = caseResults.filter((item) => item.ok).length;
  const failedCount = caseResults.length - passedCount;

  return {
    ok,
    status: ok ? 0 : 1,
    stdout: '',
    stderr: stderrChunks.join('\n'),
    caseResults,
    passedCount,
    failedCount
  };
}

function runTests(testFiles, options = {}) {
  if (!testFiles.length) {
    return options.captureOutput
      ? { ok: false, stdout: '', stderr: '', status: null, caseResults: [], passedCount: 0, failedCount: 0 }
      : false;
  }

  const log = options.log || console.log;
  const absoluteFiles = testFiles.map((file) => path.resolve(projectRoot, file));

  if (options.captureOutput) {
    const result = collectCaseResults(absoluteFiles);
    if (result.stderr) {
      log(result.stderr);
    }
    return result;
  }

  const run = spawnSync(process.execPath, ['--test', ...absoluteFiles], {
    cwd: projectRoot,
    stdio: 'inherit'
  });

  if (run.error) {
    log(run.error.message);
  }

  return run.status === 0;
}

module.exports = { runTests, projectRoot };
