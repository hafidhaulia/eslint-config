// @path src/lib/env.ts
// @why Environment variables are validated once, and a bad configuration stops the server early.
import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.url(),
  SESSION_SECRET: z.string().min(32),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  NEXT_PUBLIC_APP_URL: z.url(),
})

export type Env = z.infer<typeof envSchema>

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env)

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`)
  }

  return result.data
}

export const env = loadEnv()

export const isProduction = env.NODE_ENV === 'production'
