import js from '@eslint/js'
import globals from 'globals'

import { GLOB_SRC, GLOB_VUE } from '../globs'

import type { ConfigItem, Rules } from '../types'

export interface JavaScriptOptions {
  overrides?: Rules
}

export function javascript(options: JavaScriptOptions = {}): ConfigItem[] {
  return [
    {
      ...js.configs.recommended,
      name: 'halint/javascript/recommended',
      files: [...GLOB_SRC, ...GLOB_VUE],
    },
    {
      name: 'halint/javascript',
      files: [...GLOB_SRC, ...GLOB_VUE],
      languageOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        parserOptions: {
          ecmaFeatures: {
            jsx: true,
          },
        },
        globals: {
          ...globals.browser,
          ...globals.node,
          ...globals.es2024,
        },
      },
      linterOptions: {
        reportUnusedDisableDirectives: 'error',
        reportUnusedInlineConfigs: 'error',
      },
      rules: {
        'no-alert': 'error',
        'no-console': ['warn', { allow: ['warn', 'error'] }],
        'no-debugger': 'error',
        'no-var': 'error',
        'prefer-const': ['error', { destructuring: 'all' }],
        'prefer-template': 'error',
        'eqeqeq': ['error', 'smart'],
        'no-else-return': ['error', { allowElseIf: false }],
        'no-throw-literal': 'error',
        'no-useless-concat': 'error',
        'no-useless-rename': 'error',
        'no-useless-return': 'error',
        'object-shorthand': ['error', 'always', { avoidQuotes: true }],
        'no-warning-comments': [
          'warn',
          {
            terms: ['todo', 'fixme', 'hack', 'xxx'],
            location: 'start',
          },
        ],
        ...options.overrides,
      },
    },
  ]
}
