import { createRequire } from 'node:module'
import { join } from 'node:path'
import process from 'node:process'

import nextPlugin from '@next/eslint-plugin-next'

import { GLOB_SRC, GLOB_TESTS } from '../globs'
import { nextRules } from '../plugins/next'

import type { ConfigItem, OptionsNext, Rules } from '../types'
import type { ESLint } from 'eslint'

function nextMajorVersion(): number {
  try {
    const { version } = createRequire(join(process.cwd(), 'package.json'))('next/package.json') as { version: string }
    return Number.parseInt(version, 10)
  } catch {
    // expected: `next` may not be installed yet, then the newest version is assumed
    return Number.POSITIVE_INFINITY
  }
}

export function nextConfig(options: OptionsNext = {}): ConfigItem[] {
  const names = [...Object.keys(nextRules), 'next-server-action-auth', 'next-no-change-in-get', 'next-serializable-props']
  const rules = names.map((name) => [`halint/${name}`, 'error'])
  return [
    {
      name: 'halint/next',
      files: GLOB_SRC,
      ignores: GLOB_TESTS,
      plugins: { '@next/next': nextPlugin as ESLint.Plugin },
      rules: {
        ...nextPlugin.configs['core-web-vitals'].rules as Rules,
        // `halint/next-no-async-client-component` finds more cases.
        '@next/next/no-async-client-component': 'off',
        // Needs the `pages` folder, and prints a warning without it. `next-link` replaces it.
        '@next/next/no-html-link-for-pages': 'off',
        // Also reports a full URL such as `${baseUrl}${path}`.
        '@next/next/no-location-assign-relative-destination': 'off',
        ...Object.fromEntries(rules) as Rules,
        ...(nextMajorVersion() < 15 ? { 'halint/next-async-params': 'off' } : {}),
        ...options.overrides,
      },
    },
  ]
}
