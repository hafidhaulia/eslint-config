// @path src/components/layout/sidebar.tsx
// @why Client components also render on the server, where localStorage does not exist, so the page crashes.
'use client'

import Link from 'next/link'
import { useState } from 'react'

const STORAGE_KEY = 'sidebar-collapsed'

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/orders', label: 'Orders' },
  { href: '/settings', label: 'Settings' },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true') // BAD

  function toggle() {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem(STORAGE_KEY, String(next))
  }

  return (
    <aside data-collapsed={collapsed}>
      <button type="button" onClick={toggle} aria-expanded={!collapsed}>
        Toggle sidebar
      </button>
      <nav>
        {links.map(link => (
          <Link key={link.href} href={link.href}>{link.label}</Link>
        ))}
      </nav>
    </aside>
  )
}
