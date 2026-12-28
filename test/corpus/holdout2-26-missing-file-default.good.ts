// @path scripts/lib/read-state.ts
// @why Only a missing file gives the default value. Every other error is thrown again.
import { readFile, writeFile } from 'node:fs/promises'
import { z } from 'zod'

const stateSchema = z.object({
  lastRunAt: z.iso.datetime().nullable(),
  processedIds: z.array(z.string()),
})

export type SyncState = z.infer<typeof stateSchema>

const EMPTY_STATE: SyncState = { lastRunAt: null, processedIds: [] }

function isMissingFileError(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT'
}

export async function readState(filePath: string): Promise<SyncState> {
  try {
    const contents = await readFile(filePath, 'utf8')
    return stateSchema.parse(JSON.parse(contents))
  }
  catch (error) {
    if (isMissingFileError(error)) {
      return EMPTY_STATE
    }
    throw error
  }
}

export async function writeState(filePath: string, state: SyncState): Promise<void> {
  await writeFile(filePath, `${JSON.stringify(state, null, 2)}\n`)
}
