// @path src/app/layout.tsx
// @why A root layout with metadata, viewport and a font, all exported next to the component.
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Inter } from 'next/font/google'
import Link from 'next/link'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  description: 'Plan and track the work of your team',
  metadataBase: new URL('https://tracker.example.com'),
  title: {
    default: 'Tracker',
    template: '%s | Tracker',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { color: '#ffffff', media: '(prefers-color-scheme: light)' },
    { color: '#0a0a0a', media: '(prefers-color-scheme: dark)' },
  ],
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        <header>
          <nav aria-label="Main">
            <Link href="/">Home</Link>
            <Link href="/projects">Projects</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  )
}
