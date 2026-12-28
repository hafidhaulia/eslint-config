// @path src/hooks/use-job-progress.tsx
// @why The interval is never cleared, so each new job id adds a poller that runs after unmount.
'use client'

import { useEffect, useState } from 'react'

interface JobProgress {
  percent: number
  state: 'running' | 'finished' | 'failed'
}

declare function readProgress(jobId: string): Promise<JobProgress>
declare function reportError(error: unknown): void

export function useJobProgress(jobId: string) {
  const [progress, setProgress] = useState<JobProgress | null>(null)

  useEffect(() => {
    const poll = () => {
      readProgress(jobId).then(setProgress).catch(reportError)
    }

    setInterval(poll, 2000) // BAD
  }, [jobId])

  return progress
}

export function JobProgressBar({ jobId }: { jobId: string }) {
  const progress = useJobProgress(jobId)

  if (!progress) {
    return <p>Waiting for the job to start</p>
  }

  return <progress aria-label="Job progress" max={100} value={progress.percent} />
}
