// @path src/lib/api-client.ts
// @why The URL is a relative path with an encoded id, so it cannot point to another host.
import { z } from 'zod'

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
  })

  if (!response.ok) {
    throw new ApiError(response.status, `Request to ${path} failed with status ${response.status}`)
  }

  return schema.parse(await response.json())
}

const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  completed: z.boolean(),
})

export type Task = z.infer<typeof taskSchema>

export const tasksApi = {
  list: () => request('/tasks', z.array(taskSchema)),
  get: (id: string) => request(`/tasks/${encodeURIComponent(id)}`, taskSchema),
  create: (title: string) =>
    request('/tasks', taskSchema, { method: 'POST', body: JSON.stringify({ title }) }),
}
