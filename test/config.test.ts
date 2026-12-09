import { type ESLint, ESLint as ESLintClass } from 'eslint'
import { describe, expect, it } from 'vitest'

import hafidh, { type OptionsConfig } from '../src'

async function lint(
  code: string,
  filePath: string,
  options: OptionsConfig = {},
): Promise<ESLint.LintResult> {
  const eslint = new ESLintClass({
    overrideConfigFile: true,
    overrideConfig: await hafidh({
      gitignore: false,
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

describe('hafidh', () => {
  it('enforces the stylistic defaults', async () => {
    const result = await lint('const answer = "42";\n', 'src/answer.ts')

    expect(ruleIds(result)).toContain('@stylistic/quotes')
    expect(ruleIds(result)).toContain('@stylistic/semi')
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
      overrideConfig: await hafidh({ gitignore: false }),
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
})
