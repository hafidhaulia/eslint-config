// @path src/server/routes/tasks.ts
// @why An Express router with a generic Zod validation middleware and a typed locals object.
import type { RequestHandler } from 'express'
import { Router } from 'express'
import { z } from 'zod'

const createTaskSchema = z.object({
  dueAt: z.iso.datetime().optional(),
  title: z.string().trim().min(1).max(200),
})

type CreateTask = z.infer<typeof createTaskSchema>

interface Task extends CreateTask {
  id: string
}

declare const tasks: {
  create: (input: CreateTask) => Promise<Task>
  remove: (id: string) => Promise<boolean>
}

function validateBody<T extends z.ZodType>(
  schema: T,
): RequestHandler<Record<string, string>, unknown, unknown, unknown, { body: z.infer<T> }> {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      res.status(400).json({ issues: result.error.issues })
      return
    }
    res.locals.body = result.data
    next()
  }
}

export const tasksRouter = Router()

tasksRouter.post('/', validateBody(createTaskSchema), async (_req, res) => {
  const task = await tasks.create(res.locals.body)
  res.status(201).location(`/tasks/${task.id}`).json(task)
})

tasksRouter.delete('/:id', async (req, res) => {
  const removed = await tasks.remove(req.params.id)
  res.sendStatus(removed ? 204 : 404)
})
