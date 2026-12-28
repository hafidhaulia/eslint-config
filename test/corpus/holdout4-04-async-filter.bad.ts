// @path src/server/files/list-visible-files.ts
// @why An async filter callback always returns a truthy promise, so every file is listed, also those the user may not read.
interface StoredFile {
  id: string
  name: string
  folderId: string
  sizeBytes: number
}

interface FileStore {
  listFolder(folderId: string): Promise<StoredFile[]>
}

interface AccessControl {
  canRead(userId: string, fileId: string): Promise<boolean>
}

export const createFileLister = (store: FileStore, access: AccessControl) => {
  const listVisibleFiles = async (userId: string, folderId: string) => {
    const files = await store.listFolder(folderId)

    const visible = files.filter(async file => access.canRead(userId, file.id)) // BAD

    return visible
      .map(file => ({ id: file.id, name: file.name, sizeBytes: file.sizeBytes }))
      .toSorted((a, b) => a.name.localeCompare(b.name))
  }

  return { listVisibleFiles }
}
