#!/usr/bin/env node
const readline = require('node:readline');
const { stdin, stdout } = require('node:process');
const { modules, moduleHelp } = require('./course-data');
const { t } = require('./i18n');
const { runTests } = require('./runner');
const { getTaskDescription } = require('./task-descriptions');

const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  hideCursor: '\x1b[?25l',
  showCursor: '\x1b[?25h',
  enterAltScreen: '\x1b[?1049h',
  leaveAltScreen: '\x1b[?1049l',
  clear: '\x1b[2J\x1b[H',
  fg: {
    text: '\x1b[38;5;194m',
    title: '\x1b[38;5;230m',
    accent: '\x1b[38;2;236;255;242m',
    border: '\x1b[38;5;77m',
    selected: '\x1b[38;5;231m',
    muted: '\x1b[38;5;114m',
    ok: '\x1b[38;5;156m',
    warn: '\x1b[38;5;228m',
    err: '\x1b[38;5;203m'
  },
  bg: {
    canvas: '\x1b[48;5;16m',
    header: '\x1b[48;5;22m',
    panel: '\x1b[48;2;60;92;67m',
    selected: '\x1b[48;5;35m',
    status: '\x1b[48;5;22m',
    ok: '\x1b[48;5;28m',
    warn: '\x1b[48;5;58m',
    err: '\x1b[48;5;52m',
    output: '\x1b[48;5;236m'
  }
};

const ACTIONS = ['selectTask', 'runTask', 'showHelp', 'back', 'runAll', 'exit'];
const ACTION_ICONS = {
  runAll: '📚',
  selectTask: '🧭',
  runTask: '🚀',
  showHelp: 'ℹ',
  back: '↩',
  exit: '⨯'
};

function stripAnsi(text) {
  return String(text).replace(/\x1b\[[0-9;]*m/g, '');
}

function visibleLength(text) {
  return stripAnsi(text).length;
}

function truncateText(text, width) {
  if (width <= 0) {
    return '';
  }

  if (visibleLength(text) <= width) {
    return text;
  }

  const plain = stripAnsi(text);
  if (width <= 3) {
    return plain.slice(0, width);
  }

  return `${plain.slice(0, width - 3)}...`;
}

function padAnsi(text, width) {
  const plainLength = visibleLength(text);
  if (plainLength >= width) {
    return text;
  }

  return `${text}${' '.repeat(width - plainLength)}`;
}

function color(text, ...styles) {
  return `${styles.join('')}${text}${ANSI.reset}`;
}

function paintCanvas(text, width) {
  return color(padAnsi(truncateText(text, width), width), ANSI.fg.text, ANSI.bg.canvas);
}

function wrapText(input, width) {
  if (width <= 0) {
    return [''];
  }

  const lines = [];
  const paragraphs = String(input).split('\n');

  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      lines.push('');
      continue;
    }

    const words = paragraph.split(/\s+/);
    let current = '';

    for (const word of words) {
      if (!current) {
        if (word.length > width) {
          let offset = 0;
          while (offset < word.length) {
            lines.push(word.slice(offset, offset + width));
            offset += width;
          }
        } else {
          current = word;
        }
        continue;
      }

      const candidate = `${current} ${word}`;
      if (candidate.length <= width) {
        current = candidate;
        continue;
      }

      lines.push(current);

      if (word.length > width) {
        let offset = 0;
        while (offset < word.length) {
          lines.push(word.slice(offset, offset + width));
          offset += width;
        }
        current = '';
      } else {
        current = word;
      }
    }

    if (current) {
      lines.push(current);
    }
  }

  return lines.length ? lines : [''];
}

function styleLineByKind(text, kind, innerWidth) {
  const raw = padAnsi(truncateText(text, innerWidth), innerWidth);

  if (kind === 'selected') {
    return color(raw, ANSI.bold, ANSI.fg.selected, ANSI.bg.selected);
  }

  if (kind === 'accent') {
    return color(raw, ANSI.bold, ANSI.fg.accent, ANSI.bg.panel);
  }

  if (kind === 'muted') {
    return color(raw, ANSI.fg.muted, ANSI.bg.panel);
  }

  if (kind === 'ok') {
    return color(raw, ANSI.fg.ok, ANSI.bg.panel);
  }

  if (kind === 'warn') {
    return color(raw, ANSI.fg.warn, ANSI.bg.panel);
  }

  if (kind === 'err') {
    return color(raw, ANSI.fg.err, ANSI.bg.panel);
  }

  if (kind === 'output') {
    const inset = 1;
    const contentWidth = Math.max(0, innerWidth - (inset * 2));
    const content = padAnsi(truncateText(text, contentWidth), contentWidth);
    const padded = `${' '.repeat(inset)}${content}${' '.repeat(inset)}`;
    return color(padded, ANSI.fg.title, ANSI.bg.output);
  }

  if (kind === 'output-ok') {
    const inset = 1;
    const contentWidth = Math.max(0, innerWidth - (inset * 2));
    const content = padAnsi(truncateText(text, contentWidth), contentWidth);
    const padded = `${' '.repeat(inset)}${content}${' '.repeat(inset)}`;
    return color(padded, ANSI.fg.ok, ANSI.bg.output);
  }

  if (kind === 'output-err') {
    const inset = 1;
    const contentWidth = Math.max(0, innerWidth - (inset * 2));
    const content = padAnsi(truncateText(text, contentWidth), contentWidth);
    const padded = `${' '.repeat(inset)}${content}${' '.repeat(inset)}`;
    return color(padded, ANSI.fg.err, ANSI.bg.output);
  }

  return color(raw, ANSI.fg.text, ANSI.bg.panel);
}

function makeBox(title, width, height, contentLines) {
  const safeWidth = Math.max(10, width);
  const safeHeight = Math.max(5, height);
  const innerWidth = safeWidth - 2;
  const innerHeight = safeHeight - 2;
  const titleValue = ` ${title} `;
  const titleText = truncateText(titleValue, Math.max(0, innerWidth - 1));
  const borderRest = '─'.repeat(Math.max(0, innerWidth - visibleLength(titleText)));

  const top = color(`┌${titleText}${borderRest}┐`, ANSI.fg.border, ANSI.bg.panel);
  const bottom = color(`└${'─'.repeat(innerWidth)}┘`, ANSI.fg.border, ANSI.bg.panel);

  const body = [];
  for (let i = 0; i < innerHeight; i += 1) {
    const item = contentLines[i] || { text: '', kind: 'normal' };
    const text = typeof item === 'string' ? item : item.text;
    const kind = typeof item === 'string' ? 'normal' : item.kind || 'normal';
    const rendered = styleLineByKind(text, kind, innerWidth);
    body.push(`${color('│', ANSI.fg.border, ANSI.bg.panel)}${rendered}${color('│', ANSI.fg.border, ANSI.bg.panel)}`);
  }

  return [top, ...body, bottom];
}

class CourseCli {
  constructor() {
    this.state = {
      lang: 'en',
      view: 'modules',
      moduleCursor: 0,
      actionCursor: 0,
      taskCursor: 0,
      languageCursor: 0,
      selectedModuleIndex: 0,
      outputLines: [t('en', 'testOutputEmpty')],
      outputTitle: '',
      outputScroll: 0,
      outputMaxScroll: 0,
      previousView: 'modules',
      autoHelpShown: false,
      statusText: t('en', 'statusReady'),
      statusKind: 'normal',
      lastRun: null,
      selectedTaskByModule: {},
      taskViewMode: 'run',
      isRunning: false
    };

    this.boundHandleKeypress = this.handleKeypress.bind(this);
    this.boundResize = this.render.bind(this);
    this.cleanedUp = false;
  }

  get lang() {
    return this.state.lang;
  }

  get currentModule() {
    return modules[this.state.selectedModuleIndex] || modules[0];
  }

  start() {
    if (!stdin.isTTY || !stdout.isTTY) {
      console.error('This CLI requires an interactive terminal (TTY).');
      process.exitCode = 1;
      return;
    }

    readline.emitKeypressEvents(stdin);
    stdin.setRawMode(true);
    stdin.resume();
    stdout.write(ANSI.enterAltScreen);

    stdin.on('keypress', this.boundHandleKeypress);
    stdout.on('resize', this.boundResize);

    process.on('exit', () => this.cleanup());
    process.on('SIGTERM', () => this.quit());
    process.on('SIGINT', () => this.quit());

    this.render();
  }

  cleanup() {
    if (this.cleanedUp) {
      return;
    }

    this.cleanedUp = true;
    stdout.write(`${ANSI.reset}${ANSI.showCursor}${ANSI.leaveAltScreen}`);

    if (stdin.isTTY) {
      stdin.setRawMode(false);
    }

    stdin.off('keypress', this.boundHandleKeypress);
    stdout.off('resize', this.boundResize);
  }

  quit() {
    this.state.statusText = t(this.lang, 'statusQuit');
    this.cleanup();
    stdout.write('\n');
    process.exit(0);
  }

  setStatus(text, kind = 'normal') {
    this.state.statusText = text;
    this.state.statusKind = kind;
  }

  openLanguageMenu() {
    this.state.previousView = this.state.view;
    this.state.view = 'language';
    this.state.languageCursor = this.state.lang === 'ru' ? 1 : 0;
    this.setStatus(t(this.lang, 'chooseLanguage'), 'accent');
  }

  closeLanguageMenu(languageChanged) {
    const fallbackView = 'modules';
    const nextView = this.state.previousView === 'language' ? fallbackView : this.state.previousView;
    this.state.view = nextView || fallbackView;

    if (languageChanged) {
      this.setStatus(t(this.lang, 'statusLanguageChanged'), 'ok');
    } else {
      this.setStatus(t(this.lang, 'statusReady'), 'normal');
    }
  }

  openModule(index) {
    this.state.selectedModuleIndex = index;
    this.state.actionCursor = 0;
    this.state.view = 'module';
    this.setStatus(t(this.lang, 'statusReady'), 'normal');

    if (this.currentModule.id === 'module-1' && !this.state.autoHelpShown) {
      this.state.autoHelpShown = true;
      this.setStatus(t(this.lang, 'firstModuleAutoHelp'), 'accent');
    }
  }

  openTaskView() {
    const tasks = this.currentModule.tasks.filter((task) => task.testFile);
    if (!tasks.length) {
      this.setStatus(t(this.lang, 'noTaskTests'), 'warn');
      return;
    }

    const preselected = this.state.selectedTaskByModule[this.currentModule.id] || 0;
    this.state.taskCursor = Math.min(preselected, tasks.length - 1);
    this.state.taskViewMode = 'run';
    this.state.view = 'tasks';
    this.setStatus(t(this.lang, 'statusReady'), 'normal');
  }

  openTaskSelector() {
    const tasks = this.currentModule.tasks.filter((task) => task.testFile);
    if (!tasks.length) {
      this.setStatus(t(this.lang, 'noTaskTests'), 'warn');
      return;
    }

    const preselected = this.state.selectedTaskByModule[this.currentModule.id] || 0;
    this.state.taskCursor = Math.min(preselected, tasks.length - 1);
    this.state.taskViewMode = 'select';
    this.state.view = 'tasks';
    this.setStatus(t(this.lang, 'statusReady'), 'normal');
  }

  openHelp() {
    this.state.previousView = this.state.view;
    this.state.view = 'help';
    this.setStatus(t(this.lang, 'statusReady'), 'normal');
  }

  runModuleTests() {
    const testFiles = this.currentModule.tasks.map((task) => task.testFile).filter(Boolean);
    if (!testFiles.length) {
      this.setStatus(t(this.lang, 'moduleNoTests'), 'warn');
      return;
    }

    const moduleTitle = this.currentModule.title[this.lang];
    this.runTestsIntoOutput(testFiles, moduleTitle, {
      type: 'module',
      moduleIndex: this.state.selectedModuleIndex
    });
  }

  runTaskTestByCursor() {
    const tasks = this.currentModule.tasks.filter((task) => task.testFile);
    if (!tasks.length) {
      this.setStatus(t(this.lang, 'noTaskTests'), 'warn');
      return;
    }

    const chosenTask = tasks[this.state.taskCursor];
    this.state.selectedTaskByModule[this.currentModule.id] = this.state.taskCursor;
    const title = `${this.currentModule.title[this.lang]} • ${chosenTask.title[this.lang]}`;
    this.runTestsIntoOutput([chosenTask.testFile], title, {
      type: 'task',
      moduleIndex: this.state.selectedModuleIndex,
      taskId: chosenTask.id
    });
  }

  runSelectedTaskTest() {
    const tasks = this.currentModule.tasks.filter((task) => task.testFile);
    if (!tasks.length) {
      this.setStatus(t(this.lang, 'noTaskTests'), 'warn');
      return;
    }

    const selectedIndex = Math.min(
      this.state.selectedTaskByModule[this.currentModule.id] || 0,
      tasks.length - 1
    );

    this.state.taskCursor = selectedIndex;
    this.runTaskTestByCursor();
  }

  rerunLast() {
    if (!this.state.lastRun) {
      return;
    }

    if (this.state.lastRun.type === 'module') {
      this.state.selectedModuleIndex = this.state.lastRun.moduleIndex;
      this.runModuleTests();
      return;
    }

    const module = modules[this.state.lastRun.moduleIndex];
    if (!module) {
      return;
    }

    const task = module.tasks.find((item) => item.id === this.state.lastRun.taskId);
    if (!task || !task.testFile) {
      return;
    }

    this.state.selectedModuleIndex = this.state.lastRun.moduleIndex;
    const title = `${module.title[this.lang]} • ${task.title[this.lang]}`;

    this.runTestsIntoOutput([task.testFile], title, {
      type: 'task',
      moduleIndex: this.state.lastRun.moduleIndex,
      taskId: this.state.lastRun.taskId
    });
  }

  async runTestsIntoOutput(testFiles, title, runMeta) {
    if (this.state.isRunning) {
      return;
    }

    this.state.isRunning = true;
    if (this.state.view !== 'output') {
      this.state.previousView = this.state.view;
    } else if (!this.state.previousView || this.state.previousView === 'output') {
      this.state.previousView = 'module';
    }
    this.state.view = 'output';
    this.state.outputTitle = title;
    this.state.outputLines = [t(this.lang, 'statusRunning')];
    this.state.outputScroll = 0;
    this.setStatus(t(this.lang, 'statusRunning'), 'warn');
    this.render();

    try {
      const result = await runTests(testFiles, {
        captureOutput: true,
        log: () => {}
      });

      const caseResults = Array.isArray(result.caseResults) ? result.caseResults : [];
      const passedCases = caseResults.filter((item) => item.ok);
      const failedCases = caseResults.filter((item) => !item.ok);
      const passedCount = Number.isInteger(result.passedCount) ? result.passedCount : passedCases.length;
      const failedCount = Number.isInteger(result.failedCount) ? result.failedCount : failedCases.length;
      const lines = [
        { text: `${t(this.lang, 'passedCountLabel')}: ${passedCount}`, kind: 'output-ok' },
        { text: `${t(this.lang, 'failedCountLabel')}: ${failedCount}`, kind: failedCount ? 'output-err' : 'output' },
        { text: '', kind: 'output' },
        { text: `${t(this.lang, 'passedTestsTitle')}:`, kind: 'output-ok' }
      ];

      if (passedCases.length) {
        for (const item of passedCases) {
          lines.push({ text: `✔ ${item.name}`, kind: 'output-ok' });
        }
      } else {
        lines.push({ text: `• ${t(this.lang, 'noPassedTestsLabel')}`, kind: 'output' });
      }

      lines.push({ text: '', kind: 'output' });
      lines.push({ text: `${t(this.lang, 'failedTestsTitle')}:`, kind: 'output-err' });
      if (failedCases.length) {
        for (const item of failedCases) {
          lines.push({ text: `✖ ${item.name}`, kind: 'output-err' });
        }
      } else {
        lines.push({ text: `• ${t(this.lang, 'noFailedTestsLabel')}`, kind: 'output' });
      }

      this.state.outputLines = lines;
      this.state.outputTitle = title;
      this.state.outputScroll = 0;
      this.state.lastRun = runMeta;

      if (result.ok) {
        this.setStatus(`✔ ${t(this.lang, 'statusPassed')}`, 'ok');
      } else {
        this.setStatus(`✖ ${t(this.lang, 'statusFailed')}`, 'err');
      }
    } catch (error) {
      const message = error && error.message ? error.message : String(error);
      this.state.outputLines = [
        { text: `${t(this.lang, 'failedCountLabel')}: 1`, kind: 'output-err' },
        { text: '', kind: 'output' },
        { text: `✖ ${message}`, kind: 'output-err' }
      ];
      this.setStatus(`✖ ${t(this.lang, 'statusFailed')}`, 'err');
    } finally {
      this.state.isRunning = false;
    }

    this.render();
  }

  moveCursor(keyName, min, max, fieldName) {
    if (keyName === 'up') {
      this.state[fieldName] = Math.max(min, this.state[fieldName] - 1);
      return true;
    }

    if (keyName === 'down') {
      this.state[fieldName] = Math.min(max, this.state[fieldName] + 1);
      return true;
    }

    return false;
  }

  goBackFromCurrentView() {
    if (this.state.view === 'module') {
      this.state.view = 'modules';
      return;
    }

    if (this.state.view === 'tasks') {
      this.state.view = 'module';
      return;
    }

    if (this.state.view === 'help' || this.state.view === 'output') {
      const fallback = 'module';
      const next = this.state.previousView;
      this.state.view = next && next !== 'language' ? next : fallback;
      return;
    }

    if (this.state.view === 'language') {
      this.closeLanguageMenu(false);
    }
  }

  handleKeypress(_, key) {
    if (!key) {
      return;
    }

    if ((key.ctrl && key.name === 'c') || key.name === 'q') {
      this.quit();
      return;
    }

    if (key.name === 'l') {
      if (this.state.view === 'language') {
        this.closeLanguageMenu(false);
      } else {
        this.openLanguageMenu();
      }
      this.render();
      return;
    }

    if (this.state.isRunning) {
      return;
    }

    if (this.state.view === 'language') {
      if (this.moveCursor(key.name, 0, 1, 'languageCursor')) {
        this.render();
        return;
      }

      if (key.name === 'return') {
        const selected = this.state.languageCursor === 0 ? 'en' : 'ru';
        const changed = selected !== this.state.lang;
        this.state.lang = selected;
        this.closeLanguageMenu(changed);
        this.render();
        return;
      }

      if (key.name === 'escape' || key.name === 'backspace') {
        this.closeLanguageMenu(false);
        this.render();
      }
      return;
    }

    if (this.state.view === 'modules') {
      const max = modules.length;
      if (this.moveCursor(key.name, 0, max, 'moduleCursor')) {
        this.render();
        return;
      }

      if (key.name === 'return') {
        if (this.state.moduleCursor === modules.length) {
          this.quit();
          return;
        }

        this.openModule(this.state.moduleCursor);
        this.render();
      }
      return;
    }

    if (this.state.view === 'module') {
      if (this.moveCursor(key.name, 0, ACTIONS.length - 1, 'actionCursor')) {
        this.render();
        return;
      }

      if (key.name === 'escape' || key.name === 'backspace') {
        this.goBackFromCurrentView();
        this.setStatus(t(this.lang, 'statusReady'), 'normal');
        this.render();
        return;
      }

      if (key.name === 'h') {
        this.openHelp();
        this.render();
        return;
      }

      if (key.name !== 'return') {
        return;
      }

      const action = ACTIONS[this.state.actionCursor];
      if (action === 'runAll') {
        this.runModuleTests();
      } else if (action === 'selectTask') {
        this.openTaskSelector();
      } else if (action === 'runTask') {
        this.runSelectedTaskTest();
      } else if (action === 'showHelp') {
        this.openHelp();
      } else if (action === 'back') {
        this.state.view = 'modules';
      } else if (action === 'exit') {
        this.quit();
        return;
      }

      this.render();
      return;
    }

    if (this.state.view === 'tasks') {
      const tasks = this.currentModule.tasks.filter((task) => task.testFile);
      const max = Math.max(0, tasks.length - 1);

      if (this.moveCursor(key.name, 0, max, 'taskCursor')) {
        this.render();
        return;
      }

      if (key.name === 'escape' || key.name === 'backspace') {
        this.goBackFromCurrentView();
        this.render();
        return;
      }

      if (key.name === 'return') {
        if (this.state.taskViewMode === 'select') {
          const tasksWithTests = this.currentModule.tasks.filter((task) => task.testFile);
          if (tasksWithTests.length) {
            const idx = Math.min(this.state.taskCursor, tasksWithTests.length - 1);
            this.state.selectedTaskByModule[this.currentModule.id] = idx;
            const chosen = tasksWithTests[idx];
            this.state.view = 'module';
            this.setStatus(`${t(this.lang, 'taskSelectedStatus')}: ${chosen.title[this.lang]}`, 'ok');
          }
        } else {
          this.runTaskTestByCursor();
        }
      }

      this.render();
      return;
    }

    if (this.state.view === 'help') {
      if (key.name === 'escape' || key.name === 'backspace' || key.name === 'return') {
        this.goBackFromCurrentView();
        this.setStatus(t(this.lang, 'statusReady'), 'normal');
        this.render();
      }
      return;
    }

    if (this.state.view === 'output') {
      if (key.name === 'up') {
        this.state.outputScroll = Math.max(0, this.state.outputScroll - 1);
        this.render();
        return;
      }

      if (key.name === 'down') {
        this.state.outputScroll = Math.min(this.state.outputMaxScroll, this.state.outputScroll + 1);
        this.render();
        return;
      }

      if (key.name === 'pageup') {
        this.state.outputScroll = Math.max(0, this.state.outputScroll - 8);
        this.render();
        return;
      }

      if (key.name === 'pagedown') {
        this.state.outputScroll = Math.min(this.state.outputMaxScroll, this.state.outputScroll + 8);
        this.render();
        return;
      }

      if (key.name === 'r') {
        this.rerunLast();
        return;
      }

      if (key.name === 'escape' || key.sequence === '\u001b' || key.name === 'backspace') {
        this.goBackFromCurrentView();
        this.render();
      }
    }
  }

  getViewLabel() {
    if (this.state.view === 'language') {
      return t(this.lang, 'viewLanguage');
    }

    if (this.state.view === 'modules') {
      return t(this.lang, 'viewModules');
    }

    if (this.state.view === 'module') {
      return t(this.lang, 'viewModule');
    }

    if (this.state.view === 'tasks') {
      return t(this.lang, 'viewTasks');
    }

    if (this.state.view === 'help') {
      return t(this.lang, 'viewHelp');
    }

    return t(this.lang, 'viewOutput');
  }

  getSelectedTaskForModule(module) {
    if (!module) {
      return null;
    }

    const tasks = module.tasks.filter((task) => task.testFile);
    if (!tasks.length) {
      return null;
    }

    const selectedIndex = Math.min(
      this.state.selectedTaskByModule[module.id] || 0,
      tasks.length - 1
    );

    return tasks[selectedIndex] || null;
  }

  getTaskDescriptionLines(module, task, width) {
    if (!module || !task) {
      return [t(this.lang, 'taskDescriptionMissing')];
    }

    const description = getTaskDescription(module.id, task.id, this.lang);
    if (!description) {
      return [t(this.lang, 'taskDescriptionMissing')];
    }

    return description.split('\n');
  }

  getStatusLine(width) {
    let raw = ` ${this.getViewLabel()}  •  ${this.state.statusText}`;
    const moduleViews = ['module', 'tasks', 'help', 'output'];
    if (moduleViews.includes(this.state.view)) {
      const task = this.getSelectedTaskForModule(this.currentModule);
      if (task) {
        raw += `  •  🧭 ${t(this.lang, 'selectedTask')}: ${task.title[this.lang]}`;
      }
    }

    const trimmed = truncateText(raw, Math.max(1, width));
    const padded = padAnsi(trimmed, width);

    if (this.state.statusKind === 'ok') {
      return color(padded, ANSI.bold, ANSI.fg.title, ANSI.bg.ok);
    }

    if (this.state.statusKind === 'warn') {
      return color(padded, ANSI.bold, ANSI.fg.title, ANSI.bg.warn);
    }

    if (this.state.statusKind === 'err') {
      return color(padded, ANSI.bold, ANSI.fg.title, ANSI.bg.err);
    }

    if (this.state.statusKind === 'accent') {
      return color(padded, ANSI.bold, ANSI.fg.title, ANSI.bg.header);
    }

    return color(padded, ANSI.bold, ANSI.fg.title, ANSI.bg.status);
  }

  renderTwoPane(leftTitle, leftLines, rightTitle, rightLines, totalWidth, height) {
    const leftWidth = Math.max(24, Math.floor(totalWidth * 0.42));
    const rightWidth = totalWidth - leftWidth - 1;
    const left = makeBox(leftTitle, leftWidth, height, leftLines);
    const right = makeBox(rightTitle, rightWidth, height, rightLines);
    const merged = [];

    for (let i = 0; i < height; i += 1) {
      merged.push(`${left[i]} ${right[i]}`);
    }

    return merged;
  }

  renderLanguage(totalWidth, bodyHeight) {
    const languages = [
      { id: 'en', label: t('en', 'languageOptionEn') },
      { id: 'ru', label: t('en', 'languageOptionRu') }
    ].map((language, idx) => {
      const selected = this.state.languageCursor === idx;
      const marker = selected ? '❯' : '•';
      return {
        text: ` ${marker} ${language.label}`,
        kind: selected ? 'selected' : 'normal'
      };
    });

    const right = [
      { text: `ℹ ${t(this.lang, 'languageMenuHint')}`, kind: 'accent' },
      { text: '', kind: 'normal' },
      { text: `• ${t('en', 'languageOptionEn')}`, kind: 'normal' },
      { text: `• ${t('en', 'languageOptionRu')}`, kind: 'normal' },
      { text: '', kind: 'normal' },
      { text: t(this.lang, 'controlsCommon'), kind: 'muted' }
    ];

    return this.renderTwoPane(
      `🌐 ${t(this.lang, 'chooseLanguage')}`,
      languages,
      `ℹ ${t(this.lang, 'panelDetails')}`,
      right,
      totalWidth,
      bodyHeight
    );
  }

  renderModules(totalWidth, bodyHeight) {
    const moduleItems = modules
      .map((module, idx) => {
        const selected = this.state.moduleCursor === idx;
        const marker = selected ? '❯' : '•';
        return {
          text: ` ${marker} ${module.title[this.lang]}`,
          kind: selected ? 'selected' : 'normal'
        };
      })
      .concat([
        {
          text: ` ${this.state.moduleCursor === modules.length ? '❯' : '•'} ${t(this.lang, 'actionExit')}`,
          kind: this.state.moduleCursor === modules.length ? 'selected' : 'warn'
        }
      ]);

    const selected = this.state.moduleCursor < modules.length
      ? modules[this.state.moduleCursor]
      : null;

    const right = [];
    if (!selected) {
      right.push({ text: `⨯ ${t(this.lang, 'actionExit')}`, kind: 'warn' });
      right.push({ text: '', kind: 'normal' });
      right.push({ text: t(this.lang, 'controlsCommon'), kind: 'muted' });
    } else {
      const selectedTask = this.getSelectedTaskForModule(selected);
      const moduleDescription = wrapText(
        selected.summary[this.lang],
        Math.max(10, Math.floor(totalWidth * 0.55) - 6)
      );
      right.push({ text: `◉ ${t(this.lang, 'selectedModule')}:`, kind: 'accent' });
      right.push({ text: selected.title[this.lang], kind: 'ok' });
      right.push({ text: '', kind: 'normal' });
      right.push({ text: `🧭 ${t(this.lang, 'selectedTask')}:`, kind: 'accent' });
      right.push({ text: selectedTask ? selectedTask.title[this.lang] : t(this.lang, 'noTaskTests'), kind: selectedTask ? 'ok' : 'muted' });
      right.push({ text: '', kind: 'normal' });
      right.push({ text: `📝 ${t(this.lang, 'panelModuleDescription')}:`, kind: 'accent' });
      for (const line of moduleDescription) {
        right.push({ text: line, kind: 'normal' });
      }
      right.push({ text: '', kind: 'normal' });
      right.push({ text: `▣ ${t(this.lang, 'taskListTitle')}: ${selected.tasks.length}`, kind: 'accent' });

      if (selected.tasks.length === 0) {
        right.push({ text: t(this.lang, 'noTasks'), kind: 'muted' });
      } else {
        for (const task of selected.tasks) {
          right.push({ text: `• ${task.title[this.lang]}`, kind: 'normal' });
        }
      }
    }

    return this.renderTwoPane(
      `⌘ ${t(this.lang, 'chooseModule')}`,
      moduleItems,
      `ℹ ${t(this.lang, 'panelDetails')}`,
      right,
      totalWidth,
      bodyHeight
    );
  }

  renderModule(totalWidth, bodyHeight) {
    const selectedTask = this.getSelectedTaskForModule(this.currentModule);
    const selectedTaskLabel = selectedTask
      ? selectedTask.title[this.lang]
      : t(this.lang, 'taskNotSelectedLabel');
    const actionLabels = [
      t(this.lang, 'actionSelectTask'),
      `${t(this.lang, 'actionRunTask')} (${selectedTaskLabel})`,
      t(this.lang, 'actionShowHelp'),
      t(this.lang, 'actionBack'),
      t(this.lang, 'actionRunAll'),
      t(this.lang, 'actionExit')
    ];

    const actions = actionLabels.map((label, idx) => {
      const actionId = ACTIONS[idx];
      const selected = this.state.actionCursor === idx;
      const marker = selected ? '❯' : '•';
      const icon = ACTION_ICONS[actionId] || '•';
      const kind = selected ? 'selected' : (actionId === 'exit' ? 'warn' : 'normal');

      return {
        text: ` ${marker} ${icon} ${label}`,
        kind
      };
    });

    const right = [
      { text: `◉ ${this.currentModule.title[this.lang]}`, kind: 'ok' },
      { text: '', kind: 'normal' }
    ];

    for (const line of wrapText(this.currentModule.summary[this.lang], Math.max(10, Math.floor(totalWidth * 0.55) - 6))) {
      right.push({ text: line, kind: 'normal' });
    }

    const selectedTaskDescription = this.getTaskDescriptionLines(
      this.currentModule,
      selectedTask,
      Math.max(10, Math.floor(totalWidth * 0.55) - 6)
    );

    right.push({ text: '', kind: 'normal' });
    right.push({ text: `🧭 ${t(this.lang, 'selectedTask')}:`, kind: 'accent' });
    right.push({ text: selectedTask ? selectedTask.title[this.lang] : t(this.lang, 'noTaskTests'), kind: selectedTask ? 'ok' : 'muted' });
    right.push({ text: '', kind: 'normal' });
    right.push({ text: `📝 ${t(this.lang, 'panelTaskDescription')}:`, kind: 'accent' });
    for (const line of selectedTaskDescription) {
      right.push({ text: line, kind: selectedTask ? 'normal' : 'muted' });
    }
    right.push({ text: '', kind: 'normal' });
    right.push({ text: `📁 ${t(this.lang, 'modulePathLabel')}: solutions/${this.currentModule.id}/src/`, kind: 'accent' });
    right.push({ text: '', kind: 'normal' });
    right.push({ text: `▣ ${t(this.lang, 'taskListTitle')}:`, kind: 'accent' });

    if (!this.currentModule.tasks.length) {
      right.push({ text: t(this.lang, 'noTasks'), kind: 'muted' });
    } else {
      for (const task of this.currentModule.tasks) {
        right.push({ text: `• ${task.title[this.lang]}`, kind: 'normal' });
      }
    }

    const helpText = moduleHelp[this.lang][this.currentModule.helpKey] || moduleHelp[this.lang].defaultModule;
    const helpLines = wrapText(helpText, Math.max(10, Math.floor(totalWidth * 0.42) - 6))
      .map((line) => ({ text: line, kind: 'normal' }));

    const leftWidth = Math.max(24, Math.floor(totalWidth * 0.42));
    const rightWidth = totalWidth - leftWidth - 1;
    const topHeight = Math.max(8, Math.floor(bodyHeight * 0.56));
    const bottomHeight = Math.max(6, bodyHeight - topHeight);

    const leftTop = makeBox(`⚙ ${t(this.lang, 'actionsTitle')}`, leftWidth, topHeight, actions);
    const leftBottom = makeBox(`ℹ ${t(this.lang, 'panelHelp')}`, leftWidth, bottomHeight, helpLines);
    const rightPane = makeBox(`ℹ ${t(this.lang, 'panelDetails')}`, rightWidth, bodyHeight, right);

    const merged = [];
    for (let i = 0; i < bodyHeight; i += 1) {
      const leftLine = i < topHeight ? leftTop[i] : leftBottom[i - topHeight];
      merged.push(`${leftLine} ${rightPane[i]}`);
    }

    return merged;
  }

  renderTasks(totalWidth, bodyHeight) {
    const tasks = this.currentModule.tasks.filter((task) => task.testFile);

    const taskLines = tasks.length
      ? tasks.map((task, idx) => {
          const selected = this.state.taskCursor === idx;
          const marker = selected ? '❯' : '•';
          return {
            text: ` ${marker} 🧪 ${task.title[this.lang]}`,
            kind: selected ? 'selected' : 'normal'
          };
        })
      : [{ text: t(this.lang, 'noTaskTests'), kind: 'muted' }];

    const chosen = tasks[this.state.taskCursor];
    const chosenDescription = this.getTaskDescriptionLines(
      this.currentModule,
      chosen || null,
      Math.max(10, Math.floor(totalWidth * 0.55) - 6)
    );
    const right = [
      { text: chosen ? `◉ ${t(this.lang, 'selectedTask')}:` : t(this.lang, 'noTaskTests'), kind: 'accent' },
      { text: chosen ? chosen.title[this.lang] : '', kind: 'ok' },
      { text: '', kind: 'normal' },
      { text: `📝 ${t(this.lang, 'panelTaskDescription')}:`, kind: 'accent' },
      ...chosenDescription.map((line) => ({ text: line, kind: chosen ? 'normal' : 'muted' })),
      { text: '', kind: 'normal' },
      {
        text: this.state.taskViewMode === 'select'
          ? `${t(this.lang, 'actionSelectTask')}: Enter`
          : `${t(this.lang, 'actionRunTask')}: Enter`,
        kind: 'accent'
      },
      { text: '', kind: 'normal' },
      { text: t(this.lang, 'controlsCommon'), kind: 'muted' }
    ];

    return this.renderTwoPane(
      `🧪 ${t(this.lang, 'viewTasks')}`,
      taskLines,
      `ℹ ${t(this.lang, 'panelDetails')}`,
      right,
      totalWidth,
      bodyHeight
    );
  }

  renderHelp(totalWidth, bodyHeight) {
    const helpText = moduleHelp[this.lang][this.currentModule.helpKey] || moduleHelp[this.lang].defaultModule;
    const wrapped = [];

    for (const line of wrapText(helpText, Math.max(10, Math.floor(totalWidth * 0.55) - 6))) {
      wrapped.push({ text: line, kind: 'normal' });
    }

    const right = [
      { text: `◉ ${t(this.lang, 'selectedModule')}:`, kind: 'accent' },
      { text: this.currentModule.title[this.lang], kind: 'ok' },
      { text: '', kind: 'normal' },
      { text: t(this.lang, 'controlsCommon'), kind: 'muted' }
    ];

    return this.renderTwoPane(
      `ℹ ${t(this.lang, 'panelHelp')}`,
      wrapped,
      `⌨ ${t(this.lang, 'panelControls')}`,
      right,
      totalWidth,
      bodyHeight
    );
  }

  renderOutput(totalWidth, bodyHeight) {
    const statusKind = this.state.statusKind === 'ok'
      ? 'ok'
      : this.state.statusKind === 'err'
        ? 'err'
        : 'warn';

    const infoLines = [
      { text: `🧾 ${this.state.outputTitle || this.currentModule.title[this.lang]}`, kind: 'accent' },
      { text: this.state.statusText, kind: statusKind },
      { text: `↻ ${t(this.lang, 'rerunHint')}`, kind: 'muted' },
      { text: '', kind: 'normal' }
    ];

    const verticalInset = 1;
    const innerHeight = Math.max(1, bodyHeight - 2);
    const outputHeight = Math.max(1, innerHeight - infoLines.length - (verticalInset * 2));
    const maxScroll = Math.max(0, this.state.outputLines.length - outputHeight);
    this.state.outputMaxScroll = maxScroll;
    this.state.outputScroll = Math.min(this.state.outputScroll, maxScroll);

    const visibleOutput = this.state.outputLines.slice(
      this.state.outputScroll,
      this.state.outputScroll + outputHeight
    );

    const outputLines = visibleOutput.map((line) => {
      if (line && typeof line === 'object') {
        return {
          text: line.text || '',
          kind: line.kind || 'output'
        };
      }

      return { text: line || '', kind: 'output' };
    });
    const topInset = Array.from({ length: verticalInset }, () => ({ text: '', kind: 'output' }));
    const bottomInset = Array.from({ length: verticalInset }, () => ({ text: '', kind: 'output' }));
    const allLines = infoLines.concat(topInset, outputLines, bottomInset);

    return makeBox(
      `${t(this.lang, 'panelConsole')} ${maxScroll ? `(${this.state.outputScroll + 1}/${maxScroll + 1})` : ''}`.trim(),
      totalWidth,
      bodyHeight,
      allLines
    );
  }

  render() {
    const width = Math.max(68, stdout.columns || 80);
    const height = Math.max(22, stdout.rows || 24);

    const headerText = ` ░▒▓ ⬢ ${t(this.lang, 'appTitle')} ▓▒░   [L] ${t(this.lang, 'viewLanguage')} `;
    const header = color(
      padAnsi(truncateText(headerText, width), width),
      ANSI.bold,
      ANSI.fg.title,
      ANSI.bg.header
    );

    const deco = paintCanvas('', width);

    const bodyHeight = height - 4;
    let body = [];

    if (this.state.view === 'language') {
      body = this.renderLanguage(width, bodyHeight);
    } else if (this.state.view === 'modules') {
      body = this.renderModules(width, bodyHeight);
    } else if (this.state.view === 'module') {
      body = this.renderModule(width, bodyHeight);
    } else if (this.state.view === 'tasks') {
      body = this.renderTasks(width, bodyHeight);
    } else if (this.state.view === 'help') {
      body = this.renderHelp(width, bodyHeight);
    } else {
      body = this.renderOutput(width, bodyHeight);
    }

    const controlsText = this.state.view === 'output'
      ? t(this.lang, 'controlsOutput')
      : t(this.lang, 'controlsCommon');

    const controls = color(
      padAnsi(truncateText(` ⌨ ${controlsText}`, width), width),
      ANSI.fg.title,
      ANSI.bg.status
    );

    const statusLine = this.getStatusLine(width);

    const frameLines = [header, deco, ...body, statusLine, controls].slice(0, height);

    while (frameLines.length < height) {
      frameLines.push(paintCanvas('', width));
    }

    stdout.write(`${ANSI.hideCursor}${ANSI.clear}${frameLines.join('\n')}${ANSI.reset}`);
  }
}

function main() {
  const app = new CourseCli();
  app.start();
}

main();
