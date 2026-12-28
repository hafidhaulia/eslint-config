// @path src/components/flag-toggle.tsx
// @why The mutation returns the invalidation promise and uses mutate, which handles errors itself.
'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'

interface Props {
  flagKey: string
  enabled: boolean
}

async function setFlag(flagKey: string, enabled: boolean): Promise<void> {
  const response = await fetch(`/api/flags/${encodeURIComponent(flagKey)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled }),
  })
  if (!response.ok) {
    throw new Error('Could not update the flag')
  }
}

export function FlagToggle({ flagKey, enabled }: Props) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (next: boolean) => setFlag(flagKey, next),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['flags'] }),
  })

  return (
    <label>
      <input
        type="checkbox"
        checked={enabled}
        disabled={mutation.isPending}
        onChange={event => mutation.mutate(event.target.checked)}
      />
      {flagKey}
      {mutation.isError && <span role="alert">{mutation.error.message}</span>}
    </label>
  )
}
