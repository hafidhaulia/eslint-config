import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import importX, { createNodeResolver } from 'eslint-plugin-import-x'

import { GLOB_SRC, GLOB_VUE } from '../globs'

import type { ConfigItem } from '../types'

export interface OptionsImports {
  typescript?: boolean
  vue?: boolean
}

export function imports(options: OptionsImports = {}): ConfigItem[] {
  const recommended = importX.flatConfigs.recommended
  const { 'import-x/resolver': _removedResolver, ...typescriptSettings }
    = importX.flatConfigs.typescript.settings ?? {}

  return [
    {
      ...recommended,
      name: 'halint/imports',
      files: [...GLOB_SRC, ...GLOB_VUE],
      settings: {
        ...typescriptSettings,
        'import-x/extensions': ['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.cts', '.vue'],
        'import-x/resolver-next': [
          createTypeScriptImportResolver({
            alwaysTryTypes: true,
          }),
          createNodeResolver(),
        ],
      },
      rules: {
        ...recommended.rules,
        'import-x/no-unresolved': 'error',
        ...(options.typescript || options.vue
          ? {
              'import-x/default': 'off',
              'import-x/named': 'off',
              'import-x/namespace': 'off',
            }
          : {}),
        'import-x/no-named-as-default': 'off',
        'import-x/no-named-as-default-member': 'off',
        'import-x/no-duplicates': ['error', { 'prefer-inline': false }],
        'import-x/first': 'error',
        'import-x/newline-after-import': 'error',
        'import-x/no-mutable-exports': 'error',
        'import-x/no-named-default': 'error',
        'import-x/no-self-import': 'error',
        'import-x/order': [
          'error',
          {
            'groups': ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'object', 'type'],
            'pathGroups': [
              {
                pattern: '@/**',
                group: 'internal',
                position: 'before',
              },
            ],
            'pathGroupsExcludedImportTypes': ['builtin', 'type'],
            'newlines-between': 'always',
            'alphabetize': {
              order: 'asc',
              caseInsensitive: true,
            },
          },
        ],
      },
    },
  ]
}
