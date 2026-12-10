import gitignore from 'eslint-config-flat-gitignore'

import type { ConfigItem } from '../types'

export interface IgnoreOptions {
  gitignore?: boolean
  ignores?: string[]
}

const DEFAULT_IGNORES = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/coverage/**',
  '**/.next/**',
  '**/.nuxt/**',
  '**/.output/**',
  '**/.turbo/**',
  '**/.vercel/**',
  '**/.netlify/**',
  '**/.cache/**',
  '**/pnpm-lock.yaml',
  '**/package-lock.json',
  '**/yarn.lock',
  '**/bun.lock',
  '**/bun.lockb',
  '**/*.min.*',
  '**/auto-imports.d.ts',
  '**/components.d.ts',
  '**/CHANGELOG*.md',
]

export function ignores(options: IgnoreOptions = {}): ConfigItem[] {
  const configs: ConfigItem[] = []

  if (options.gitignore !== false) {
    configs.push(
      gitignore({
        name: 'halint/gitignore',
        strict: false,
      }),
    )
  }

  configs.push({
    name: 'halint/ignores',
    ignores: [...DEFAULT_IGNORES, ...(options.ignores ?? [])],
  })

  return configs
}
