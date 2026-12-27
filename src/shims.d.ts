declare module 'eslint-plugin-jsx-a11y-x' {
  import type { Linter } from 'eslint'

  const plugin: {
    configs: {
      recommended: Linter.Config
      strict: Linter.Config
    }
  }
  export default plugin
}
