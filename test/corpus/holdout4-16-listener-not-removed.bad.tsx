// @path src/components/files/preview-dialog.tsx
// @why removeEventListener gets a new function, so the first listener stays and old handlers pile up.
'use client'

import type { ReactNode } from 'react'
import { useEffect } from 'react'

interface PreviewDialogProps {
  title: string
  onClose: () => void
  onNext: () => void
  children: ReactNode
}

export function PreviewDialog({ title, onClose, onNext, children }: PreviewDialogProps) {
  useEffect(() => {
    const handleKey = (key: string) => {
      if (key === 'Escape') {
        onClose()
      }
      if (key === 'ArrowRight') {
        onNext()
      }
    }

    window.addEventListener('keydown', event => handleKey(event.key))
    return () => {
      window.removeEventListener('keydown', event => handleKey(event.key)) // BAD
    }
  }, [onClose, onNext])

  return (
    <div role="dialog" aria-modal="true" aria-label={title}>
      <h2>{title}</h2>
      {children}
      <button type="button" onClick={onClose}>Close</button>
    </div>
  )
}
