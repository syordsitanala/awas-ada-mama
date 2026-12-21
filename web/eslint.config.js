import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const noLanding = { regex: '(^|/)landing(/|$)', message: 'game/ never imports landing/.' };
const coreOnly = 'core/ holds pure rules. It may only import other core files.';

/** One rule entry, because a later config block replaces the whole rule instead of adding to it. */
const forbidImports = (...patterns) => ({ 'no-restricted-imports': ['error', { patterns }] });

export default tseslint.config(
  { ignores: ['dist', 'dist-android', 'android', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  prettier,
  {
    files: ['src/game/**/*.ts'],
    rules: forbidImports(noLanding),
  },
  {
    files: ['src/game/core/**/*.ts'],
    rules: {
      ...forbidImports({ regex: '^(?!\\./)', message: coreOnly }),
      'no-restricted-globals': ['error', 'Date', ...Object.keys(globals.browser)],
      'no-restricted-properties': ['error', { object: 'Math', property: 'random', message: 'Use the injected rng.' }],
    },
  },
  {
    files: ['src/game/core/systems/*.ts'],
    rules: forbidImports({ regex: '^(?!\\./|\\.\\./(?!\\.\\.))', message: coreOnly }),
  },
  {
    files: ['src/game/themes/**/*.ts'],
    rules: forbidImports(
      noLanding,
      { regex: '/core/(step|systems/)', message: 'Themes only draw. Game rules live in core/.' },
      { regex: '/(ui|platform)/|/engine/(audio|input|loop|storage)', message: 'Themes only draw.' },
    ),
  },
);
