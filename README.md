# @hafidh/eslint-config

Opinionated ESLint flat config for TypeScript, Vue, React, JSON, YAML, and Markdown.

Built as a strict baseline for **AI-assisted ("vibe") coding**: the rules are tuned to catch the shortcuts coding agents love — `any`, `@ts-ignore`, unsorted imports, floating promises, sloppy diffs, and noisy console output.

## Requirements

- Node.js `>=24` (tested on Node 24 LTS and Node 26 LTS)
- ESLint `^9.38.0` or `^10.0.0`
- TypeScript is optional, but required for TypeScript rules
- pnpm (recommended)

## Installation

```bash
pnpm add -D eslint @hafidh/eslint-config
```

If you use TypeScript, make sure it is installed in your project:

```bash
pnpm add -D typescript
```

The `formatters` preset is optional and loaded lazily. Enable it only if you need CSS/HTML formatting:

```bash
pnpm add -D eslint-plugin-format
```

## Usage

Create `eslint.config.mjs` in the project root:

```js
import hafidh from '@hafidh/eslint-config'

export default hafidh()
```

Then run ESLint:

```bash
pnpm exec eslint .
```

The config auto-detects installed frameworks:

- `typescript` enables TypeScript rules
- `vue` or `nuxt` enables Vue rules
- `react` enables React rules
- `@lynx-js/react` enables the separate ReactLynx preset

You can always override detection explicitly.

## What is included

| Preset | Default | What it does |
| --- | --- | --- |
| JavaScript | ✅ | `@eslint/js` recommended + safety rules (`no-debugger`, `no-alert`, `eqeqeq`, `no-console` as warning, TODO/FIXME warnings) |
| TypeScript | auto | `typescript-eslint` recommended + no `any`, no `@ts-ignore` without description, inline type imports, no unused vars |
| Imports | ✅ | Import ordering, grouping, deduplication, and newline rules |
| Stylistic | ✅ | 2-space indent, single quotes, no semicolons, trailing commas, always arrow parens |
| Vue | auto | `eslint-plugin-vue` recommended + SFC block order and script setup conventions |
| React | auto | `@eslint-react` recommended + official `react-hooks` compiler rules, optional React Refresh; type-aware adds `no-leaked-conditional-rendering` |
| ReactLynx | auto | Official ReactLynx setup: `react-hooks` recommended-latest + `react-refresh`, no `@eslint-react` |
| JSON | ✅ | `jsonc` recommended + sorted `package.json` keys and dependencies |
| YAML | ✅ | `yml` recommended + 2-space indent and single quotes |
| Markdown | ✅ | Markdown linting, including linting code blocks |
| Formatters | ❌ | Optional Prettier formatting for CSS and HTML (requires `eslint-plugin-format`) |
| Gitignore | ✅ | Ignores everything in `.gitignore` plus common build output |

Default ignores include `dist`, `build`, `coverage`, `.next`, `.nuxt`, `.output`, lockfiles, and generated declaration files.

## Options

```ts
export interface OptionsConfig {
  typescript?: boolean | OptionsTypeScript
  vue?: boolean | OptionsVue
  react?: boolean | OptionsReact
  reactlynx?: boolean | OptionsReactLynx
  json?: boolean
  yaml?: boolean
  markdown?: boolean
  imports?: boolean
  stylistic?: boolean | OptionsStylistic
  formatters?: boolean | OptionsFormatters
  gitignore?: boolean
  ignores?: string[]
  overrides?: Record<string, unknown>
}
```

### Example: customize style

```ts
import hafidh from '@hafidh/eslint-config'

export default hafidh({
  stylistic: {
    indent: 2,
    quotes: 'single',
    semi: false,
  },
})
```

### Example: type-aware rules

Type-aware linting catches things like floating promises and misused async callbacks. It is slower and requires a `tsconfig.json`.

```ts
import hafidh from '@hafidh/eslint-config'

export default hafidh({
  typescript: {
    typeAware: true,
  },
})
```

### Example: Vue and React explicitly

```ts
import hafidh from '@hafidh/eslint-config'

export default hafidh({
  vue: true,
  react: {
    refresh: 'vite',
  },
})
```

### Example: ReactLynx

ReactLynx is detected from `@lynx-js/react` and gets its own preset. It follows the official `create-lynx` ESLint template instead of the web React preset:

- `react-hooks` with `recommended-latest`
- `react-refresh` recommended config
- no `@eslint-react` rules, because they are unaware of Lynx custom elements such as `<view>` and `<text>`
- `react-dom` imports are rejected

```ts
import hafidh from '@hafidh/eslint-config'

export default hafidh({
  reactlynx: true,
})
```

If a project contains both `react` and `@lynx-js/react`, ReactLynx wins auto-detection. Pass `react: true` as well if you really want both presets.

### Example: format CSS and HTML

Install the optional peer first:

```bash
pnpm add -D eslint-plugin-format
```

Then enable the preset. It is loaded only when enabled.

```ts
import hafidh from '@hafidh/eslint-config'

export default hafidh({
  formatters: {
    css: true,
    html: true,
  },
})
```

### Example: project-specific overrides

Because the config returns an `eslint-flat-config-utils` composer, you can append or override configs:

```ts
import hafidh from '@hafidh/eslint-config'

export default hafidh()
  .override('hafidh/stylistic', {
    rules: {
      '@stylistic/semi': ['error', 'always'],
    },
  })
  .append({
    files: ['**/*.test.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  })
```

You can also pass extra configs directly as additional arguments:

```ts
import hafidh from '@hafidh/eslint-config'

export default hafidh(
  {},
  {
    files: ['**/*.test.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
)
```

## Philosophy

This config is intentionally stricter than most starter configs. The goal is not to be clever — it is to make low-effort machine-generated code visible in review:

- `any` is an error, not a warning
- `@ts-ignore` is banned; `@ts-expect-error` requires a description
- imports must be ordered and deduplicated
- `package.json` keys and dependencies are sorted
- `console.log` produces a warning
- `TODO`, `FIXME`, `HACK`, and `XXX` produce warnings
- unused disable directives are errors
- Vue and React conventions are enforced, not suggested

Disagree with a rule? Override it explicitly. That is the point: every exception should be a conscious decision.

## Dependency security

The default install keeps a relatively small dependency surface. Framework plugins are bundled, while `formatters` is an optional peer and is loaded lazily.

At the time of writing, `pnpm audit` reports one low-severity advisory inherited from the Markdown toolchain (`@eslint/markdown` → `katex`, math parsing only). There is no upstream fix yet.

The optional `formatters` preset currently pulls `eslint-plugin-format` → `oxfmt` → `tinypool@2.1.0`, which has a critical advisory. Keep the preset disabled unless you need CSS/HTML formatting, or add a package-manager override for `tinypool` until `eslint-plugin-format` updates its dependency.

## Development

```bash
nvm use         # Node 26, see .nvmrc
pnpm install
pnpm dev        # build in watch mode
pnpm lint       # build + lint this repository
pnpm typecheck
pnpm test
pnpm build
```

## Bahasa Indonesia

Konfigurasi ESLint flat config yang opinionated untuk TypeScript, Vue, React, JSON, YAML, dan Markdown. Dirancang sebagai guardrail ketat untuk **AI-assisted coding** agar kode hasil generator tidak lolos begitu saja.

### Instalasi

```bash
pnpm add -D eslint @hafidh/eslint-config
pnpm add -D typescript
```

### Pemakaian

```js
// eslint.config.mjs
import hafidh from '@hafidh/eslint-config'

export default hafidh()
```

Jalankan dengan:

```bash
pnpm exec eslint .
```

### Yang didapat

- JavaScript + TypeScript strict: `any` dilarang, `@ts-ignore` dilarang, import type konsisten, unused variable dicek.
- Urutan dan duplikasi import dirapikan otomatis.
- Gaya kode konsisten: 2 spasi, single quote, tanpa semicolon, trailing comma.
- Vue dan React terdeteksi otomatis, lengkap dengan aturan Hooks dan urutan blok SFC.
- ReactLynx (`@lynx-js/react`) memakai preset terpisah sesuai rekomendasi resmi `create-lynx`: `react-hooks` + `react-refresh`, tanpa `@eslint-react`.
- `package.json` diurutkan, dependency diurutkan alfabetis.
- YAML dan Markdown ikut dilint, termasuk code block di dokumentasi.
- Build output dan file hasil generate diabaikan.

### Opsi penting

```ts
export default hafidh({
  typescript: {
    typeAware: true,
  },
  vue: true,
  react: {
    refresh: 'vite',
  },
  formatters: true,
})
```

Konsepnya sederhana: semua aturan ketat aktif secara default. Kalau ada yang tidak cocok, override secara eksplisit supaya setiap pengecualian adalah keputusan sadar.

### Catatan keamanan dependency

Install default hanya membawa satu advisory low dari `@eslint/markdown` → `katex` (khusus parsing math, belum ada fix upstream). Preset `formatters` bersifat opsional; saat ini rantai `eslint-plugin-format` → `oxfmt` → `tinypool@2.1.0` punya advisory critical, jadi aktifkan hanya jika perlu atau tambahkan override `tinypool` di project.

## License

MIT © 2026 Hafidh
