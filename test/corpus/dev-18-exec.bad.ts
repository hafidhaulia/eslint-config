// @path src/lib/run.ts
// @why Shell injection
import { exec } from 'node:child_process'

export function convert(name: string): void {
  exec(`convert ${name} out.png`) // BAD
}
