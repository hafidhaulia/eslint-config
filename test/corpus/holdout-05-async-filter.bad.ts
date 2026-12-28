// @path src/lib/documents/visible-documents.ts
// @why An async predicate returns a promise, which is always truthy, so every document passes the permission filter.
interface TeamDocument {
  id: string
  title: string
}

declare function canRead(userId: string, documentId: string): Promise<boolean>
declare function findDocuments(teamId: string): Promise<TeamDocument[]>

export async function visibleDocuments(userId: string, teamId: string): Promise<TeamDocument[]> {
  const documents = await findDocuments(teamId)

  return documents.filter(async document => await canRead(userId, document.id)) // BAD
}
