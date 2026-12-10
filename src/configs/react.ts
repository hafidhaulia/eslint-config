import eslintReact from '@eslint-react/eslint-plugin'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

import { GLOB_SRC, GLOB_TS_ALL } from '../globs'

import type { ConfigItem, OptionsReact } from '../types'

export interface ReactOptions extends OptionsReact {
  typescript?: boolean
  typeAware?: boolean
}

export function reactConfig(options: ReactOptions = {}): ConfigItem[] {
  const recommended = eslintReact.configs[options.typescript ? 'recommended-typescript' : 'recommended']

  const configs: ConfigItem[] = [
    {
      ...recommended,
      name: 'hafidh/react',
      files: GLOB_SRC,
    },
    {
      ...reactHooks.configs.flat.recommended,
      name: 'hafidh/react/hooks',
      files: GLOB_SRC,
    },
  ]

  if (options.typeAware) {
    configs.push({
      name: 'hafidh/react/type-aware',
      files: GLOB_TS_ALL,
      rules: {
        '@eslint-react/no-leaked-conditional-rendering': 'error',
      },
    })
  }

  configs.push({
    name: 'hafidh/react/rules',
    files: GLOB_SRC,
    rules: {
      // Covered by eslint-plugin-react-hooks (official React Compiler rules).
      '@eslint-react/error-boundaries': 'off',
      '@eslint-react/exhaustive-deps': 'off',
      '@eslint-react/purity': 'off',
      '@eslint-react/rules-of-hooks': 'off',
      '@eslint-react/set-state-in-effect': 'off',
      '@eslint-react/set-state-in-render': 'off',
      '@eslint-react/static-components': 'off',
      '@eslint-react/unsupported-syntax': 'off',
      '@eslint-react/use-memo': 'off',
      ...options.overrides,
    },
  })

  if (options.refresh) {
    const refreshConfig = options.refresh === 'next'
      ? reactRefresh.configs.next
      : reactRefresh.configs.vite

    configs.push({
      ...refreshConfig,
      name: 'hafidh/react/refresh',
      files: GLOB_SRC,
    })
  }

  return configs
}
