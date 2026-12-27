import vue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'
import vueParser from 'vue-eslint-parser'

import { GLOB_TS_ALL, GLOB_VUE } from '../globs'

import type { ConfigItem, OptionsVue } from '../types'

export interface VueOptions extends OptionsVue {
  typescript?: boolean
}

export function vueConfig(options: VueOptions = {}): ConfigItem[] {
  const configs: ConfigItem[] = [
    ...vue.configs['flat/recommended'],
    {
      name: 'halint/vue/parser',
      files: GLOB_VUE,
      languageOptions: {
        parser: vueParser,
        parserOptions: {
          ecmaVersion: 'latest',
          sourceType: 'module',
          extraFileExtensions: ['.vue'],
          ...(options.typescript
            ? {
                parser: tseslint.parser,
              }
            : {}),
        },
      },
    },
    {
      name: 'halint/vue/rules',
      files: GLOB_VUE,
      rules: {
        'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
        'vue/define-macros-order': [
          'error',
          {
            order: ['defineOptions', 'defineProps', 'defineEmits', 'defineSlots', 'defineModel'],
            defineExposeLast: true,
          },
        ],
        'vue/multi-word-component-names': 'off',
        'vue/no-mutating-props': 'error',
        'vue/no-unused-refs': 'error',
        'vue/prefer-true-attribute-shorthand': 'error',
        'vue/require-default-prop': 'off',
        ...options.overrides,
      },
    },
    ...(options.typescript
      ? [
          {
            name: 'halint/vue/typescript',
            files: GLOB_TS_ALL,
            rules: {
              '@typescript-eslint/no-unsafe-argument': 'off',
              '@typescript-eslint/no-unsafe-assignment': 'off',
              '@typescript-eslint/no-unsafe-call': 'off',
              '@typescript-eslint/no-unsafe-member-access': 'off',
              '@typescript-eslint/no-unsafe-return': 'off',
            },
          } satisfies ConfigItem,
        ]
      : []),
  ]

  return configs
}
