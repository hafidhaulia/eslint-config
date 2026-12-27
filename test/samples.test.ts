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
