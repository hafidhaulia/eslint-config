// @path src/lib/invoices/parse-references.ts
// @why A global regex is consumed with matchAll and the flag accumulates with || as intended.
export type Reference = {
  year: number
  sequence: number
}

const PATTERN = /INV-(\d{4})-(\d+)/g

export function parseReferences(text: string) {
  const references: Reference[] = []
  let hasDuplicate = false
  const seen = new Set<string>()

  for (const match of text.matchAll(PATTERN)) {
    hasDuplicate = hasDuplicate || seen.has(match[0])
    seen.add(match[0])
    references.push({
      year: Number(match[1]),
      sequence: Number(match[2]),
    })
  }

  return { references, hasDuplicate }
}
