import markdown from '@eslint/markdown'

import type { ConfigItem } from '../types'

export function markdownConfig(): ConfigItem[] {
  return [
    ...markdown.configs.recommended,
    ...markdown.configs.processor,
  ]
}
