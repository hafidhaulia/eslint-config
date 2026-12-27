import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

import { halint } from '../src'

async function lintText(code: string, filePath = 'src/example.ts', options?: Parameters<typeof halint>[0]) {
  const overrideConfig = await halint({ typescript: { typeAware: false }, ...options })
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig,
  })
  const [result] = await eslint.lintText(code, { filePath })
  return result?.messages ?? []
}

describe('halint guardrail rules and config defaults', () => {
  it('flags halint/no-double-cast', async () => {
    const messages = await lintText('export const x = (1 as unknown) as string\n')
    expect(messages.some((m) => m.ruleId === 'halint/no-double-cast')).toBe(true)
  })

  it('flags halint/no-unvalidated-json-parse', async () => {
    const messages = await lintText('export const data = JSON.parse("{}") as { a: number }\n')
    expect(messages.some((m) => m.ruleId === 'halint/no-unvalidated-json-parse')).toBe(true)
  })

  it('flags halint/no-silent-catch for catch {} and .catch(() => {})', async () => {
    const msg1 = await lintText('try { foo() } catch {}\n', 'src/example.js')
    expect(msg1.some((m) => m.ruleId === 'halint/no-silent-catch')).toBe(true)

    const msg2 = await lintText('Promise.resolve().catch(() => {})\n', 'src/example.js')
    expect(msg2.some((m) => m.ruleId === 'halint/no-silent-catch')).toBe(true)
  })

  it('flags halint/no-unfinished-error and halint/no-empty-error-message', async () => {
    const msg1 = await lintText('throw new Error("Not implemented")\n', 'src/example.js')
    expect(msg1.some((m) => m.ruleId === 'halint/no-unfinished-error')).toBe(true)

    const msg2 = await lintText('throw new Error()\n', 'src/example.js')
    expect(msg2.some((m) => m.ruleId === 'halint/no-empty-error-message')).toBe(true)
  })

  it('flags halint/no-only-tests and halint/no-skipped-tests in test files', async () => {
    const msg1 = await lintText('it.only("focused", () => {})\n', 'src/example.test.ts')
    expect(msg1.some((m) => m.ruleId === 'halint/no-only-tests')).toBe(true)

    const msg2 = await lintText('describe.skip("skipped", () => {})\n', 'src/example.test.ts')
    expect(msg2.some((m) => m.ruleId === 'halint/no-skipped-tests')).toBe(true)
  })

  it('expands halint/typescript/tests globs to __tests__, __mocks__, e2e, and .mts/.cts', async () => {
    const configs = await halint({ typescript: { typeAware: false } })
    const tsTests = configs.find((c) => c.name === 'halint/typescript/tests')
    expect(tsTests?.files).toEqual([
      '**/__tests__/**/*.?([cm])ts?(x)',
      '**/__mocks__/**/*.?([cm])ts?(x)',
      '**/e2e/**/*.?([cm])ts?(x)',
      '**/*.test.?([cm])ts?(x)',
      '**/*.spec.?([cm])ts?(x)',
    ])
  })

  it('sets expected severities for promoted/added rules and disables indent-binary-ops', async () => {
    const configs = await halint({ react: true, typescript: { typeAware: false } })
    const jsConfig = configs.find((c) => c.name === 'halint/javascript')
    const stylisticConfig = configs.find((c) => c.name === 'halint/stylistic')
    const reactRules = configs.find((c) => c.name === 'halint/react/rules')

    expect(jsConfig?.rules?.['no-warning-comments']).toEqual([
      'error',
      { terms: ['todo', 'fixme', 'hack', 'xxx'], location: 'start' },
    ])
    expect(jsConfig?.rules?.['no-param-reassign']).toBe('error')
    expect(jsConfig?.rules?.['no-nested-ternary']).toBe('error')
    expect(jsConfig?.rules?.['no-await-in-loop']).toBe('warn')
    expect(stylisticConfig?.rules?.['@stylistic/indent-binary-ops']).toBe('off')
    expect(reactRules?.rules?.['react-hooks/exhaustive-deps']).toBe('error')
  })
})
