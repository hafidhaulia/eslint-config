// @path src/server/routes/reports.ts
// @why A user supplied file name is joined into a path, allowing traversal outside the folder.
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

  const filePath = path.join(REPORTS_DIR, name) // BAD
  const contents = await readFile(filePath, 'utf8')

  res.type('text/csv').send(contents)
})
