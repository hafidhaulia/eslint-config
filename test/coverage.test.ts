import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import process from 'node:process'

import { ESLint } from 'eslint'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { halint } from '../src'
import { formatters } from '../src/configs/formatters'
import { nextConfig } from '../src/configs/next'
import { reactConfig } from '../src/configs/react'
import { reactLynxConfig } from '../src/configs/reactlynx'
import { getTsconfigIncludedFiles, isFileOutsideTsconfig, typescript } from '../src/configs/typescript'
import { vueConfig } from '../src/configs/vue'

const tempDirs: string[] = []

function createTempProject(files: Record<string, string> = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'halint-cov-'))
  tempDirs.push(root)
  for (const [relPath, content] of Object.entries(files)) {
    const fullPath = join(root, relPath)
    mkdirSync(dirname(fullPath), { recursive: true })
    writeFileSync(fullPath, content, 'utf8')
  }
  return root
}

async function lintText(
  code: string,
  filePath: string,
  options: Parameters<typeof halint>[0] = {},
) {
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: await halint({
      gitignore: false,
      typescript: { typeAware: false },
      ...options,
    }),
  })
  const [result] = await eslint.lintText(code, { filePath })
  if (!result) {
    throw new Error(`Expected lint result for ${filePath}`)
  }
  return result
}

async function lintTypedProject(
  files: Record<string, string>,
  targetFile: string,
  options: Parameters<typeof halint>[0] = {},
) {
  const root = createTempProject({
    'tsconfig.json': JSON.stringify({
      compilerOptions: { target: 'ES2022', module: 'ESNext', jsx: 'react-jsx', strict: true },
      include: ['**/*'],
    }),
    ...files,
  })
  const eslint = new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: await halint({
      gitignore: false,
      typescript: { tsconfigRootDir: root },
      ...options,
    }),
  })
  const [result] = await eslint.lintFiles([join(root, targetFile)])
  if (!result) {
    throw new Error(`Expected lint result for ${targetFile}`)
  }
  return result
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()
    if (dir) {
      rmSync(dir, { recursive: true, force: true })
    }
  }
})

describe('factory and config preset options', () => {
  it('supports disabling optional presets and enabling gitHook in factory', async () => {
    vi.stubEnv('HALINT_SKIP_GIT_HOOKS', '1')
    const configs = await halint({
      gitignore: false,
      imports: false,
      stylistic: false,
      next: false,
      json: false,
      yaml: false,
      markdown: false,
      react: false,
      vue: false,
      typescript: false,
      gitHook: true,
    })
    const names = configs.map((c) => c.name).filter(Boolean)
    expect(names).not.toContain('halint/imports')
    expect(names).not.toContain('halint/stylistic')
    expect(names).not.toContain('halint/next')
    expect(names).not.toContain('halint/json')
    expect(names).not.toContain('halint/yaml')
  })

  it('covers formatters boolean, empty, and disabled options', async () => {
    const boolConfigs = await formatters(true)
    expect(boolConfigs.map((c) => c.name)).toEqual(['halint/formatters/css', 'halint/formatters/html'])

    const defaultConfigs = await formatters({})
    expect(defaultConfigs).toHaveLength(2)

    const disabledConfigs = await formatters({ css: false, html: false })
    expect(disabledConfigs).toEqual([])
  })

  it('covers reactLynxConfig and vueConfig option branches', () => {
    const lynxMinimal = reactLynxConfig({ refresh: false, restrictReactDom: false })
    expect(lynxMinimal.map((c) => c.name)).not.toContain('halint/reactlynx/refresh')
    const lynxRules = lynxMinimal.find((c) => c.name === 'halint/reactlynx')?.rules
    expect(lynxRules?.['no-restricted-imports']).toBeUndefined()

    const vueJs = vueConfig({ typescript: false })
    expect(vueJs.map((c) => c.name)).not.toContain('halint/vue/typescript')
  })

  it('covers reactConfig refresh, a11y, spread, and listener branches', async () => {
    const viteRefresh = reactConfig({ refresh: 'vite' })
    expect(viteRefresh.map((c) => c.name)).toContain('halint/react/refresh')

    const nextRefresh = reactConfig({ refresh: 'next' })
    expect(nextRefresh.map((c) => c.name)).toContain('halint/react/refresh')

    const noA11y = reactConfig({ a11y: false })
    expect(noA11y.map((c) => c.name)).not.toContain('halint/react/a11y')

    const a11yRes = await lintText(
      [
        'export function BadA11y() {',
        '  return (',
        '    <div>',
        '      <h1 />',
        '      <a href="/x"><span /></a>',
        '      <label>Name</label>',
        '      <iframe />',
        '      <img src="/a.png" />',
        '    </div>',
        '  )',
        '}',
        '',
      ].join('\n'),
      'src/BadA11y.tsx',
      { react: true },
    )
    expect(a11yRes.messages.some((m) => m.ruleId?.startsWith('jsx-a11y-x/'))).toBe(true)

    const eventRes = await lintText(
      [
        'import { useEffect } from \'react\'',
        'declare function getTarget(): EventTarget',
        '',
        'export function Comp() {',
        '  useEffect(() => {',
        '    const source = new EventSource(\'/events\')',
        '    source.addEventListener(\'message\', () => {})',
        '    getTarget().addEventListener(\'click\', () => {})',
        '    addEventListener(\'resize\', () => {})',
        '    return () => source.close()',
        '  }, [])',
        '  return null',
        '}',
        '',
      ].join('\n'),
      'src/Events.tsx',
      { react: true },
    )
    expect(eventRes.messages.some((m) => m.ruleId === '@eslint-react/web-api-no-leaked-event-listener')).toBe(true)
  })

  it('covers nextConfig version detection for missing next and next < 15', () => {
    const emptyDir = createTempProject()
    vi.spyOn(process, 'cwd').mockReturnValue(emptyDir)
    const missingNext = nextConfig()
    expect(missingNext[0]?.rules?.['halint/next-async-params']).toBe('error')

    const oldNextDir = createTempProject({
      'node_modules/next/package.json': JSON.stringify({ name: 'next', version: '14.2.0' }),
    })
    vi.spyOn(process, 'cwd').mockReturnValue(oldNextDir)
    const oldNext = nextConfig()
    expect(oldNext[0]?.rules?.['halint/next-async-params']).toBe('off')
  })

  it('covers typescript helpers for invalid tsconfigs and missing references', () => {
    const validDir = createTempProject({
      'tsconfig.json': JSON.stringify({ compilerOptions: { strict: true }, include: ['src'] }),
      'src/a.ts': 'export const a = 1\n',
    })
    expect(getTsconfigIncludedFiles(validDir)).toEqual(['src/a.ts'])

    const missingDir = createTempProject()
    expect(getTsconfigIncludedFiles(missingDir)).toBeNull()

    const malformedDir = createTempProject({
      'tsconfig.json': '{ invalid json',
      'src/a.ts': 'export const a = 1\n',
    })
    expect(getTsconfigIncludedFiles(malformedDir)).toBeNull()
    expect(isFileOutsideTsconfig(join(malformedDir, 'src/a.ts'))).toBe(true)

    const badRefDir = createTempProject({
      'tsconfig.json': JSON.stringify({
        compilerOptions: { strict: true },
        include: ['src'],
        references: [{ path: './missing.json' }],
      }),
      'src/a.ts': 'export const a = 1\n',
    })
    expect(isFileOutsideTsconfig(join(badRefDir, 'src/a.ts'))).toBe(false)

    const defaultRootConfigs = typescript({ typeAware: true })
    expect(defaultRootConfigs.some((c) => c.name === 'halint/typescript/type-aware')).toBe(true)
  })

  it('covers strict-tsconfig with empty tsconfig file', async () => {
    const root = createTempProject({
      'tsconfig.json': '',
    })
    const eslint = new ESLint({
      cwd: root,
      overrideConfigFile: true,
      overrideConfig: await halint({ gitignore: false, react: false, vue: false, typescript: { typeAware: false } }),
    })
    const [result] = await eslint.lintFiles([join(root, 'tsconfig.json')])
    expect(result?.messages.map((m) => m.ruleId)).not.toContain('halint/strict-tsconfig')
  })
})

describe('plugin rule edge branches', () => {
  it('covers ast helpers and halint edge cases', async () => {
    const res1 = await lintText(
      [
        'import nav from \'next/navigation\'',
        'import * as navNs from \'next/navigation\'',
        'import { \'redirect\' as go } from \'next/navigation\'',
        'declare const obj: Record<string, unknown>',
        'declare const key: string',
        'declare function getLogger(): () => void',
        '',
        'export function f() {',
        '  nav.useRouter()',
        '  navNs.useRouter()',
        '  try { go(\'/x\') } catch { getLogger()() }',
        '  try { obj[\'set\'] = 1 } catch { /* ok */ }',
        '  try { obj[\'set\'] = 2 } catch { /* ! */ }',
        '  const { a } = { a: Math.random() }',
        '  return [a, obj[key]]',
        '}',
        '',
      ].join('\n'),
      'src/ast-edge.ts',
      { next: true },
    )
    expect(res1.messages.map((m) => m.ruleId)).toContain('halint/no-silent-catch')

    const lynxMember = await lintText(
      'export const El = () => <Foo.Bar />\n',
      'src/Member.tsx',
      { lynx: true },
    )
    expect(lynxMember.messages.map((m) => m.ruleId)).not.toContain('halint/no-unsupported-lynx-tags')
  })

  it('covers next plugin branches', async () => {
    const pageClient = await lintText(
      [
        '\'use client\'',
        'import { useState } from \'react\'',
        'declare const obj: { metadata: unknown, window: number }',
        '',
        'export function metadata() { return {} }',
        'export const { metadata: m } = obj',
        'export function ok() { return 1 }',
        'const localVal = 1',
        'export { localVal }',
        'export const a = 1',
        'export function Page() {',
        '  const [w] = useState(() => window.innerWidth)',
        '  const x = { window: 1 }',
        '  const y = obj.window',
        '  const iife = (() => window.innerWidth)()',
        '  return [w, x, y, iife]',
        '}',
        'export function PageWithCheck() {',
        '  return typeof window',
        '}',
        'export function helper() {',
        '  return new Date()',
        '}',
        '',
      ].join('\n'),
      'src/app/page.tsx',
      { next: true, react: true },
    )
    expect(pageClient.messages.map((m) => m.ruleId)).toContain('halint/next-no-server-export-in-client')
    expect(pageClient.messages.map((m) => m.ruleId)).toContain('halint/next-no-browser-global-in-render')

    const pageClientEnv = await lintText(
      [
        '\'use client\'',
        'declare const key: string',
        'export const val = process.env[key]',
        '',
      ].join('\n'),
      'src/app/env.tsx',
      { next: true },
    )
    expect(pageClientEnv.messages.map((m) => m.ruleId)).not.toContain('halint/next-env')

    const pageServer = await lintText(
      [
        'import { cookies } from \'next/headers\'',
        'import { redirect, unstable_rethrow } from \'next/navigation\'',
        'declare const other: { set: (k: string, v: string) => void }',
        'declare function getRouter(): { push: (u: string) => void }',
        'declare const cookieMethod: \'get\'',
        '',
        'let shared = 0',
        'shared = 1',
        '',
        'export default function Page(argRouter: { push: (u: string) => void }) {',
        '  const obj = { a: 1 }',
        '  obj.a = 2',
        '  cookies().get(\'a\')',
        '  cookies()[cookieMethod](\'a\')',
        '  cookies().set(\'a\', \'b\')',
        '  const c = other',
        '  c.set(\'a\', \'b\')',
        '  let d: typeof other | undefined',
        '  d?.set(\'a\', \'b\')',
        '  getRouter().push(\'/\')',
        '  argRouter.push(\'/\')',
        '  let r: { push: (u: string) => void } | undefined',
        '  r?.push(\'/\')',
        '  try { redirect(\'/a\') } catch (e) { throw e }',
        '  try { redirect(\'/b\') } catch (e) { unstable_rethrow(e) }',
        '  void shared',
        '  return fetch()',
        '}',
        '',
      ].join('\n'),
      'src/app/page.tsx',
      { next: true },
    )
    expect(pageServer.messages.map((m) => m.ruleId)).toContain('halint/next-no-cookie-change-in-render')

    const mwDefault = await lintText(
      'import \'next/server\'\nexport default function () { return null }\n',
      'src/middleware.ts',
      { next: true },
    )
    expect(mwDefault.messages.map((m) => m.ruleId)).not.toContain('halint/next-proxy-export')

    const mwAlias = await lintText(
      [
        'import \'next/server\'',
        'const obj = { a: 1 }',
        'export const { a } = obj',
        'function run() { return null }',
        'export { run as middleware }',
        'export { run as \'other\' }',
        '',
      ].join('\n'),
      'src/middleware.ts',
      { next: true },
    )
    expect(mwAlias.messages.map((m) => m.ruleId)).not.toContain('halint/next-proxy-export')
  })

  it('covers safety plugin branches', async () => {
    const res = await lintText(
      [
        'import { useState } from \'react\'',
        'declare const db: { query: (sql: string) => unknown }',
        'declare const other: { json: () => unknown }',
        'declare const opts: Record<string, unknown>',
        'declare function foo(): void',
        '',
        'export async function checkSafety(items: string[], origin: string, allow: string[]) {',
        '  const q1 = Array.from({ length: 2 }).fill(\'?\').join(\', \')',
        '  const q2 = Array.from({ length: 2 }).fill(origin).join(\', \')',
        '  const q3 = Array.from({ length: 2 }).fill(\'x\').join(\', \')',
        '  db.query(`SELECT * FROM t WHERE id IN (${q1})`)',
        '  db.query(`SELECT * FROM t WHERE id IN (${q2})`)',
        '  db.query(`SELECT * FROM t WHERE id IN (${q3})`)',
        '  const apiKey = \'R7kQ2vXz9LmT4bNc8WsYp3HdJf\' // gitleaks:allow',
        '  const res = await fetch(\'/x\')',
        '  const field = \'status\'',
        '  void res[field]',
        '  await fetch(\'/x\').then((r) => r.json())',
        '  await fetch(\'/x\').then((r) => r.status)',
        '  await fetch(\'/x\').then((r) => r[field]())',
        '  await fetch(\'/x\').then((r) => other.json())',
        '  await fetch(\'/x\').then(() => 1)',
        '  await fetch(\'/x\').then((r) => { return r.json() })',
        '  await fetch(\'/x\').then((r) => foo())',
        '  for (const item of items) await Promise.resolve(item)',
        '  const cors1 = { \'access-control-allow-origin\': \'*\', \'access-control-allow-credentials\': true }',
        '  const cors2 = { \'access-control-allow-origin\': origin, \'access-control-allow-credentials\': true }',
        '  const checkedOrigin = allow.includes(origin) ? origin : \'\'',
        '  const cors3 = { \'access-control-allow-origin\': checkedOrigin, \'access-control-allow-credentials\': true }',
        '  return [apiKey, q1, q2, cors1, cors2, cors3, opts]',
        '}',
        '',
        'export class Helper {',
        '  randomValue() {',
        '    return Math.random()',
        '  }',
        '}',
        '',
        'export function StateComp({ items }: { items: number[] }) {',
        '  const [list] = useState([1, 2])',
        '  list[0] = 3',
        '  items[Symbol.iterator]()',
        '  return list',
        '}',
        '',
      ].join('\n'),
      'src/safety-edge.ts',
      { react: true },
    )
    const ids = res.messages.map((m) => m.ruleId)
    expect(ids).toContain('halint/no-sql-injection')
    expect(ids).toContain('halint/no-unchecked-fetch')
    expect(ids).toContain('halint/no-open-cors')
    expect(ids).toContain('halint/no-state-mutation')
    expect(ids).not.toContain('halint/no-hardcoded-secret')
  })

  it('covers test-rules, unnecessary-condition, and values plugin branches', async () => {
    const testRes = await lintText(
      [
        'declare const x: string',
        'it(\'edge\', () => {',
        '  (() => {})()',
        '  expect(\'a\').toBe(x)',
        '})',
        '',
      ].join('\n'),
      'src/edge.test.ts',
    )
    expect(testRes.messages.map((m) => m.ruleId)).not.toContain('halint/no-constant-assertion')

    const typedRes = await lintTypedProject(
      {
        'src/a.ts': [
          '\'use server\'',
          'import { readFile } from \'node:fs/promises\'',
          'import path from \'node:path\'',
          'declare function isSafe(p: string): boolean',
          'declare function getUrl(): { href: string }',
          'declare function useQuery(opts: { queryKey: unknown[], queryFn: () => unknown }): unknown',
          'declare const cookies: () => { set: (...args: unknown[]) => void }',
          'declare const auth: { verify: () => Promise<void> } & Record<string, () => Promise<void>>',
          'declare const db: { user: { delete: (args: { where: { id: string } }) => Promise<void> } }',
          'declare const extraOpts: Record<string, unknown>',
          'declare const sessionKey: string',
          'declare const guardKey: string',
          '',
          'export function cond(text: string, list: { a: string, get: () => object }[]): boolean {',
          '  const match = /(a)(b)?/.exec(text)',
          '  if (!match) return false',
          '  const item = list[0]',
          '  if (!item) return false',
          '  if (list[0].get()) return Boolean(list[0]?.a)',
          '  if (\'a\') return Boolean(match[2]?.trim())',
          '  return Boolean(match[2].trim()) && match[2].length === 1',
          '}',
          '',
          'export const topLevelProps = { props: { createdAt: new Date() } }',
          '',
          'export async function handlers(url: URL, req: { query: { next: string }, body: unknown }, res: { redirect: (u: string) => void }) {',
          '  const file = path.join(\'base\', req.query.next)',
          '  if (isSafe(file)) { await readFile(file) }',
          '  if (req.query.next) { res.redirect(req.query.next); console.info(req.query.next) }',
          '  console.info({ ...req.body as object })',
          '  cookies().set({ name: \'session\', value: \'abc\' })',
          '  cookies().set(sessionKey, \'abc\')',
          '  cookies().set({ name: \'session\', value: \'abc\', httpOnly: true })',
          '  cookies().set(\'session\', \'\')',
          '  cookies().set(\'session\', \'abc\', { ...extraOpts })',
          '  cookies().set(\'session\', \'abc\', extraOpts)',
          '  await fetch(getUrl().href)',
          '  return url.searchParams.get(\'next\')',
          '}',
          '',
          'export function Comp(n?: number) {',
          '  const fetcher = (x: number) => Promise.resolve(x)',
          '  useQuery({ queryKey: [\'k\'], queryFn: () => fetcher(1) })',
          '  return n || 0',
          '}',
          '',
          'export function getOther() {',
          '  return { props: { createdAt: new Date() } }',
          '}',
          '',
          'export async function removeUser(id: string) {',
          '  await auth.verify()',
          '  await db.user.delete({ where: { id } })',
          '}',
          '',
          'export async function removeUser2(id: string) {',
          '  await auth[guardKey]()',
          '  await db.user.delete({ where: { id } })',
          '}',
          '',
        ].join('\n'),
        'src/redirect.ts': [
          'import { redirect } from \'next/navigation\'',
          'export function go(url: URL) {',
          '  redirect(url.searchParams.get(\'next\') ?? \'/\')',
          '}',
          '',
        ].join('\n'),
      },
      'src/a.ts',
      { next: true, react: true },
    )
    expect(typedRes.fatalErrorCount).toBe(0)
    expect(typedRes.messages.map((m) => m.ruleId)).toContain('halint/require-secure-session-cookie')
    expect(typedRes.messages.filter((m) => m.ruleId === 'halint/next-server-action-auth')).toHaveLength(1)

    const redirRes = await lintTypedProject(
      {
        'src/redirect.ts': [
          'import { redirect } from \'next/navigation\'',
          'export function go(url: URL) {',
          '  redirect(url.searchParams.get(\'next\') ?? \'/\')',
          '}',
          '',
        ].join('\n'),
      },
      'src/redirect.ts',
      { next: true },
    )
    expect(redirRes.messages.map((m) => m.ruleId)).toContain('halint/no-open-redirect')

    const untypedRes = await lintText(
      [
        'declare function useQuery(opts: { queryKey: unknown[], queryFn: () => unknown }): unknown',
        'export function Comp(id: string) {',
        '  return useQuery({ queryKey: [\'k\'], queryFn: () => id })',
        '}',
        '',
      ].join('\n'),
      'src/untyped-query.ts',
    )
    expect(untypedRes.messages.map((m) => m.ruleId)).toContain('halint/query-key-has-inputs')

    const routeRes = await lintText(
      [
        'declare const db: { user: { delete: (args: unknown) => Promise<void> } }',
        'export async function GET(args: unknown) {',
        '  await db.user.delete(args)',
        '  await db.user.delete()',
        '}',
        '',
      ].join('\n'),
      'src/app/route.ts',
      { next: true },
    )
    expect(routeRes.messages.map((m) => m.ruleId)).not.toContain('halint/next-no-change-in-get')
  })
})
