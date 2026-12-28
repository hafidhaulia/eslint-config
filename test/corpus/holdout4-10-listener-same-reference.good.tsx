// @path src/hooks/use-hotkey.tsx
// @why add and remove get the same function, so the cleanup works. Looks like the inline listener leak.
'use client'

import { useEffect } from 'react'

interface HotkeyOptions {
  key: string
  withMeta?: boolean
  onPress: () => void
}

export function useHotkey({ key, withMeta = false, onPress }: HotkeyOptions) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const metaMatches = !withMeta || event.metaKey || event.ctrlKey
      if (event.key === key && metaMatches) {
        event.preventDefault()
        onPress()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [key, withMeta, onPress])
}

export function SearchShortcutHint({ onOpen }: { onOpen: () => void }) {
  useHotkey({ key: 'k', withMeta: true, onPress: onOpen })

  return (
    <p>
      Press
      {' '}
      <kbd>Ctrl K</kbd>
      {' '}
      to search
    </p>
  )
}
