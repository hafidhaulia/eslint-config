// @path src/components/providers/currency-provider.tsx
// @why The context value is stable, and the hook throws a clear error without a provider.
'use client'

import type { ReactNode } from 'react'
import { createContext, use, useMemo, useState } from 'react'

type Currency = 'EUR' | 'USD' | 'GBP'

interface CurrencyContextValue {
  currency: Currency
  setCurrency: (currency: Currency) => void
  format: (cents: number) => string
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null)

interface CurrencyProviderProps {
  defaultCurrency: Currency
  children: ReactNode
}

export function CurrencyProvider({ defaultCurrency, children }: CurrencyProviderProps) {
  const [currency, setCurrency] = useState(defaultCurrency)

  const value = useMemo(() => {
    const formatter = new Intl.NumberFormat('en', { style: 'currency', currency })
    return {
      currency,
      setCurrency,
      format: (cents: number) => formatter.format(cents / 100),
    }
  }, [currency])

  return <CurrencyContext value={value}>{children}</CurrencyContext>
}

export function useCurrency() {
  const context = use(CurrencyContext)
  if (context === null) {
    throw new Error('useCurrency must be used inside CurrencyProvider')
  }
  return context
}
