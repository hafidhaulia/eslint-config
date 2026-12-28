// @path src/lib/db.ts
// @why Keeps one database client across hot reloads in development and queries with a tagged template.
interface UserRow {
  email: string
  id: string
}

declare class PrismaClient {
  constructor(options?: { log?: ('error' | 'query' | 'warn')[] })
  $queryRaw<T>(query: TemplateStringsArray, ...values: unknown[]): Promise<T>
}

declare global {
  var prismaGlobal: PrismaClient | undefined
}

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
  })
}

export const prisma = globalThis.prismaGlobal ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalThis.prismaGlobal = prisma
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const rows = await prisma.$queryRaw<UserRow[]>`
    SELECT id, email FROM users WHERE lower(email) = lower(${email}) LIMIT 1
  `

  return rows[0] ?? null
}
