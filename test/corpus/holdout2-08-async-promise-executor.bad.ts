// @path src/lib/reports/wait-for-report.ts
// @why A rejection inside the async executor never reaches the caller, so the promise hangs forever.
type ReportJob = { id: string, status: 'queued' | 'running' | 'done' | 'failed', downloadUrl: string | null }

declare const reportApi: { getJob: (jobId: string) => Promise<ReportJob> }

const POLL_INTERVAL_MS = 2_000

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export function waitForReport(jobId: string): Promise<string> {
  return new Promise(async (resolve, reject) => { // BAD
    let job = await reportApi.getJob(jobId)

    while (job.status === 'queued' || job.status === 'running') {
      await delay(POLL_INTERVAL_MS)
      job = await reportApi.getJob(jobId)
    }

    if (job.status === 'failed' || job.downloadUrl === null) {
      reject(new Error(`Report ${jobId} failed`))
      return
    }

    resolve(job.downloadUrl)
  })
}
