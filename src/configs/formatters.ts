import format from 'eslint-plugin-format'

import type { ConfigItem, OptionsFormatters } from '../types'

export interface FormatterOptions extends OptionsFormatters {
  indent?: number
}

export function formatters(options: boolean | FormatterOptions = {}): ConfigItem[] {
  const resolved: FormatterOptions = typeof options === 'boolean' ? {} : options
  const configs: ConfigItem[] = []

  if (resolved.css !== false) {
    configs.push({
      name: 'hafidh/formatters/css',
      files: ['**/*.css'],
      languageOptions: {
        parser: format.parserPlain,
      },
      plugins: {
        format,
      },
      rules: {
        'format/prettier': [
          'error',
          {
            tabWidth: resolved.indent ?? 2,
            ...resolved.prettierOptions,
            parser: 'css',
          },
        ],
      },
    })
  }

  if (resolved.html !== false) {
    configs.push({
      name: 'hafidh/formatters/html',
      files: ['**/*.html'],
      languageOptions: {
        parser: format.parserPlain,
      },
      plugins: {
        format,
      },
      rules: {
        'format/prettier': [
          'error',
          {
            tabWidth: resolved.indent ?? 2,
            ...resolved.prettierOptions,
            parser: 'html',
          },
        ],
      },
    })
  }

  return configs
}
