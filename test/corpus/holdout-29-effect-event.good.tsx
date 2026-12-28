// @path src/components/live-room.tsx
// @why useEffectEvent reads the latest callback without making it an effect dependency.
'use client'

import { useEffect, useEffectEvent, useState } from 'react'

interface LiveRoomProps {
  onMessage: (text: string) => void
  roomId: string
}

type Status = 'closed' | 'connecting' | 'open'

export function LiveRoom({ onMessage, roomId }: LiveRoomProps) {
  const [status, setStatus] = useState<Status>('connecting')

  const handleMessage = useEffectEvent((event: MessageEvent) => {
    if (typeof event.data === 'string') {
      onMessage(event.data)
    }
  })

  useEffect(() => {
    const source = new EventSource(`/api/rooms/${encodeURIComponent(roomId)}/events`)
    source.addEventListener('open', () => setStatus('open'))
    source.addEventListener('error', () => {
      setStatus(source.readyState === EventSource.CLOSED ? 'closed' : 'connecting')
    })
    source.addEventListener('message', event => handleMessage(event))

    return () => {
      source.close()
    }
  }, [roomId])

  return <p aria-live="polite">{`Room ${roomId}: ${status}`}</p>
}
