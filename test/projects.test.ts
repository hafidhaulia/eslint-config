import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { ESLint } from 'eslint'
import { afterEach, describe, expect, it } from 'vitest'

import { halint } from '../src'

const tempDirs: string[] = []

function createTempProject(): string {
  const dir = mkdtempSync(join(tmpdir(), 'halint-project-'))
  tempDirs.push(dir)
  return dir
}

function writeProjectFile(root: string, relPath: string, content: string): string {
  const fullPath = join(root, relPath)
  mkdirSync(join(fullPath, '..'), { recursive: true })
  writeFileSync(fullPath, content, 'utf8')
  return fullPath
}

async function lintProjectFile(root: string, filePath: string, eslintInstance?: ESLint) {
  const eslint
    = eslintInstance
      ?? new ESLint({
        cwd: root,
        overrideConfigFile: true,
        overrideConfig: await halint({
          gitignore: false,
          typescript: { tsconfigRootDir: root },
        }),
      })
  const [result] = await eslint.lintFiles([filePath])
  if (!result) {
    throw new Error(`Expected lint result for ${filePath}`)
  }
  return { eslint, result }
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()
    if (dir) {
      rmSync(dir, { recursive: true, force: true })
    }
  }
})

describe('project scenarios (0.1.8)', () => {
  it('enables type-aware rules on bracketed Next.js route paths', async () => {
    const root = createTempProject()
    writeProjectFile(
      root,
      'tsconfig.json',
      JSON.stringify({
        compilerOptions: { target: 'ES2022', module: 'ESNext', strict: true },
        include: ['src/**/*'],
      }),
    )

    const paths = [
      'src/[id]/page.ts',
      'src/[...slug]/page.ts',
      'src/(shop)/page.ts',
    ]

    for (const relPath of paths) {
      const file = writeProjectFile(
        root,
        relPath,
        'export async function load() {\n  Promise.resolve(1)\n}\n',
      )
      const { result } = await lintProjectFile(root, file)
      const ruleIds = result.messages.map((m) => m.ruleId)
      expect(ruleIds).toContain('@typescript-eslint/no-floating-promises')
    }
  })

  it('enables type-aware rules for a subpackage with its own tsconfig.json', async () => {
    const root = createTempProject()
    writeProjectFile(
      root,
      'tsconfig.json',
      JSON.stringify({
        compilerOptions: { target: 'ES2022', module: 'ESNext', strict: true },
        include: ['src/**/*'],
      }),
    )
    writeProjectFile(
      root,
      'packages/a/tsconfig.json',
      JSON.stringify({
        compilerOptions: { target: 'ES2022', module: 'ESNext', strict: true },
        include: ['src/**/*'],
      }),
    )
    const file = writeProjectFile(
      root,
      'packages/a/src/index.ts',
      'export function run() {\n  Promise.resolve(1)\n}\n',
    )

    const { result } = await lintProjectFile(root, file)
    const ruleIds = result.messages.map((m) => m.ruleId)
    expect(ruleIds).toContain('@typescript-eslint/no-floating-promises')
  })

  it('detects a file created after ESLint started (newer than cached tsconfig list)', async () => {
    const root = createTempProject()
    writeProjectFile(
      root,
      'tsconfig.json',
      JSON.stringify({
        compilerOptions: { target: 'ES2022', module: 'ESNext', strict: true },
        include: ['src/**/*'],
      }),
    )
    const initialFile = writeProjectFile(root, 'src/initial.ts', 'export const a = 1\n')

    const { eslint } = await lintProjectFile(root, initialFile)

    await new Promise((r) => {
      setTimeout(r, 20)
    })
    const newFile = writeProjectFile(
      root,
      'src/created-later.ts',
      'export function later() {\n  Promise.resolve(1)\n}\n',
    )

    const { result } = await lintProjectFile(root, newFile, eslint)
    const ruleIds = result.messages.map((m) => m.ruleId)
    expect(ruleIds).toContain('@typescript-eslint/no-floating-promises')
  })

  it('disables type-aware rules without parsing errors for files outside tsconfig', async () => {
    const root = createTempProject()
    writeProjectFile(
      root,
      'tsconfig.json',
      JSON.stringify({
        compilerOptions: { target: 'ES2022', module: 'ESNext', strict: true },
        include: ['src/**/*'],
      }),
    )
    const outsideFile = writeProjectFile(
      root,
      'scripts/outside.ts',
      'export function outside() {\n  Promise.resolve(1)\n}\n',
    )

    const { result } = await lintProjectFile(root, outsideFile)
    expect(result.fatalErrorCount).toBe(0)
    const ruleIds = result.messages.map((m) => m.ruleId)
    expect(ruleIds).not.toContain('@typescript-eslint/no-floating-promises')
  })

  it('disables type-aware rules without parsing errors when a project has no tsconfig', async () => {
    const root = createTempProject()
    const file = writeProjectFile(
      root,
      'src/index.ts',
      'export function noTsconfig() {\n  Promise.resolve(1)\n}\n',
    )

    const { result } = await lintProjectFile(root, file)
    expect(result.fatalErrorCount).toBe(0)
    const ruleIds = result.messages.map((m) => m.ruleId)
    expect(ruleIds).not.toContain('@typescript-eslint/no-floating-promises')
  })

  it('resolves imports cleanly in a blank npm project without its own import resolver', async () => {
    const root = createTempProject()
    writeProjectFile(root, 'package.json', JSON.stringify({ name: 'blank-project', private: true }))
    writeProjectFile(root, 'src/real.ts', 'export const real = 1\n')
    const file = writeProjectFile(
      root,
      'src/index.ts',
      'import { real } from \'./real\'\nimport { missing } from \'./missing\'\n\nexport const out = [real, missing]\n',
    )

    const { result } = await lintProjectFile(root, file)
    const messages = result.messages.map((m) => `${m.ruleId ?? ''}:${m.message}`)
    expect(messages.some((m) => m.includes('invalid interface'))).toBe(false)

    const unresolved = result.messages.filter((m) => m.ruleId === 'import-x/no-unresolved')
    expect(unresolved).toHaveLength(1)
    expect(unresolved[0]?.message).toContain('./missing')
  })

  it('follows project references, as in the Vite template, also circular ones', async () => {
    const root = createTempProject()
    const compilerOptions = { target: 'ES2022', module: 'ESNext', strict: true }
    writeProjectFile(root, 'tsconfig.json', JSON.stringify({ files: [], references: [{ path: './tsconfig.app.json' }] }))
    writeProjectFile(
      root,
      'tsconfig.app.json',
      JSON.stringify({ compilerOptions, include: ['src'], references: [{ path: './tsconfig.json' }] }),
    )
    const code = 'export function run() {\n  Promise.resolve(1)\n}\n'

    const { result: inside } = await lintProjectFile(root, writeProjectFile(root, 'src/main.ts', code))
    expect(inside.messages.map((m) => m.ruleId)).toContain('@typescript-eslint/no-floating-promises')

    const { result: outside } = await lintProjectFile(root, writeProjectFile(root, 'scripts/tool.ts', code))
    expect(outside.fatalErrorCount).toBe(0)
  })

  it('accepts the imports of an untouched Vue starter', async () => {
    const root = createTempProject()
    writeProjectFile(root, 'tsconfig.json', JSON.stringify({ compilerOptions: { module: 'ESNext', strict: true }, include: ['src'] }))
    writeProjectFile(root, 'src/HelloWorld.vue', '<script setup lang="ts">\nconst text = \'Hi\'\n</script>\n\n<template>\n  <p>{{ text }}</p>\n</template>\n')
    writeProjectFile(root, 'src/App.vue', '<script setup lang="ts">\nimport HelloWorld from \'./HelloWorld.vue\'\n</script>\n\n<template>\n  <HelloWorld />\n</template>\n')
    writeProjectFile(root, 'src/main.ts', 'import App from \'./App.vue\'\n\ndeclare function createApp(root: object): void\n\ncreateApp(App)\n')
    const eslint = new ESLint({
      cwd: root,
      overrideConfigFile: true,
      overrideConfig: await halint({ gitignore: false, vue: true, typescript: { tsconfigRootDir: root } }),
    })

    const results = await eslint.lintFiles(['src'])
    const reported = results.flatMap((result) => result.messages.map((m) => m.ruleId ?? m.message))
    expect(reported.filter((rule) => /^import-x\/|no-unsafe/.test(rule))).toEqual([])
  })
})
