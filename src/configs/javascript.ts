import js from '@eslint/js'
import regexpPlugin from 'eslint-plugin-regexp'
import globals from 'globals'

import { GLOB_SRC, GLOB_TEST_SETUP, GLOB_TESTS, GLOB_VUE } from '../globs'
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
        'no-console': ['error', { allow: ['info', 'warn', 'error'] }],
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
        'halint/no-await-in-loop': 'warn',
        'halint/no-silent-catch': 'error',
        'halint/no-unfinished-error': 'error',
        'halint/no-empty-error-message': 'error',
        'halint/no-inner-html': 'error',
        'halint/no-placeholder-comment': 'error',
        'halint/no-disabled-tls': 'error',
        'halint/no-sensitive-log': 'error',
        'halint/no-open-cors': 'error',
        'halint/no-stale-state-update': 'error',
        'halint/no-code-after-response': 'error',
        'halint/no-secret-fallback': 'error',
        'halint/no-float-cents': 'error',
        'halint/no-localhost-fetch': 'error',
        'halint/no-new-value-in-selector': 'error',
        'halint/no-request-forgery': 'error',
        'halint/no-timing-unsafe-comparison': 'error',
        'halint/query-key-has-inputs': 'error',
        'halint/no-ignored-settled': 'error',
        'halint/no-open-redirect': 'error',
        'halint/no-or-default-for-number': 'error',
        'halint/no-path-traversal': 'error',
        'halint/no-reference-comparison': 'error',
        'halint/no-stale-effect': 'error',
        'halint/require-secure-session-cookie': 'error',
        'halint/no-hardcoded-secret': 'error',
        'halint/no-insecure-random': 'error',
        'halint/no-post-message-any-origin': 'error',
        'halint/no-shell-injection': 'error',
        'halint/no-sql-injection': 'error',
        'halint/no-state-mutation': 'error',
        'halint/no-token-in-storage': 'error',
        'halint/no-unchecked-fetch': 'error',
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
        'halint/no-await-in-loop': 'off',
      },
    },
    {
      name: 'halint/javascript/test-setup',
      files: GLOB_TEST_SETUP,
      languageOptions: {
        globals: {
          ...globals.jest,
          ...globals.vitest,
        },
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
        'halint/no-await-in-loop': 'off',
        'no-script-url': 'off',
        'no-implied-eval': 'off',
        'no-new-func': 'off',
        'preserve-caught-error': 'off',
        'max-lines-per-function': 'off',
        'halint/no-inner-html': 'off',
        'halint/no-disabled-tls': 'off',
        'halint/no-sensitive-log': 'off',
        'halint/no-open-cors': 'off',
        'halint/no-stale-state-update': 'off',
        'halint/no-code-after-response': 'off',
        'halint/no-secret-fallback': 'off',
        'halint/no-float-cents': 'off',
        'halint/no-localhost-fetch': 'off',
        'halint/no-new-value-in-selector': 'off',
        'halint/no-request-forgery': 'off',
        'halint/no-timing-unsafe-comparison': 'off',
        'halint/query-key-has-inputs': 'off',
        'halint/no-ignored-settled': 'off',
        'halint/no-open-redirect': 'off',
        'halint/no-or-default-for-number': 'off',
        'halint/no-path-traversal': 'off',
        'halint/no-reference-comparison': 'off',
        'halint/no-stale-effect': 'off',
        'halint/require-secure-session-cookie': 'off',
        // A real key is a leak in a test too.
        'halint/no-hardcoded-secret': ['error', { knownFormatsOnly: true }],
        'halint/no-insecure-random': 'off',
        'halint/no-post-message-any-origin': 'off',
        'halint/no-shell-injection': 'off',
        'halint/no-sql-injection': 'off',
        'halint/no-state-mutation': 'off',
        'halint/no-token-in-storage': 'off',
        'halint/no-unchecked-fetch': 'off',
        // `await request.catch(() => undefined)` waits for a request that must fail.
        'halint/no-silent-catch': ['error', { allowHandlers: true }],
        'halint/no-only-tests': 'error',
        'halint/no-skipped-tests': 'error',
        'halint/no-test-without-assertion': 'error',
        'halint/no-constant-assertion': 'error',
        'halint/no-conditional-assertion': 'error',
        'halint/no-duplicate-test-title': 'error',
        'halint/no-fixed-wait': 'warn',
      },
    },
  ]
}
