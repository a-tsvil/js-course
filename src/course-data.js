const moduleHelp = {
  en: {
    module1: [
      'Path for your solutions:',
      '  solutions/module-1/src/',
      '',
      'How to work:',
      '1) Read requirements in solutions/module-1/README.md',
      '2) Implement functions in solutions/module-1/src/*.js',
      '3) Run checks from this CLI (or npm run test:module1)',
      '',
      'The hello-world task is a solved example. Other tasks are stubs for your practice.'
    ].join('\n'),
    defaultModule: [
      'This module currently has no practice tests.',
      'Use "Run one task test" and "Show help" when new tasks are added.'
    ].join('\n')
  },
  ru: {
    module1: [
      'Путь для ваших решений:',
      '  solutions/module-1/src/',
      '',
      'Как работать:',
      '1) Прочитайте требования в файле solutions/module-1/README.md',
      '2) Реализуйте функции в файлах solutions/module-1/src/*.js',
      '3) Запускайте проверки из этого CLI (или npm run test:module1)',
      '',
      'Задание hello-world уже решено как пример. Остальные задания оставлены как заготовки для практики.'
    ].join('\n'),
    defaultModule: [
      'Для этого модуля пока нет практических тестов.',
      'Используйте пункты "Запустить тест одного задания" и "Показать подсказку", когда задания будут добавлены.'
    ].join('\n')
  }
};

const modules = [
  {
    id: 'module-1',
    title: {
      en: 'Module 1 - JavaScript Fundamentals',
      ru: 'Модуль 1 - Основы JavaScript'
    },
    summary: {
      en: 'Syntax, data types, control flow, and basic algorithms.',
      ru: 'Синтаксис, типы данных, управление потоком и базовые алгоритмы.'
    },
    helpKey: 'module1',
    tasks: [
      {
        id: 'hello-world',
        title: {
          en: 'Hello World (example)',
          ru: 'Hello World (пример)'
        },
        testFile: 'solutions/module-1/tests/hello-world.test.js'
      },
      {
        id: 'fizzbuzz',
        title: {
          en: 'FizzBuzz',
          ru: 'FizzBuzz'
        },
        testFile: 'solutions/module-1/tests/fizzbuzz.test.js'
      },
      {
        id: 'palindrome',
        title: {
          en: 'Palindrome Checker',
          ru: 'Проверка палиндрома'
        },
        testFile: 'solutions/module-1/tests/palindrome.test.js'
      },
      {
        id: 'frequency-counter',
        title: {
          en: 'Frequency Counter',
          ru: 'Подсчет частоты элементов'
        },
        testFile: 'solutions/module-1/tests/frequency-counter.test.js'
      },
      {
        id: 'bubble-sort',
        title: {
          en: 'Bubble Sort',
          ru: 'Сортировка пузырьком'
        },
        testFile: 'solutions/module-1/tests/bubble-sort.test.js'
      },
      {
        id: 'selection-sort',
        title: {
          en: 'Selection Sort',
          ru: 'Сортировка выбором'
        },
        testFile: 'solutions/module-1/tests/selection-sort.test.js'
      }
    ]
  },
  {
    id: 'module-2',
    title: {
      en: 'Module 2 - Functions & Functional Programming',
      ru: 'Модуль 2 - Функции и функциональное программирование'
    },
    summary: {
      en: 'Function declarations, parameters, HOFs, map/filter/reduce.',
      ru: 'Объявления функций, параметры, HOF, map/filter/reduce.'
    },
    helpKey: 'defaultModule',
    tasks: []
  },
  {
    id: 'module-3',
    title: {
      en: 'Module 3 - Execution Context & JS Internals',
      ru: 'Модуль 3 - Контекст выполнения и внутреннее устройство JS'
    },
    summary: {
      en: 'Scope, closures, hoisting, stack/heap, coercion.',
      ru: 'Области видимости, замыкания, hoisting, stack/heap, приведение типов.'
    },
    helpKey: 'defaultModule',
    tasks: []
  },
  {
    id: 'module-4',
    title: {
      en: 'Module 4 - Objects, Prototypes & OOP',
      ru: 'Модуль 4 - Объекты, прототипы и ООП'
    },
    summary: {
      en: 'Object model, classes, inheritance, patterns.',
      ru: 'Объектная модель, классы, наследование, паттерны.'
    },
    helpKey: 'defaultModule',
    tasks: []
  }
];

module.exports = { modules, moduleHelp };
