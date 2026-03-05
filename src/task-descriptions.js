const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const cache = new Map();

function getLocalizedTaskFile(moduleId, taskId, lang) {
  const base = path.join(projectRoot, 'solutions', moduleId, 'tasks');
  const preferred = path.join(base, lang, `${taskId}.md`);
  if (fs.existsSync(preferred)) {
    return preferred;
  }

  const fallback = path.join(base, 'en', `${taskId}.md`);
  if (fs.existsSync(fallback)) {
    return fallback;
  }

  return null;
}

function getTaskDescription(moduleId, taskId, lang) {
  const cacheKey = `${moduleId}:${taskId}:${lang}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const file = getLocalizedTaskFile(moduleId, taskId, lang);
  if (!file) {
    cache.set(cacheKey, '');
    return '';
  }

  const content = fs.readFileSync(file, 'utf8');
  const raw = String(content).replace(/\r/g, '');
  cache.set(cacheKey, raw);
  return raw;
}

module.exports = { getTaskDescription };
