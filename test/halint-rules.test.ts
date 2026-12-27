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

  it('flags halint/no-unvalidated-json-parse except as unknown', async () => {
    const messages = await lintText('export const data = JSON.parse("{}") as { a: number }\n')
    expect(messages.some((m) => m.ruleId === 'halint/no-unvalidated-json-parse')).toBe(true)

    const allowed = await lintText('export const raw = JSON.parse("{}") as unknown\n')
    expect(allowed.some((m) => m.ruleId === 'halint/no-unvalidated-json-parse')).toBe(false)
  })

  it('flags halint/no-silent-catch variants and allows expected comments', async () => {
    const cases = [
      'try { foo() } catch {}\n',
      'function f() { try { foo() } catch { return null } }\n',
      'try { foo() } catch (e) { void e }\n',
      'Promise.resolve().catch(() => {})\n',
      'Promise.resolve().catch(() => 0)\n',
    ]
    for (const code of cases) {
      const msgs = await lintText(code, 'src/example.js')
      expect(msgs.some((m) => m.ruleId === 'halint/no-silent-catch')).toBe(true)
    }

    const allowedCases = [
      'try { foo() } catch { /* expected: storage can be blocked */ }\n',
      'function f() { try { foo() } catch {\n  // expected: storage can be blocked\n  return null\n} }\n',
      'try { foo() } catch (e) { console.error(e) }\n',
      'Promise.resolve().catch((e) => console.error(e))\n',
    ]
    for (const code of allowedCases) {
      const msgs = await lintText(code, 'src/example.js')
      expect(msgs.some((m) => m.ruleId === 'halint/no-silent-catch')).toBe(false)
    }
  })

  it('flags halint/no-unfinished-error and halint/no-empty-error-message variants', async () => {
    const unfinishedCases = [
      'throw new Error("Not implemented")\n',
      'const name = "foo"; throw new Error(`${name} not implemented`)\n',
      'throw new NotImplementedError()\n',
    ]
    for (const code of unfinishedCases) {
      const msgs = await lintText(code, 'src/example.js')
      expect(msgs.some((m) => m.ruleId === 'halint/no-unfinished-error')).toBe(true)
    }

    const emptyMsg1 = await lintText('throw new Error()\n', 'src/example.js')
    expect(emptyMsg1.some((m) => m.ruleId === 'halint/no-empty-error-message')).toBe(true)

    const emptyMsg2 = await lintText('throw new TypeError()\n', 'src/example.js')
    expect(emptyMsg2.some((m) => m.ruleId === 'halint/no-empty-error-message')).toBe(true)
  })

  it('flags halint/no-only-tests and halint/no-skipped-tests variants in test files', async () => {
    const onlyCases = [
      'it.only("focused", () => {})\n',
      'it.only.each([1, 2])("focused %s", () => {})\n',
      'test.concurrent.only("focused", () => {})\n',
      'fit("focused", () => {})\n',
      'fdescribe("focused", () => {})\n',
    ]
    for (const code of onlyCases) {
      const msgs = await lintText(code, 'src/example.test.ts')
      expect(msgs.some((m) => m.ruleId === 'halint/no-only-tests')).toBe(true)
    }

    const skippedCases = [
      'describe.skip("skipped", () => {})\n',
      'xit("skipped", () => {})\n',
      'xtest("skipped", () => {})\n',
      'xdescribe("skipped", () => {})\n',
    ]
    for (const code of skippedCases) {
      const msgs = await lintText(code, 'src/example.test.ts')
      expect(msgs.some((m) => m.ruleId === 'halint/no-skipped-tests')).toBe(true)
    }

    const playwrightSkip = await lintText('test.skip(process.env.CI === "true", "flaky on CI")\n', 'src/example.test.ts')
    expect(playwrightSkip.some((m) => m.ruleId === 'halint/no-skipped-tests')).toBe(false)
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
