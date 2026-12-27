import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { hasStrictNullChecks, typescript } from '../src/configs/typescript'

const tempDirs: string[] = []

function createTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'halint-tsconfig-'))
  tempDirs.push(dir)
  return dir
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()
    if (dir) {
      rmSync(dir, { recursive: true, force: true })
    }
  }
})

describe('hasStrictNullChecks', () => {
  it('handles comments and trailing commas', () => {
    const dir = createTempDir()
    writeFileSync(
      join(dir, 'tsconfig.json'),
      `{
        // line comment
        /* block comment */
        "compilerOptions": {
          "strict": true,
        },
      }`,
    )
    expect(hasStrictNullChecks(dir)).toBe(true)
  })

  it('handles paths globs containing /* without breaking', () => {
    const dir = createTempDir()
    writeFileSync(
      join(dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          strict: true,
          paths: {
            '@/*': ['./src/*'],
          },
        },
      }),
    )
    expect(hasStrictNullChecks(dir)).toBe(true)
  })

  it('resolves extends from base tsconfig', () => {
    const dir = createTempDir()
    writeFileSync(
      join(dir, 'tsconfig.base.json'),
      JSON.stringify({
        compilerOptions: {
          strict: true,
        },
      }),
    )
    writeFileSync(
      join(dir, 'tsconfig.json'),
      JSON.stringify({
        extends: './tsconfig.base.json',
      }),
    )
    expect(hasStrictNullChecks(dir)).toBe(true)
  })

  it('returns false when strict is unset or tsconfig is missing, leaving rules off', () => {
    const unsetDir = createTempDir()
    writeFileSync(
      join(unsetDir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
        },
      }),
    )
    expect(hasStrictNullChecks(unsetDir, '6.0')).toBe(true)
    expect(hasStrictNullChecks(unsetDir, '5.8')).toBe(false)

    const missingDir = createTempDir()
    expect(hasStrictNullChecks(missingDir)).toBe(false)

    const configs = typescript({ typeAware: true, tsconfigRootDir: missingDir })
    const typeAware = configs.find((c) => c.name === 'halint/typescript/type-aware')
    expect(typeAware?.rules?.['@typescript-eslint/no-unnecessary-condition']).toBeUndefined()
    expect(typeAware?.rules?.['@typescript-eslint/no-unnecessary-type-assertion']).toBeUndefined()
  })
})
