import ts from 'typescript'

import { ancestors, enclosingFunction, findVariable, functionName, hasDirective, importedName, isGlobal, propertyName, rule, staticText } from './ast'

import type { Node } from './ast'
import type { Rule, Scope } from 'eslint'

const REQUEST_VALUE_RE = /\b(?:searchParams|form(?:Data)?)\.get\(|\breq(?:uest)?\.(?:query|params|body)\b/
const FILE_FUNCTIONS = new Set(['readFile', 'readFileSync', 'createReadStream', 'writeFile', 'writeFileSync', 'createWriteStream', 'unlink', 'unlinkSync', 'rm', 'rmSync'])
const FILE_MODULES = ['node:fs', 'fs', 'node:fs/promises', 'fs/promises']
const SESSION_NAME_RE = /session|token|auth|jwt/i
const GUARD_NAME_RE = /auth|session|user|permission|role|access|verify|require|ensure|guard|assert|protect|owner|admin|^can[A-Z]|^get(?:Server)?Viewer/i
const CHANGE_METHODS = new Set(['delete', 'deleteMany', 'update', 'updateMany', 'upsert'])

function typeOf(context: Rule.RuleContext, node: Node): ts.Type | undefined {
  const { getTypeAtLocation } = context.sourceCode.parserServices as { getTypeAtLocation?: (node: Node) => ts.Type }
  return getTypeAtLocation?.(node)
}

function typeParts(type: ts.Type): ts.Type[] {
  return type.isUnion() ? type.types : [type]
}

function isDate(type: ts.Type | undefined): boolean {
  return type !== undefined && typeParts(type).some(({ symbol }) => (symbol as ts.Symbol | undefined)?.name === 'Date')
}

/** A date, or an object or list with a date in it. */
function hasDate(type: ts.Type, checker: ts.TypeChecker | undefined, depth = 0): boolean {
  if (isDate(type)) {
    return true
  }
  if (!checker || depth > 2) {
    return false
  }
  return typeParts(type).some((part) => {
    const item = checker.getIndexTypeOfType(part, ts.IndexKind.Number)
    if (item) {
      return hasDate(item, checker, depth + 1)
    }
    return (part.flags & ts.TypeFlags.Object) !== 0
      && part.getCallSignatures().length === 0
      && checker.getPropertiesOfType(part).slice(0, 50).some((property) => hasDate(checker.getTypeOfSymbol(property), checker, depth + 1))
  })
}

function* descendants(context: Rule.RuleContext, node: Node, isClosed: (node: Node) => boolean = () => false): Generator<Node> {
  yield node
  if (isClosed(node)) {
    return
  }
  for (const key of context.sourceCode.visitorKeys[node.type] ?? []) {
    const value = node[key as keyof Node] as unknown
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child) {
        yield* descendants(context, child as Node, isClosed)
      }
    }
  }
}

/** `isInside(file)`, but not `existsSync(file)`, which says nothing about the folder */
function isCheck(call: Extract<Node, { type: 'CallExpression' }>): boolean {
  const name = call.callee.type === 'Identifier' ? call.callee.name : propertyName(call.callee as Node)
  return name !== undefined && !/exist|stat|access|^(?:Boolean|String|log|info|warn|error)$/i.test(name)
}

/** `!name`, `typeof name === 'string'`, or `name === ''` */
function isPresenceTest(node: Node): boolean {
  const { parent } = node
  return (parent?.type === 'UnaryExpression' && (parent.operator === '!' || parent.operator === 'typeof'))
    || (parent?.type === 'IfStatement')
    || (parent?.type === 'BinaryExpression' && [parent.left, parent.right].some((side) => side.type === 'Literal' && !side.value))
}

/** `if (!file.startsWith(folder))` is a check. */
function isPathChecked(variable: Scope.Variable | undefined, node: Node): boolean {
  return variable?.references.some(({ init, identifier }) => {
    if (init || identifier === node) {
      return false
    }
    const { parent } = identifier as Node
    // `file.startsWith(...)`, `path.relative(folder, file)`, or a call in a condition
    return (parent?.type === 'MemberExpression' && propertyName(parent as Node) === 'startsWith')
      || (parent?.type === 'CallExpression' && propertyName(parent.callee as Node) === 'relative')
      || (parent?.type === 'CallExpression' && isCheck(parent) && [...ancestors(parent)].some(({ parent: outer, child }) => outer.type === 'IfStatement' && outer.test === child))
  }) === true
}

/** A value of the request that nothing else in the file looks at, except for a check that it is there. */
function isUncheckedRequestValue(context: Rule.RuleContext, node: Node, visited = new Set<Node>()): boolean {
  if (visited.has(node)) {
    return false
  }
  visited.add(node)
  // Another function, such as `getSafePath(value)`, can check the value.
  const isOtherCall = (part: Node) => part.type === 'CallExpression'
    && !/^(?:path\.(?:join|resolve)|join|resolve|String|decodeURIComponent)$/.test(context.sourceCode.getText(part.callee))
  for (const part of descendants(context, node, isOtherCall)) {
    if (part.type === 'CallExpression' && /\b(?:searchParams|form(?:Data)?)\.get\($/.test(`${context.sourceCode.getText(part.callee)}(`)) {
      return true
    }
    if (part.type === 'MemberExpression' && /^req(?:uest)?\.(?:query|params|body)\.\w+$/.test(context.sourceCode.getText(part))) {
      const owner = enclosingFunction(part)
      const text = context.sourceCode.getText(part)
      // Another use of the same value in the function counts as a check.
      const isUsedElsewhere = owner && [...descendants(context, owner)].some((other) => other !== part
        && other.type === 'MemberExpression'
        && context.sourceCode.getText(other) === text
        && !isPresenceTest(other))
      if (!isUsedElsewhere) {
        return true
      }
    }
    if (part.type !== 'Identifier') {
      continue
    }
    const variable = findVariable(context, part, part.name)
    const definition = variable?.defs[0]
    const init = definition?.type === 'Variable' ? definition.node.init as Node | null | undefined : undefined
    // `const target = path.join(folder, name)`
    if (init?.type === 'CallExpression' && /^(?:path\.)?(?:join|resolve)$/.test(context.sourceCode.getText(init.callee)) && !isPathChecked(variable, part) && isUncheckedRequestValue(context, init, visited)) {
      return true
    }
    // The name of an uploaded file
    if (init && /\bform(?:Data)?\.get\(/.test(context.sourceCode.getText(init)) && part.parent.type === 'MemberExpression' && propertyName(part.parent as Node) === 'name') {
      return true
    }
    if (definition?.type !== 'Variable' || !definition.node.init || !REQUEST_VALUE_RE.test(context.sourceCode.getText(definition.node.init))) {
      continue
    }
    const others = variable?.references.filter(({ init, identifier }) => !init && identifier !== part) ?? []
    if (others.every(({ identifier }) => isPresenceTest(identifier as Node))) {
      return true
    }
  }
  return false
}

function option(node: Node | undefined, name: string): Node | undefined {
  if (node?.type !== 'ObjectExpression') {
    return undefined
  }
  for (const property of node.properties) {
    if (property.type === 'Property' && property.key.type === 'Identifier' && property.key.name === name) {
      return property.value as Node
    }
  }
  return undefined
}

function isCookieStore(context: Rule.RuleContext, node: Node): boolean {
  const definition = node.type === 'Identifier' ? findVariable(context, node, node.name)?.defs[0] : undefined
  const init = definition?.type === 'Variable' && definition.node.init ? context.sourceCode.getText(definition.node.init) : ''
  return /\bcookies(?:\(\)\)?)?$/.test(context.sourceCode.getText(node)) || /\bcookies\(\)$/.test(init)
}

/** `set('session', value)` or `set({ name: 'session', value })` without `httpOnly`. */
function isOpenSessionCookie([first, second, third]: Node[]): boolean {
  const isObject = first?.type === 'ObjectExpression'
  const name = isObject ? option(first, 'name') : first
  const value = isObject ? option(first, 'value') : second
  const options = isObject ? first : third
  const nameText = name?.type === 'Identifier' ? name.name : name && staticText(name)
  if (!nameText || !SESSION_NAME_RE.test(nameText) || (value?.type === 'Literal' && value.value === '')) {
    return false
  }
  if (!options) {
    return true
  }
  // Options from elsewhere cannot be judged here.
  if (options.type !== 'ObjectExpression' || options.properties.some(({ type }) => type === 'SpreadElement')) {
    return false
  }
  const httpOnly = option(options, 'httpOnly')
  return !httpOnly || (httpOnly.type === 'Literal' && httpOnly.value === false)
}

/** The values in `{ user, ...rest }` or in a template string. */
function partsOf(node: Node): Node[] {
  if (node.type === 'ObjectExpression') {
    return node.properties.map((property) => (property.type === 'Property' ? property.value : property.argument) as Node)
  }
  return node.type === 'TemplateLiteral' ? node.expressions as Node[] : [node]
}

export const valueRules: Record<string, Rule.RuleModule> = {
  'no-secret-fallback': rule(
    'Disallow a fixed text as the fallback of a secret.',
    'When the variable is missing, everybody knows this secret. Throw an error instead.',
    (context, report) => ({
      'LogicalExpression[operator=/^(?:\\?\\?|\\|\\|)$/]': (node: Node) => {
        if (
          node.type === 'LogicalExpression'
          && /^process\.env\.\w*(?:SECRET|PASSWORD|PRIVATE_KEY|API_KEY|SIGNING_KEY|TOKEN)$/.test(context.sourceCode.getText(node.left))
          && node.right.type === 'Literal'
          && Boolean(node.right.value)
        ) {
          report(node)
        }
      },
    }),
  ),

  'no-code-after-response': rule(
    'Require `return` after an error response in an `if`.',
    'The function goes on after this response and still does the work. Add `return`.',
    (context, report) => ({
      'IfStatement[alternate=null] > BlockStatement.consequent': (node: Node) => {
        const block = node as Extract<Node, { type: 'BlockStatement' }>
        const last = block.body.at(-1)
        const condition = block.parent
        const siblings = condition.parent?.type === 'BlockStatement' ? condition.parent.body : []
        if (last?.type !== 'ExpressionStatement' || siblings.at(-1) === condition) {
          return
        }
        if (/^(?:res|response|reply)\b[\s\S]*\.status(?:Code)?\(\s*[45]\d\d\s*\)[\s\S]*\.(?:json|send|end)\(/.test(context.sourceCode.getText(last))) {
          report(last as Node)
        }
      },
    }),
  ),

  'next-serializable-props': rule(
    'Disallow a `Date` in the props of `getServerSideProps` and `getStaticProps`.',
    'Next.js can only send JSON values here. Use `toISOString()`.',
    (context, report) => ({
      Property(node) {
        const type = typeOf(context, node.value as Node)
        const { program } = context.sourceCode.parserServices as { program?: ts.Program | null }
        if (!type || node.value.type === 'ObjectExpression' || !hasDate(type, program?.getTypeChecker())) {
          return
        }
        const isInProps = [...ancestors(node as Node)].some(({ parent }) => parent.type === 'Property' && parent.key.type === 'Identifier' && parent.key.name === 'props')
        if (isInProps && /^get(?:ServerSide|Static)Props$/.test(functionName(enclosingFunction(node) ?? node) ?? '')) {
          report(node)
        }
      },
    }),
  ),

  'no-sensitive-log': rule(
    'Disallow passwords, tokens, and whole request bodies in logs.',
    'Everybody who reads the logs can see this value. Log an id, or only the fields that you need.',
    (context, report) => ({
      CallExpression(node) {
        if (!/^(?:console|(?:[\w.]+\.)?(?:log|logger))\.(?:log|info|warn|error|debug|trace)$/.test(context.sourceCode.getText(node.callee))) {
          return
        }
        const isSecretName = (name: string) => /^(?:\w*password|passwd|authorization|\w*secret|(?:access|refresh|auth|session|reset|id)_?token|token|api_?key)$/i.test(name)
        for (const argument of node.arguments as Node[]) {
          const values = partsOf(argument)
          for (const value of values) {
            const name = value.type === 'Identifier' ? value.name : propertyName(value) ?? ''
            const isPlainValue = value.type === 'Identifier' || value.type === 'MemberExpression'
            const type = isPlainValue ? typeOf(context, value) : undefined
            const isError = /^(?:e|err|error|cause|reason)$/i.test(name)
            const hasSecret = !isError && type !== undefined && typeParts(type).some((part) => (
              (part.flags & ts.TypeFlags.Object) !== 0 && part.getProperties().some((property) => isSecretName(property.name))
            ))
            if (isPlainValue && (isSecretName(name) || hasSecret || /^req(?:uest)?\.(?:body|headers|cookies)$/.test(context.sourceCode.getText(value)))) {
              report(value)
            }
          }
        }
      },
    }),
  ),

  'no-open-redirect': rule(
    'Disallow a redirect to a value of the request.',
    'The request decides where the user goes, so a link can lead to another site. Accept only known paths.',
    (context, report) => ({
      CallExpression(node) {
        const isRedirect = importedName(context, node.callee as Node, ['next/navigation']) === 'redirect'
          || (propertyName(node.callee as Node) === 'redirect' && node.callee.type === 'MemberExpression')
        const target = node.arguments.at(isRedirect && node.arguments[0]?.type === 'Literal' ? 1 : 0)
        if (isRedirect && target && isUncheckedRequestValue(context, target as Node)) {
          report(node)
        }
      },
    }),
  ),

  'no-request-forgery': rule(
    'Disallow `fetch` of a URL that the request gives.',
    'The server then calls any address for the user, also internal ones. Accept only known hosts.',
    (context, report) => ({
      CallExpression(node) {
        const url = node.arguments[0] as Node | undefined
        if (!isGlobal(context, node.callee as Node, 'fetch') || !url || (url.type !== 'Identifier' && url.type !== 'MemberExpression')) {
          return
        }
        let root: Node = url
        while (root.type === 'MemberExpression') {
          root = root.object as Node
        }
        const definition = root.type === 'Identifier' ? findVariable(context, root, root.name)?.defs[0] : undefined
        const init = definition?.type === 'Variable' && definition.node.init ? context.sourceCode.getText(definition.node.init) : ''
        const isFromRequest = REQUEST_VALUE_RE.test(init) || /\breq(?:uest)?\.json\(\)/.test(init)
        // Any other use of the value counts as a check of it.
        const uses = context.sourceCode.getText(enclosingFunction(node)).split(context.sourceCode.getText(url)).length - 1
        const isDeclaredHere = url.type === 'Identifier' ? 2 : 1
        if (isFromRequest && uses <= isDeclaredHere) {
          report(node)
        }
      },
    }),
  ),

  'no-timing-unsafe-comparison': rule(
    'Disallow `===` for signatures.',
    'The time of this comparison helps to guess the value. Use `crypto.timingSafeEqual()`.',
    (_context, report) => ({
      'BinaryExpression[operator=/^[!=]==$/]': (node: Node) => {
        const expr = node as Extract<Node, { type: 'BinaryExpression' }>
        const names = [expr.left, expr.right].map((side) => side.type === 'Identifier' ? side.name.replace(/^undefined$/, '') : propertyName(side as Node) ?? '')
        if (names.every(Boolean) && names.some((name) => /(?:signature|hmac)$/i.test(name))) {
          report(expr)
        }
      },
    }),
  ),

  'no-new-value-in-selector': rule(
    'Disallow a store selector that returns a new object or array.',
    'The value is new each time, so the component renders in a loop. Select one value, or wrap the selector in `useShallow()`.',
    (context, report) => ({
      'CallExpression[arguments.length=1] > ArrowFunctionExpression[body.type=/^(?:Object|Array)Expression$/]': (node: Node) => {
        const callee = (node.parent as Extract<Node, { type: 'CallExpression' }>).callee as Node
        if (callee.type !== 'Identifier' || !/^use[A-Z]/.test(callee.name)) {
          return
        }
        const definition = findVariable(context, node, callee.name)?.defs[0]
        const init = definition?.type === 'Variable' && definition.node.init ? context.sourceCode.getText(definition.node.init) : ''
        if (/^use\w*Store$/.test(callee.name) || /^create(?:<[\s\S]*?>)?\(/.test(init)) {
          report(node)
        }
      },
    }),
  ),

  'query-key-has-inputs': rule(
    'Require every value that `queryFn` uses in `queryKey`.',
    'The query uses a value that is not in its key, so a change shows the old data. Add it to `queryKey`.',
    (context, report) => ({
      ObjectExpression(node) {
        const key = option(node, 'queryKey')
        const load = option(node, 'queryFn')
        const owner = enclosingFunction(node)
        if (key?.type !== 'ArrayExpression' || !load || !owner) {
          return
        }
        const keyText = context.sourceCode.getText(key)
        for (const part of descendants(context, load)) {
          if (part.type !== 'Identifier' || (part.parent.type === 'MemberExpression' && part.parent.property === part && !part.parent.computed)) {
            continue
          }
          const definition = findVariable(context, part, part.name)?.defs[0]
          const position = definition?.name.range?.[0] ?? 0
          const isFromComponent = definition !== undefined
            && position > (owner.range?.[0] ?? 0)
            && (position < (load.range?.[0] ?? 0) || position > (load.range?.[1] ?? 0))
          const isCalled = part.parent.type === 'CallExpression' && part.parent.callee === part
          const isObjectWithFunctions = /(?:client|api|service|router|ref)$/i.test(part.name)
          const isFunctionValue = (typeOf(context, part)?.getCallSignatures().length ?? 0) > 0
          if (isFromComponent && !isCalled && !isObjectWithFunctions && !isFunctionValue && !new RegExp(`\\b${part.name.replaceAll('$', String.raw`\$`)}\\b`).test(keyText)) {
            report(key)
            return
          }
        }
      },
    }),
  ),

  'no-path-traversal': rule(
    'Disallow a file path with a value of the request.',
    'A value such as `../../.env` reads any file. Accept only known names, or check the resolved path.',
    (context, report) => ({
      CallExpression(node) {
        const path = node.arguments[0]
        if (path && FILE_FUNCTIONS.has(importedName(context, node.callee as Node, FILE_MODULES) ?? '') && isUncheckedRequestValue(context, path as Node)) {
          report(node)
        }
      },
    }),
  ),

  'require-secure-session-cookie': rule(
    'Require `httpOnly` for a cookie with a session or token.',
    'Without `httpOnly: true` any script on the page can read this cookie. Also set `secure` and `sameSite`.',
    (context, report) => ({
      CallExpression(node) {
        const { callee } = node
        if (callee.type !== 'MemberExpression' || propertyName(callee as Node) !== 'set') {
          return
        }
        if (isCookieStore(context, callee.object as Node) && isOpenSessionCookie(node.arguments as Node[])) {
          report(node)
        }
      },
    }),
  ),

  'no-reference-comparison': rule(
    'Disallow `===` between two dates, or with a new object or array.',
    'This compares the reference, not the content, so it is never equal. Compare `getTime()` or the fields.',
    (context, report) => ({
      BinaryExpression(node) {
        if (node.operator !== '===' && node.operator !== '==') {
          return
        }
        const isNew = [node.left, node.right].some(({ type }) => type === 'ObjectExpression' || type === 'ArrayExpression')
        if (isNew || (isDate(typeOf(context, node.left as Node)) && isDate(typeOf(context, node.right as Node)))) {
          report(node)
        }
      },
    }),
  ),

  'no-or-default-for-number': rule(
    'Require `??` instead of `||` for the default of a number.',
    '`||` also replaces 0. Use `??`.',
    (context, report) => ({
      'LogicalExpression[operator="||"]': (node: Node) => {
        const expr = node as Extract<Node, { type: 'LogicalExpression' }>
        if (expr.right.type === 'Literal' && !expr.right.value) {
          return
        }
        const left = typeOf(context, expr.left as Node)
        const right = typeOf(context, expr.right as Node)
        const isOptionalNumber = left?.isUnion()
          && left.types.some(({ flags }) => (flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)) !== 0)
          && left.types.every(({ flags }) => (flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null | ts.TypeFlags.NumberLike)) !== 0)
        if (isOptionalNumber && right && (right.flags & ts.TypeFlags.NumberLike) !== 0) {
          report(expr)
        }
      },
    }),
  ),

  'no-ignored-settled': rule(
    'Require the result of `Promise.allSettled()` to be used.',
    '`Promise.allSettled()` never fails, so these errors are lost. Check the results, or use `Promise.all()`.',
    (_context, report) => ({
      'ExpressionStatement > AwaitExpression > CallExpression[callee.object.name="Promise"][callee.property.name="allSettled"]': report,
    }),
  ),

  'no-stale-effect': rule(
    'Require a cleanup in an effect that sets state after a request.',
    'When a dependency changes, an old and slow answer can replace the new one. Ignore it in a cleanup function, or use a data library.',
    (context, report) => {
      const isSetter = (node: Node): boolean => {
        if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') {
          return false
        }
        const definition = findVariable(context, node, node.callee.name)?.defs[0]
        return definition?.type === 'Variable'
          && definition.node.id.type === 'ArrayPattern'
          && definition.node.init?.type === 'CallExpression'
          && importedName(context, definition.node.init.callee as Node, ['react']) === 'useState'
      }
      return {
        CallExpression(node) {
          const [effect, dependencies] = node.arguments as Node[]
          if (
            importedName(context, node.callee as Node, ['react']) !== 'useEffect'
            || effect?.type !== 'ArrowFunctionExpression'
            || effect.body.type !== 'BlockStatement'
            || dependencies?.type !== 'ArrayExpression'
            || dependencies.elements.length === 0
            || effect.body.body.some((statement) => statement.type === 'ReturnStatement' && statement.argument)
          ) {
            return
          }
          for (const part of descendants(context, effect.body as Node)) {
            if (!isSetter(part)) {
              continue
            }
            const owner = enclosingFunction(part)
            const isAfterThen = owner?.parent?.type === 'CallExpression' && owner.parent.callee.type === 'MemberExpression' && propertyName(owner.parent.callee as Node) === 'then'
            const isAfterAwait = owner !== effect && owner !== undefined && 'async' in owner && owner.async
              && [...descendants(context, owner)].some(({ type, range }) => type === 'AwaitExpression' && (range?.[0] ?? 0) < (part.range?.[1] ?? 0))
            if (isAfterThen || isAfterAwait) {
              report(part)
              return
            }
          }
        },
      }
    },
  ),

  'next-server-action-auth': rule(
    'Require a check of the user in a Server Action that changes or deletes data.',
    'Anybody can call a Server Action. Check the session and the permission of the user first.',
    (context, report) => {
      if (!hasDirective(context, 'use server')) {
        return {}
      }
      return {
        // `export async function save()` and `export const save = async () => {}`
        'ExportNamedDeclaration > FunctionDeclaration[async=true], ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > ArrowFunctionExpression[async=true]': (node: Node) => {
          const parts = [...descendants(context, node)]
          const change = parts.find((part) => part.type === 'AwaitExpression'
            && part.argument.type === 'CallExpression'
            && CHANGE_METHODS.has(propertyName(part.argument.callee as Node) ?? ''))
          const isCheckedFirst = parts.some((part) => part.type === 'CallExpression'
            && (part.range?.[0] ?? 0) < (change?.range?.[0] ?? 0)
            && GUARD_NAME_RE.test(part.callee.type === 'Identifier' ? part.callee.name : propertyName(part.callee as Node) ?? ''))
          if (change && !isCheckedFirst) {
            report(node)
          }
        },
      }
    },
  ),

  'next-no-change-in-get': rule(
    'Disallow changing data in a GET handler.',
    'A crawler, a prefetch, or an image on another site can call GET. Use POST, PATCH, or DELETE.',
    (context, report) => /(?:^|[/\\])route\.[jt]s$/.test(context.filename)
      ? {
          AwaitExpression(node) {
            const call = node.argument
            if (call.type !== 'CallExpression' || !/^(?:create|createMany|update|updateMany|upsert|delete|deleteMany)$/.test(propertyName(call.callee as Node) ?? '')) {
              return
            }
            const input = call.arguments[0] as Node | undefined
            const owner = enclosingFunction(node)
            if ((option(input, 'where') || option(input, 'data')) && owner?.type === 'FunctionDeclaration' && owner.id.name === 'GET') {
              report(call as Node)
            }
          },
        }
      : {},
  ),
}
