import jsonc from 'eslint-plugin-jsonc'

import { GLOB_TSCONFIG } from '../globs'
import { halintPlugin } from '../plugins/halint'

import type { ConfigItem } from '../types'

const PACKAGE_JSON_ORDER = [
  'name',
  'version',
  'private',
  'packageManager',
  'description',
  'keywords',
  'author',
  'license',
  'homepage',
  'repository',
  'bugs',
  'type',
  'exports',
  'main',
  'module',
  'types',
  'files',
  'engines',
  'scripts',
  'peerDependencies',
  'peerDependenciesMeta',
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'pnpm',
]

export function json(options: { typescript?: boolean } = {}): ConfigItem[] {
  return [
    ...jsonc.configs['flat/recommended-with-jsonc'],
    {
      name: 'halint/json/package-json',
      files: ['**/package.json'],
      rules: {
        'jsonc/sort-keys': [
          'error',
          {
            pathPattern: '^$',
            order: PACKAGE_JSON_ORDER,
          },
          {
            pathPattern: '^(?:dependencies|devDependencies|peerDependencies|optionalDependencies)$',
            order: { type: 'asc' },
          },
        ],
      },
    },
    ...(options.typescript
      ? [
          {
            name: 'halint/json/tsconfig',
            files: GLOB_TSCONFIG,
            plugins: { halint: halintPlugin },
            rules: {
              'halint/strict-tsconfig': 'error',
            },
          } satisfies ConfigItem,
        ]
      : []),
  ]
}
