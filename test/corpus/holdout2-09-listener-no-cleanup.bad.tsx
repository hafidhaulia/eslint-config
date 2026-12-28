// @path src/components/layout/command-menu.tsx
// @why The keydown listener is never removed, so each mount adds another one and the menu toggles twice.
'use client'

import { useEffect, useState } from 'react'

type CommandMenuProps = { commands: { id: string, label: string, href: string }[] }

export function CommandMenu({ commands }: CommandMenuProps) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen(current => !current)
      }
    }

    document.addEventListener('keydown', handleKeyDown) // BAD
  }, [])

  if (!open) {
    return null
  }

  return (
    <nav aria-label="Commands">
      <ul>
        {commands.map(command => (
          <li key={command.id}>
            <a href={command.href}>{command.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
