import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { ESLint } from 'eslint'
import { afterEach, describe, expect, it } from 'vitest'

import { halint } from '../src'

const tempDirs: string[] = []

function createTempProject(): string {
  const dir = mkdtempSync(join(tmpdir(), 'halint-samples-'))
  tempDirs.push(dir)
  return dir
}

function writeProjectFile(root: string, relPath: string, content: string): string {
  const fullPath = join(root, relPath)
  mkdirSync(join(fullPath, '..'), { recursive: true })
  writeFileSync(fullPath, content, 'utf8')
  return fullPath
}

async function lintSample(
  code: string,
  relPath: string,
  options: Parameters<typeof halint>[0] = {},
) {
  const root = createTempProject()
  writeProjectFile(
    root,
    'tsconfig.json',
    JSON.stringify({
      compilerOptions: { target: 'ES2022', module: 'ESNext', jsx: 'react-jsx', strict: true },
      include: ['**/*'],
    }),
  )
  const filePath = writeProjectFile(root, relPath, code)
  const eslint = new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: await halint({
      gitignore: false,
      typescript: { tsconfigRootDir: root },
      ...options,
    }),
  })
  const [result] = await eslint.lintFiles([filePath])
  if (!result) {
    throw new Error(`Expected lint result for ${relPath}`)
  }
  return result
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()
    if (dir) {
      rmSync(dir, { recursive: true, force: true })
    }
  }
})

const CASES: { rule: string, file?: string, bad: string[], good: string[] }[] = [
  {
    rule: '@typescript-eslint/return-await',
    bad: ['export async function f(): Promise<unknown> {\n  try {\n    return fetch(\'/x\')\n  } catch (error) {\n    console.error(error)\n    return null\n  }\n}\n'],
    good: [
      'export async function f(): Promise<unknown> {\n  try {\n    return await fetch(\'/x\')\n  } catch (error) {\n    console.error(error)\n    return null\n  }\n}\n',
      'export const f = (): Promise<unknown> => fetch(\'/x\')\n',
    ],
  },
  {
    rule: 'preserve-caught-error',
    bad: [
      'export function f(run: () => void): void {\n  try {\n    run()\n  } catch (error) {\n    console.error(error)\n    throw new Error(\'Failed\')\n  }\n}\n',
      'export function f(run: () => void): void {\n  try {\n    run()\n  } catch {\n    throw new Error(\'Failed\')\n  }\n}\n',
    ],
    good: ['export function f(run: () => void): void {\n  try {\n    run()\n  } catch (error) {\n    throw new Error(\'Failed\', { cause: error })\n  }\n}\n'],
  },
  {
    rule: '@typescript-eslint/no-base-to-string',
    bad: ['export const f = (user: { id: number }): string => String(user)\n'],
    good: ['export const f = (id: number): string => String(id)\n', 'export const f = (date: Date): string => String(date)\n'],
  },
  {
    rule: '@typescript-eslint/require-array-sort-compare',
    bad: ['export const f = (ids: number[]): number[] => [...ids].sort()\n'],
    good: ['export const f = (ids: number[]): number[] => [...ids].sort((a, b) => a - b)\n', 'export const f = (names: string[]): string[] => [...names].sort()\n'],
  },
  {
    rule: '@typescript-eslint/no-array-delete',
    bad: ['export function f(list: string[]): void {\n  delete list[0]\n}\n'],
    good: ['export function f(list: string[]): void {\n  list.splice(0, 1)\n}\n'],
  },
  {
    rule: '@typescript-eslint/no-for-in-array',
    bad: ['export function f(list: string[]): void {\n  for (const i in list) {\n    console.warn(i)\n  }\n}\n'],
    good: ['export function f(list: string[]): void {\n  for (const item of list) {\n    console.warn(item)\n  }\n}\n'],
  },
  {
    rule: 'halint/no-unvalidated-json-parse',
    bad: [
      'export async function f(response: Response): Promise<{ id: string }> {\n  return await response.json() as { id: string }\n}\n',
      'export const f = (text: string): { id: string } => JSON.parse(text) as { id: string }\n',
    ],
    good: ['export async function f(response: Response): Promise<unknown> {\n  return await response.json() as unknown\n}\n'],
  },
  {
    rule: 'halint/no-inner-html',
    bad: [
      'export function f(el: HTMLElement, html: string): void {\n  el.innerHTML = html\n}\n',
      'export function f(el: HTMLElement, name: string): void {\n  el.insertAdjacentHTML(\'beforeend\', `<b>${name}</b>`)\n}\n',
      'export function f(html: string): void {\n  document.write(html)\n}\n',
    ],
    good: [
      'export function f(el: HTMLElement): void {\n  el.innerHTML = \'\'\n}\n',
      'export function f(el: HTMLElement, text: string): void {\n  el.textContent = text\n}\n',
      'export function f(stream: { write: (text: string) => void }, text: string): void {\n  stream.write(text)\n}\n',
    ],
  },
  {
    rule: 'halint/no-test-without-assertion',
    file: 'src/sample.test.ts',
    bad: ['it(\'adds\', () => {\n  expect(1 + 1)\n})\n'],
    good: [
      'it(\'adds\', () => {\n  expect(1 + 1).toBe(2)\n})\n',
      'it(\'waits\', async () => {\n  await expect(Promise.resolve(1)).resolves.toBe(1)\n})\n',
      'it(\'returns\', () => expect(Promise.resolve(1)).resolves.toBe(1))\n',
    ],
  },
]

describe('0.3.0 guardrails', () => {
  it.each(CASES)('$rule', async ({ rule, file = 'src/sample.ts', bad, good }) => {
    for (const code of bad) {
      const result = await lintSample(code, file)
      expect(result.fatalErrorCount, code).toBe(0)
      expect(result.messages.map((m) => m.ruleId), code).toContain(rule)
    }
    for (const code of good) {
      const result = await lintSample(code, file)
      expect(result.fatalErrorCount, code).toBe(0)
      expect(result.messages.map((m) => m.ruleId), code).not.toContain(rule)
    }
  })

  it('allows a number and the URL of a bundled image in HTML, as in the Vite template', async () => {
    const good = await lintSample(
      [
        'import logo from \'./logo.svg\'',
        '',
        'export function show(el: HTMLElement, count: number): void {',
        '  el.innerHTML = `<img src="${logo}" alt=""> ${count} ${count + 1}`',
        '}',
        '',
      ].join('\n'),
      'src/show.ts',
    )
    expect(good.fatalErrorCount).toBe(0)
    expect(good.messages.map((m) => m.ruleId)).not.toContain('halint/no-inner-html')

    for (const code of [
      'import { name } from \'./user\'\nexport function f(el: HTMLElement): void {\n  el.innerHTML = `<b>${name}</b>`\n}\n',
      'export function f(el: HTMLElement, logo: string, n: number): void {\n  el.innerHTML = `${n} ${logo}`\n}\n',
      'import logo from \'./logo.svg\'\nexport function f(el: HTMLElement): void {\n  el.innerHTML = `${logo}`\n  const g = (logo: string) => {\n    el.innerHTML = `${logo}`\n  }\n  g(logo)\n}\n',
    ]) {
      const bad = await lintSample(code, 'src/show.ts')
      expect(bad.messages.filter((m) => m.ruleId === 'halint/no-inner-html'), code).toHaveLength(1)
    }

    const javascript = await lintSample('export function f(el, count) {\n  el.innerHTML = `${count}`\n}\n', 'src/show.js', { typescript: false })
    expect(javascript.fatalErrorCount).toBe(0)
    expect(javascript.messages.map((m) => m.ruleId)).toContain('halint/no-inner-html')
  })

  it('keeps the rules for data and errors out of tests', async () => {
    const code = [
      'it(\'reads\', async () => {',
      '  const response = await fetch(\'/x\')',
      '  const body = await response.json() as { ids: number[] }',
      '  document.body.innerHTML = String(body)',
      '  expect(body.ids.sort()).toEqual([1])',
      '})',
      '',
    ].join('\n')
    const result = await lintSample(code, 'src/sample.test.ts')
    expect(result.messages.map((m) => m.ruleId)).toEqual([])
  })
})
