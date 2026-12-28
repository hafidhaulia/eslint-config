// @path src/components/support/translate-box.tsx
// @why A server secret is read in a client component: it is undefined there, and the usual fix leaks it.
'use client'

import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { z } from 'zod'

const responseSchema = z.object({ translation: z.string() })

async function translate(text: string): Promise<string> {
  const response = await fetch('https://api.translate.example.com/v1/translate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.TRANSLATE_API_SECRET}`, // BAD
    },
    body: JSON.stringify({ text, target: 'en' }),
  })

  if (!response.ok) {
    throw new Error(`Translation failed with status ${response.status}`)
  }

  return responseSchema.parse(await response.json()).translation
}

export function TranslateBox() {
  const [text, setText] = useState('')
  const mutation = useMutation({ mutationFn: translate })

  return (
    <div>
      <textarea
        aria-label="Text to translate"
        value={text}
        onChange={(event) => {
          setText(event.target.value)
        }}
      />
      <button
        type="button"
        disabled={mutation.isPending}
        onClick={() => {
          mutation.mutate(text)
        }}
      >
        Translate
      </button>
      {mutation.isError && <p role="alert">Translation failed.</p>}
      {mutation.data !== undefined && <p>{mutation.data}</p>}
    </div>
  )
}
