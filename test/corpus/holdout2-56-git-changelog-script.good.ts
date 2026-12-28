// @path scripts/changelog.ts
// @why execFile gets an argument list and no shell, and the tag is checked first.
import { execFile } from 'node:child_process'
import process from 'node:process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

const TAG_PATTERN = /^v\d+\.\d+\.\d+$/

async function getCommitsSince(tag: string): Promise<string[]> {
  const { stdout } = await execFileAsync('git', ['log', `${tag}..HEAD`, '--pretty=format:%s'])
  return stdout.split('\n').filter(line => line !== '')
}

function groupByType(subjects: string[]): Map<string, string[]> {
  const groups = new Map<string, string[]>()

  for (const subject of subjects) {
    const [type = 'other', ...rest] = subject.split(': ')
    const group = groups.get(type) ?? []
    group.push(rest.length > 0 ? rest.join(': ') : subject)
    groups.set(type, group)
  }

  return groups
}

const [sinceTag] = process.argv.slice(2)
if (sinceTag === undefined || !TAG_PATTERN.test(sinceTag)) {
  throw new Error('Usage: changelog.ts <tag>, for example v1.2.0')
}

const changelog = groupByType(await getCommitsSince(sinceTag))
for (const [type, subjects] of changelog) {
  console.log(`\n### ${type}`)
  for (const subject of subjects) {
    console.log(`- ${subject}`)
  }
}
