// @path src/lib/weather.test.ts
// @why Stubs global fetch, awaits the rejects assertion and restores the stub.
import { afterEach, describe, expect, it, vi } from 'vitest'

async function getTemperature(city: string): Promise<number> {
  const response = await fetch(`https://weather.example.com/${encodeURIComponent(city)}`)
  if (!response.ok) {
    throw new Error(`Weather request failed: ${response.status}`)
  }
  const body: unknown = await response.json()
  if (typeof body !== 'object' || body === null || !('celsius' in body) || typeof body.celsius !== 'number') {
    throw new TypeError('Unexpected weather response')
  }
  return body.celsius
}

describe('getTemperature', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns the temperature', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ celsius: 21 }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(getTemperature('São Paulo')).resolves.toBe(21)
    expect(fetchMock).toHaveBeenCalledWith('https://weather.example.com/S%C3%A3o%20Paulo')
  })

  it('throws when the service is down', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503 })))

    await expect(getTemperature('Oslo')).rejects.toThrow('Weather request failed: 503')
  })
})
