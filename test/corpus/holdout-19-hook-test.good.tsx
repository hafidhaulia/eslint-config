// @path src/hooks/use-user.test.tsx
// @why Tests a query hook with a fresh client per test and waits for the result.
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

const userSchema = z.object({ id: z.string(), name: z.string() })

type User = z.infer<typeof userSchema>

async function fetchUser(id: string): Promise<User> {
  const response = await fetch(`/api/users/${encodeURIComponent(id)}`)
  if (!response.ok) {
    throw new Error('Could not load the user')
  }
  return userSchema.parse(await response.json())
}

function useUser(id: string) {
  return useQuery({ queryFn: () => fetchUser(id), queryKey: ['users', id] })
}

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

describe('useUser', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns the user', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(Response.json({ id: '1', name: 'Ada' })))
    const { result } = renderHook(() => useUser('1'), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toEqual({ id: '1', name: 'Ada' })
  })

  it('exposes the error', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new Error('offline')))
    const { result } = renderHook(() => useUser('1'), { wrapper: createWrapper() })

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(result.current.error?.message).toBe('offline')
  })
})
