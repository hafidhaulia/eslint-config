import markdown from '@eslint/markdown'

import type { ConfigItem } from '../types'

export function markdownConfig(): ConfigItem[] {
  return [
    ...markdown.configs.recommended,
    ...markdown.configs.processor,
    {
      name: 'halint/markdown/code-blocks',
      files: ['**/*.md/**'],
      linterOptions: {
        reportUnusedDisableDirectives: 'off',
      },
      rules: {
        'no-unused-vars': 'off',
        '@typescript-eslint/no-unused-vars': 'off',
        'import-x/no-unresolved': 'off',
      },
    },
  ]
}
