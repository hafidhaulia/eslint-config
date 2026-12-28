// @path src/server/app.ts
// @why Express finds an error handler by its four parameters, so the unused one must stay.
import type { NextFunction, Request, Response } from 'express'
import express from 'express'

declare const logger: { error: (message: string, context: Record<string, unknown>) => void }

export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
    this.name = 'HttpError'
  }
}

function notFoundHandler(request: Request, _response: Response, next: NextFunction) {
  next(new HttpError(404, `No route for ${request.method} ${request.path}`))
}

function errorHandler(error: unknown, request: Request, response: Response, _next: NextFunction) {
  if (error instanceof HttpError) {
    response.status(error.status).json({ error: error.message })
    return
  }

  logger.error('Unhandled request error', { path: request.path, error })
  response.status(500).json({ error: 'Internal server error' })
}

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.use(express.json({ limit: '100kb' }))

  app.get('/health', (_request, response) => {
    response.json({ status: 'ok' })
  })

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
