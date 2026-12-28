# Halint

[![CI](https://github.com/hafidhaulia/eslint-config/actions/workflows/ci.yml/badge.svg)](https://github.com/hafidhaulia/eslint-config/actions/workflows/ci.yml)

Opinionated ESLint flat config for TypeScript, Vue, React, JSON, YAML, and Markdown. Published as [`@hafidhaulia/eslint-config`](https://www.npmjs.com/package/@hafidhaulia/eslint-config).

Built as a strict baseline for **AI-assisted ("vibe") coding**: the rules are tuned to catch the shortcuts coding agents love — `any`, `@ts-ignore`, unsorted imports, floating promises, sloppy diffs, and noisy console output.

## Requirements

- Node.js `>=24` (tested on Node 24 LTS and Node 26 LTS)
- ESLint `^9.38.0` or `^10.0.0`
- TypeScript is optional, but required for TypeScript rules
- pnpm (recommended)

## Installation

```bash
pnpm add -D eslint @hafidhaulia/eslint-config
```

If you use TypeScript, make sure it is installed in your project:

```bash
pnpm add -D typescript
```

> **Note (TypeScript 7 / `@typescript/native`):** `typescript-eslint` does not yet support TypeScript 7 (used by new Vite templates). If `npm install` fails with `ERESOLVE` or ESLint crashes, install TypeScript 6 alongside the native compiler as recommended by Microsoft so `tsc` stays on TypeScript 7 while ESLint uses TypeScript 6:
>
> ```bash
> npm install -D "typescript@npm:@typescript/typescript6@^6.0.2" "@typescript/native@npm:typescript@^7.0.2"
> ```

Use a strict `tsconfig.json`. `halint/strict-tsconfig` reports when `strict` is off. `noUncheckedIndexedAccess` is optional, and recommended for new projects: `list[0]` can then be `undefined`.

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}
```

An existing project that is not strict yet can freeze the report with `eslint . --suppress-all`, and turn the options on step by step.

The `formatters` preset is optional and loaded lazily. Enable it only if you need CSS/HTML formatting:

```bash
pnpm add -D eslint-plugin-format
```

## Usage

Create `eslint.config.mjs` in the project root:

```js
import halint from '@hafidhaulia/eslint-config'

export default halint()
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

## Integration

### Add lint scripts

Add scripts to your `package.json` so the whole team uses the same commands:

```json
{
  "scripts": {
    "lint": "eslint .",
    "lint:fix": "eslint . --fix"
  }
}
```

Then run:

```bash
pnpm lint
pnpm lint:fix
```

`lint:fix` applies safe fixes such as import order, quotes, semicolons, and `package.json` sorting. Review the diff before committing.

### Editor integration

Install the ESLint extension for your editor. VS Code and JetBrains pick up `eslint.config.mjs` automatically through their ESLint integrations.

Optional VS Code save-on-save:

```json
{
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  }
}
```

### CI integration

Run lint in CI before tests:

```yaml
- run: pnpm install --frozen-lockfile
- run: pnpm lint
- run: pnpm exec tsc --noEmit
```

Keep `tsc --noEmit` next to ESLint (`vue-tsc` for Vue, `tsc -b` for a tsconfig with `references`). ESLint does not report type errors, such as a text where a number is expected.

For strict repositories, use `eslint . --max-warnings 0` if warnings should block merges.

### Run on git commit

Enable the built-in hook:

```ts
import halint from '@hafidhaulia/eslint-config'

export default halint({
  gitHook: true,
})
```

Run any ESLint command once after enabling (`pnpm lint`) to install `.git/hooks/pre-commit`. No Husky or lint-staged needed. The hook lints staged JS/TS/Vue/JSON/YAML/Markdown files, skips CI, and never overwrites a pre-commit hook it does not own.

Strict mode with auto-fix:

```ts
export default halint({
  gitHook: {
    fix: true,
    maxWarnings: 0,
  },
})
```

- `fix: true` runs `--fix` and re-stages fixed files. Don't use it when committing partial hunks.
- `maxWarnings: 0` blocks warnings; set `-1` to allow them while errors still block.
- Remove the hook with `rm .git/hooks/pre-commit`.

If you need multiple tools (Prettier, stylelint) or partial-hunk safety, use `lint-staged` with a hook manager instead:

```bash
pnpm add -D simple-git-hooks lint-staged
```

```json
{
  "scripts": {
    "prepare": "simple-git-hooks"
  },
  "simple-git-hooks": {
    "pre-commit": "pnpm lint-staged"
  },
  "lint-staged": {
    "*.{js,jsx,ts,tsx,vue}": "eslint --fix",
    "*.{json,jsonc,json5,yml,yaml,md}": "eslint --fix"
  }
}
```

Only staged files are linted, so commits stay fast. Keep the full `pnpm lint` command in CI.

### Migrating an existing project

- Remove legacy `.eslintrc.*` files and the `eslintConfig` field in `package.json`. ESLint 10 only reads flat config.
- Use `eslint.config.mjs`, or `eslint.config.js` in a package with `"type": "module"`.
- Remove old shareable configs and plugins that Halint already covers.
- Keep project-specific rules in an extra config argument instead of layering another shareable config.
- Run `pnpm lint:fix` once and review the diff.

```ts
import halint from '@hafidhaulia/eslint-config'

export default halint(
  {},
  {
    files: ['**/*.test.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
)
```

## What is included

| Preset | Default | What it does |
| --- | --- | --- |
| JavaScript | ✅ | `@eslint/js` recommended + safety rules (`no-debugger`, `no-alert`, `no-eval`/`no-new-func`, `eqeqeq`, `no-console` as error, TODO/FIXME errors, `regexp/no-super-linear-backtracking`) |
| TypeScript | auto | `typescript-eslint` recommended + no `any`, no `@ts-ignore` without description, inline type imports, no unused vars, no non-null `!`, guarded type assertions; type-aware unsafe/async rules are on by default |
| Imports | ✅ | Import ordering, grouping, deduplication, newline rules, and no self-imports |
| Stylistic | ✅ | 2-space indent, single quotes, no semicolons, trailing commas, always arrow parens |
| ESLint comments | ✅ | No blanket `eslint-disable`; disable comments require a description |
| Vue | auto | `eslint-plugin-vue` recommended + SFC block order, script setup conventions, and no prop mutation |
| React | auto | `@eslint-react` recommended + official `react-hooks` compiler rules + `eslint-plugin-jsx-a11y-x` (`a11y: false` to disable), optional React Refresh; type-aware adds `no-leaked-conditional-rendering` |
| Next.js | auto | `core-web-vitals` of `@next/eslint-plugin-next` + rules for the App Router: server and client files, `params`, secrets, redirects, caching, Server Actions |
| ReactLynx | auto | Official ReactLynx setup: `react-hooks` recommended-latest + `react-refresh`, no `@eslint-react` |
| JSON | ✅ | `jsonc` recommended + sorted `package.json` keys and dependencies |
| YAML | ✅ | `yml` recommended + 2-space indent and single quotes |
| Markdown | ✅ | Markdown linting, including linting code blocks |
| Formatters | ❌ | Optional Prettier formatting for CSS and HTML (requires `eslint-plugin-format`) |
| Gitignore | ✅ | Ignores everything in `.gitignore` plus common build output |

Default ignores include `dist`, `build`, `coverage`, `.next`, `.nuxt`, `.output`, lockfiles, and generated declaration files.

### Guardrail rules (`halint/*`)

| Rule | Description |
| --- | --- |
| `halint/no-double-cast` | Disallow double type assertions (`as unknown as T`, `as never as T`, `as any as T`); off in test files |
| `halint/no-unvalidated-json-parse` | Disallow `JSON.parse(...) as T` and `response.json() as T` except `as unknown` (off in tests) |
| `halint/no-unnecessary-condition` | The rule of typescript-eslint, but it accepts a check of a list item. On without `noUncheckedIndexedAccess` |
| `halint/no-silent-catch` | Require `catch` and `.catch()` handlers to use the error, rethrow, log, show it to the user, or say in a comment why nothing is done |
| `halint/no-only-tests` | Disallow `.only`, `fit`, and `fdescribe` in tests |
| `halint/no-skipped-tests` | Disallow `.skip`, `.skip.each`, `xit`, `xdescribe`, and `xtest` in tests |
| `halint/no-test-without-assertion` | Require at least one `expect*` or `assert*` call in inline `it`/`test` callbacks (ignores `it.todo`) |
| `halint/no-unfinished-error` | Disallow throwing built-in errors with `Not implemented` or leading `TODO` messages |
| `halint/no-empty-error-message` | Disallow `new Error()` (and other built-in error classes) without a message |
| `halint/no-inner-html` | Disallow `innerHTML`, `outerHTML`, `insertAdjacentHTML`, and `document.write` with HTML that is not a fixed text; numbers and imported images are allowed (off in tests) |
| `halint/strict-tsconfig` | Require `"strict": true` in every tsconfig with files. Without it, `null` and implicit `any` are not checked |
| `halint/no-sql-injection` | Disallow values inside the text of an SQL query |
| `halint/no-shell-injection` | Disallow values inside a shell command |
| `halint/no-insecure-random` | Disallow `Math.random()` for tokens, passwords, and codes |
| `halint/no-hardcoded-secret` | Disallow keys, tokens, and passwords in the code |
| `halint/no-disabled-tls` | Disallow turning off the check of TLS certificates |
| `halint/no-post-message-any-origin` | Disallow `postMessage` to every origin |
| `halint/no-token-in-storage` | Disallow tokens and passwords in `localStorage` and `sessionStorage` |
| `halint/no-unchecked-fetch` | Require a check of `response.ok` or `response.status` before the body is read |
| `halint/no-float-cents` | Require `Math.round()` when a parsed amount is multiplied by 100 |
| `halint/no-localhost-fetch` | Disallow `fetch` of a fixed localhost URL |
| `halint/no-stale-state-update` | Require the function form of a state setter after `await` |
| `halint/no-open-cors` | Disallow credentials for every origin |
| `halint/no-state-mutation` | Disallow changing a `useState` value or a prop in place |
| `halint/no-await-in-loop` | Disallow `await` for each item of a list |
| `halint/no-placeholder-comment` | Disallow comments that say that the real code is missing |
| `halint/no-constant-assertion` | Disallow `expect(true).toBe(true)` |
| `halint/no-conditional-assertion` | Disallow a test in which every assertion is inside a condition |
| `halint/no-duplicate-test-title` | Disallow two tests with the same title in one group |
| `halint/no-fixed-wait` | Disallow `page.waitForTimeout()` |
| `halint/no-secret-fallback` | Disallow a fixed text as the fallback of a secret |
| `halint/no-code-after-response` | Require `return` after an error response in an `if` |
| `halint/no-sensitive-log` | Disallow passwords, tokens, and whole request bodies in logs |
| `halint/no-open-redirect` | Disallow a redirect to a value of the request |
| `halint/no-request-forgery` | Disallow `fetch` of a URL that the request gives |
| `halint/no-timing-unsafe-comparison` | Disallow `===` for signatures |
| `halint/no-new-value-in-selector` | Disallow a store selector that returns a new object or array |
| `halint/query-key-has-inputs` | Require every value that `queryFn` uses in `queryKey` |
| `halint/no-path-traversal` | Disallow a file path with a value of the request |
| `halint/require-secure-session-cookie` | Require `httpOnly` for a cookie with a session or token |
| `halint/no-reference-comparison` | Disallow `===` between two dates, or with a new object or array |
| `halint/no-or-default-for-number` | Require `??` instead of `||` for the default of a number |
| `halint/no-ignored-settled` | Require the result of `Promise.allSettled()` to be used |
| `halint/no-stale-effect` | Require a cleanup in an effect that sets state after a request |

The security rules look for known shapes of a mistake in one file. A clean run does not replace a review or a security scanner.

With `next` installed, or with `next: true`:

| Rule | What it does |
| --- | --- |
| `halint/next-client-component` | Require `use client` in a page or layout that uses client hooks or event handlers |
| `halint/next-no-async-client-component` | Disallow async components in a file with `use client` |
| `halint/next-no-server-export-in-client` | Disallow `metadata` and other server exports in a page or layout with `use client` |
| `halint/next-async-params` | Require `Promise` types for `params` and `searchParams` |
| `halint/next-env` | Disallow secrets in `NEXT_PUBLIC_` variables, and server variables in client files |
| `halint/next-no-redirect-in-try` | Disallow `redirect()` and `notFound()` in a `try` with a `catch` |
| `halint/next-no-legacy-import` | Disallow modules of the Pages Router in the `app` folder |
| `halint/next-no-browser-global-in-render` | Disallow `window` and other browser globals while a component renders |
| `halint/next-no-cookie-change-in-render` | Disallow setting or deleting a cookie while a page renders |
| `halint/next-no-shared-request-state` | Disallow a value of a request in a variable of the module |
| `halint/next-absolute-redirect` | Require an absolute URL for `NextResponse.redirect()` |
| `halint/next-proxy-export` | Require the name that Next.js looks for in `proxy.ts` and `middleware.ts` |
| `halint/next-link` | Require `<Link>` of Next.js for a page of the same site |
| `halint/next-client-error-boundary` | Require `use client` in `error.tsx` |
| `halint/next-search-params-suspense` | Require `Suspense` around `useSearchParams()` in a page |
| `halint/next-no-navigation-in-render` | Disallow `router.push()` while a component renders |
| `halint/next-no-date-in-render` | Disallow the current time while a Client Component renders |
| `halint/next-fetch-options` | Disallow a relative URL for `fetch` on the server, and cache options that contradict each other |
| `halint/next-route-handler` | Disallow a default export in a route handler |
| `halint/next-serializable-props` | Disallow a `Date` in the props of `getServerSideProps` and `getStaticProps` |
| `halint/next-server-action-auth` | Require a check of the user in a Server Action that changes or deletes data |
| `halint/next-no-change-in-get` | Disallow changing data in a GET handler |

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
  gitHook?: boolean | OptionsGitHook
  ignores?: string[]
  overrides?: Record<string, unknown>
}
```

### Example: customize style

```ts
import halint from '@hafidhaulia/eslint-config'

export default halint({
  stylistic: {
    indent: 2,
    quotes: 'single',
    semi: false,
    arrowParens: 'always',
    braceStyle: '1tbs',
  },
})
```

### Example: type-aware rules

Type-aware linting is enabled by default for TypeScript projects. It catches things like floating promises, unsafe `any` flow, and misused async callbacks. It is slower and requires a `tsconfig.json`.

Disable it only when you explicitly need to:

```ts
import halint from '@hafidhaulia/eslint-config'

export default halint({
  typescript: {
    typeAware: false,
  },
})
```

### Example: Vue and React explicitly

```ts
import halint from '@hafidhaulia/eslint-config'

export default halint({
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
import halint from '@hafidhaulia/eslint-config'

export default halint({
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
import halint from '@hafidhaulia/eslint-config'

export default halint({
  formatters: {
    css: true,
    html: true,
  },
})
```

### Example: project-specific overrides

Because the config returns an `eslint-flat-config-utils` composer, you can append or override configs:

```ts
import halint from '@hafidhaulia/eslint-config'

export default halint()
  .override('halint/stylistic', {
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
import halint from '@hafidhaulia/eslint-config'

export default halint(
  {},
  {
    files: ['**/*.test.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
)
```

## Migration Notes

- **Comment before `else`:** `@stylistic/brace-style` (`1tbs`) requires `else` on the same line as `}`. Move comments inside the `if` or `else` block instead of placing them between `}` and `else`.
- **`import-x/order` + CSS modules:** Side-effect or CSS module imports may need to be grouped with `type` / `sibling` imports or have an inline disable if order matters for cascade.
- **`complexity` / `max-depth` with `--max-warnings 0`:** Both rules emit warnings by default (`complexity: 15`, `max-depth: 4`). If your CI runs `eslint --max-warnings 0`, either refactor deep/complex functions or override them in `javascript.overrides`.
- **Missing plugin disable comments:** Removing an unused `eslint-disable` for a plugin that is no longer active (or only active on certain file globs) will trigger `Definition for rule ... was not found`; remove the stale directive.

## Philosophy

This config is intentionally stricter than most starter configs. The goal is not to be clever — it is to make low-effort machine-generated code visible in review:

- `any` is an error, not a warning
- `@ts-ignore` is banned; `@ts-expect-error` requires a description
- imports must be ordered and deduplicated
- `package.json` keys and dependencies are sorted
- `console.log` produces a warning
- `TODO`, `FIXME`, `HACK`, and `XXX` produce warnings
- unused disable directives are errors
- blanket `eslint-disable` is banned; targeted disables need a description
- `eval`/`new Function`-style dynamic execution is banned
- TypeScript type-aware unsafe/async footguns are checked by default (`no-floating-promises`, `no-unsafe-*`, etc.)
- Vue and React conventions are enforced, not suggested

Disagree with a rule? Override it explicitly. That is the point: every exception should be a conscious decision.

## Dependency security

The default install keeps a relatively small dependency surface. Framework plugins are bundled, while `formatters` is an optional peer and is loaded lazily.

At the time of writing, `pnpm audit` reports one low-severity advisory inherited from the Markdown toolchain (`@eslint/markdown` → `katex`, math parsing only). There is no upstream fix yet.

The optional `formatters` preset currently pulls `eslint-plugin-format` → `oxfmt` → `tinypool@2.1.0`, which has a critical advisory. Keep the preset disabled unless you need CSS/HTML formatting, or add a package-manager override for `tinypool` until `eslint-plugin-format` updates its dependency.

For pnpm 10+, add this to `pnpm-workspace.yaml`:

```yaml
overrides:
  tinypool: ^2.2.0
```

## Development

```bash
nvm use         # Node 26, see .nvmrc
pnpm install
pnpm dev        # build in watch mode
pnpm lint       # build + lint this repository
pnpm typecheck
pnpm test
pnpm build
pnpm pack --dry-run  # inspect the published tarball
```

### Release

Releases are cut from git tags and published by CI, so no `npm publish` on your machine and no `NPM_TOKEN` secret:

```bash
pnpm release   # bumpp: bump version, commit, tag, push
```

Pushing the `v*` tag triggers `.github/workflows/release.yml`, which runs lint and tests, then publishes through npm trusted publishing (OIDC) with provenance. The workflow uses the `npm` environment, so releases can be gated by a required reviewer.

Never publish from an untagged local checkout: the version in `package.json` is the source of truth for the tag.

## Bahasa Indonesia

Konfigurasi ESLint flat config yang opinionated untuk TypeScript, Vue, React, JSON, YAML, dan Markdown. Dirancang sebagai guardrail ketat untuk **AI-assisted coding** agar kode hasil generator tidak lolos begitu saja.

### Instalasi

```bash
pnpm add -D eslint @hafidhaulia/eslint-config
pnpm add -D typescript
```

### Pemakaian

```js
// eslint.config.mjs
import halint from '@hafidhaulia/eslint-config'

export default halint()
```

Jalankan dengan:

```bash
pnpm exec eslint .
```

### Integrasi

Tambahkan script di `package.json`:

```json
{
  "scripts": {
    "lint": "eslint .",
    "lint:fix": "eslint . --fix"
  }
}
```

Lalu jalankan:

```bash
pnpm lint
pnpm lint:fix
```

Untuk editor, install extension ESLint. VS Code dan JetBrains akan membaca `eslint.config.mjs` otomatis. Di CI, jalankan `pnpm install --frozen-lockfile` lalu `pnpm lint` sebelum test.

Untuk otomatis jalan saat git commit, cukup aktifkan opsi bawaan:

```ts
export default halint({
  gitHook: true,
})
```

Jalankan `pnpm lint` sekali untuk memasang `.git/hooks/pre-commit`. Tidak perlu Husky atau lint-staged. Hook hanya melint file yang di-stage, otomatis skip di CI, dan tidak menimpa hook lain yang bukan milik Halint.

Untuk auto-fix dan warning yang memblokir commit:

```ts
export default halint({
  gitHook: {
    fix: true,
    maxWarnings: 0,
  },
})
```

Kalau butuh banyak tool sekaligus (Prettier, stylelint) atau commit partial hunk, gunakan `simple-git-hooks` + `lint-staged` seperti contoh di bagian **Run on git commit**.

Kalau memigrasikan project lama: hapus `.eslintrc.*` dan field `eslintConfig` di `package.json`, pakai `eslint.config.mjs`, lalu jalankan `pnpm lint:fix` sekali dan review diff-nya.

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

`typeAware` sudah aktif secara default, jadi biasanya cukup begini:

```ts
export default halint({
  vue: true,
  react: {
    refresh: 'vite',
  },
  formatters: true,
})
```

Matikan type-aware hanya kalau benar-benar perlu (butuh `tsconfig.json` dan menambah waktu lint):

```ts
export default halint({
  typescript: {
    typeAware: false,
  },
})
```

Konsepnya sederhana: semua aturan ketat aktif secara default. Kalau ada yang tidak cocok, override secara eksplisit supaya setiap pengecualian adalah keputusan sadar.

### Tips adopsi & tuning proyek besar

- **Fast local runs (`typeAware: false`):** Untuk iterasi lokal cepat di repo besar, matikan `typeAware` sementara lewat `typescript: { typeAware: false }` (atau env var di `eslint.config.mjs`) dan jalankan full type-aware lint di CI.
- **Adopsi bertahap (`--suppress-all`):** Pada codebase lama, jalankan `npx eslint --suppress-all` untuk mencatat pelanggaran eksisting di `eslint-suppressions.json` sehingga hanya kode baru yang wajib lolos semua aturan.
- **Formik / `dispatch` (`allowForKnownSafeCalls`):** Jika `no-floating-promises` memicu false positive pada fungsi seperti `dispatch` atau helper Formik, override aturan `@typescript-eslint/no-floating-promises` dengan opsi `allowForKnownSafeCalls`.
- **File di luar `tsconfig.json` (`allowDefaultProject`):** Untuk file skrip atau config yang tidak masuk `tsconfig.json`, tambahkan `parserOptions.projectService.allowDefaultProject` pada override config Anda.

### Catatan keamanan dependency

Install default hanya membawa satu advisory low dari `@eslint/markdown` → `katex` (khusus parsing math, belum ada fix upstream). Preset `formatters` bersifat opsional; saat ini rantai `eslint-plugin-format` → `oxfmt` → `tinypool@2.1.0` punya advisory critical, jadi aktifkan hanya jika perlu atau tambahkan override `tinypool: ^2.2.0` di `pnpm-workspace.yaml`.

## Changelog

### `0.5.1`

- **Fix:** `overrides`, and a block of a project without `files`, no longer stop ESLint in a project with JSON, YAML, or Markdown files. Each rule in `overrides` applies to the files that it can read.
- **Fewer false reports:** without `noUncheckedIndexedAccess` in the tsconfig, `halint/no-unnecessary-condition` replaces the rule of typescript-eslint. It accepts a check of an item that can be missing, such as `match[2] ?? '0'`. `halint/no-silent-catch` knows loggers such as `serverLog()`. A Playwright fixture in a document is accepted.
- **More mistakes found:** a path that is only tested with `existsSync()`, a redirect after a test that the value is there, and a list of values in a query.
- An async Client Component gives one report instead of two.

### `0.5.0`

- **New preset for Next.js (App Router)**, on when `next` is installed. It has the `core-web-vitals` rules of `@next/eslint-plugin-next` and 22 rules for mistakes that only fail in the build or in production. Turn it off with `next: false`.
- **New guardrails (existing projects will get new errors):** 33 rules for security, lost errors, React state, and tests that check nothing. See the table of `halint/` rules.
- **Fewer false reports:** `console.info` is allowed, and `request.json().catch(() => null)`, listeners on a source that the effect closes, escaped JSON-LD, and Playwright fixtures are accepted. So are a `catch` that answers a check such as `new URL(text)`, a part of a program in a Markdown file, and the `jest` globals of a setup file. The folders `test`, `tests`, and `mocks` count as tests. `halint/no-await-in-loop` replaces `no-await-in-loop` and accepts retries, pages, and streams.
- Every guardrail is tested with realistic samples in `test/corpus`, written by somebody who did not know the rules.

### `0.4.0`

- `halint/no-inner-html` accepts numbers and imported images in a template string, as in the Vite template without a framework.
- **New guardrails (existing projects can get new errors):** `halint/strict-tsconfig`, `@typescript-eslint/restrict-plus-operands`, `@typescript-eslint/no-unsafe-unary-minus`, and `@typescript-eslint/no-mixed-enums`.
- `@typescript-eslint/no-unnecessary-condition` is also on when `tsconfig.json` only points to other strict tsconfigs.

### `0.3.0`

- **New guardrails (existing projects will get new errors):** `@typescript-eslint/return-await` in `try` blocks, `preserve-caught-error`, `@typescript-eslint/no-base-to-string`, `@typescript-eslint/require-array-sort-compare`, `@typescript-eslint/no-array-delete`, `@typescript-eslint/no-for-in-array`, and `halint/no-inner-html`.
- `halint/no-unvalidated-json-parse` also covers `response.json() as T`, and is off in tests.
- `halint/no-test-without-assertion` does not count `expect(value)` without a matcher.

### `0.2.1`

- **Urgent fixes:**
  - Restricted `GLOB_TESTS` in `src/globs.ts` to code files (`.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`, `.mts`, `.cts`) so non-code files in `e2e/`, `__tests__/`, or `__mocks__/` no longer crash ESLint.
  - Restricted `halint/no-test-without-assertion` to `it`/`test` and test-case modifiers (`concurrent`, `each`, `fail`, `failing`, `fails`, `for`, `only`, `runIf`, `sequential`, `skip`, `skipIf`), ignoring hooks (`beforeEach`, `afterEach`, `beforeAll`, `afterAll`, `step`, `describe`).
  - Ignored JSX spread-prop wrapper reports on `jsx-a11y-x/heading-has-content`, `anchor-has-content`, `label-has-associated-control`, `iframe-has-title`, and `alt-text`; set `jsx-a11y-x/aria-role` `ignoreNonDOM: true`; disabled `jsx-a11y-x/*` in tests.
  - Disabled `no-promise-executor-return` and `@typescript-eslint/require-await`; allowed `globalThis as unknown as ...` in `halint/no-double-cast`; disabled `no-await-in-loop` in `**/scripts/**` and `**/bin/**`.

### `0.2.0`

- **New guardrails:**
  - `halint/no-test-without-assertion`: flags inline `it`/`test` callbacks without an `expect*` or `assert*` call.
  - `regexp/no-super-linear-backtracking` (from `eslint-plugin-regexp`, autofix disabled): flags catastrophic-backtracking regular expressions.
  - `jsx-a11y-x/*` recommended rules (from `eslint-plugin-jsx-a11y-x`): enabled when React is active; disable with `react: { a11y: false }`.
- **False-positive fixes:**
  - Unified `GLOB_TESTS` and `GLOB_TS_TESTS` to include `**/e2e/**` and `**/__mocks__/**`.
  - Disabled `no-console` in `**/scripts/**` and `**/bin/**`; set `no-use-before-define` `variables: false`; allowed `import()` type annotations in `**/*.d.ts`.
  - Relaxed test-only false positives (`no-promise-executor-return`, `@typescript-eslint/consistent-type-assertions`, `react-hooks/globals`, `no-script-url`, `no-implied-eval`, `@typescript-eslint/no-implied-eval`, `no-new-func`, `@typescript-eslint/no-require-imports`, `@typescript-eslint/only-throw-error`).

## License

MIT © 2026 Hafidh

## Credits

Inspired by [antfu/eslint-config](https://github.com/antfu/eslint-config) by Anthony Fu.
