declare module 'eslint-plugin-jsx-a11y-x' {
  import type { ESLint, Linter, Rule } from 'eslint'

  const plugin: ESLint.Plugin & {
    rules: Record<string, Rule.RuleModule>
    configs: {
      recommended: Linter.Config
      strict: Linter.Config
    }
  }
  export default plugin
}
