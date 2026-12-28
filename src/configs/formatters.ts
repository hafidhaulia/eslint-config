import type { ConfigItem, OptionsFormatters } from '../types'

export interface FormatterOptions extends OptionsFormatters {
  indent?: number
}

async function loadFormat() {
  try {
    return (await import('eslint-plugin-format')).default
  } catch (error) {
    throw new Error(
      '`eslint-plugin-format` is required to use the `formatters` preset. '
      + 'Install it with `pnpm add -D eslint-plugin-format`.',
      { cause: error },
    )
  }
}

export async function formatters(options: boolean | FormatterOptions = {}): Promise<ConfigItem[]> {
  const format = await loadFormat()

  const resolved: FormatterOptions = typeof options === 'boolean' ? {} : options
  const configs: ConfigItem[] = []

  if (resolved.css !== false) {
    configs.push({
      name: 'halint/formatters/css',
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
      name: 'halint/formatters/html',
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
