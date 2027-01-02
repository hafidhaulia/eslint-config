import { ancestors, enclosingFunction, findVariable, hasDirective, importedName, isComponent, isFunction, isGlobal, jsxAttribute, propertyName, rule, staticText } from './ast'

import type { Node } from './ast'
import type { Rule } from 'eslint'

const ENTRY_RE = /(?:^|[/\\])app[/\\](?:.*[/\\])?(?:page|layout|template|loading|not-found|default)\.[jt]sx?$/
const APP_RE = /(?:^|[/\\])app[/\\]/
const ROUTE_RE = /(?:^|[/\\])app[/\\](?:.*[/\\])?route\.[jt]s$/
const CLIENT_HOOK_RE = /^use(?:ActionState|Context|Effect|FormStatus|ImperativeHandle|InsertionEffect|LayoutEffect|Optimistic|Pathname|Reducer|Ref|Router|SearchParams|State|SyncExternalStore|Transition)$/
const BROWSER_CHECK_RE = /typeof (?:window|document|navigator|localStorage)\b/
const HOOK_MODULES = ['react', 'react-dom', 'next/navigation']
const SERVER_EXPORTS = new Set(['metadata', 'generateMetadata', 'viewport', 'generateViewport', 'generateStaticParams', 'revalidate', 'dynamic', 'dynamicParams', 'fetchCache', 'runtime', 'maxDuration'])
const NAVIGATION_ERRORS = new Set(['redirect', 'permanentRedirect', 'notFound', 'forbidden', 'unauthorized'])
const LEGACY_MODULES = new Set(['next/router', 'next/head', 'next/document', 'next/app'])
const BROWSER_GLOBALS = ['window', 'document', 'localStorage', 'sessionStorage', 'navigator', 'location']

export const nextRules: Record<string, Rule.RuleModule> = {
  'next-client-component': rule(
    'Require `use client` in a page or layout that uses client hooks or event handlers.',
    'This file is a Server Component. Move the interactive part to a component with \'use client\'.',
    (context, report) => {
      if (!ENTRY_RE.test(context.filename) || hasDirective(context, 'use client')) {
        return {}
      }
      return {
        CallExpression(node) {
          if (CLIENT_HOOK_RE.test(importedName(context, node.callee as Node, HOOK_MODULES) ?? '')) {
            report(node)
          }
        },
        JSXAttribute(node: Node) {
          const name = Reflect.get(node, 'name') as { name: unknown }
          const value = Reflect.get(node, 'value') as { expression?: Node } | null
          if (/^on[A-Z]/.test(String(name.name)) && value?.expression && isFunction(value.expression)) {
            report(node)
          }
        },
      }
    },
  ),

  'next-no-async-client-component': rule(
    'Disallow async components in a file with `use client`.',
    'A Client Component cannot be async. Load the data in a Server Component, or with a data library.',
    (context, report) => {
      if (!hasDirective(context, 'use client')) {
        return {}
      }
      const check = (node: Node) => {
        if ('async' in node && node.async && isComponent(node)) {
          report(node)
        }
      }
      return { FunctionDeclaration: check, FunctionExpression: check, ArrowFunctionExpression: check }
    },
  ),

  'next-no-server-export-in-client': rule(
    'Disallow `metadata` and other server exports in a page or layout with `use client`.',
    'Next.js ignores or refuses this export in a file with \'use client\'. Move it to a Server Component.',
    (context, report) => {
      if (!ENTRY_RE.test(context.filename) || !hasDirective(context, 'use client')) {
        return {}
      }
      return {
        ExportNamedDeclaration(node) {
          const { declaration } = node
          const names = declaration?.type === 'VariableDeclaration'
            ? declaration.declarations.map(({ id }) => id.type === 'Identifier' ? id.name : '')
            : [declaration?.id.name ?? '']
          if (names.some((name) => SERVER_EXPORTS.has(name))) {
            report(node)
          }
        },
      }
    },
  ),

  'next-async-params': rule(
    'Require `Promise` types for `params` and `searchParams`.',
    '`params` and `searchParams` are promises since Next.js 15. Type them as `Promise<...>` and await them.',
    (context, report) => {
      if (!ENTRY_RE.test(context.filename) && !ROUTE_RE.test(context.filename)) {
        return {}
      }
      return {
        TSPropertySignature(node: Node) {
          const key = Reflect.get(node, 'key') as { name?: string }
          const typeAnnotation = Reflect.get(node, 'typeAnnotation') as { typeAnnotation: { type: string } } | undefined
          if ((key.name === 'params' || key.name === 'searchParams') && typeAnnotation?.typeAnnotation.type === 'TSTypeLiteral') {
            report(node)
          }
        },
      }
    },
  ),

  'next-env': rule(
    'Disallow secrets in `NEXT_PUBLIC_` variables, and server variables in client files.',
    'A NEXT_PUBLIC_ variable is sent to the browser, and any other variable is undefined there. Read secrets on the server only.',
    (context, report) => {
      const isClient = hasDirective(context, 'use client')
      return {
        MemberExpression(node) {
          const { object } = node
          if (object.type !== 'MemberExpression' || propertyName(object as Node) !== 'env' || !isGlobal(context, object.object as Node, 'process')) {
            return
          }
          const name = propertyName(node) ?? ''
          const isPublic = name.startsWith('NEXT_PUBLIC_')
          const owner = enclosingFunction(node)
          // After `if (typeof window !== 'undefined') return` the code runs on the server.
          const isServerPart = owner !== undefined && BROWSER_CHECK_RE.test(context.sourceCode.getText(owner))
          if (isPublic ? /SECRET|PASSWORD|PRIVATE_KEY|CREDENTIAL/.test(name) : isClient && !isServerPart && /^[A-Z]/.test(name) && name !== 'NODE_ENV') {
            report(node)
          }
        },
      }
    },
  ),

  'next-no-redirect-in-try': rule(
    'Disallow `redirect()` and `notFound()` in a `try` with a `catch`.',
    'This function works by throwing, so the `catch` swallows it. Call it after the `try`.',
    (context, report) => ({
      CallExpression(node) {
        if (!NAVIGATION_ERRORS.has(importedName(context, node.callee as Node, ['next/navigation']) ?? '')) {
          return
        }
        for (const { parent, child } of ancestors(node)) {
          if (parent.type === 'TryStatement' && parent.block === child && parent.handler) {
            // `unstable_rethrow(error)` or `throw error` at the end lets it through.
            const rethrows = parent.handler.body.body.some((statement) => (
              statement.type === 'ThrowStatement' || /\b(?:unstable_rethrow|isRedirectError)\(/.test(context.sourceCode.getText(statement))
            ))
            if (!rethrows) {
              report(node)
            }
            return
          }
        }
      },
    }),
  ),

  'next-no-legacy-import': rule(
    'Disallow modules of the Pages Router in the `app` folder.',
    'This module does not work in the App Router. Use `next/navigation` or the `metadata` export.',
    (context, report) => APP_RE.test(context.filename)
      ? {
          ImportDeclaration(node) {
            if (LEGACY_MODULES.has(String(node.source.value))) {
              report(node)
            }
          },
        }
      : {},
  ),

  'next-no-browser-global-in-render': rule(
    'Disallow `window` and other browser globals while a component renders.',
    'This does not exist while the server renders. Read it in an effect or an event handler.',
    (context, report) => {
      if (!hasDirective(context, 'use client') && !ENTRY_RE.test(context.filename)) {
        return {}
      }
      return {
        Identifier(node) {
          const { parent } = node
          if (!BROWSER_GLOBALS.includes(node.name) || !isGlobal(context, node, node.name)) {
            return
          }
          const isValue = !(parent.type === 'MemberExpression' && parent.property === node && !parent.computed)
            && !(parent.type === 'Property' && parent.key === node && !parent.shorthand)
            && !(parent.type === 'UnaryExpression' && parent.operator === 'typeof')
            && !parent.type.startsWith('TS')
          let owner = enclosingFunction(node)
          // `useState(() => ...)` also runs on the server.
          if (owner?.parent?.type === 'CallExpression' && /^use(?:State|Memo|Reducer)$/.test(importedName(context, owner.parent.callee as Node, ['react']) ?? '')) {
            owner = enclosingFunction(owner)
          }
          if (isValue && owner && isComponent(owner) && !BROWSER_CHECK_RE.test(context.sourceCode.getText(owner))) {
            report(node)
          }
        },
      }
    },
  ),

  'next-no-cookie-change-in-render': rule(
    'Disallow setting or deleting a cookie while a page renders.',
    'Next.js throws here. Set cookies in a Server Action or a route handler.',
    (context, report) => ENTRY_RE.test(context.filename)
      ? {
          CallExpression(node) {
            const { callee } = node
            if (callee.type !== 'MemberExpression' || !/^(?:set|delete)$/.test(propertyName(callee as Node) ?? '')) {
              return
            }
            const definition = callee.object.type === 'Identifier' ? findVariable(context, node, callee.object.name)?.defs[0] : undefined
            const source = definition?.type === 'Variable' && definition.node.init ? definition.node.init : callee.object
            const owner = enclosingFunction(node)
            const isAction = owner !== undefined && /^[^{]*\{\s*['"]use server['"]/.test(context.sourceCode.getText(owner))
            if (/\bcookies\(\)\)?$/.test(context.sourceCode.getText(source)) && isComponent(owner) && !isAction) {
              report(node)
            }
          },
        }
      : {},
  ),

  'next-no-shared-request-state': rule(
    'Disallow a value of a request in a variable of the module.',
    'All requests share this variable, so one user can get the data of another. Keep it inside the function.',
    (context, report) => {
      const isServerFile = ROUTE_RE.test(context.filename) || hasDirective(context, 'use server')
        || (ENTRY_RE.test(context.filename) && !hasDirective(context, 'use client'))
      return isServerFile
        ? {
            'AssignmentExpression[operator="="]': (node: Node) => {
              if (node.type !== 'AssignmentExpression' || node.left.type !== 'Identifier' || !enclosingFunction(node)) {
                return
              }
              const scope = findVariable(context, node, node.left.name)?.scope
              if (scope?.type === 'module') {
                report(node)
              }
            },
          }
        : {}
    },
  ),

  'next-absolute-redirect': rule(
    'Require an absolute URL for `NextResponse.redirect()`.',
    'A relative URL throws here. Use `new URL(\'/login\', request.url)`.',
    (_context, report) => ({
      'CallExpression[callee.object.name=/^(?:Next)?Response$/][callee.property.name=/^(?:redirect|rewrite)$/]': (node: Node) => {
        const url = (node as Extract<Node, { type: 'CallExpression' }>).arguments[0]
        if (url && staticText(url as Node).startsWith('/')) {
          report(node)
        }
      },
    }),
  ),

  'next-proxy-export': rule(
    'Require the name that Next.js looks for in `proxy.ts` and `middleware.ts`.',
    'Next.js does not find this function, so it never runs. Name it after the file, or export it as default.',
    (context, report) => {
      const name = /(?:^|[/\\])(proxy|middleware)\.[jt]s$/.exec(context.filename)?.[1]
      if (!name || !context.sourceCode.text.includes('next/server')) {
        return {}
      }
      return {
        Program(node) {
          const names = node.body.flatMap((part) => {
            if (part.type === 'ExportDefaultDeclaration') {
              return ['default']
            }
            if (part.type !== 'ExportNamedDeclaration') {
              return []
            }
            const { declaration } = part
            return [
              ...part.specifiers.map(({ exported }) => exported.type === 'Identifier' ? exported.name : String(exported.value)),
              ...(declaration?.type === 'FunctionDeclaration' ? [declaration.id.name] : []),
              ...(declaration?.type === 'VariableDeclaration'
                ? declaration.declarations.map(({ id }) => id.type === 'Identifier' ? id.name : '')
                : []),
            ]
          })
          const first = node.body.find((part) => part.type === 'ExportNamedDeclaration' && part.declaration?.type === 'FunctionDeclaration')
          if (first && !names.includes('default') && !names.includes(name)) {
            report(first as Node)
          }
        },
      }
    },
  ),

  'next-link': rule(
    'Require `<Link>` of Next.js for a page of the same site.',
    'A plain `<a>` loads the whole app again. Use `<Link>` from `next/link`.',
    (_context, report) => ({
      'JSXOpeningElement[name.name="a"]': (node: Node) => {
        const href = jsxAttribute(node, 'href')?.value?.value
        // A file and an API route are not pages.
        if (typeof href === 'string' && /^\/(?!\/|api\/|.*\.\w+$)/.test(href) && !jsxAttribute(node, 'download') && !jsxAttribute(node, 'target')) {
          report(node)
        }
      },
    }),
  ),

  'next-client-error-boundary': rule(
    'Require `use client` in `error.tsx`.',
    'An error file must be a Client Component. Add \'use client\' at the top.',
    (context, report) => /(?:^|[/\\])app[/\\](?:.*[/\\])?(?:global-)?error\.[jt]sx$/.test(context.filename) && !hasDirective(context, 'use client')
      ? { ExportDefaultDeclaration: report }
      : {},
  ),

  'next-search-params-suspense': rule(
    'Require `Suspense` around `useSearchParams()` in a page.',
    'The build of a static page fails here. Move this to a component, and put `<Suspense>` around it in the page.',
    (context, report) => ENTRY_RE.test(context.filename)
      ? {
          'ExportDefaultDeclaration > FunctionDeclaration CallExpression': (node: Node) => {
            if (node.type === 'CallExpression' && importedName(context, node.callee as Node, ['next/navigation']) === 'useSearchParams') {
              report(node)
            }
          },
        }
      : {},
  ),

  'next-no-navigation-in-render': rule(
    'Disallow `router.push()` while a component renders.',
    'This runs on every render, and on the server. Use `redirect()`, an effect, or an event handler.',
    (context, report) => ({
      CallExpression(node) {
        const { callee } = node
        if (callee.type !== 'MemberExpression' || callee.object.type !== 'Identifier' || !/^(?:push|replace|refresh|back|forward)$/.test(propertyName(callee as Node) ?? '')) {
          return
        }
        const definition = findVariable(context, node, callee.object.name)?.defs[0]
        const init = definition?.type === 'Variable' ? definition.node.init : undefined
        if (init?.type === 'CallExpression' && importedName(context, init.callee as Node, ['next/navigation']) === 'useRouter' && isComponent(enclosingFunction(node))) {
          report(node)
        }
      },
    }),
  ),

  'next-no-date-in-render': rule(
    'Disallow the current time while a Client Component renders.',
    'The server and the browser give another time, so hydration fails. Set it in an effect, or pass it as a prop.',
    (context, report) => hasDirective(context, 'use client')
      ? {
          'NewExpression[callee.name="Date"][arguments.length=0]': (node: Node) => {
            if (isComponent(enclosingFunction(node))) {
              report(node)
            }
          },
        }
      : {},
  ),

  'next-fetch-options': rule(
    'Disallow a relative URL for `fetch` on the server, and cache options that contradict each other.',
    'On the server a relative URL fails, and `cache: \'no-store\'` with `revalidate` is ignored. Call the code directly, or fix the options.',
    (context, report) => {
      const isServerFile = (ENTRY_RE.test(context.filename) || ROUTE_RE.test(context.filename)) && !hasDirective(context, 'use client')
      return {
        CallExpression(node) {
          if (!isGlobal(context, node.callee as Node, 'fetch')) {
            return
          }
          const [url, options] = node.arguments
          const start = url ? staticText(url as Node) : ''
          const settings = options?.type === 'ObjectExpression' ? context.sourceCode.getText(options) : ''
          const isContradiction = /\bcache:\s*['"]no-store['"]/.test(settings) && /\brevalidate:\s*[1-9]/.test(settings)
          if ((isServerFile && /^\/(?!\/)/.test(start)) || isContradiction) {
            report(node)
          }
        },
      }
    },
  ),

  'next-route-handler': rule(
    'Disallow a default export in a route handler.',
    'Next.js ignores a default export in `route.ts`. Export a function named GET, POST, PUT, PATCH, or DELETE.',
    (context, report) => ROUTE_RE.test(context.filename) ? { ExportDefaultDeclaration: report } : {},
  ),
}
