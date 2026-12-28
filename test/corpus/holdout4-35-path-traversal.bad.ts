// @path src/server/download-server.ts
// @why The name from the query is joined to the folder without a check, so ../ reads any file on the server.
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { NextFunction, Request, Response } from 'express'
import express from 'express'

const REPORT_DIR = path.resolve('storage/reports')

declare function requireSession(request: Request, response: Response, next: NextFunction): void

export const app = express()

app.use(requireSession)

app.get('/reports/download', async (request, response) => {
  const { name } = request.query
  if (typeof name !== 'string' || name === '') {
    response.status(400).json({ error: 'The name parameter is required' })
    return
  }

  const content = await readFile(path.join(REPORT_DIR, name)) // BAD
  response
    .status(200)
    .type('application/pdf')
    .attachment('report.pdf')
    .send(content)
})
