// @path scripts/export-invoices.ts
// @why forEach ignores the promises, so the CLI prints success before any file is written and write errors are lost.
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

interface Invoice {
  id: string
  customer: string
  totalCents: number
}

declare function loadInvoices(month: string): Promise<Invoice[]>

function toCsv(invoice: Invoice) {
  return `id,customer,total_cents\n${invoice.id},${invoice.customer},${invoice.totalCents}\n`
}

export async function exportInvoices(month: string, outDir: string) {
  const invoices = await loadInvoices(month)
  await mkdir(outDir, { recursive: true })

  invoices.forEach(async (invoice) => { // BAD
    await writeFile(join(outDir, `${invoice.id}.csv`), toCsv(invoice), 'utf8')
  })

  process.stdout.write(`Exported ${invoices.length} invoices to ${outDir}\n`)
}
