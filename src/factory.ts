import { composer, type FlatConfigComposer } from 'eslint-flat-config-utils'
import { isPackageExists } from 'local-pkg'
import tseslint from 'typescript-eslint'

import {
  eslintComments,
  formatters,
  ignores,
  imports,
  javascript,
  json,
  markdownConfig,
  nextConfig,
  reactConfig,
  reactLynxConfig,
  stylisticConfig,
  typescript,
  vueConfig,
  yaml,
} from './configs'
import { isFileOutsideTsconfig } from './configs/typescript'
import { installGitHook } from './git-hook'
import { GLOB_JS, GLOB_JSON, GLOB_JSX, GLOB_MARKDOWN, GLOB_YAML } from './globs'
import { allPlugins, overrideConfigs } from './project-rules'
import { getOptions } from './utils'

import type { ConfigItem, OptionsConfig, UserConfig } from './types'

/**
 * Build the ESLint flat config.
 *
 * @example
 * ```ts
 * // eslint.config.mjs
 * import halint from '@hafidhaulia/eslint-config'
 *
 * export default halint()
 * ```
 */
export function halint(
  options: OptionsConfig = {},
  ...userConfigs: UserConfig[]
): FlatConfigComposer {
  const configs: (ConfigItem | Promise<ConfigItem[]>)[] = []

  const typescriptEnabled = options.typescript ?? isPackageExists('typescript')
  const vueEnabled = options.vue ?? (isPackageExists('vue') || isPackageExists('nuxt'))
  const nextEnabled = options.next ?? isPackageExists('next')
  const reactLynxEnabled = options.lynx ?? options.reactlynx ?? isPackageExists('@lynx-js/react')
  const reactEnabled = options.react ?? (!reactLynxEnabled && isPackageExists('react'))

  const stylisticOptions = getOptions(options.stylistic)
  const typescriptOptions = getOptions(typescriptEnabled)
  const tsconfigRootDir = typescriptOptions.tsconfigRootDir ?? process.cwd()
  const typeAware = typescriptOptions.typeAware ?? true
  const indent = stylisticOptions.indent ?? 2

  configs.push(
    ...ignores({
      gitignore: options.gitignore,
      ignores: options.ignores,
    }),
  )

  configs.push(...javascript())

  if (typescriptEnabled) {
    configs.push(...typescript({ ...typescriptOptions, typeAware, tsconfigRootDir }))
  }

  if (options.imports !== false) {
    configs.push(
      ...imports({
        typescript: Boolean(typescriptEnabled),
        vue: Boolean(vueEnabled),
      }),
    )
  }

  configs.push(...eslintComments())

  if (options.stylistic !== false) {
    configs.push(...stylisticConfig(stylisticOptions))
  }

  if (vueEnabled) {
    configs.push(
      ...vueConfig({
        ...getOptions(vueEnabled),
        typescript: Boolean(typescriptEnabled),
      }),
    )
  }

  if (reactEnabled) {
    configs.push(
      ...reactConfig({
        ...getOptions(reactEnabled),
        typeAware,
        typescript: Boolean(typescriptEnabled),
      }),
    )
  }

  if (nextEnabled) {
    configs.push(...nextConfig(getOptions(nextEnabled)))
  }

  if (reactLynxEnabled) {
    configs.push(...reactLynxConfig(getOptions(reactLynxEnabled)))
  }

  if (options.json !== false) {
    configs.push(...json({ typescript: Boolean(typescriptEnabled) }))
  }

  if (options.yaml !== false) {
    configs.push(...yaml())
  }

  if (options.markdown !== false) {
    configs.push(...markdownConfig())
  }

  if (options.formatters) {
    configs.push(
      formatters({
        ...getOptions(options.formatters),
        indent,
      }),
    )
  }

  if (options.overrides) {
    configs.push(...overrideConfigs(options.overrides))
  }

  if (options.gitHook) {
    installGitHook(getOptions(options.gitHook))
  }

  // Last, so that a rule of the project cannot ask for types where there are none.
  const withoutTypes: ConfigItem[] = typescriptEnabled && typeAware
    ? [
        {
          ...(tseslint.configs.disableTypeChecked as ConfigItem),
          name: 'halint/typescript/outside-tsconfig',
          files: [isFileOutsideTsconfig, ...GLOB_JS, ...GLOB_JSX, ...GLOB_JSON, ...GLOB_YAML, ...GLOB_MARKDOWN] as never,
          rules: {
            ...(tseslint.configs.disableTypeChecked as ConfigItem).rules,
            'halint/no-unnecessary-condition': 'off',
            ...(reactEnabled ? { '@eslint-react/no-leaked-conditional-rendering': 'off' } : {}),
          },
        },
      ]
    : []

  return composer(allPlugins(configs), ...configs, ...userConfigs, ...withoutTypes)
}

export default halint
