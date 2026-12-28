// @path src/app/dashboard/exports/page.tsx
// @why The page uses useState and click handlers without the 'use client' directive.
import { useState } from 'react'

const formats = ['csv', 'xlsx'] as const

type Format = (typeof formats)[number]

export default function ExportsPage() {
  const [format, setFormat] = useState<Format>('csv') // BAD

  return (
    <main>
      <h1>Exports</h1>
      <fieldset>
        <legend>Format</legend>
        {formats.map(option => (
          <label key={option}>
            <input
              type="radio"
              name="format"
              checked={format === option}
              onChange={() => setFormat(option)}
            />
            {option}
          </label>
        ))}
      </fieldset>
      <a href={`/api/exports?format=${format}`}>Download</a>
    </main>
  )
}
