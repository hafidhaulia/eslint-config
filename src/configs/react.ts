import eslintReact from '@eslint-react/eslint-plugin'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

import { GLOB_REACT } from '../globs'

import type { ConfigItem, OptionsReact } from '../types'

export interface ReactOptions extends OptionsReact {
  typescript?: boolean
}

export function reactConfig(options: ReactOptions = {}): ConfigItem[] {
  const recommended = eslintReact.configs[options.typescript ? 'recommended-typescript' : 'recommended']

  const configs: ConfigItem[] = [
    {
      ...recommended,
      name: 'hafidh/react',
      files: GLOB_REACT,
    },
    {
      ...reactHooks.configs.flat.recommended,
      name: 'hafidh/react/hooks',
      files: GLOB_REACT,
    },
    {
      name: 'hafidh/react/rules',
      files: GLOB_REACT,
      rules: {
        '@eslint-react/exhaustive-deps': 'off',
        ...options.overrides,
      },
    },
  ]

  if (options.refresh) {
    const refreshConfig = options.refresh === 'next'
      ? reactRefresh.configs.next
      : reactRefresh.configs.vite

    configs.push({
      ...refreshConfig,
      name: 'hafidh/react/refresh',
      files: GLOB_REACT,
    })
  }

  return configs
}
