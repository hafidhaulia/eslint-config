// @path src/lib/env.ts
// @why Validates the environment once at startup and stops with a readable message.
import { z } from 'zod'

const envSchema = z
  .object({
    DATABASE_URL: z.url(),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    REDIS_URL: z.url().optional(),
    SESSION_SECRET: z.string().min(32),
  })
  .refine(env => env.NODE_ENV !== 'production' || env.REDIS_URL !== undefined, {
    error: 'REDIS_URL is required in production',
    path: ['REDIS_URL'],
  })

export type Env = z.infer<typeof envSchema>

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env)
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`)
  }
  return Object.freeze(result.data)
}

export const env = loadEnv()

export const isProduction = env.NODE_ENV === 'production'
