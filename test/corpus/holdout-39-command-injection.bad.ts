// @path src/lib/media/create-thumbnail.ts
// @why The file name is put into a shell command, so a name with shell characters runs any command.
import { exec } from 'node:child_process'
import { promisify } from 'node:util'

const execAsync = promisify(exec)

export async function createThumbnail(sourceFile: string, targetFile: string): Promise<void> {
  await execAsync(`convert ${sourceFile} -resize 200x200 ${targetFile}`) // BAD
}
