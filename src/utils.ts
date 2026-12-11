const EMPTY_OPTIONS: Record<never, never> = {}

export function getOptions<T extends object>(value: boolean | T | undefined): T {
  return typeof value === 'object' ? value : EMPTY_OPTIONS as T
}
