// @path src/components/theme-toggle.tsx
// @why localStorage is used only in an event handler, which never runs on the server. Looks like storage access in render.
'use client'

import { useState } from 'react'

type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  localStorage.setItem(STORAGE_KEY, theme)
}

export function ThemeToggle({ initialTheme }: { initialTheme: Theme }) {
  const [theme, setTheme] = useState(initialTheme)

  function handleClick() {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    applyTheme(next)
  }

  return (
    <button type="button" aria-pressed={theme === 'dark'} onClick={handleClick}>
      Dark theme
    </button>
  )
}
