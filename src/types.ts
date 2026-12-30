import type { Linter } from 'eslint'

export type ConfigItem = Linter.Config
export type Rules = Linter.RulesRecord

export interface OptionsTypeScript {
  /**
   * Enable type-aware rules (e.g. `no-floating-promises`, `no-misused-promises`).
   * Requires a `tsconfig.json` and adds a noticeable performance cost.
   *
   * @default true
   */
  typeAware?: boolean
  /**
   * Root directory used to resolve `tsconfig.json` when `typeAware` is enabled.
   *
   * @default process.cwd()
   */
  tsconfigRootDir?: string
  /**
   * Extra rules merged on top of the TypeScript rules.
   */
  overrides?: Rules
}

export interface OptionsVue {
  /**
   * Extra rules merged on top of the Vue rules.
   */
  overrides?: Rules
}

export interface OptionsReact {
  /**
   * Enable `eslint-plugin-react-refresh`.
   * Set to `'vite'` or `'next'` for framework-specific defaults.
   *
   * @default false
   */
  refresh?: boolean | 'vite' | 'next'
  /**
   * Enable accessibility rules via `eslint-plugin-jsx-a11y-x`.
   *
   * @default true
   */
  a11y?: boolean
  /**
   * Extra rules merged on top of the React rules.
   */
  overrides?: Rules
}

export interface OptionsNext {
  /**
   * Extra rules merged on top of the Next.js rules.
   */
  overrides?: Rules
}

export interface OptionsReactLynx {
  /**
   * Enable `eslint-plugin-react-refresh`.
   *
   * @default true
   */
  refresh?: boolean
  /**
   * Disallow importing from `react-dom`, which is not supported by ReactLynx.
   *
   * @default true
   */
  restrictReactDom?: boolean
  /**
   * Extra rules merged on top of the ReactLynx rules.
   */
  overrides?: Rules
}

export interface OptionsStylistic {
  /**
   * @default 2
   */
  indent?: number
  /**
   * @default 'single'
   */
  quotes?: 'single' | 'double'
  /**
   * @default false
   */
  semi?: boolean
  /**
   * @default 'always'
   */
  arrowParens?: 'always' | 'as-needed'
  /**
   * @default '1tbs'
   */
  braceStyle?: '1tbs' | 'stroustrup' | 'allman'
  /**
   * Extra rules merged on top of the stylistic rules.
   */
  overrides?: Rules
}

export interface OptionsFormatters {
  /**
   * Format CSS files with Prettier.
   *
   * @default true
   */
  css?: boolean
  /**
   * Format HTML files with Prettier.
   *
   * @default true
   */
  html?: boolean
  /**
   * Extra Prettier options.
   */
  prettierOptions?: Record<string, unknown>
}

export interface OptionsGitHook {
  /**
   * Run ESLint with `--fix` and re-stage the fixed files.
   * Avoid enabling this when committing partial hunks.
   *
   * @default false
   */
  fix?: boolean
  /**
   * Fail the commit when the number of warnings exceeds this value.
   * Set to `-1` to allow warnings.
   *
   * @default 0
   */
  maxWarnings?: number
}

export interface OptionsConfig {
  /**
   * Enable TypeScript support. Auto-detected from the project dependencies.
   */
  typescript?: boolean | OptionsTypeScript
  /**
   * Enable Vue support. Auto-detected from the project dependencies.
   */
  vue?: boolean | OptionsVue
  /**
   * Enable React support. Auto-detected from the project dependencies.
   */
  react?: boolean | OptionsReact
  /**
   * Enable Next.js rules (App Router). Auto-detected from `next`.
   */
  next?: boolean | OptionsNext
  /**
   * Enable ReactLynx support. Auto-detected from `@lynx-js/react`.
   *
   * Uses the official ReactLynx ESLint setup (`react-hooks` +
   * `react-refresh`) instead of `@eslint-react`, which is unaware of
   * Lynx's custom elements.
   */
  lynx?: boolean | OptionsReactLynx
  /**
   * Alias for `lynx`.
   */
  reactlynx?: boolean | OptionsReactLynx
  /**
   * Lint JSON/JSONC/JSON5 files and sort `package.json` keys.
   *
   * @default true
   */
  json?: boolean
  /**
   * Lint YAML files.
   *
   * @default true
   */
  yaml?: boolean
  /**
   * Lint Markdown files and their code blocks.
   *
   * @default true
   */
  markdown?: boolean
  /**
   * Enforce import ordering and related rules.
   *
   * @default true
   */
  imports?: boolean
  /**
   * Enforce code style with `@stylistic`.
   *
   * @default true
   */
  stylistic?: boolean | OptionsStylistic
  /**
   * Format non-JS languages (CSS, HTML) with Prettier.
   *
   * @default false
   */
  formatters?: boolean | OptionsFormatters
  /**
   * Respect `.gitignore` files.
   *
   * @default true
   */
  gitignore?: boolean
  /**
   * Install a `pre-commit` hook that lints staged files.
   * The hook is installed the next time ESLint loads the config.
   *
   * @default false
   */
  gitHook?: boolean | OptionsGitHook
  /**
   * Additional ignore patterns.
   */
  ignores?: string[]
  /**
   * Global rule overrides applied after every preset.
   */
  overrides?: Rules
}

export type MaybeConfig = ConfigItem | false | null | undefined

export type UserConfig =
  | MaybeConfig
  | MaybeConfig[]
  | Promise<MaybeConfig | MaybeConfig[]>
