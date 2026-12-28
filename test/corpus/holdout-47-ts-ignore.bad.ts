// @path src/lib/shipping/quote.ts
// @why The comment hides a real type error: the weight is a string but the function needs a number.
interface Parcel {
  destination: string
  weight: string
}

declare function calculateRate(weightInGrams: number, destination: string): number

export function quoteParcel(parcel: Parcel): number {
  // @ts-ignore // BAD
  return calculateRate(parcel.weight, parcel.destination)
}
