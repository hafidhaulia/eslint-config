// @path src/hooks/use-invoices.ts
// @why The query key omits status, so different filters share one cache entry.
'use client'

import { useQuery } from '@tanstack/react-query'

type Invoice = {
  id: string
  total: number
}

async function getInvoices(accountId: string, status: string) {
  const res = await fetch(
    `/api/accounts/${accountId}/invoices?status=${encodeURIComponent(status)}`,
  )
  if (!res.ok) {
    throw new Error('Failed to load invoices')
  }
  return (await res.json()) as Invoice[]
}

export function useInvoices(accountId: string, status: 'open' | 'paid') {
  return useQuery({
    queryKey: ['invoices', accountId], // BAD
    queryFn: () => getInvoices(accountId, status),
  })
}
