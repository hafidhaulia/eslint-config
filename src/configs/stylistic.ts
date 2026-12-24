import stylistic from '@stylistic/eslint-plugin'

import { GLOB_SRC, GLOB_VUE } from '../globs'

import type { ConfigItem, OptionsStylistic } from '../types'

export function stylisticConfig(options: OptionsStylistic = {}): ConfigItem[] {
  const config = stylistic.configs.customize({
    braceStyle: options.braceStyle ?? '1tbs',
    commaDangle: 'always-multiline',
    indent: options.indent ?? 2,
    jsx: true,
    quotes: options.quotes ?? 'single',
    semi: options.semi ?? false,
  })

  return [
    {
      ...config,
      name: 'halint/stylistic',
      files: [...GLOB_SRC, ...GLOB_VUE],
      rules: {
        ...config.rules,
        '@stylistic/arrow-parens': ['error', options.arrowParens ?? 'always'],
        '@stylistic/jsx-one-expression-per-line': 'off',
        ...options.overrides,
      },
    },
  ]
}
