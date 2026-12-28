import markdown from '@eslint/markdown'

import { GLOB_MARKDOWN } from '../globs'

import type { ConfigItem } from '../types'
import type { Linter } from 'eslint'

const { processors } = markdown as { processors?: Record<string, Linter.Processor> }
const base = processors?.markdown

// A document often shows only a part of a program, or leaves something out with `...`.
const processor: Linter.Processor = {
  ...base,
  postprocess: (messages, filename) => base?.postprocess?.(
    messages.map((block) => block.filter(({ fatal }) => !fatal)),
    filename,
  ) ?? [],
}

export function markdownConfig(): ConfigItem[] {
  return [
    ...markdown.configs.recommended,
    ...markdown.configs.processor,
    ...(base ? [{ name: 'halint/markdown/processor', files: GLOB_MARKDOWN, processor }] : []),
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
        // An example can show a fixture of Playwright, which has a callback with the name `use`.
        'react-hooks/rules-of-hooks': 'off',
      },
    },
  ]
}
