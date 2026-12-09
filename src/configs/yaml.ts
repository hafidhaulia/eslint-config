import yml from 'eslint-plugin-yml'

import { GLOB_YAML } from '../globs'

import type { ConfigItem } from '../types'

export function yaml(): ConfigItem[] {
  return [
    ...yml.configs['flat/recommended'],
    {
      name: 'hafidh/yaml',
      files: GLOB_YAML,
      rules: {
        'yml/indent': ['error', 2],
        'yml/quotes': ['error', { avoidEscape: true, prefer: 'single' }],
      },
    },
  ]
}
