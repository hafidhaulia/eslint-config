import stylistic from '@stylistic/eslint-plugin'

import { GLOB_SRC, GLOB_VUE } from '../globs'

import type { ConfigItem, OptionsStylistic } from '../types'

export function stylisticConfig(options: OptionsStylistic = {}): ConfigItem[] {
  const braceStyle = options.braceStyle ?? '1tbs'
  const arrowParens = options.arrowParens ?? 'always'

  const config = stylistic.configs.customize({
    braceStyle,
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
        '@stylistic/arrow-parens': arrowParens === 'as-needed'
          ? ['error', 'as-needed', { requireForBlockBody: true }]
          : ['error', arrowParens],
        '@stylistic/brace-style': ['error', braceStyle, { allowSingleLine: false }],
        '@stylistic/indent-binary-ops': 'off',
        '@stylistic/jsx-one-expression-per-line': 'off',
        ...options.overrides,
      },
    },
  ]
}
