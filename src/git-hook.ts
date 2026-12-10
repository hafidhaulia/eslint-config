import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

export interface OptionsGitHook {
  /**
   * Run ESLint with `--fix` and re-stage the fixed files.
   * Avoid enabling this when you commit partial hunks.
   *
   * @default false
   */
  fix?: boolean
  /**
   * Fail the commit when the number of warnings exceeds this value.
   * Set to `-1` to allow warnings.
   *
   * @default 0
   */
  maxWarnings?: number
}

export interface GitHookInstallOptions extends OptionsGitHook {
  cwd?: string
}

const MARKER = '# halint pre-commit hook'

let warnedAboutForeignHook = false

function git(args: string[], cwd: string): string {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim()
}

function createHookScript(options: OptionsGitHook): string {
  const eslintArgs = ['--no-warn-ignored']
  const maxWarnings = options.maxWarnings ?? 0

  if (maxWarnings >= 0) {
    eslintArgs.push(`--max-warnings=${maxWarnings}`)
  }

  if (options.fix) {
    eslintArgs.push('--fix')
  }

  const restage = options.fix
    ? 'xargs -0 git add -- < "$FILES"\n'
    : ''

  return `#!/bin/sh
${MARKER}
# Installed by @hafidh/eslint. Remove this file or disable \`gitHook\` to opt out.
ROOT=$(git rev-parse --show-toplevel) || exit 1
cd "$ROOT" || exit 1

FILES=$(mktemp "\${TMPDIR:-/tmp}/halint.XXXXXX") || exit 1
trap 'rm -f "$FILES"' EXIT

if ! git diff --cached --name-only --diff-filter=ACMR -z -- \\
  '*.js' '*.jsx' '*.mjs' '*.cjs' \\
  '*.ts' '*.tsx' '*.mts' '*.cts' \\
  '*.vue' '*.json' '*.jsonc' '*.json5' \\
  '*.yml' '*.yaml' '*.md' '*.css' '*.html' > "$FILES"; then
  exit 1
fi

if [ ! -s "$FILES" ]; then
  exit 0
fi

ESLINT="$ROOT/node_modules/.bin/eslint"
if [ ! -f "$ESLINT" ]; then
  echo "[halint] ESLint not found at $ESLINT" >&2
  echo "[halint] Run your package manager install first." >&2
  exit 1
fi

xargs -0 "$ESLINT" ${eslintArgs.join(' ')} -- < "$FILES"
STATUS=$?
${restage}exit $STATUS
`
}

export function installGitHook(options: GitHookInstallOptions = {}): void {
  if (process.env.CI || process.env.HALINT_SKIP_GIT_HOOKS) {
    return
  }

  const cwd = options.cwd ?? process.cwd()

  let root: string
  let hooksPath: string

  try {
    root = git(['rev-parse', '--show-toplevel'], cwd)
    hooksPath = git(['rev-parse', '--git-path', 'hooks'], root)
  } catch {
    return
  }

  if (!root || !hooksPath) {
    return
  }

  const hooksDir = path.resolve(root, hooksPath)
  const hookPath = path.join(hooksDir, 'pre-commit')
  const script = createHookScript(options)

  let current = ''

  try {
    current = fs.readFileSync(hookPath, 'utf8')
  } catch {
    // No existing hook.
  }

  const managedByHalint = current.includes(MARKER)

  if (current.trim() && !managedByHalint) {
    if (!warnedAboutForeignHook) {
      warnedAboutForeignHook = true
      console.warn(
        `[halint] A pre-commit hook already exists at ${path.relative(root, hookPath)}. `
        + 'Halint will not overwrite it. Remove it or run ESLint manually from your hook.',
      )
    }
    return
  }

  if (current === script) {
    return
  }

  fs.mkdirSync(hooksDir, { recursive: true })
  fs.writeFileSync(hookPath, script, { mode: 0o755 })

  try {
    fs.chmodSync(hookPath, 0o755)
  } catch {
    // chmod is not supported on every platform; Git for Windows still runs hooks.
  }

  console.info(
    `[halint] ${current ? 'Updated' : 'Installed'} pre-commit hook at ${path.relative(root, hookPath)}.`,
  )
}
