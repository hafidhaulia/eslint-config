import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { ESLint } from 'eslint'
import { afterEach, describe, expect, it } from 'vitest'

import { halint } from '../src'
import { hasStrictNullChecks } from '../src/configs/typescript'

const tempDirs: string[] = []

function createProject(files: Record<string, unknown>): string {
  const root = mkdtempSync(join(tmpdir(), 'halint-strict-'))
  tempDirs.push(root)
  for (const [path, content] of Object.entries({ 'src/a.ts': 'export const a = 1\n', ...files })) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`)
  }
  return root
}

async function lint(root: string, path: string) {
  const eslint = new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: await halint({ gitignore: false, react: false, vue: false, typescript: { tsconfigRootDir: root } }),
  })
  const [result] = await eslint.lintFiles([path])
  return (result?.messages ?? []).map((m) => m.ruleId ?? m.message)
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe('halint/strict-tsconfig', () => {
  it.each([
    ['strict is off', { compilerOptions: { strict: false } }],
    ['one strict option is off', { compilerOptions: { strict: true, strictNullChecks: false } }],
    ['a comment and a trailing comma', '{\n  // old code\n  "compilerOptions": { "strict": false, },\n}\n'],
  ])('reports when %s', async (_name, tsconfig) => {
    const root = createProject({ 'tsconfig.json': tsconfig })
    expect(await lint(root, 'tsconfig.json')).toContain('halint/strict-tsconfig')
  })

  it('follows `extends`', async () => {
    const root = createProject({
      'base.json': { compilerOptions: { strict: false } },
      'strict.json': { compilerOptions: { strict: true } },
      'tsconfig.json': { extends: './base.json', include: ['src'] },
      'tsconfig.app.json': { extends: './strict.json', include: ['src'] },
    })
    expect(await lint(root, 'tsconfig.json')).toContain('halint/strict-tsconfig')
    expect(await lint(root, 'tsconfig.app.json')).toEqual([])
  })

  it.each([
    ['strict is on', { compilerOptions: { strict: true } }],
    ['it only points to other tsconfigs', { files: [], references: [{ path: './tsconfig.app.json' }] }],
    ['`extends` cannot be read', { extends: 'package-that-is-not-installed/tsconfig.json' }],
  ])('accepts it when %s', async (_name, tsconfig) => {
    const root = createProject({ 'tsconfig.json': tsconfig })
    expect(await lint(root, 'tsconfig.json')).not.toContain('halint/strict-tsconfig')
  })
})

describe('strict null checks', () => {
  it('come from the referenced tsconfigs when the root has no files', () => {
    const files = (strict: boolean) => ({
      'tsconfig.json': { files: [], references: [{ path: './tsconfig.app.json' }, { path: './tsconfig.json' }] },
      'tsconfig.app.json': { compilerOptions: { strict }, include: ['src'] },
    })
    expect(hasStrictNullChecks(createProject(files(true)), '5.9')).toBe(true)
    expect(hasStrictNullChecks(createProject(files(false)), '6.0')).toBe(false)
  })
})

describe('stricter type rules', () => {
  it.each([
    ['@typescript-eslint/restrict-plus-operands', 'export const f = (a: number, b: { c: number }): unknown => a + b\n'],
    ['@typescript-eslint/no-unsafe-unary-minus', 'export const f = (a: string): number => -a\n'],
    ['@typescript-eslint/no-mixed-enums', 'export enum E {\n  A = 1,\n  B = \'b\',\n}\n'],
  ])('%s', async (rule, code) => {
    const root = createProject({ 'tsconfig.json': { compilerOptions: { strict: true }, include: ['src'] }, 'src/a.ts': code })
    expect(await lint(root, 'src/a.ts')).toContain(rule)
  })
})
