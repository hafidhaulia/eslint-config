import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

import { GLOB_SRC } from '../globs'

import type { ConfigItem, OptionsReactLynx } from '../types'

/**
 * ReactLynx preset, aligned with the official `create-lynx` ESLint template.
 *
 * ReactLynx is based on React 17 and renders Lynx custom elements such as
 * `<view>` and `<text>`, so the `@eslint-react` plugin is intentionally not
 * used here. The official template relies on `react-hooks` and
 * `react-refresh` instead.
 */
export function reactLynxConfig(options: OptionsReactLynx = {}): ConfigItem[] {
  const configs: ConfigItem[] = [
    {
      ...reactHooks.configs.flat['recommended-latest'],
      name: 'halint/reactlynx/hooks',
      files: GLOB_SRC,
    },
  ]

  if (options.refresh !== false) {
    configs.push({
      ...reactRefresh.configs.recommended,
      name: 'halint/reactlynx/refresh',
      files: GLOB_SRC,
    })
  }

  configs.push({
    name: 'halint/reactlynx',
    files: GLOB_SRC,
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    rules: {
      ...(options.restrictReactDom !== false
        ? {
            'no-restricted-imports': [
              'error',
              {
                paths: [
                  {
                    name: 'react-dom',
                    message: 'ReactLynx does not support react-dom. Import from `@lynx-js/react` instead.',
                  },
                ],
              },
            ],
          }
        : {}),
      'react-hooks/exhaustive-deps': 'error',
      'halint/no-unsupported-lynx-tags': 'error',
      ...options.overrides,
    },
  })

  return configs
}
