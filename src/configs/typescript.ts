import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

import tseslint from 'typescript-eslint'

import { GLOB_TS_ALL, GLOB_VUE } from '../globs'

import type { ConfigItem, OptionsTypeScript } from '../types'

const GLOB_TS_TESTS = ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx']

function hasStrictNullChecks(tsconfigRootDir: string): boolean {
  try {
    const raw = readFileSync(join(tsconfigRootDir, 'tsconfig.json'), 'utf8')
    const stripped = raw
      .replaceAll(/\/\*[\s\S]*?\*\//g, '')
      .replaceAll(/^\s*\/\/.*$/gm, '')
      .replaceAll(/,\s*([}\]])/g, '$1')
    const parsed = JSON.parse(stripped) as {
      compilerOptions?: {
        strict?: boolean
        strictNullChecks?: boolean
      }
    }
    const opts = parsed.compilerOptions
    if (typeof opts?.strictNullChecks === 'boolean') {
      return opts.strictNullChecks
    }
    if (typeof opts?.strict === 'boolean') {
      return opts.strict
    }
    return true
  } catch {
    return true
  }
}

export function typescript(options: OptionsTypeScript = {}): ConfigItem[] {
  const [base = {}, eslintRecommended = {}, recommended = {}] = tseslint.configs.recommended as ConfigItem[]

  const configs: ConfigItem[] = [
    {
      ...base,
      name: 'halint/typescript/parser',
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
      name: 'halint/typescript',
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
        '@typescript-eslint/consistent-type-assertions': [
          'error',
          {
            assertionStyle: 'as',
            objectLiteralTypeAssertions: 'allow-as-parameter',
          },
        ],
        '@typescript-eslint/no-explicit-any': ['error', { ignoreRestArgs: true }],
        '@typescript-eslint/no-import-type-side-effects': 'error',
        '@typescript-eslint/no-namespace': ['error', { allowDeclarations: true, allowDefinitionFiles: true }],
        '@typescript-eslint/no-non-null-assertion': 'error',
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
            caughtErrors: 'all',
            caughtErrorsIgnorePattern: '^_',
            ignoreRestSiblings: true,
            varsIgnorePattern: '^_',
          },
        ],
        ...options.overrides,
      },
    },
    {
      name: 'halint/typescript/declarations',
      files: ['**/*.d.ts', '**/*.d.mts', '**/*.d.cts'],
      rules: {
        '@typescript-eslint/no-empty-object-type': 'off',
        '@typescript-eslint/no-explicit-any': 'off',
        '@typescript-eslint/no-non-null-assertion': 'off',
      },
    },
  ]

  if (options.typeAware) {
    const tsconfigRootDir = options.tsconfigRootDir ?? process.cwd()
    const strictNullChecks = hasStrictNullChecks(tsconfigRootDir)

    configs.push({
      name: 'halint/typescript/type-aware',
      files: GLOB_TS_ALL,
      // Code blocks extracted from Markdown are not part of any tsconfig.
      ignores: ['**/*.md/**'],
      languageOptions: {
        parserOptions: {
          projectService: true,
          tsconfigRootDir,
        },
      },
      rules: {
        '@typescript-eslint/await-thenable': 'error',
        '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: true }],
        '@typescript-eslint/no-implied-eval': 'error',
        '@typescript-eslint/no-misused-promises': [
          'error',
          {
            checksVoidReturn: {
              attributes: false,
            },
          },
        ],
        ...(strictNullChecks
          ? {
              '@typescript-eslint/no-unnecessary-condition': [
                'error',
                {
                  allowConstantLoopConditions: true,
                },
              ],
              '@typescript-eslint/no-unnecessary-type-assertion': 'warn',
            }
          : {}),
        '@typescript-eslint/no-unsafe-argument': 'error',
        '@typescript-eslint/no-unsafe-assignment': 'error',
        '@typescript-eslint/no-unsafe-call': 'error',
        '@typescript-eslint/no-unsafe-member-access': 'error',
        '@typescript-eslint/no-unsafe-return': 'error',
        '@typescript-eslint/only-throw-error': 'error',
        '@typescript-eslint/require-await': 'warn',
        '@typescript-eslint/restrict-template-expressions': [
          'error',
          {
            allowNumber: true,
            allowBoolean: true,
            allowAny: false,
            allowNullish: false,
          },
        ],
        '@typescript-eslint/switch-exhaustiveness-check': [
          'error',
          {
            considerDefaultExhaustiveForUnions: true,
          },
        ],
      },
    })
  }

  configs.push({
    name: 'halint/typescript/tests',
    files: GLOB_TS_TESTS,
    rules: {
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'inline-type-imports',
          disallowTypeAnnotations: false,
        },
      ],
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-unnecessary-type-assertion': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/require-await': 'off',
    },
  })

  return configs
}
