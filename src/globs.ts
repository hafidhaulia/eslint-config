export const GLOB_JS = ['**/*.js', '**/*.mjs', '**/*.cjs']
export const GLOB_JSX = ['**/*.jsx']
export const GLOB_TS = ['**/*.ts', '**/*.mts', '**/*.cts']
export const GLOB_TSX = ['**/*.tsx']
export const GLOB_TS_ALL = [...GLOB_TS, ...GLOB_TSX]
export const GLOB_SRC = [...GLOB_JS, ...GLOB_JSX, ...GLOB_TS, ...GLOB_TSX]
export const GLOB_VUE = ['**/*.vue']
export const GLOB_JSON = ['**/*.json', '**/*.json5', '**/*.jsonc']
export const GLOB_YAML = ['**/*.yaml', '**/*.yml']
export const GLOB_MARKDOWN = ['**/*.md']
export const GLOB_TESTS = [
  '**/__tests__/**/*.?([cm])[jt]s?(x)',
  '**/__mocks__/**/*.?([cm])[jt]s?(x)',
  '**/e2e/**/*.?([cm])[jt]s?(x)',
  '**/*.test.?([cm])[jt]s?(x)',
  '**/*.spec.?([cm])[jt]s?(x)',
]
export const GLOB_TS_TESTS = [
  '**/__tests__/**/*.?([cm])ts?(x)',
  '**/__mocks__/**/*.?([cm])ts?(x)',
  '**/e2e/**/*.?([cm])ts?(x)',
  '**/*.test.?([cm])ts?(x)',
  '**/*.spec.?([cm])ts?(x)',
]
