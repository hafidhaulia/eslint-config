// @path src/lib/api/products-client.ts
// @why The client checks the status and validates the body before it returns typed data.
import { z } from 'zod'

const productSchema = z.object({
  id: z.string(),
  title: z.string(),
  priceCents: z.number().int().nonnegative(),
  tags: z.array(z.string()).default([]),
})

const productPageSchema = z.object({
  items: z.array(productSchema),
  nextCursor: z.string().nullable(),
})

export type Product = z.infer<typeof productSchema>
export type ProductPage = z.infer<typeof productPageSchema>

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function fetchProducts(
  baseUrl: string,
  options: { cursor?: string, signal?: AbortSignal } = {},
): Promise<ProductPage> {
  const url = new URL('/v1/products', baseUrl)
  if (options.cursor !== undefined) {
    url.searchParams.set('cursor', options.cursor)
  }

  const response = await fetch(url, {
    headers: { accept: 'application/json' },
    signal: options.signal,
  })
  if (!response.ok) {
    throw new ApiError(response.status, `Product request failed with status ${response.status}`)
  }

  return productPageSchema.parse(await response.json())
}
