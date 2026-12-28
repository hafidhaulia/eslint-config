// @path scripts/changelog.ts
// @why execFile gets an argument array and starts no shell. Looks like shell injection.
import { execFile } from 'node:child_process'
import process from 'node:process'
import { parseArgs, promisify } from 'node:util'

const execFileAsync = promisify(execFile)

async function readCommits(from: string, to: string): Promise<string[]> {
  const { stdout } = await execFileAsync('git', [
    'log',
    '--no-merges',
    '--format=%s',
    '--end-of-options',
    `${from}..${to}`,
  ])
  return stdout.split('\n').filter(line => line !== '')
}

async function main() {
  const { values } = parseArgs({
    options: {
      from: { type: 'string' },
      to: { type: 'string', default: 'HEAD' },
    },
  })

  if (values.from === undefined) {
    throw new Error('Use --from <tag> to set the first commit')
  }

  const commits = await readCommits(values.from, values.to)
  process.stdout.write(`${commits.map(subject => `- ${subject}`).join('\n')}\n`)
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
