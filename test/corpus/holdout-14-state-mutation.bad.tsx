// @path src/components/tag-editor.tsx
// @why The state array is mutated and set to the same reference, so React skips the re-render.
'use client'

import { useState } from 'react'

export function TagEditor() {
  const [tags, setTags] = useState<string[]>([])
  const [draft, setDraft] = useState('')

  function addTag() {
    tags.push(draft) // BAD
    setTags(tags)
    setDraft('')
  }

  return (
    <div>
      <label htmlFor="tag">Tag</label>
      <input id="tag" value={draft} onChange={event => setDraft(event.target.value)} />
      <button type="button" onClick={addTag}>Add</button>
      <p>{tags.join(', ')}</p>
    </div>
  )
}
