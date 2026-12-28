// @path src/server/geo/geocoder.ts
// @why return await inside try is needed, because only then the catch can use the second provider. Looks redundant.
export interface Coordinates {
  latitude: number
  longitude: number
}

export interface GeocodingProvider {
  readonly name: string
  geocode(address: string): Promise<Coordinates>
}

interface Logger {
  warn(message: string, context: Record<string, unknown>): void
}

export class FallbackGeocoder implements GeocodingProvider {
  readonly name = 'fallback'

  constructor(
    private readonly primary: GeocodingProvider,
    private readonly secondary: GeocodingProvider,
    private readonly logger: Logger,
  ) {}

  async geocode(address: string): Promise<Coordinates> {
    try {
      return await this.primary.geocode(address)
    }
    catch (error) {
      this.logger.warn('The primary geocoder failed', { provider: this.primary.name, error })
      return this.secondary.geocode(address)
    }
  }
}
