import jsonc from 'eslint-plugin-jsonc'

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

export function json(): ConfigItem[] {
  return [
    ...jsonc.configs['flat/recommended-with-jsonc'],
    {
      name: 'hafidh/json/package-json',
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
  ]
}
