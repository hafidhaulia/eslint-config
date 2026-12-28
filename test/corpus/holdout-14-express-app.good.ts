// @path src/server/app.ts
// @why Express 5 forwards rejected async handlers, and the error handler needs all four parameters.
import type { NextFunction, Request, Response } from 'express'
import express from 'express'

interface Book {
  id: string
  title: string
}

declare const books: { findById: (id: string) => Promise<Book | null> }

class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
    this.name = 'HttpError'
  }
}

export const app = express()

app.disable('x-powered-by')
app.use(express.json({ limit: '100kb' }))

app.get('/books/:id', async (req, res) => {
  const book = await books.findById(req.params.id)
  if (!book) {
    throw new HttpError(404, 'Book not found')
  }
  res.json(book)
})

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    next(err)
    return
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message })
    return
  }
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})
