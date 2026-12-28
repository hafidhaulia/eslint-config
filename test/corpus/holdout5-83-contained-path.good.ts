// @path src/server/routes/reports.ts
// @why The resolved path is checked to stay inside the reports folder.
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import express from 'express'

const REPORTS_DIR = '/var/app/reports'

export const reportsRouter = express.Router()

reportsRouter.get('/reports', async (req, res) => {
  const name = req.query.name
  if (typeof name !== 'string') {
    res.status(400).json({ error: 'name is required' })
    return
  }

  const filePath = path.resolve(REPORTS_DIR, name)
  if (!filePath.startsWith(`${REPORTS_DIR}${path.sep}`)) {
    res.status(400).json({ error: 'Invalid name' })
    return
  }

  const contents = await readFile(filePath, 'utf8')

  res.type('text/csv').send(contents)
})
