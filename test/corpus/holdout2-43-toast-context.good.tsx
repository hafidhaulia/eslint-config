// @path src/components/providers/toast-provider.tsx
// @why A context with a stable value and a hook that fails when the provider is missing.
'use client'

import type { ReactNode } from 'react'
import { createContext, use, useCallback, useMemo, useState } from 'react'

type Toast = { id: string, message: string }
type ToastContextValue = { showToast: (message: string) => void }

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast(): ToastContextValue {
  const context = use(ToastContext)
  if (context === null) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = useCallback((message: string) => {
    setToasts(current => [...current, { id: crypto.randomUUID(), message }])
  }, [])

  const dismiss = (id: string) => {
    setToasts(current => current.filter(toast => toast.id !== id))
  }

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext value={value}>
      {children}
      <div role="status" aria-live="polite">
        {toasts.map(toast => (
          <p key={toast.id}>
            {toast.message}
            <button type="button" onClick={() => dismiss(toast.id)}>Dismiss</button>
          </p>
        ))}
      </div>
    </ToastContext>
  )
}
