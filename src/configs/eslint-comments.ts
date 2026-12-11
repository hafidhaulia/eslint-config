import comments from '@eslint-community/eslint-plugin-eslint-comments/configs'

import { GLOB_SRC, GLOB_VUE } from '../globs'

import type { ConfigItem } from '../types'

export function eslintComments(): ConfigItem[] {
  return [
    {
      ...comments.recommended,
      name: 'halint/eslint-comments',
      files: [...GLOB_SRC, ...GLOB_VUE],
      rules: {
        ...comments.recommended.rules,
        // Vibe-coding guardrail: don't blanket-disable linting; target a specific rule.
        '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
        // Require a short explanation for disables so suppressions are reviewable.
        '@eslint-community/eslint-comments/require-description': ['warn', { ignore: [] }],
      },
    },
  ]
}
