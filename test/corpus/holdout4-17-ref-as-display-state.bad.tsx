// @path src/components/files/upload-queue.tsx
// @why The counter is a ref that is read during render, so the number on the screen does not change after an upload.
'use client'

import type { ChangeEvent } from 'react'
import { useRef, useState } from 'react'

declare function uploadFile(file: File): Promise<void>

export function UploadQueue() {
  const uploadedCount = useRef(0)
  const [error, setError] = useState<string | null>(null)

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    for (const file of files) {
      try {
        await uploadFile(file)
        uploadedCount.current += 1
      }
      catch {
        setError(`Upload of ${file.name} failed`)
      }
    }
  }

  return (
    <section>
      <label>
        Files
        <input type="file" multiple onChange={event => void handleFiles(event)} />
      </label>
      <p>{`${uploadedCount.current} files uploaded`}</p> {/* BAD */}
      {error !== null && <p role="alert">{error}</p>}
    </section>
  )
}
