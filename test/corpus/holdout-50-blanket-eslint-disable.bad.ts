// @path src/lib/format/format-address.ts
// @why A blanket disable turns off every lint rule for the whole file, so later mistakes go unseen.
// BAD-NEXT
/* eslint-disable */
interface Address {
  city: string
  postalCode: string
  street: string
}

export function formatAddress(address: Address): string {
  return [address.street, `${address.postalCode} ${address.city}`].join('\n')
}
