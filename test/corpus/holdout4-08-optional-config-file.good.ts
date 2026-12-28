// @path scripts/lib/read-config.ts
// @why Only a missing file gives the defaults, and all other errors are thrown again. Looks like a swallowed error.
import { readFile } from 'node:fs/promises'
import { z } from 'zod'

const configSchema = z.object({
  outDir: z.string().default('dist'),
  locale: z.string().default('en'),
  retries: z.number().int().min(0).default(2),
})

export type CliConfig = z.infer<typeof configSchema>

function isMissingFile(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT'
}

export async function readConfig(path: string): Promise<CliConfig> {
  let text: string

  try {
    text = await readFile(path, 'utf8')
  }
  catch (error) {
    if (isMissingFile(error)) {
      return configSchema.parse({})
    }
    throw error
  }

  return configSchema.parse(JSON.parse(text))
}
