import process from 'node:process'

import tseslint from 'typescript-eslint'

import { GLOB_TS_ALL, GLOB_VUE } from '../globs'

import type { ConfigItem, OptionsTypeScript } from '../types'

export function typescript(options: OptionsTypeScript = {}): ConfigItem[] {
  const [base = {}, eslintRecommended = {}, recommended = {}] = tseslint.configs.recommended as ConfigItem[]

  const configs: ConfigItem[] = [
    {
      ...base,
      name: 'hafidh/typescript/parser',
      files: GLOB_TS_ALL,
      languageOptions: {
        ...base.languageOptions,
        parser: tseslint.parser,
        parserOptions: {
          ecmaFeatures: {
            jsx: true,
          },
          sourceType: 'module',
        },
      },
    },
    {
      ...recommended,
      name: 'hafidh/typescript',
      files: [...GLOB_TS_ALL, ...GLOB_VUE],
      plugins: {
        '@typescript-eslint': tseslint.plugin,
      },
      rules: {
        ...eslintRecommended.rules,
        ...recommended.rules,
        'no-undef': 'off',
        'no-unused-vars': 'off',
        'no-redeclare': 'off',
        '@typescript-eslint/ban-ts-comment': [
          'error',
          {
            'ts-expect-error': 'allow-with-description',
            'ts-ignore': true,
            'ts-nocheck': true,
            'ts-check': false,
            'minimumDescriptionLength': 5,
          },
        ],
        '@typescript-eslint/consistent-type-imports': [
          'error',
          {
            prefer: 'type-imports',
            fixStyle: 'inline-type-imports',
          },
        ],
        '@typescript-eslint/no-empty-object-type': ['error', { allowInterfaces: 'with-single-extends' }],
        '@typescript-eslint/no-explicit-any': ['error', { ignoreRestArgs: true }],
        '@typescript-eslint/no-import-type-side-effects': 'error',
        '@typescript-eslint/no-namespace': ['error', { allowDeclarations: true, allowDefinitionFiles: true }],
        '@typescript-eslint/no-non-null-assertion': 'warn',
        '@typescript-eslint/no-unused-expressions': [
          'error',
          {
            allowShortCircuit: true,
            allowTernary: true,
            allowTaggedTemplates: true,
          },
        ],
        '@typescript-eslint/no-unused-vars': [
          'error',
          {
            args: 'after-used',
            argsIgnorePattern: '^_',
            caughtErrors: 'none',
            ignoreRestSiblings: true,
            varsIgnorePattern: '^_',
          },
        ],
        ...options.overrides,
      },
    },
    {
      name: 'hafidh/typescript/declarations',
      files: ['**/*.d.ts', '**/*.d.mts', '**/*.d.cts'],
      rules: {
        '@typescript-eslint/no-empty-object-type': 'off',
        '@typescript-eslint/no-explicit-any': 'off',
        '@typescript-eslint/no-non-null-assertion': 'off',
      },
    },
  ]

  if (options.typeAware) {
    configs.push({
      name: 'hafidh/typescript/type-aware',
      files: GLOB_TS_ALL,
      languageOptions: {
        parserOptions: {
          projectService: true,
          tsconfigRootDir: options.tsconfigRootDir ?? process.cwd(),
        },
      },
      rules: {
        '@typescript-eslint/await-thenable': 'error',
        '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: true }],
        '@typescript-eslint/no-misused-promises': [
          'error',
          {
            checksVoidReturn: {
              attributes: false,
            },
          },
        ],
        '@typescript-eslint/no-unnecessary-type-assertion': 'warn',
        '@typescript-eslint/require-await': 'warn',
        '@typescript-eslint/switch-exhaustiveness-check': 'error',
      },
    })
  }

  return configs
}
