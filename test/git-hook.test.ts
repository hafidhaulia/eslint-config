import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { installGitHook } from '../src/git-hook'

const dirs: string[] = []

function createRepo(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'halint-hook-'))
  execFileSync('git', ['init'], { cwd: dir, stdio: 'ignore' })
  dirs.push(dir)
  return dir
}

function hookPath(dir: string): string {
  return path.join(dir, '.git', 'hooks', 'pre-commit')
}

beforeEach(() => {
  vi.stubEnv('CI', '')
  vi.stubEnv('HALINT_SKIP_GIT_HOOKS', '')
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()

  for (const dir of dirs) {
    fs.rmSync(dir, { recursive: true, force: true })
  }

  dirs.length = 0
})

describe('installGitHook', () => {
  it('installs a pre-commit hook for staged files', () => {
    const dir = createRepo()

    installGitHook({ cwd: dir })

    const script = fs.readFileSync(hookPath(dir), 'utf8')

    expect(script).toContain('# halint pre-commit hook')
    expect(script).toContain('git diff --cached')
    expect(script).toContain('--max-warnings=0')
    expect(script).not.toContain('--fix')
  })

  it('supports fix and maxWarnings options', () => {
    const dir = createRepo()

    installGitHook({ cwd: dir, fix: true, maxWarnings: -1 })

    const script = fs.readFileSync(hookPath(dir), 'utf8')

    expect(script).toContain('--fix')
    expect(script).toContain('xargs -0 git add')
    expect(script).not.toContain('--max-warnings')
  })

  it('does not overwrite an existing hook it does not own', () => {
    const dir = createRepo()
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    fs.mkdirSync(path.dirname(hookPath(dir)), { recursive: true })
    fs.writeFileSync(hookPath(dir), '#!/bin/sh\necho custom\n')

    installGitHook({ cwd: dir })

    expect(fs.readFileSync(hookPath(dir), 'utf8')).toBe('#!/bin/sh\necho custom\n')
  })

  it('skips installation in CI', () => {
    const dir = createRepo()
    vi.stubEnv('CI', 'true')

    installGitHook({ cwd: dir })

    expect(fs.existsSync(hookPath(dir))).toBe(false)
  })

  it('does nothing outside a git repository', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'halint-no-git-'))
    dirs.push(dir)

    installGitHook({ cwd: dir })

    expect(fs.existsSync(path.join(dir, '.git'))).toBe(false)
  })

  it('skips rewriting when hook matches and updates when options change', () => {
    const dir = createRepo()
    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true)

    installGitHook({ cwd: dir })
    const firstWriteCount = stderrSpy.mock.calls.length

    installGitHook({ cwd: dir })
    expect(stderrSpy.mock.calls).toHaveLength(firstWriteCount)

    installGitHook({ cwd: dir, fix: true })
    expect(stderrSpy.mock.calls.at(-1)?.[0]).toContain('Updated pre-commit hook')
    expect(fs.readFileSync(hookPath(dir), 'utf8')).toContain('--fix')
  })

  it('warns at most once for a foreign hook across repeated calls', () => {
    const dir = createRepo()
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    fs.mkdirSync(path.dirname(hookPath(dir)), { recursive: true })
    fs.writeFileSync(hookPath(dir), '#!/bin/sh\necho custom\n')

    installGitHook({ cwd: dir })
    installGitHook({ cwd: dir })

    expect(warnSpy.mock.calls.length).toBeLessThanOrEqual(1)
  })

  it('uses process.cwd() by default and ignores chmod failures', () => {
    const dir = createRepo()
    vi.spyOn(process, 'cwd').mockReturnValue(dir)
    vi.spyOn(fs, 'chmodSync').mockImplementation(() => {
      throw new Error('chmod unsupported')
    })

    installGitHook()

    expect(fs.readFileSync(hookPath(dir), 'utf8')).toContain('# halint pre-commit hook')
  })
})
