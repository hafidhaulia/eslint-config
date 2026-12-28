import halint from './dist/index.mjs'

export default halint({
  formatters: true,
  // Samples with mistakes, linted by `test/corpus.test.ts`.
  ignores: ['test/corpus/**'],
  next: false,
  react: false,
})
