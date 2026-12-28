import eslintReact from '@eslint-react/eslint-plugin'
import jsxA11y from 'eslint-plugin-jsx-a11y-x'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

import { GLOB_SRC, GLOB_TESTS, GLOB_TS_ALL } from '../globs'
import { allowReports, ancestors, findVariable, propertyName } from '../plugins/ast'

import type { Node } from '../plugins/ast'
import type { ConfigItem, OptionsReact } from '../types'
import type { ESLint, Rule } from 'eslint'

const SPREAD_AWARE_A11Y_RULES = new Set([
  'heading-has-content',
  'anchor-has-content',
  'label-has-associated-control',
  'iframe-has-title',
  'alt-text',
])

function hasSpreadAttribute(node: unknown): boolean {
  if (!node || typeof node !== 'object') {
    return false
  }
  const astNode = node as {
    type?: string
    attributes?: { type?: string }[]
    openingElement?: { attributes?: { type?: string }[] }
  }
  if (astNode.type === 'JSXOpeningElement') {
    return Boolean(astNode.attributes?.some((attr) => attr.type === 'JSXSpreadAttribute'))
  }
  if (astNode.type === 'JSXElement') {
    return Boolean(astNode.openingElement?.attributes?.some((attr) => attr.type === 'JSXSpreadAttribute'))
  }
  return false
}

function ignoreSpreadProps(rule: Rule.RuleModule): Rule.RuleModule {
  return {
    meta: rule.meta,
    create(context) {
      const wrappedContext = Object.create(context, {
        report: {
          value(descriptor: Rule.ReportDescriptor) {
            if ('node' in descriptor && hasSpreadAttribute(descriptor.node)) {
              return
            }
            context.report(descriptor)
          },
        },
      }) as Rule.RuleContext
      return rule.create(wrappedContext)
    },
  }
}

function buildA11yPlugin(): ESLint.Plugin {
  const rules: Record<string, Rule.RuleModule> = {}
  for (const [name, rule] of Object.entries(jsxA11y.rules)) {
    rules[name] = SPREAD_AWARE_A11Y_RULES.has(name) ? ignoreSpreadProps(rule) : rule
  }
  return {
    meta: jsxA11y.meta,
    rules,
  }
}

export interface ReactOptions extends OptionsReact {
  typescript?: boolean
  typeAware?: boolean
}

// A source that the effect creates and closes takes its listeners with it.
function isClosedSource(node: Node, context: Rule.RuleContext): boolean {
  const call = node.type === 'CallExpression' ? node : node.parent
  const callee = call?.type === 'CallExpression' ? call.callee : undefined
  if (callee?.type !== 'MemberExpression' || callee.object.type !== 'Identifier') {
    return false
  }
  const variable = findVariable(context, node, callee.object.name)
  const definition = variable?.defs[0]
  return definition?.type === 'Variable'
    && definition.node.init?.type === 'NewExpression'
    && variable?.references.some(({ identifier }) => /^(?:close|abort|terminate|disconnect)$/.test(propertyName((identifier as Node).parent as Node) ?? '')) === true
}

// Structured data for search engines, escaped as in the documentation of Next.js.
function isEscapedJsonLd(node: Node, context: Rule.RuleContext): boolean {
  const element = [node, ...[...ancestors(node)].map(({ parent }) => parent)].find(({ type }) => String(type) === 'JSXOpeningElement')
  const text = element ? context.sourceCode.getText(element) : ''
  return text.includes('application/ld+json') && text.includes('JSON.stringify') && text.includes('u003c')
}

function buildReactPlugin(plugin: ESLint.Plugin): ESLint.Plugin {
  const rules: NonNullable<ESLint.Plugin['rules']> = { ...plugin.rules }
  for (const [name, isAllowed] of [['web-api-no-leaked-event-listener', isClosedSource], ['dom-no-dangerously-set-innerhtml', isEscapedJsonLd]] as const) {
    const original = rules[name]
    if (original) {
      rules[name] = allowReports(original as Rule.RuleModule, isAllowed)
    }
  }
  return { ...plugin, rules }
}

export function reactConfig(options: ReactOptions = {}): ConfigItem[] {
  const recommended = eslintReact.configs[options.typescript ? 'recommended-typescript' : 'recommended']

  const configs: ConfigItem[] = [
    {
      ...recommended,
      plugins: { ...recommended.plugins, '@eslint-react': buildReactPlugin(eslintReact) },
      name: 'halint/react',
      files: GLOB_SRC,
    },
    {
      ...reactHooks.configs.flat.recommended,
      name: 'halint/react/hooks',
      files: GLOB_SRC,
    },
    ...(options.a11y !== false
      ? [
          {
            ...jsxA11y.configs.recommended,
            name: 'halint/react/a11y',
            files: GLOB_SRC,
            plugins: {
              'jsx-a11y-x': buildA11yPlugin(),
            },
            rules: {
              ...jsxA11y.configs.recommended.rules,
              'jsx-a11y-x/aria-role': ['error', { ignoreNonDOM: true }] as ['error', { ignoreNonDOM: boolean }],
            },
          },
        ]
      : []),
  ]

  if (options.typeAware) {
    configs.push({
      name: 'halint/react/type-aware',
      files: GLOB_TS_ALL,
      rules: {
        '@eslint-react/no-leaked-conditional-rendering': 'error',
      },
    })
  }

  configs.push({
    name: 'halint/react/rules',
    files: GLOB_SRC,
    rules: {
      // Covered by eslint-plugin-react-hooks (official React Compiler rules).
      '@eslint-react/error-boundaries': 'off',
      '@eslint-react/exhaustive-deps': 'off',
      '@eslint-react/purity': 'off',
      '@eslint-react/rules-of-hooks': 'off',
      '@eslint-react/set-state-in-effect': 'off',
      '@eslint-react/set-state-in-render': 'off',
      '@eslint-react/static-components': 'off',
      '@eslint-react/unsupported-syntax': 'off',
      '@eslint-react/use-memo': 'off',
      '@eslint-react/no-array-index-key': 'warn',
      '@eslint-react/dom-no-dangerously-set-innerhtml': 'error',
      'react-hooks/exhaustive-deps': 'error',
      ...options.overrides,
    },
  })

  if (options.refresh) {
    const refreshConfig = options.refresh === 'next'
      ? reactRefresh.configs.next
      : reactRefresh.configs.vite

    configs.push({
      ...refreshConfig,
      name: 'halint/react/refresh',
      files: GLOB_SRC,
    })
  }

  const disabledA11yRules = options.a11y === false
    ? {}
    : Object.fromEntries(
        Object.keys(jsxA11y.configs.recommended.rules ?? {}).map((rule) => [rule, 'off' as const]),
      )

  configs.push({
    name: 'halint/react/tests',
    files: GLOB_TESTS,
    rules: {
      'react-hooks/globals': 'off',
      ...disabledA11yRules,
    },
  })

  configs.push({
    name: 'halint/react/e2e',
    files: ['**/e2e/**/*.?([cm])[jt]s?(x)'],
    rules: {
      // A fixture of Playwright has a callback with the name `use`.
      'react-hooks/rules-of-hooks': 'off',
    },
  })

  return configs
}
