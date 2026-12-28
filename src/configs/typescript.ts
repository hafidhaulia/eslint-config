import { statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import process from 'node:process'

import ts from 'typescript'
import tseslint from 'typescript-eslint'

import { GLOB_TS_ALL, GLOB_TS_TESTS, GLOB_VUE } from '../globs'
import { isStrictOptionOn } from '../plugins/strict-tsconfig'

import type { ConfigItem, OptionsTypeScript } from '../types'

const TS_FILE_RE = /\.[cm]?tsx?$/
const tsconfigCache = new Map<string, { files: Set<string>, cachedAt: number }>()

function readTsconfigFiles(tsconfigPath: string, visited = new Set<string>()): Set<string> | null {
  const resolvedConfig = resolve(tsconfigPath)
  if (visited.has(resolvedConfig)) {
    return new Set()
  }
  visited.add(resolvedConfig)

  try {
    const configFile = ts.readConfigFile(resolvedConfig, ts.sys.readFile)
    if (configFile.error || !configFile.config) {
      return null
    }
    const parsed = ts.parseJsonConfigFileContent(
      configFile.config,
      ts.sys,
      dirname(resolvedConfig),
      undefined,
      resolvedConfig,
    )
    const files = new Set(parsed.fileNames.map((f) => resolve(f)))
    for (const ref of parsed.projectReferences ?? []) {
      const refPath = ts.resolveProjectReferencePath(ref)
      const refFiles = readTsconfigFiles(refPath, visited)
      if (refFiles) {
        for (const f of refFiles) {
          files.add(f)
        }
      }
    }
    return files
  } catch {
    // expected: tsconfig may be missing or unreadable
    return null
  }
}

export function isFileOutsideTsconfig(filePath: string): boolean {
  if (!TS_FILE_RE.test(filePath)) {
    return false
  }
  const resolvedPath = resolve(filePath)
  const tsconfigPath = ts.findConfigFile(dirname(resolvedPath), ts.sys.fileExists, 'tsconfig.json')
  if (!tsconfigPath) {
    return true
  }

  let fileMtimeMs = 0
  try {
    fileMtimeMs = statSync(resolvedPath).mtimeMs
  } catch {
    // expected: file may not exist on disk (e.g. virtual/in-memory lint)
  }

  let cached = tsconfigCache.get(tsconfigPath)
  if (!cached || fileMtimeMs > cached.cachedAt) {
    const files = readTsconfigFiles(tsconfigPath)
    if (!files) {
      return true
    }
    cached = { files, cachedAt: Date.now() }
    tsconfigCache.set(tsconfigPath, cached)
  }

  return !cached.files.has(resolvedPath)
}

export function getTsconfigIncludedFiles(tsconfigRootDir: string): string[] | null {
  const tsconfigPath = join(tsconfigRootDir, 'tsconfig.json')
  try {
    const configFile = ts.readConfigFile(tsconfigPath, ts.sys.readFile)
    if (configFile.error || !configFile.config) {
      return null
    }
    const parsed = ts.parseJsonConfigFileContent(
      configFile.config,
      ts.sys,
      tsconfigRootDir,
      undefined,
      tsconfigPath,
    )
    return parsed.fileNames.map((f) => relative(tsconfigRootDir, f).replaceAll('\\', '/'))
  } catch {
    // expected: tsconfig may be missing or unreadable
    return null
  }
}

export function hasStrictNullChecks(
  tsconfigRootDir: string,
  tsVersion = ts.versionMajorMinor,
): boolean {
  const configs = readTsconfigsWithFiles(join(tsconfigRootDir, 'tsconfig.json'))
  return configs.length > 0 && configs.every(({ options }) => isStrictOptionOn(options, 'strictNullChecks', tsVersion))
}

export function hasUncheckedIndexedAccess(tsconfigRootDir: string): boolean {
  const configs = readTsconfigsWithFiles(join(tsconfigRootDir, 'tsconfig.json'))
  return configs.length > 0 && configs.every(({ options }) => options.noUncheckedIndexedAccess === true)
}

// A tsconfig can only point to others, as in the Vite template. Then the others count.
function readTsconfigsWithFiles(tsconfigPath: string, visited = new Set<string>()): ts.ParsedCommandLine[] {
  const path = resolve(tsconfigPath)
  if (visited.has(path)) {
    return []
  }
  visited.add(path)
  const configFile = ts.readConfigFile(path, ts.sys.readFile)
  if (configFile.error || !configFile.config) {
    return []
  }
  const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, dirname(path), undefined, path)
  const references = parsed.projectReferences ?? []
  if (parsed.fileNames.length > 0 || references.length === 0) {
    return [parsed]
  }
  return references.flatMap((reference) => readTsconfigsWithFiles(ts.resolveProjectReferencePath(reference), visited))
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
            // A reason such as "the types do not match" only repeats the error.
            'ts-expect-error': { descriptionFormat: '^(?!\\W*(?:the |this |a |fix |ignore |wrong |bad )*(?:types? ?(?:script)?|ts|error)\\b[^.,;:]{0,40}$)' },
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
            fixStyle: 'separate-type-imports',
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
        '@typescript-eslint/no-empty-function': 'error',
        'halint/no-double-cast': 'error',
        'halint/no-unvalidated-json-parse': 'error',
        ...options.overrides,
      },
    },
    {
      name: 'halint/typescript/declarations',
      files: ['**/*.d.ts', '**/*.d.mts', '**/*.d.cts'],
      rules: {
        '@typescript-eslint/consistent-type-imports': [
          'error',
          {
            prefer: 'type-imports',
            fixStyle: 'separate-type-imports',
            disallowTypeAnnotations: false,
          },
        ],
        '@typescript-eslint/no-empty-object-type': 'off',
        '@typescript-eslint/no-explicit-any': 'off',
        '@typescript-eslint/no-non-null-assertion': 'off',
      },
    },
  ]

  if (options.typeAware) {
    const tsconfigRootDir = options.tsconfigRootDir ?? process.cwd()
    const strictNullChecks = hasStrictNullChecks(tsconfigRootDir)
    const checksIndexes = hasUncheckedIndexedAccess(tsconfigRootDir)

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
        '@typescript-eslint/no-array-delete': 'error',
        '@typescript-eslint/no-base-to-string': 'error',
        '@typescript-eslint/no-deprecated': 'error',
        '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: true }],
        '@typescript-eslint/no-for-in-array': 'error',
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
              // Without `noUncheckedIndexedAccess`, the types say that every item of a list exists.
              ...(checksIndexes ? {} : { '@typescript-eslint/no-unnecessary-condition': 'off' }),
              [checksIndexes ? '@typescript-eslint/no-unnecessary-condition' : 'halint/no-unnecessary-condition']: [
                'error',
                {
                  allowConstantLoopConditions: true,
                },
              ],
              '@typescript-eslint/no-unnecessary-type-assertion': 'warn',
            }
          : {}),
        '@typescript-eslint/no-mixed-enums': 'error',
        '@typescript-eslint/no-unsafe-argument': 'error',
        '@typescript-eslint/no-unsafe-assignment': 'error',
        '@typescript-eslint/no-unsafe-call': 'error',
        '@typescript-eslint/no-unsafe-member-access': 'error',
        '@typescript-eslint/no-unsafe-return': 'error',
        '@typescript-eslint/no-unsafe-unary-minus': 'error',
        '@typescript-eslint/only-throw-error': 'error',
        '@typescript-eslint/require-array-sort-compare': 'error',
        '@typescript-eslint/restrict-plus-operands': 'error',
        '@typescript-eslint/restrict-template-expressions': [
          'error',
          {
            allowNumber: true,
            allowBoolean: true,
            allowAny: false,
            allowNullish: false,
          },
        ],
        // `return promise` in a `try` leaves it before the promise rejects, so its `catch` never runs.
        '@typescript-eslint/return-await': ['error', 'error-handling-correctness-only'],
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
      '@typescript-eslint/consistent-type-assertions': 'off',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'separate-type-imports',
          disallowTypeAnnotations: false,
        },
      ],
      '@typescript-eslint/no-base-to-string': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-implied-eval': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-unnecessary-type-assertion': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/only-throw-error': 'off',
      '@typescript-eslint/require-array-sort-compare': 'off',
      'halint/no-double-cast': 'off',
      'halint/no-unvalidated-json-parse': 'off',
    },
  })

  return configs
}
