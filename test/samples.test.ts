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

describe('0.2.0 guardrail and false-positive samples', () => {
  describe('Point 1: rules that report correct code', () => {
    it('allows import() type annotations in global .d.ts files', async () => {
      const result = await lintSample(
        'declare global {\n  type Element = import(\'react\').JSX.Element\n}\n',
        'src/global.d.ts',
      )
      expect(result.messages.map((m) => m.ruleId)).not.toContain('@typescript-eslint/consistent-type-imports')
    })

    it('allows forward-referenced constants in callbacks/functions while still flagging same-scope use-before-define', async () => {
      const good = await lintSample(
        [
          'export function getLabel() {',
          '  return DEFAULT_LABEL',
          '}',
          'const DEFAULT_LABEL = \'ok\'',
          '',
        ].join('\n'),
        'src/labels.ts',
      )
      expect(good.messages.map((m) => m.ruleId)).not.toContain('no-use-before-define')

      const bad = await lintSample(
        [
          'export const early = first + 1',
          'const first = 1',
          '',
        ].join('\n'),
        'src/early.ts',
      )
      expect(bad.messages.map((m) => m.ruleId)).toContain('no-use-before-define')
    })

    it('allows console.log in scripts/ and bin/ while still flagging in src/', async () => {
      const scriptRes = await lintSample('console.log(\'running\')\n', 'scripts/seed.ts')
      expect(scriptRes.messages.map((m) => m.ruleId)).not.toContain('no-console')

      const binRes = await lintSample('console.log(\'cli\')\n', 'bin/cli.js')
      expect(binRes.messages.map((m) => m.ruleId)).not.toContain('no-console')

      const srcRes = await lintSample('console.log(\'noise\')\n', 'src/index.ts')
      expect(srcRes.messages.map((m) => m.ruleId)).toContain('no-console')
    })

    it('relaxes test-only patterns while still flagging it.only and floating promises in tests', async () => {
      const code = [
        'declare function useThing(): number',
        'interface User { id: number; name: string }',
        '',
        'it(\'handles test patterns\', async () => {',
        '  await new Promise<void>((resolve) => setTimeout(resolve, 0))',
        '  const partial = { id: 1 } as User',
        '  let result = 0',
        '  function Probe() {',
        '    result = useThing()',
        '    return null',
        '  }',
        '  const url = \'javascript:alert(1)\'',
        '  const mod = require(\'../route\')',
        '  const fn = new Function(\'return 1\')',
        '  expect([partial, Probe, url, mod, fn, result]).toBeDefined()',
        '})',
        '',
        'it(\'survives non-Error throws\', () => {',
        '  expect(() => {',
        '    throw \'text\'',
        '  }).toThrow()',
        '})',
        '',
      ].join('\n')

      const clean = await lintSample(code, 'src/app.test.ts', { react: true })
      const cleanRules = clean.messages.map((m) => m.ruleId)
      expect(cleanRules).not.toContain('no-promise-executor-return')
      expect(cleanRules).not.toContain('@typescript-eslint/consistent-type-assertions')
      expect(cleanRules).not.toContain('react-hooks/globals')
      expect(cleanRules).not.toContain('no-script-url')
      expect(cleanRules).not.toContain('no-implied-eval')
      expect(cleanRules).not.toContain('@typescript-eslint/no-implied-eval')
      expect(cleanRules).not.toContain('no-new-func')
      expect(cleanRules).not.toContain('@typescript-eslint/no-require-imports')
      expect(cleanRules).not.toContain('@typescript-eslint/only-throw-error')

      const badTest = await lintSample(
        [
          'it.only(\'focused\', () => {',
          '  Promise.resolve(1)',
          '  expect(1).toBe(1)',
          '})',
          '',
        ].join('\n'),
        'src/bad.test.ts',
      )
      const badRules = badTest.messages.map((m) => m.ruleId)
      expect(badRules).toContain('halint/no-only-tests')
      expect(badRules).toContain('@typescript-eslint/no-floating-promises')
    })

    it('treats e2e/ and __mocks__/ as test files for JS and TS rules', async () => {
      const e2e = await lintSample(
        [
          'it(\'runs steps in order\', async () => {',
          '  for (const step of [1, 2]) {',
          '    console.log(step)',
          '    await Promise.resolve(step)',
          '  }',
          '  expect(1).toBe(1)',
          '})',
          '',
        ].join('\n'),
        'e2e/flow.spec.ts',
      )
      const rules = e2e.messages.map((m) => m.ruleId)
      expect(rules).not.toContain('no-console')
      expect(rules).not.toContain('no-await-in-loop')
    })
  })

  describe('Point 2: halint/no-test-without-assertion', () => {
    it('flags tests without expect*/assert* calls', async () => {
      const bad = await lintSample(
        [
          'it(\'works\', () => {',
          '  const total = 1 + 1',
          '  String(total)',
          '})',
          '',
        ].join('\n'),
        'src/no-assert.test.ts',
      )
      expect(bad.messages.map((m) => m.ruleId)).toContain('halint/no-test-without-assertion')
    })

    it('allows expect(), expect* helpers, assert* helpers, it.todo, and non-inline callbacks', async () => {
      const good = await lintSample(
        [
          'declare function expectRedirectTo(path: string): void',
          'declare function assertValid(value: number): void',
          'declare function runSharedTest(): void',
          '',
          'it(\'uses expect\', () => {',
          '  expect(1 + 1).toBe(2)',
          '})',
          '',
          'it(\'uses expect helper\', () => {',
          '  expectRedirectTo(\'/login\')',
          '})',
          '',
          'test(\'uses assert helper\', () => {',
          '  assertValid(42)',
          '})',
          '',
          'it.todo(\'pending test\')',
          'it(\'non-inline\', runSharedTest)',
          '',
        ].join('\n'),
        'src/with-assert.test.ts',
      )
      expect(good.messages.map((m) => m.ruleId)).not.toContain('halint/no-test-without-assertion')
    })
  })

  describe('Point 3: regexp/no-super-linear-backtracking', () => {
    it('flags catastrophic backtracking regexes and does not auto-fix them', async () => {
      const badCode = 'export const isMail = (s: string): boolean => /^(a+)+@x$/.test(s)\n'
      const bad = await lintSample(badCode, 'src/regex.ts')
      const msg = bad.messages.find((m) => m.ruleId === 'regexp/no-super-linear-backtracking')
      expect(msg).toBeDefined()
      expect(msg?.fix).toBeUndefined()
    })

    it('allows safe linear regexes', async () => {
      const good1 = await lintSample('export const isMail = (s: string): boolean => /^a+@x$/.test(s)\n', 'src/regex1.ts')
      expect(good1.messages.map((m) => m.ruleId)).not.toContain('regexp/no-super-linear-backtracking')

      const good2 = await lintSample('export const isMail = (s: string): boolean => /^[^@]+@x$/.test(s)\n', 'src/regex2.ts')
      expect(good2.messages.map((m) => m.ruleId)).not.toContain('regexp/no-super-linear-backtracking')
    })
  })

  describe('Point 4: eslint-plugin-jsx-a11y-x', () => {
    it('flags accessibility issues in React when a11y is enabled (default)', async () => {
      const bad = await lintSample(
        'export function Bad({ go }: { go: () => void }) {\n  return <div onClick={go}><img src="/a.png" /></div>\n}\n',
        'src/Bad.tsx',
        { react: true },
      )
      const rules = bad.messages.map((m) => m.ruleId)
      expect(rules.some((r) => r?.startsWith('jsx-a11y-x/'))).toBe(true)
    })

    it('allows accessible JSX and respects react: { a11y: false }', async () => {
      const good1 = await lintSample(
        'export function GoodButton({ go }: { go: () => void }) {\n  return <button type="button" onClick={go}><img src="/a.png" alt="Logo" /></button>\n}\n',
        'src/Good1.tsx',
        { react: true },
      )
      expect(good1.messages.map((m) => m.ruleId).some((r) => r?.startsWith('jsx-a11y-x/'))).toBe(false)

      const good2 = await lintSample(
        'export function GoodLink() {\n  return <a href="/home">Home</a>\n}\n',
        'src/Good2.tsx',
        { react: true },
      )
      expect(good2.messages.map((m) => m.ruleId).some((r) => r?.startsWith('jsx-a11y-x/'))).toBe(false)

      const disabled = await lintSample(
        'export function Disabled({ go }: { go: () => void }) {\n  return <div onClick={go}><img src="/a.png" /></div>\n}\n',
        'src/Disabled.tsx',
        { react: { a11y: false } },
      )
      expect(disabled.messages.map((m) => m.ruleId).some((r) => r?.startsWith('jsx-a11y-x/'))).toBe(false)
    })
  })

  describe('fix idempotency', () => {
    it('produces identical output when --fix is run twice', async () => {
      const root = createTempProject()
      writeProjectFile(
        root,
        'tsconfig.json',
        JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ESNext', strict: true }, include: ['src'] }),
      )
      const filePath = writeProjectFile(
        root,
        'src/fixable.ts',
        'import { b } from "./b"\nimport { a } from "./a"\nexport const sum = (x: number) => { return x + 1 }\nexport { a, b }\n',
      )
      writeProjectFile(root, 'src/a.ts', 'export const a = 1\n')
      writeProjectFile(root, 'src/b.ts', 'export const b = 2\n')

      const eslint = new ESLint({
        cwd: root,
        fix: true,
        overrideConfigFile: true,
        overrideConfig: await halint({ gitignore: false, typescript: { tsconfigRootDir: root } }),
      })

      const [first] = await eslint.lintFiles([filePath])
      if (!first) {
        throw new Error('Expected lint result for fixable.ts')
      }
      await ESLint.outputFixes([first])
      const [second] = await eslint.lintFiles([filePath])
      expect(second?.output).toBeUndefined()
    })
  })
})

describe('0.2.1 urgent fixes', () => {
  it('Point 1: does not crash when test folders contain JSON, YAML, or Markdown files', async () => {
    const root = createTempProject()
    writeProjectFile(root, 'tsconfig.json', JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ESNext', strict: true }, include: ['src', 'e2e'] }))
    writeProjectFile(root, 'e2e/tsconfig.json', JSON.stringify({ extends: '../tsconfig.json' }))
    writeProjectFile(root, 'e2e/data.yml', 'key: value\n')
    writeProjectFile(root, 'e2e/README.md', '# E2E\n')
    writeProjectFile(root, 'src/__tests__/data.json', '{"ok": true}\n')
    writeProjectFile(root, 'e2e/login.spec.ts', 'it(\'logs in\', () => {\n  expect(1).toBe(1)\n})\n')

    const eslint = new ESLint({
      cwd: root,
      overrideConfigFile: true,
      overrideConfig: await halint({ gitignore: false, typescript: { tsconfigRootDir: root } }),
    })

    const results = await eslint.lintFiles(['.'])
    expect(results.every((r) => r.fatalErrorCount === 0)).toBe(true)
  })

  it('Point 2: ignores Playwright hooks/describe/step in no-test-without-assertion while still checking test modifiers', async () => {
    const good = await lintSample(
      [
        'declare const test: {',
        '  (name: string, fn: () => void): void',
        '  beforeEach: (fn: (ctx: { page: { goto: (u: string) => Promise<void> } }) => Promise<void>) => void',
        '  afterEach: (fn: () => void) => void',
        '  beforeAll: (fn: () => void) => void',
        '  afterAll: (fn: () => void) => void',
        '  step: (name: string, fn: () => Promise<void>) => Promise<void>',
        '  describe: (name: string, fn: () => void) => void',
        '}',
        '',
        'test.describe(\'login\', () => {',
        '  test.beforeEach(async ({ page }) => {',
        '    await page.goto(\'/\')',
        '  })',
        '  test.afterEach(() => { void 0 })',
        '  test.beforeAll(() => { void 0 })',
        '  test.afterAll(() => { void 0 })',
        '  test(\'works\', async () => {',
        '    await test.step(\'visit\', async () => { await Promise.resolve() })',
        '    expect(1).toBe(1)',
        '  })',
        '})',
        '',
      ].join('\n'),
      'e2e/hooks.spec.ts',
    )
    expect(good.messages.map((m) => m.ruleId)).not.toContain('halint/no-test-without-assertion')

    const bad = await lintSample(
      'it.concurrent(\'missing assertion\', () => {\n  const x = 1\n  void x\n})\n',
      'src/concurrent.test.ts',
    )
    expect(bad.messages.map((m) => m.ruleId)).toContain('halint/no-test-without-assertion')
  })

  it('Point 3: allows spread-prop wrapper components, non-DOM role props, and mocks in tests', async () => {
    const wrappers = await lintSample(
      [
        'interface Props { className?: string; children?: unknown }',
        'export function CardTitle({ className, ...props }: Props) {',
        '  return <h3 className={className} {...props} />',
        '}',
        'export function LinkWrapper(props: Props) {',
        '  return <a href="/x" {...props} />',
        '}',
        'export function LabelWrapper(props: Props) {',
        '  return <label {...props} />',
        '}',
        'export function FrameWrapper(props: Props) {',
        '  return <iframe {...props} />',
        '}',
        'export function ImgWrapper(props: Props) {',
        '  return <img src="/a.png" {...props} />',
        '}',
        'declare function ApprovalTable(props: { role: string }): unknown',
        'export function Page() {',
        '  return <ApprovalTable role="approver" />',
        '}',
        '',
      ].join('\n'),
      'src/wrappers.tsx',
      { react: true },
    )
    const wrapperA11y = wrappers.messages.filter((m) => m.ruleId?.startsWith('jsx-a11y-x/'))
    expect(wrapperA11y).toEqual([])

    const testMocks = await lintSample(
      [
        'it(\'renders mock\', () => {',
        '  const el = <a>mock</a>',
        '  expect(el).toBeDefined()',
        '})',
        '',
      ].join('\n'),
      'src/mock.test.tsx',
      { react: true },
    )
    expect(testMocks.messages.filter((m) => m.ruleId?.startsWith('jsx-a11y-x/'))).toEqual([])
  })

  it('Point 4: allows setTimeout executor return, globalThis double cast, async GET without await, and await-in-loop in scripts', async () => {
    const srcResult = await lintSample(
      [
        'export function delay(ms: number) {',
        '  return new Promise((resolve) => setTimeout(resolve, ms))',
        '}',
        'const g = globalThis as unknown as { prisma?: unknown }',
        'export async function GET() {',
        '  return g',
        '}',
        '',
      ].join('\n'),
      'src/route.ts',
    )
    const srcRules = srcResult.messages.map((m) => m.ruleId)
    expect(srcRules).not.toContain('no-promise-executor-return')
    expect(srcRules).not.toContain('halint/no-double-cast')
    expect(srcRules).not.toContain('@typescript-eslint/require-await')

    const scriptResult = await lintSample(
      [
        'export async function run(items: number[]) {',
        '  for (const item of items) {',
        '    await Promise.resolve(item)',
        '  }',
        '}',
        '',
      ].join('\n'),
      'scripts/migrate.ts',
    )
    expect(scriptResult.messages.map((m) => m.ruleId)).not.toContain('no-await-in-loop')
  })
})

describe('0.5.0 fewer false reports', () => {
  function withCatch(body: string, before = ''): string {
    return `${before}export function f(run: () => void): void {\n  try {\n    run()\n  } catch {\n    ${body}\n  }\n}\n`
  }

  it.each([
    ['answers a check of a text', 'export function isUrl(text: string): boolean {\n  try {\n    return new URL(text).protocol === \'https:\'\n  } catch {\n    return false\n  }\n}\n'],
    ['answers a check in a function with `bank` in its name', 'export function parseBankUrl(text: string): URL | null {\n  try {\n    return new URL(text)\n  } catch {\n    return null\n  }\n}\n'],
    ['has a sentence that says why', withCatch('// Storage is blocked; the page works without it.')],
    ['ends the program', withCatch('fail(\'not valid\')', 'declare function fail(text: string): never\n')],
    ['shows the error to the user', withCatch('setError(\'Could not load\')', 'declare function setError(text: string): void\n')],
  ])('accepts a catch that %s', async (_name, code) => {
    const result = await lintSample(code, 'src/a.ts')
    expect(result.messages.map((m) => m.ruleId)).toEqual([])
  })

  it.each([
    withCatch('// ignore the error that we get here'),
    withCatch('setLoading(false)', 'declare function setLoading(on: boolean): void\n'),
  ])('still reports a catch that hides the error', async (code) => {
    const result = await lintSample(code, 'src/a.ts')
    expect(result.messages.map((m) => m.ruleId)).toContain('halint/no-silent-catch')
  })

  it('accepts a part of a program in a document, and still lints a whole one', async () => {
    const root = createTempProject()
    writeProjectFile(root, 'docs/guide.md', '# Guide\n\n```ts\nconst a = () => { ... };\n```\n\n```js\nvar b = 1\n```\n')
    const eslint = new ESLint({
      cwd: root,
      overrideConfigFile: true,
      overrideConfig: await halint({ gitignore: false, typescript: { typeAware: false } }),
    })
    const [result] = await eslint.lintFiles(['docs/guide.md'])
    expect(result?.fatalErrorCount).toBe(0)
    expect(result?.messages.map((m) => m.ruleId)).toContain('no-var')
  })

  it.each([
    ['a catch that allows access anyway', 'src/a.ts', 'export function canPay(check: () => boolean): boolean {\n  try {\n    return check()\n  } catch {\n    // The limit service can be slow.\n    return true\n  }\n}\n', 'halint/no-silent-catch'],
    ['a real key in a test', 'src/a.test.ts', `export const key = '${['gh', 'p_'].join('')}R7kQ2vXz9LmT4bNc8WsYp3HdJf6GaEu5Ko1i'\n`, 'halint/no-hardcoded-secret'],
    ['a key in a template string', 'src/a.ts', `export const key = \`${['gl', 'pat-'].join('')}R7kQ2vXz9LmT4bNc8WsY\`\n`, 'halint/no-hardcoded-secret'],
    ['a check that lets a broken text through', 'src/a.ts', 'export function isBlockedHost(text: string): boolean {\n  try {\n    return new URL(text).hostname === \'evil.test\'\n  } catch {\n    return false\n  }\n}\n', 'halint/no-silent-catch'],
    ['a deny check with another name', 'src/a.ts', 'export function shouldBlock(text: string): boolean {\n  try {\n    return new URL(text).hostname === \'evil.test\'\n  } catch {\n    return false\n  }\n}\n', 'halint/no-silent-catch'],
    ['a deny check in a class', 'src/a.ts', 'export class Hosts {\n  isBlocked(text: string): boolean {\n  try {\n    return new URL(text).hostname === \'evil.test\'\n  } catch {\n    return false\n  }\n  }\n}\n', 'halint/no-silent-catch'],
    ['a private key after a line break', 'src/a.ts', `export const key = \`\n${['-----BEGIN', 'PRIVATE KEY'].join(' ')}-----\nabc\`\n`, 'halint/no-hardcoded-secret'],
    ['a token in a log', 'src/a.ts', 'export function f(token: string): void {\n  console.info(`Reset ${token}`)\n}\n', 'halint/no-sensitive-log'],
    ['a log of a path that nobody checks', 'src/a.ts', 'import path from \'node:path\'\nimport { readFile } from \'node:fs/promises\'\n\nexport async function f(request: { query: { name: string } }): Promise<string> {\n  const file = path.join(\'files\', request.query.name)\n  console.info(file)\n  return readFile(file, \'utf8\')\n}\n', 'halint/no-path-traversal'],
    ['a query with a part of a URL', 'src/a.ts', 'declare const db: { query: (sql: string) => unknown }\nexport function f(url: string): unknown {\n  const name = url.split(\'?\')[1]\n  return db.query(`SELECT * FROM users WHERE name = ${name}`)\n}\n', 'halint/no-sql-injection'],
    ['a path that names itself', 'src/a.ts', 'import path from \'node:path\'\nimport { readFile } from \'node:fs/promises\'\n\nexport async function f(): Promise<string> {\n  const file: string = path.join(\'a\', file)\n  return readFile(file, \'utf8\')\n}\n', 'no-use-before-define'],
    ['code in a mocks folder of the app', 'src/app/mocks/db.ts', 'declare const db: { query: (sql: string) => unknown }\nexport const f = (id: string): unknown => db.query(`SELECT * FROM users WHERE id = ${id}`)\n', 'halint/no-sql-injection'],
    ['a command from a variable', 'src/a.ts', 'import { exec } from \'node:child_process\'\n\nexport function f(name: string): void {\n  const command = `convert ${name}`\n  exec(command)\n}\n', 'halint/no-shell-injection'],
  ])('still reports %s', async (_name, path, code, rule) => {
    const result = await lintSample(code, path)
    expect(result.messages.map((m) => m.ruleId)).toContain(rule)
  })

  it('requires the check of a Server Action before the change', async () => {
    const code = (body: string) => `'use server'\n\ndeclare const db: { post: { delete: (args: { where: { id: string } }) => Promise<void> } }\ndeclare function requireUser(): Promise<void>\n\nexport const remove = async (id: string): Promise<void> => {\n${body}}\n`
    const change = '  await db.post.delete({ where: { id } })\n'
    const check = '  await requireUser()\n'
    const late = await lintSample(code(change + check), 'src/app/actions.ts', { next: true })
    expect(late.messages.map((m) => m.ruleId)).toContain('halint/next-server-action-auth')
    const first = await lintSample(code(check + change), 'src/app/actions.ts', { next: true })
    expect(first.messages.map((m) => m.ruleId)).not.toContain('halint/next-server-action-auth')
  })

  it('knows the globals of a test setup file', async () => {
    const result = await lintSample('jest.mock(\'./a\', () => ({}))\n', 'jest.setup.js')
    expect(result.messages.map((m) => m.ruleId)).toEqual([])
  })
})
