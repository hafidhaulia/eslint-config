// @path src/lib/tls.ts
// @why TLS checks are off
import { Agent } from 'node:https'

export const agent = new Agent({ rejectUnauthorized: false }) // BAD
