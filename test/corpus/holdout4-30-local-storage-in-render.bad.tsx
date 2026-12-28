// @path src/app/dashboard/_components/sidebar.tsx
// @why Client components also render on the server, where localStorage does not exist, so the page crashes.
'use client'

import Link from 'next/link'
import { useState } from 'react'

const STORAGE_KEY = 'sidebar-collapsed'

const links = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/dashboard/orders', label: 'Orders' },
  { href: '/dashboard/customers', label: 'Customers' },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true') // BAD

  function toggle() {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem(STORAGE_KEY, String(next))
  }

  return (
    <nav aria-label="Dashboard" data-collapsed={collapsed}>
      <button type="button" aria-expanded={!collapsed} onClick={toggle}>Menu</button>
      <ul hidden={collapsed}>
        {links.map(link => (
          <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
        ))}
      </ul>
    </nav>
  )
}
