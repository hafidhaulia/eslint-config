import { GLOB_JSON, GLOB_MARKDOWN, GLOB_SRC, GLOB_TS_ALL, GLOB_TSCONFIG, GLOB_VUE, GLOB_YAML } from './globs'

import type { ConfigItem, Rules } from './types'

/** Every plugin for every file, so that a project can name a rule in a block without `files`. */
export function allPlugins(configs: (ConfigItem | Promise<ConfigItem[]>)[]): ConfigItem {
  const plugins: NonNullable<ConfigItem['plugins']> = {}
  for (const config of configs) {
    if (!(config instanceof Promise)) {
      Object.assign(plugins, config.plugins)
    }
  }
  return { name: 'halint/plugins', plugins }
}

const FILES_OF_PLUGIN: Record<string, string[]> = {
  '@typescript-eslint': [...GLOB_TS_ALL, ...GLOB_VUE],
  'jsonc': GLOB_JSON,
  'yml': GLOB_YAML,
  'markdown': GLOB_MARKDOWN,
  'tsconfig': GLOB_TSCONFIG,
}

/** The `overrides` of a project, each rule only for the files that it can read. */
export function overrideConfigs(overrides: Rules): ConfigItem[] {
  const groups = new Map<string, Rules>()
  for (const [rule, entry] of Object.entries(overrides)) {
    const plugin = rule.slice(0, Math.max(0, rule.lastIndexOf('/')))
    const special = rule === 'halint/strict-tsconfig' ? 'tsconfig' : plugin
    const group = special in FILES_OF_PLUGIN ? special : 'code'
    groups.set(group, { ...groups.get(group), [rule]: entry })
  }
  return [...groups].map(([group, rules]) => ({
    name: `halint/overrides/${group}`,
    files: FILES_OF_PLUGIN[group] ?? [...GLOB_SRC, ...GLOB_VUE],
    rules,
  }))
}
