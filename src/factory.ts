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
  reactConfig,
  reactLynxConfig,
  stylisticConfig,
  typescript,
  vueConfig,
  yaml,
} from './configs'
import { getTsconfigIncludedFiles } from './configs/typescript'
import { installGitHook } from './git-hook'
import { GLOB_TS_ALL } from './globs'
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
  const reactLynxEnabled = options.reactlynx ?? isPackageExists('@lynx-js/react')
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
    configs.push(...imports())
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

  if (reactLynxEnabled) {
    configs.push(...reactLynxConfig(getOptions(reactLynxEnabled)))
  }

  if (typescriptEnabled && typeAware) {
    const includedFiles = getTsconfigIncludedFiles(tsconfigRootDir)
    if (includedFiles) {
      configs.push({
        ...(tseslint.configs.disableTypeChecked as ConfigItem),
        name: 'halint/typescript/outside-tsconfig',
        files: GLOB_TS_ALL,
        ignores: includedFiles,
        rules: {
          ...(tseslint.configs.disableTypeChecked as ConfigItem).rules,
          ...(reactEnabled ? { '@eslint-react/no-leaked-conditional-rendering': 'off' } : {}),
        },
      })
    }
  }

  if (options.json !== false) {
    configs.push(...json())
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
    configs.push({
      name: 'halint/overrides',
      rules: options.overrides,
    })
  }

  if (options.gitHook) {
    installGitHook(getOptions(options.gitHook))
  }

  return composer(...configs, ...userConfigs)
}

export default halint
