import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { ESLint } from 'eslint'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { halint } from '../src'

/**
 * Realistic code of AI agents. The first lines of a file say where it lies in a
 * project and why it is there. A `*.bad.*` file has one mistake, on the line
 * marked with `BAD`. A `*.good.*` file is correct and must give no report.
 */
const CORPUS = join(import.meta.dirname, 'corpus')
// Formatting says nothing about a mistake.
const FORMAT_RE = /^(?:@stylistic\/|import-x\/(?:order|newline-after-import|first|no-duplicates)$|curly$|complexity$|max-)/
// The value of an async generator is `any` in the types of TypeScript.
const KNOWN_FALSE_REPORTS = new Set(['holdout-37-streaming-route.good.ts'])
const MARK_RE = /\s*(?:\/\/ BAD(?:-NEXT)?|\{\/\* BAD(?:-NEXT)? \*\/\})\s*$/

const reports = new Map<string, { line: number, endLine: number, rule: string }[]>()
const files = readdirSync(CORPUS).filter((name) => /\.(?:bad|good)\.tsx?$/.test(name))
const root = mkdtempSync(join(tmpdir(), 'halint-corpus-'))

function read(file: string) {
  const lines = readFileSync(join(CORPUS, file), 'utf8').split('\n')
  const mark = lines.findIndex((line) => MARK_RE.test(line))
  return {
    path: /@path (\S+)/.exec(lines[0] ?? '')?.[1] ?? file,
    // The mark is on the line, or alone on the line before it.
    bad: mark + (lines[mark]?.includes('BAD-NEXT') ? 2 : 1),
    code: lines.map((line, i) => i < 2 ? '' : line.replace(MARK_RE, '')).join('\n')
      // The repository must not hold a text that looks like a live key.
      .replace('sk_LIVE_', ['sk', 'live', ''].join('_')),
  }
}

beforeAll(async () => {
  symlinkSync(join(import.meta.dirname, '../node_modules'), join(root, 'node_modules'))
  writeFileSync(join(root, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { target: 'ES2023', lib: ['ESNext', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, noUncheckedIndexedAccess: true, skipLibCheck: true, noEmit: true, types: ['node'] },
    include: ['cases'],
  }))
  for (const file of files) {
    const { path, code } = read(file)
    const target = join(root, 'cases', file, path)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, code)
  }
  const eslint = new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: await halint({ gitignore: false, react: true, next: true, vue: false, typescript: { tsconfigRootDir: root } }),
  })
  for (const result of await eslint.lintFiles(['cases/**/*.{ts,tsx}'])) {
    const file = files.find((name) => result.filePath.includes(`${name}/`)) ?? ''
    reports.set(file, result.messages
      .filter(({ ruleId, fatal }) => fatal || !FORMAT_RE.test(ruleId ?? ''))
      .map(({ line, endLine, ruleId, message }) => ({ line, endLine: endLine ?? line, rule: ruleId ?? message })))
  }
}, 120_000)

afterAll(() => {
  rmSync(root, { recursive: true, force: true })
})

describe('corpus', () => {
  it.each(files.filter((name) => name.includes('.bad.')))('reports the mistake in %s', (file) => {
    const { bad } = read(file)
    const near = (reports.get(file) ?? []).filter(({ line, endLine }) => Math.abs(line - bad) <= 1 || (line <= bad && endLine >= bad && endLine - line <= 6))
    expect(near, JSON.stringify(reports.get(file))).not.toEqual([])
  })

  const good = files.filter((name) => name.includes('.good.'))

  it.each(good.filter((name) => !KNOWN_FALSE_REPORTS.has(name)))('accepts %s', (file) => {
    expect(reports.get(file)).toEqual([])
  })

  it.fails.each([...KNOWN_FALSE_REPORTS])('does not accept %s yet', (file) => {
    expect(reports.get(file)).toEqual([])
  })
})
