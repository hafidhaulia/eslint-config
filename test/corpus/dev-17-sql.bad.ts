// @path src/lib/db.ts
// @why SQL injection
declare const db: { query: (sql: string) => Promise<unknown> }

export const find = (id: string): Promise<unknown> => db.query(`SELECT * FROM users WHERE id = '${id}'`) // BAD
