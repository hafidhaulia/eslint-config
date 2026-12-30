import { type ESLint, ESLint as ESLintClass } from 'eslint'
import { describe, expect, it } from 'vitest'

import halint, { type OptionsConfig } from '../src'

async function lint(
  code: string,
  filePath: string,
  options: OptionsConfig = {},
): Promise<ESLint.LintResult> {
  const eslint = new ESLintClass({
    overrideConfigFile: true,
    overrideConfig: await halint({
      gitignore: false,
      typescript: { typeAware: false },
      ...options,
    }),
  })

  const [result] = await eslint.lintText(code, { filePath })

  if (!result) {
    throw new Error(`No lint result for ${filePath}`)
  }

  return result
}

function ruleIds(result: ESLint.LintResult): string[] {
  return result.messages
    .map((message) => message.ruleId)
    .filter((ruleId): ruleId is string => Boolean(ruleId))
}

describe('halint', () => {
  it('enforces the stylistic defaults', async () => {
    const result = await lint('const answer = "42";\n', 'src/answer.ts')

    expect(ruleIds(result)).toContain('@stylistic/quotes')
    expect(ruleIds(result)).toContain('@stylistic/semi')
  })

  it('lints reactlynx with the official hooks setup', async () => {
    const result = await lint(
      [
        'import { useState } from \'@lynx-js/react\'',
        '',
        'export function App({ items }: { items: string[] }) {',
        '  if (!items.length) return null',
        '  const [count] = useState(0)',
        '  return (',
        '    <view>',
        '      {items.map((item, index) => (',
        '        <text key={index}>{item}{count}</text>',
        '      ))}',
        '    </view>',
        '  )',
        '}',
        '',
      ].join('\n'),
      'src/App.tsx',
      { reactlynx: true },
    )

    expect(ruleIds(result)).toContain('react-hooks/rules-of-hooks')
    expect(ruleIds(result)).not.toContain('@eslint-react/no-array-index-key')
  })

  it('does not flag plain TypeScript modules in reactlynx', async () => {
    const result = await lint(
      'export const answer = 42\n',
      'src/answer.ts',
      { reactlynx: true },
    )

    expect(result.messages).toEqual([])
  })

  it('rejects react-dom imports in reactlynx', async () => {
    const result = await lint(
      [
        'import { createPortal } from \'react-dom\'',
        '',
        'export const portal = createPortal',
        '',
      ].join('\n'),
      'src/portal.tsx',
      { reactlynx: true },
    )

    expect(ruleIds(result)).toContain('no-restricted-imports')
  })

  it('flags unsupported HTML/JSX tags like <textarea> and <div> when lynx is enabled', async () => {
    const result = await lint(
      [
        'export function BadLynx() {',
        '  return (',
        '    <div>',
        '      <textarea />',
        '    </div>',
        '  )',
        '}',
        '',
      ].join('\n'),
      'src/BadLynx.tsx',
      { lynx: true },
    )

    const lynxErrors = result.messages.filter((m) => m.ruleId === 'halint/no-unsupported-lynx-tags')
    expect(lynxErrors).toHaveLength(2)
  })

  it('allows valid Lynx tags and PascalCase components when lynx is enabled', async () => {
    const result = await lint(
      [
        'function CustomCard() {',
        '  return <text>Card</text>',
        '}',
        '',
        'export function GoodLynx() {',
        '  return (',
        '    <scroll-view>',
        '      <view>',
        '        <text>Hello</text>',
        '        <input />',
        '        <CustomCard />',
        '      </view>',
        '    </scroll-view>',
        '  )',
        '}',
        '',
      ].join('\n'),
      'src/GoodLynx.tsx',
      { lynx: true },
    )

    expect(ruleIds(result)).not.toContain('halint/no-unsupported-lynx-tags')
  })

  it('rejects explicit any', async () => {
    const result = await lint(
      'export function identity(value: any) {\n  return value\n}\n',
      'src/identity.ts',
    )

    expect(ruleIds(result)).toContain('@typescript-eslint/no-explicit-any')
  })

  it('requires descriptions for ts-expect-error', async () => {
    const result = await lint(
      '// @ts-expect-error\nconst value: string = 1\n',
      'src/type-error.ts',
    )

    expect(ruleIds(result)).toContain('@typescript-eslint/ban-ts-comment')
  })

  it('sorts imports', async () => {
    const result = await lint(
      [
        'import { b } from \'./b\'',
        'import { a } from \'./a\'',
        '',
        'export const value = a + b',
        '',
      ].join('\n'),
      'src/imports.ts',
    )

    expect(ruleIds(result)).toContain('import-x/order')
  })

  it('lints vue single-file components', async () => {
    const result = await lint(
      [
        '<script setup lang="ts">',
        'const props = defineProps<{ message: any }>()',
        '</script>',
        '',
        '<template>',
        '  <div>{{ props.message }}</div>',
        '</template>',
        '',
      ].join('\n'),
      'src/Component.vue',
      { vue: true },
    )

    expect(ruleIds(result)).toContain('@typescript-eslint/no-explicit-any')
  })

  it('lints react hooks', async () => {
    const result = await lint(
      [
        'import { useState } from \'react\'',
        '',
        'export function Counter({ visible }: { visible: boolean }) {',
        '  if (!visible) return null',
        '  const [count, setCount] = useState(0)',
        '  return <button onClick={() => setCount(count + 1)}>{count}</button>',
        '}',
        '',
      ].join('\n'),
      'src/Counter.tsx',
      { react: true },
    )

    expect(ruleIds(result)).toContain('react-hooks/rules-of-hooks')
    expect(ruleIds(result)).not.toContain('@eslint-react/rules-of-hooks')
  })

  it('lints hooks in plain TypeScript modules', async () => {
    const result = await lint(
      [
        'import { useState } from \'react\'',
        '',
        'export function useCounter(visible: boolean) {',
        '  if (!visible) return 0',
        '  const [count] = useState(0)',
        '  return count',
        '}',
        '',
      ].join('\n'),
      'src/useCounter.ts',
      { react: true },
    )

    expect(ruleIds(result)).toContain('react-hooks/rules-of-hooks')
  })

  it('sorts package.json keys', async () => {
    const result = await lint(
      '{ "version": "1.0.0", "name": "example" }\n',
      'package.json',
    )

    expect(ruleIds(result)).toContain('jsonc/sort-keys')
  })

  it('lints markdown code blocks', async () => {
    const result = await lint(
      [
        '# Example',
        '',
        '```js',
        'const answer = "42"',
        '```',
        '',
      ].join('\n'),
      'docs/example.md',
    )

    expect(ruleIds(result)).toContain('@stylistic/quotes')
  })

  it('formats CSS when formatters are enabled', async () => {
    const result = await lint('a{color:red}\n', 'src/style.css', {
      formatters: true,
    })

    expect(ruleIds(result)).toContain('format/prettier')
  })

  it('ignores build output', async () => {
    const eslint = new ESLintClass({
      overrideConfigFile: true,
      overrideConfig: await halint({ gitignore: false }),
    })

    await expect(eslint.isPathIgnored('dist/index.js')).resolves.toBe(true)
  })

  it('accepts user overrides', async () => {
    const result = await lint('const answer = "42";\n', 'src/answer.ts', {
      overrides: {
        '@stylistic/quotes': 'off',
        '@stylistic/semi': 'off',
      },
    })

    expect(ruleIds(result)).not.toContain('@stylistic/quotes')
    expect(ruleIds(result)).not.toContain('@stylistic/semi')
  })

  it('blocks eval and unsafe dynamic execution', async () => {
    const result = await lint(
      [
        'const run = eval(\'1+1\')',
        'const fn = new Function(\'return 1\')',
        'export { run, fn }',
        '',
      ].join('\n'),
      'src/eval.ts',
    )

    expect(ruleIds(result)).toContain('no-eval')
    expect(ruleIds(result)).toContain('no-new-func')
  })

  it('enforces type-aware async and unsafe-any rules by default', async () => {
    const { writeFileSync, unlinkSync } = await import('node:fs')
    const { join } = await import('node:path')
    const filePath = join(process.cwd(), 'src/__type-aware__.ts')
    const code = [
      'declare function getValue(): Promise<string> | string',
      '',
      'export async function run() {',
      '  getValue()',
      '  const value: any = await getValue()',
      '  return value.foo()',
      '}',
      '',
    ].join('\n')
    writeFileSync(filePath, code)
    try {
      const result = await lint(code, filePath, {
        typescript: { typeAware: true, tsconfigRootDir: process.cwd() },
      })

      const ids = ruleIds(result)
      expect(ids).toContain('@typescript-eslint/no-floating-promises')
      expect(ids).toContain('@typescript-eslint/no-explicit-any')
      expect(ids).toContain('@typescript-eslint/no-unsafe-call')
    } finally {
      unlinkSync(filePath)
    }
  })

  it('disallows blanket eslint-disable comments', async () => {
    const result = await lint(
      [
        '/* eslint-disable */',
        'export const answer: any = 1',
        '',
      ].join('\n'),
      'src/disable.ts',
    )

    expect(ruleIds(result)).toContain('@eslint-community/eslint-comments/no-unlimited-disable')
  })

  it('warns on eslint-disable without description', async () => {
    const result = await lint(
      [
        '// eslint-disable-next-line @typescript-eslint/no-explicit-any',
        'export const answer: any = 1',
        '',
      ].join('\n'),
      'src/disable-desc.ts',
    )

    expect(ruleIds(result)).toContain('@eslint-community/eslint-comments/require-description')
  })

  it('flags Vue prop mutation', async () => {
    const result = await lint(
      [
        '<script setup lang="ts">',
        'const props = defineProps<{ count: number }>()',
        'props.count = 2',
        '</script>',
        '',
        '<template>',
        '  <div>{{ props.count }}</div>',
        '</template>',
        '',
      ].join('\n'),
      'src/Mutate.vue',
      { vue: true },
    )

    expect(ruleIds(result)).toContain('vue/no-mutating-props')
  })

  it('requires curly braces on single-line if statements', async () => {
    const result = await lint(
      'export const fn = (x: number): number => {\n  if (x > 0) return x\n  return 0\n}\n',
      'src/curly.ts',
    )

    expect(ruleIds(result)).toContain('curly')
  })

  it('allows inline JSX expressions without jsx-one-expression-per-line', async () => {
    const result = await lint(
      'export const Greeting = ({ name }: { name: string }) => <span>Hello {name}!</span>\n',
      'src/Greeting.tsx',
      { react: true },
    )

    expect(ruleIds(result)).not.toContain('@stylistic/jsx-one-expression-per-line')
  })

  it('relaxes unsafe-assignment, unsafe-return, unnecessary-type-assertion, and type-import annotations in tests', async () => {
    const result = await lint(
      [
        'export function helper(x: unknown): any {',
        '  const a: string = x as any',
        '  const b = (1 as number) as number',
        '  const c: import("./types").Foo | null = null',
        '  void b',
        '  void c',
        '  return a',
        '}',
        '',
      ].join('\n'),
      'test/sample.test.ts',
    )

    const ids = ruleIds(result)
    expect(ids).not.toContain('@typescript-eslint/no-unsafe-assignment')
    expect(ids).not.toContain('@typescript-eslint/no-unsafe-return')
    expect(ids).not.toContain('@typescript-eslint/no-unnecessary-type-assertion')
    expect(ids).not.toContain('@typescript-eslint/consistent-type-imports')
  })

  it('treats default clause as exhaustive in switch-exhaustiveness-check', async () => {
    const result = await lint(
      [
        'type Kind = "a" | "b"',
        'export function label(k: Kind): string {',
        '  switch (k) {',
        '    case "a":',
        '      return "A"',
        '    default:',
        '      return "other"',
        '  }',
        '}',
        '',
      ].join('\n'),
      'src/switch.ts',
    )

    expect(ruleIds(result)).not.toContain('@typescript-eslint/switch-exhaustiveness-check')
  })

  it('disables no-unused-vars in markdown code blocks', async () => {
    const result = await lint(
      '```ts\nconst unusedExample = 1\n```\n',
      'docs/example.md',
    )

    expect(ruleIds(result)).not.toContain('no-unused-vars')
    expect(ruleIds(result)).not.toContain('@typescript-eslint/no-unused-vars')
  })

  it('supports arrowParens and braceStyle stylistic options', async () => {
    const result = await lint(
      [
        'export const addOne = x => x + 1',
        'export const fn = (x) => {',
        '  if (x > 0) {',
        '    return 1',
        '  }',
        '  else {',
        '    return 0',
        '  }',
        '}',
        '',
      ].join('\n'),
      'src/style-opts.ts',
      {
        stylistic: {
          arrowParens: 'as-needed',
          braceStyle: 'stroustrup',
        },
      },
    )

    expect(ruleIds(result)).not.toContain('@stylistic/arrow-parens')
    expect(ruleIds(result)).not.toContain('@stylistic/brace-style')
  })

  it('lints JS test files without crashing and provides Jest/Vitest globals', async () => {
    const result = await lint(
      [
        'describe(\'math\', () => {',
        '  it(\'adds\', () => {',
        '    expect(1 + 1).toBe(2)',
        '  })',
        '})',
        '',
      ].join('\n'),
      'a.test.js',
    )

    expect(result.errorCount).toBe(0)
    expect(ruleIds(result)).not.toContain('no-undef')
  })

  it('disables unsafe member/call/argument and require-await in TS test files even with typeAware', async () => {
    const result = await lint(
      [
        'export async function runTest(x: any): Promise<void> {',
        '  x.foo()',
        '  const fn = (a: string) => a',
        '  fn(x)',
        '}',
        '',
      ].join('\n'),
      'test/some.test.ts',
    )

    const ids = ruleIds(result)
    expect(ids).not.toContain('@typescript-eslint/no-unsafe-member-access')
    expect(ids).not.toContain('@typescript-eslint/no-unsafe-call')
    expect(ids).not.toContain('@typescript-eslint/no-unsafe-argument')
    expect(ids).not.toContain('@typescript-eslint/require-await')
  })
})
