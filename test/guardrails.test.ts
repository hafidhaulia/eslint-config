import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

import { halint } from '../src'

async function lintText(
  code: string,
  filePath = 'src/example.ts',
  options?: Parameters<typeof halint>[0],
  fix = false,
) {
  const overrideConfig = await halint({ typescript: { typeAware: false }, ...options })
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig,
    fix,
  })
  const [result] = await eslint.lintText(code, { filePath })
  return result
}

describe('0.1.7 guardrails spec', () => {
  describe('Point 1: no-silent-catch', () => {
    it('flags silent catch blocks and unused error bindings including void error', async () => {
      const flagged = [
        'try { a() } catch {}',
        'try { a() } catch (e) { void e }',
        'function f() { try { a() } catch (e) { return null } }',
        'try { a() } catch { /* just a comment */ }',
        'Promise.resolve().catch(() => {})',
        'Promise.resolve().catch((e) => { void e })',
      ]

      for (const code of flagged) {
        const res = await lintText(`${code}\n`, 'src/example.js')
        expect(res?.messages.some((m) => m.ruleId === 'halint/no-silent-catch'), code).toBe(true)
      }
    })

    it('allows catch blocks that use error, rethrow, log, or have expected comment', async () => {
      const allowed = [
        'try { a() } catch (e) { throw e }',
        'try { a() } catch (e) { console.error(e) }',
        'try { a() } catch (e) { report(e) }',
        'try { a() } catch { // expected: intentional fallback\n  return null\n}',
        'Promise.resolve().catch((e) => console.error(e))',
        'Promise.resolve().catch(() => { /* expected: ignore */ })',
      ]

      for (const code of allowed) {
        const res = await lintText(`${code}\n`, 'src/example.js')
        expect(res?.messages.some((m) => m.ruleId === 'halint/no-silent-catch'), code).toBe(false)
      }
    })
  })

  describe('Point 2: other guardrail rules', () => {
    it('no-double-cast catches unknown, never, and any, and is off in tests', async () => {
      for (const mid of ['unknown', 'never', 'any']) {
        const res = await lintText(`export const x = (1 as ${mid}) as string\n`)
        expect(res?.messages.some((m) => m.ruleId === 'halint/no-double-cast'), mid).toBe(true)
      }

      const testRes = await lintText(
        'export const x = (1 as unknown) as string\n',
        'test/example.test.ts',
      )
      expect(testRes?.messages.some((m) => m.ruleId === 'halint/no-double-cast')).toBe(false)
    })

    it('no-skipped-tests catches it.skip.each', async () => {
      const res = await lintText(
        'it.skip.each([1, 2])("case %s", () => {})\n',
        'test/example.test.ts',
      )
      expect(res?.messages.some((m) => m.ruleId === 'halint/no-skipped-tests')).toBe(true)
    })

    it('no-unfinished-error checks built-in error classes and matches todo only at start', async () => {
      const builtins = [
        'Error',
        'TypeError',
        'RangeError',
        'SyntaxError',
        'ReferenceError',
        'URIError',
        'EvalError',
        'AggregateError',
      ]
      for (const cls of builtins) {
        const res = await lintText(`throw new ${cls}("TODO: implement")\n`)
        expect(res?.messages.some((m) => m.ruleId === 'halint/no-unfinished-error'), cls).toBe(true)
      }

      const midTodo = await lintText('throw new Error("Failed to add todo")\n')
      expect(midTodo?.messages.some((m) => m.ruleId === 'halint/no-unfinished-error')).toBe(false)
    })

    it('no-empty-error-message only checks built-in error classes', async () => {
      const builtin = await lintText('throw new TypeError()\n')
      expect(builtin?.messages.some((m) => m.ruleId === 'halint/no-empty-error-message')).toBe(true)

      const custom = await lintText('throw new TimeoutError()\n')
      expect(custom?.messages.some((m) => m.ruleId === 'halint/no-empty-error-message')).toBe(false)
    })
  })

  describe('Point 3: missing/weak rules', () => {
    it('enforces import-x/no-unresolved as error, except in markdown', async () => {
      const res = await lintText('import { x } from \'./does-not-exist-xyz\'\nexport { x }\n')
      const msg = res?.messages.find((m) => m.ruleId === 'import-x/no-unresolved')
      expect(msg?.severity).toBe(2)

      const mdRes = await lintText(
        '```ts\nimport { x } from \'./does-not-exist-xyz\'\nexport { x }\n```\n',
        'README.md',
      )
      expect(mdRes?.messages.some((m) => m.ruleId === 'import-x/no-unresolved')).toBe(false)
    })

    it('enforces no-console as error', async () => {
      const res = await lintText('console.log("hi")\n', 'src/example.js')
      const msg = res?.messages.find((m) => m.ruleId === 'no-console')
      expect(msg?.severity).toBe(2)
    })

    it('enforces @eslint-react/dom-no-dangerously-set-innerhtml as error', async () => {
      const res = await lintText(
        'export function App() { return <div dangerouslySetInnerHTML={{ __html: "x" }} /> }\n',
        'src/App.tsx',
        { react: true, typescript: { typeAware: false } },
      )
      const msg = res?.messages.find((m) => m.ruleId === '@eslint-react/dom-no-dangerously-set-innerhtml')
      expect(msg?.severity).toBe(2)
    })

    it('turns off no-await-in-loop and @typescript-eslint/no-empty-function in tests', async () => {
      const res = await lintText(
        'export async function f(items: number[]) { for (const x of items) { await Promise.resolve(x) } }\nexport const noop = () => {}\n',
        'test/example.test.ts',
      )
      expect(res?.messages.some((m) => m.ruleId === 'no-await-in-loop')).toBe(false)
      expect(res?.messages.some((m) => m.ruleId === '@typescript-eslint/no-empty-function')).toBe(false)
    })
  })

  describe('Point 5: --fix and markdown disable directives', () => {
    it('keeps separate type and value imports cleanly without conflict on --fix', async () => {
      const res = await lintText(
        'import type { Foo } from \'./mod\'\nimport { bar } from \'./mod\'\nexport type { Foo }\nexport { bar }\n',
        'src/example.ts',
        undefined,
        true,
      )
      expect(res?.output).toContain('import { bar } from \'./mod\'')
      expect(res?.output).toContain('import type { Foo } from \'./mod\'')
      expect(res?.messages.some((m) => m.ruleId === 'import-x/no-duplicates')).toBe(false)
    })

    it('disables reportUnusedDisableDirectives in markdown code blocks', async () => {
      const res = await lintText(
        '```ts\n// eslint-disable-next-line no-console\nexport const x = 1\n```\n',
        'README.md',
      )
      expect(res?.messages.some((m) => m.message.includes('Unused eslint-disable'))).toBe(false)
    })
  })
})
