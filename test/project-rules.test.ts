import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { ESLint } from 'eslint'
import { afterEach, describe, expect, it } from 'vitest'

import { halint } from '../src'

const tempDirs: string[] = []
const STRICT = { compilerOptions: { strict: true, module: 'ESNext', target: 'ES2022' }, include: ['src'] }

async function lint(files: Record<string, string>, ...config: Parameters<typeof halint>) {
  const root = mkdtempSync(join(tmpdir(), 'halint-project-'))
  tempDirs.push(root)
  for (const [path, content] of Object.entries({ 'tsconfig.json': `${JSON.stringify(STRICT, null, 2)}\n`, ...files })) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }
  const [options = {}, ...blocks] = config
  const eslint = new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: await halint({ gitignore: false, react: true, next: true, vue: false, typescript: { tsconfigRootDir: root }, ...options }, ...blocks),
  })
  const results = await eslint.lintFiles(['.'])
  return Object.fromEntries(results.map(({ filePath, messages }) => [
    filePath.slice(root.length + 1).replace(/^.*halint-project-[^/]+\//, ''),
    messages.map(({ ruleId, message }) => ruleId ?? message),
  ]))
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true })
  }
})

const OTHER_FILES = {
  'data.json': '{\n  "a": 1\n}\n',
  'data.yml': 'a: 1\n',
  'README.md': '# Title\n\n```ts\nexport const a = 1\n```\n',
  'tool.mjs': 'export const a = 1\n',
}
const ANY = 'export function f(value: any): string {\n  return String(value)\n}\n'
const RULES = {
  '@typescript-eslint/no-explicit-any': 'off',
  '@typescript-eslint/no-floating-promises': 'error',
  '@eslint-community/eslint-comments/require-description': 'error',
  '@eslint-react/no-forward-ref': 'error',
  'halint/no-silent-catch': 'error',
  'no-console': 'error',
} as const

describe('rules of a project', () => {
  it('accepts `overrides` in a project with files that are not code', async () => {
    const result = await lint({ ...OTHER_FILES, 'src/a.ts': ANY }, { overrides: { ...RULES, 'jsonc/indent': 'off', 'yml/quotes': 'off' } })
    expect(result['src/a.ts']).not.toContain('@typescript-eslint/no-explicit-any')
    expect(result['data.json']).toEqual([])
    expect(result['README.md']).toEqual([])
  })

  it('accepts a block without `files`', async () => {
    const result = await lint({ ...OTHER_FILES, 'src/a.ts': ANY }, {}, { rules: RULES })
    expect(result['src/a.ts']).not.toContain('@typescript-eslint/no-explicit-any')
    expect(Object.keys(result)).toEqual(expect.arrayContaining(Object.keys(OTHER_FILES)))
  })

  it('applies an override for JSON to JSON', async () => {
    const files = { 'package.json': '{\n  "version": "1.0.0",\n  "name": "a"\n}\n' }
    expect((await lint(files))['package.json']).toContain('jsonc/sort-keys')
    expect((await lint(files, { overrides: { 'jsonc/sort-keys': 'off' } }))['package.json']).toEqual([])
  })
})

describe('strict-tsconfig', () => {
  it('can be turned off with `overrides`', async () => {
    const files = { 'tsconfig.json': '{\n  "compilerOptions": { "strict": false },\n  "include": ["src"]\n}\n', 'src/a.ts': 'export const a = 1\n' }
    expect((await lint(files))['tsconfig.json']).toContain('halint/strict-tsconfig')
    expect((await lint(files, { overrides: { 'halint/strict-tsconfig': 'off' } }))['tsconfig.json']).toEqual([])
  })
})

describe('no-unnecessary-condition', () => {
  const needed = [
    'export function time(text: string): string {\n  const match = /(\\d+)(?: (\\d+))?/.exec(text)\n  return match ? match[2] ?? \'0\' : \'\'\n}\n',
    'export function name(path: string): boolean {\n  const [, api, last] = path.split(\'/\')\n  return api === \'api\' && last !== undefined\n}\n',
    'export function last(list: { a: string }[]): string {\n  const item = list[list.length - 1]\n  return item?.a ?? \'\'\n}\n',
  ]
  const needless = 'export function f(user: { name: string }): string {\n  return user?.name ?? \'\'\n}\n'

  it('accepts a check of an item that can be missing', async () => {
    for (const code of needed) {
      expect((await lint({ 'src/a.ts': code }))['src/a.ts'], code).toEqual([])
    }
  })

  it('still reports a check that is not needed, with and without noUncheckedIndexedAccess', async () => {
    expect((await lint({ 'src/a.ts': needless }))['src/a.ts']).toContain('halint/no-unnecessary-condition')
    const tsconfig = JSON.stringify({ ...STRICT, compilerOptions: { ...STRICT.compilerOptions, noUncheckedIndexedAccess: true } })
    const result = await lint({ 'src/a.ts': needless, 'tsconfig.json': tsconfig })
    expect(result['src/a.ts']).toContain('@typescript-eslint/no-unnecessary-condition')
    expect(result['src/a.ts']).not.toContain('halint/no-unnecessary-condition')
  })
})

describe('smaller fixes', () => {
  const inCatch = (body: string, before: string) => `${before}export function f(run: () => void): void {\n  try {\n    run()\n  } catch {\n    ${body}\n  }\n}\n`

  it('knows loggers with another name, but not every function', async () => {
    const good = await lint({ 'src/a.ts': inCatch('serverLog(\'failed\')', 'declare function serverLog(text: string): void\n') })
    expect(good['src/a.ts']).toEqual([])
    for (const name of ['login', 'capturePayment', 'clearLog']) {
      const bad = await lint({ 'src/a.ts': inCatch(`${name}()`, `declare function ${name}(): void\n`) })
      expect(bad['src/a.ts'], name).toContain('halint/no-silent-catch')
    }
  })

  it('accepts a fixture of Playwright in a document', async () => {
    const code = 'export const test = base.extend({\n  page: async ({ page }, use) => {\n    await use(page)\n  },\n})\n'
    expect((await lint({ 'README.md': `# Title\n\n\`\`\`ts\n${code}\`\`\`\n` }))['README.md']).toEqual([])
  })

  it.each([
    ['a path that is only tested with existsSync', 'halint/no-path-traversal', 'import { existsSync } from \'node:fs\'\nimport { readFile } from \'node:fs/promises\'\nimport path from \'node:path\'\n\nexport async function f(request: { query: { name: string } }): Promise<string> {\n  const file = path.join(\'files\', request.query.name)\n  if (!existsSync(file)) {\n    return \'\'\n  }\n  return readFile(file, \'utf8\')\n}\n'],
    ['a redirect after a test that a value is there', 'halint/no-open-redirect', 'export function f(req: { query: { next?: string } }, res: { redirect: (url: string) => void }): void {\n  if (!req.query.next) {\n    return\n  }\n  res.redirect(req.query.next)\n}\n'],
    ['a value in front of the places in a query', 'halint/no-sql-injection', 'declare const db: { query: (sql: string) => unknown }\nexport function f(first: string, n: number): unknown {\n  const list = first + Array.from({ length: n }).fill(\'?\').join(\', \')\n  return db.query(`SELECT * FROM users WHERE id IN (${list})`)\n}\n'],
    ['a list with the values themselves in a query', 'halint/no-sql-injection', 'declare const db: { query: (sql: string) => unknown }\nexport function f(ids: string[]): unknown {\n  const list = ids.map((id) => `$${id}`).join(\', \')\n  return db.query(`SELECT * FROM users WHERE id IN (${list})`)\n}\n'],
  ])('reports %s', async (_name, rule, code) => {
    expect((await lint({ 'src/a.ts': code }))['src/a.ts']).toContain(rule)
  })
})
