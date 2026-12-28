import js from '@eslint/js'
import regexpPlugin from 'eslint-plugin-regexp'
import globals from 'globals'

import { GLOB_SRC, GLOB_TESTS, GLOB_VUE } from '../globs'
import { halintPlugin } from '../plugins/halint'

import type { ConfigItem, Rules } from '../types'
import type { ESLint, Rule } from 'eslint'

interface RegexpRuleLike {
  meta?: Rule.RuleMetaData
  create: (context: never) => Rule.RuleListener
}

function withoutAutoFix(rule: RegexpRuleLike): Rule.RuleModule {
  return {
    meta: {
      ...rule.meta,
      fixable: undefined,
    },
    create(context) {
      const wrappedContext = Object.create(context, {
        report: {
          value(descriptor: Rule.ReportDescriptor) {
            context.report({ ...descriptor, fix: undefined })
          },
        },
      }) as never
      return rule.create(wrappedContext)
    },
  }
}

const backtrackingRule = regexpPlugin.rules['no-super-linear-backtracking']
if (!backtrackingRule) {
  throw new Error('eslint-plugin-regexp is missing no-super-linear-backtracking rule')
}

const regexpGuardrailPlugin: ESLint.Plugin = {
  meta: regexpPlugin.meta,
  rules: {
    'no-super-linear-backtracking': withoutAutoFix(backtrackingRule),
  },
}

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
      plugins: {
        halint: halintPlugin,
        regexp: regexpGuardrailPlugin,
      },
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
        'no-console': ['error', { allow: ['warn', 'error'] }],
        'no-debugger': 'error',
        'no-eval': 'error',
        'no-implied-eval': 'error',
        'no-new-func': 'error',
        'no-script-url': 'error',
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
        'curly': ['error', 'all'],
        'no-constant-binary-expression': 'error',
        'no-constructor-return': 'error',
        'no-return-assign': ['error', 'except-parens'],
        'no-self-compare': 'error',
        'no-template-curly-in-string': 'warn',
        'no-unmodified-loop-condition': 'error',
        'no-unreachable-loop': 'error',
        'array-callback-return': 'error',
        'prefer-promise-reject-errors': 'error',
        'preserve-caught-error': ['error', { requireCatchParameter: true }],
        'no-use-before-define': ['error', { functions: false, classes: true, variables: false }],
        'no-new-wrappers': 'error',
        'no-sequences': 'error',
        'no-extend-native': 'error',
        'default-case-last': 'error',
        'grouped-accessor-pairs': ['error', 'getBeforeSet'],
        'no-warning-comments': [
          'error',
          {
            terms: ['todo', 'fixme', 'hack', 'xxx'],
            location: 'start',
          },
        ],
        'no-param-reassign': 'error',
        'no-nested-ternary': 'error',
        'no-await-in-loop': 'warn',
        'halint/no-silent-catch': 'error',
        'halint/no-unfinished-error': 'error',
        'halint/no-empty-error-message': 'error',
        'halint/no-inner-html': 'error',
        'regexp/no-super-linear-backtracking': 'error',
        'complexity': ['warn', 15],
        'max-depth': ['warn', 4],
        'max-lines-per-function': ['warn', { max: 120, skipBlankLines: true, skipComments: true }],
        ...options.overrides,
      },
    },
    {
      name: 'halint/javascript/scripts',
      files: ['**/scripts/**/*', '**/bin/**/*'],
      rules: {
        'no-console': 'off',
        'no-await-in-loop': 'off',
      },
    },
    {
      name: 'halint/javascript/tests',
      files: GLOB_TESTS,
      languageOptions: {
        globals: {
          ...globals.jest,
          ...globals.vitest,
        },
      },
      rules: {
        'no-console': 'off',
        'no-await-in-loop': 'off',
        'no-script-url': 'off',
        'no-implied-eval': 'off',
        'no-new-func': 'off',
        'preserve-caught-error': 'off',
        'max-lines-per-function': 'off',
        'halint/no-inner-html': 'off',
        'halint/no-only-tests': 'error',
        'halint/no-skipped-tests': 'error',
        'halint/no-test-without-assertion': 'error',
      },
    },
  ]
}
