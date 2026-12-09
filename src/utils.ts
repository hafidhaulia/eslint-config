export function getOptions<T extends object>(value: boolean | T | undefined): T {
  return typeof value === 'object' && value !== null ? value : {} as T
}
