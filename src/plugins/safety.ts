import { ancestors, enclosingFunction, findVariable, functionName, importedName, isFixedText, isFunction, isComponent, isGlobal, propertyName, rule, staticText, targetName } from './ast'

import type { Node } from './ast'
import type { Rule } from 'eslint'

const SQL_RE = /^\s*(?:select\s[\s\S]*\sfrom\s|insert\s+into\s|update\s+\S+\s+set\s|delete\s+from\s)/i
const SECRET_NAME_RE = /(?:api_?key|secret|password|passwd|private_?key|access_?token|auth_?token)$/i
const KNOWN_SECRET_RE = /^(?:sk_live_|sk-(?=[\w-]*\d)[\w-]{32}|gh[pousr]_|github_pat_|AKIA[0-9A-Z]{16}|AIza|glpat-|xox[abprs]-|-----BEGIN [A-Z ]*PRIVATE KEY)/
// `ghp_abcdefgh...` in a test or a document is made up.
const MADE_UP_RE = /abcdefg|1234567|example|placeholder|x{6}|0{6}/i
const RANDOM_NAME_RE = /token|secret|password|otp|nonce|csrf|session_?id|api_?key|salt|invite_?code|reset_?code/i
const MUTATORS = new Set(['push', 'pop', 'shift', 'unshift', 'splice', 'sort', 'reverse', 'fill', 'copyWithin', 'set', 'add', 'delete', 'clear'])
const ARRAY_MUTATORS = new Set(['push', 'pop', 'shift', 'unshift', 'splice', 'sort', 'reverse', 'fill'])
const BODY_READERS = new Set(['json', 'text', 'blob', 'arrayBuffer', 'formData', 'bytes'])
const PLACEHOLDER_RE = /\bin (?:a )?real(?:-world)? (?:app|application|implementation|project|system|scenario)\b|\bin (?:a )?production(?: app(?:lication)?)?,? (?:you|we)(?:'d| would| should)\b|\bplaceholder (?:implementation|logic|for now)\b|\b(?:replace|swap) (?:this|it) with (?:a |an |the |your )?(?:real|actual)\b|\b(?:your|rest of the|existing) (?:code|logic|implementation) (?:goes )?here\b/i

function isFetch(context: Rule.RuleContext, node: Node | null | undefined): boolean {
  return node?.type === 'CallExpression' && isGlobal(context, node.callee as Node, 'fetch')
}

function isBodyRead(node: Node): boolean {
  const { parent } = node
  return parent?.type === 'MemberExpression'
    && parent.object === node
    && BODY_READERS.has(propertyName(parent) ?? '')
}

// A helper such as `randomPart()` that builds a key
function isUsedForSecret(context: Rule.RuleContext, node: Node, name: string): boolean {
  const references = findVariable(context, node, name)?.references ?? []
  return references.some(({ identifier }) => {
    for (let current: Node | undefined = identifier as Node; current; current = current.parent as Node | undefined) {
      if (RANDOM_NAME_RE.test((isFunction(current) ? functionName(current) : targetName(current)) ?? '')) {
        return true
      }
    }
    return false
  })
}

export const safetyRules: Record<string, Rule.RuleModule> = {
  'no-sql-injection': rule(
    'Disallow values inside the text of an SQL query.',
    'A value in the text of a query allows SQL injection. Pass it as a parameter.',
    (context, report) => {
      // A list such as `$2, $3` gives places for parameters.
      const isPlaceholders = (node: Node): boolean => {
        const definition = node.type === 'Identifier' ? findVariable(context, node, node.name)?.defs[0] : undefined
        const init = definition?.type === 'Variable' && definition.node.init ? context.sourceCode.getText(definition.node.init) : ''
        // `ids.map(() => '?').join(', ')`, or `ids.map((_, i) => `$${i + 1}`).join(', ')` with the index only
        const list = /^[\w$.]+(?:\([^()]*\))?\s*\.(map|fill)\((.*)\)\s*\.join\((?:'[^']*'|"[^"]*")\)$/s.exec(init)
        return list?.[1] === 'fill'
          ? /^(['"`])\?\1$/.test(list[2] ?? '')
          : /^\([^)]*\)\s*=>\s*(['"`])\?\1$|^\(\w+,\s*(\w+)\)\s*=>\s*`\$\$\{\2(?:\s*\+\s*\d+)?\}`$/.test(list?.[2] ?? '')
      }
      const check = (node: Node) => {
        if (node.type === 'TemplateLiteral' && node.expressions.every((expression) => isPlaceholders(expression as Node))) {
          return
        }
        const isPart = node.parent?.type === 'BinaryExpression' || node.parent?.type === 'TaggedTemplateExpression'
        if (!isPart && !isFixedText(node) && SQL_RE.test(staticText(node))) {
          report(node)
        }
      }
      return { TemplateLiteral: check, BinaryExpression: check }
    },
  ),

  'no-shell-injection': rule(
    'Disallow values inside a shell command.',
    'A value in a shell command allows command injection. Use `execFile` or `spawn` with a list of arguments.',
    (context, report) => ({
      CallExpression(node) {
        let callee = node.callee as Node
        const definition = callee.type === 'Identifier' ? findVariable(context, callee, callee.name)?.defs[0] : undefined
        const init = definition?.type === 'Variable' ? definition.node.init : undefined
        // `const run = promisify(exec)`
        if (init?.type === 'CallExpression' && importedName(context, init.callee as Node, ['node:util', 'util']) === 'promisify') {
          callee = init.arguments[0] as Node
        }
        const name = importedName(context, callee, ['node:child_process', 'child_process'])
        const argument = node.arguments[0]
        // `const command = `...``
        const source = argument?.type === 'Identifier' ? findVariable(context, node, argument.name)?.defs[0] : undefined
        const command = source?.type === 'Variable' ? source.node.init : argument
        if ((name === 'exec' || name === 'execSync') && command && !isFixedText(command as Node) && command.type !== 'Identifier') {
          report(node)
        }
      },
    }),
  ),

  'no-insecure-random': rule(
    'Disallow `Math.random()` for tokens, passwords, and codes.',
    'Math.random() can be predicted. Use `crypto.randomUUID()` or `crypto.getRandomValues()`.',
    (context, report) => ({
      'MemberExpression[object.name="Math"][property.name="random"]': (node: Node) => {
        for (let current: Node | undefined = node; current; current = current.parent as Node | undefined) {
          const name = isFunction(current) ? functionName(current) : targetName(current)
          if (name && (RANDOM_NAME_RE.test(name) || (isFunction(current) && isUsedForSecret(context, current, name)))) {
            report(node)
            return
          }
        }
      },
    }),
  ),

  'no-hardcoded-secret': rule(
    'Disallow keys, tokens, and passwords in the code.',
    'This looks like a secret. Read it from the environment, and replace the leaked one.',
    (context, report) => ({
      'Literal, TemplateLiteral[expressions.length=0]': (node: Node) => {
        const { knownFormatsOnly = false } = (context.options[0] ?? {}) as { knownFormatsOnly?: boolean }
        const value = staticText(node).trim()
        if (value === '?' || MADE_UP_RE.test(value)) {
          return
        }
        // The mark of gitleaks for a value that is only a sample.
        if (context.sourceCode.lines[(node.loc?.start.line ?? 1) - 1]?.includes('gitleaks:allow')) {
          return
        }
        const name = node.parent?.type === 'Property' && node.parent.value !== node ? '' : targetName(node.parent as Node) ?? ''
        const looksRandom = /^[\w+/=.-]{20,}$/.test(value) && /\d/.test(value) && /[a-z]/i.test(value)
        if (KNOWN_SECRET_RE.test(value) || (!knownFormatsOnly && SECRET_NAME_RE.test(name) && looksRandom)) {
          report(node)
        }
      },
    }),
    [{ type: 'object', properties: { knownFormatsOnly: { type: 'boolean' } }, additionalProperties: false }],
  ),

  'no-disabled-tls': rule(
    'Disallow turning off the check of TLS certificates.',
    'Without this check anybody can read the traffic. Add the certificate of the server instead.',
    (_context, report) => ({
      'Property[key.name="rejectUnauthorized"][value.value=false]': report,
      'AssignmentExpression[left.property.name="NODE_TLS_REJECT_UNAUTHORIZED"]': report,
    }),
  ),

  'no-post-message-any-origin': rule(
    'Disallow `postMessage` to every origin.',
    'Any site can read this message. Name the origin of the receiver.',
    (_context, report) => ({
      'CallExpression[callee.property.name="postMessage"][arguments.1.value="*"]': report,
    }),
  ),

  'no-token-in-storage': rule(
    'Disallow tokens and passwords in `localStorage` and `sessionStorage`.',
    'Any script on the page can read this. Keep it in an HttpOnly cookie.',
    (_context, report) => ({
      'CallExpression[callee.property.name="setItem"]': (node: Node) => {
        const key = (node as Extract<Node, { type: 'CallExpression' }>).arguments[0]
        if (key?.type === 'Literal' && /(?:^|[^a-z])(?:access|auth|refresh|id)?_?-?(?:token|jwt|password|secret)$/i.test(String(key.value))) {
          report(node)
        }
      },
    }),
  ),

  'no-unchecked-fetch': rule(
    'Require a check of `response.ok` or `response.status` before the body is read.',
    '`fetch` does not fail on a 404 or 500. Check `response.ok` before you read the body.',
    (context, report) => ({
      'ExpressionStatement > AwaitExpression': (node: Node) => {
        if (node.type === 'AwaitExpression' && isFetch(context, node.argument as Node)) {
          report(node)
        }
      },
      VariableDeclarator(node) {
        if (node.id.type !== 'Identifier' || node.init?.type !== 'AwaitExpression' || !isFetch(context, node.init.argument as Node)) {
          return
        }
        const references = (findVariable(context, node, node.id.name)?.references ?? []).filter((reference) => !reference.init)
        if (references.length > 0 && references.every((reference) => isBodyRead(reference.identifier as Node))) {
          report(node)
        }
      },
      CallExpression(node) {
        const callback = node.arguments[0]
        if (
          node.callee.type === 'MemberExpression'
          && propertyName(node.callee as Node) === 'then'
          && isFetch(context, node.callee.object as Node)
          && callback?.type === 'ArrowFunctionExpression'
          && callback.body.type === 'CallExpression'
          && callback.body.callee.type === 'MemberExpression'
          && callback.params[0]?.type === 'Identifier'
          && callback.body.callee.object.type === 'Identifier'
          && callback.body.callee.object.name === callback.params[0].name
          && BODY_READERS.has(propertyName(callback.body.callee as Node) ?? '')
        ) {
          report(node)
        }
      },
    }),
  ),

  'no-float-cents': rule(
    'Require `Math.round()` when a parsed amount is multiplied by 100.',
    'This can give 1998.9999999999998, and `Math.floor` then takes a cent away. Use `Math.round(amount * 100)`.',
    (context, report) => ({
      'BinaryExpression[operator="*"]': (node: Node) => {
        const expr = node as Extract<Node, { type: 'BinaryExpression' }>
        const isParsed = [expr.left, expr.right].some((side) => side.type === 'CallExpression'
          && /^(?:Number\.)?parseFloat$|^Number$/.test(context.sourceCode.getText(side.callee)))
        const isHundred = [expr.left, expr.right].some((side) => side.type === 'Literal' && side.value === 100)
        const isRounded = expr.parent.type === 'CallExpression' && /^Math\.round$/.test(context.sourceCode.getText(expr.parent.callee))
        // `Number(whole) * 100 + Number(fraction)` has whole numbers only.
        const isPartOfSum = expr.parent.type === 'BinaryExpression' && expr.parent.operator === '+'
        if (isParsed && isHundred && !isRounded && !isPartOfSum) {
          report(expr)
        }
      },
    }),
  ),

  'no-localhost-fetch': rule(
    'Disallow `fetch` of a fixed localhost URL.',
    'This works only on your machine. Read the address from the environment, or call the code directly.',
    (context, report) => ({
      CallExpression(node) {
        const url = node.arguments[0]
        if (url && isGlobal(context, node.callee as Node, 'fetch') && /^https?:\/\/(?:localhost|127\.0\.0\.1)\b/.test(staticText(url as Node))) {
          report(node)
        }
      },
    }),
  ),

  'no-stale-state-update': rule(
    'Require the function form of a state setter after `await`.',
    'The value is old after `await`, so another change gets lost. Use `setCount((count) => count + 1)`.',
    (context, report) => ({
      CallExpression(node) {
        const { callee } = node
        const definition = callee.type === 'Identifier' ? findVariable(context, node, callee.name)?.defs[0] : undefined
        const declarator = definition?.type === 'Variable' ? definition.node : undefined
        if (
          declarator?.id.type !== 'ArrayPattern'
          || declarator.init?.type !== 'CallExpression'
          || importedName(context, declarator.init.callee as Node, ['react']) !== 'useState'
        ) {
          return
        }
        const state = declarator.id.elements[0]
        const value = node.arguments[0]
        const owner = enclosingFunction(node)
        if (state?.type !== 'Identifier' || !value || value.type === 'Identifier' || isFunction(value as Node)) {
          return
        }
        if (!owner || !('async' in owner && owner.async)) {
          return
        }
        const valueRange = value.range ?? [0, 0]
        const usesState = findVariable(context, node, state.name)?.references.some(({ identifier }) => {
          const position = identifier.range?.[0] ?? -1
          return position >= valueRange[0] && position < valueRange[1]
        })
        const before = context.sourceCode.getText(owner).slice(0, (node.range?.[0] ?? 0) - (owner.range?.[0] ?? 0))
        if (usesState && /\bawait\b/.test(before)) {
          report(node)
        }
      },
    }),
  ),

  'no-open-cors': rule(
    'Disallow credentials for every origin.',
    'Any site can then read the answer as the signed-in user. Compare the origin with a list first.',
    (context, report) => ({
      ObjectExpression(node) {
        const find = (name: string) => node.properties.find((property) => property.type === 'Property'
          && property.key.type === 'Literal'
          && String(property.key.value).toLowerCase() === name)
        const origin = find('access-control-allow-origin')
        const credentials = find('access-control-allow-credentials')
        if (origin?.type !== 'Property' || credentials?.type !== 'Property' || !context.sourceCode.getText(credentials.value).includes('true')) {
          return
        }
        const variable = origin.value.type === 'Identifier' ? findVariable(context, node, origin.value.name) : undefined
        const definition = variable?.defs[0]
        const source = context.sourceCode.getText(definition?.type === 'Variable' && definition.node.init ? definition.node.init : origin.value)
        const isChecked = (variable?.references.filter(({ init }) => !init).length ?? 0) > 1
        if (/\bget\(\s*['"]origin['"]\s*\)|headers\.origin\b|^['"]\*['"]$/i.test(source) && !isChecked) {
          report(origin as Node)
        }
      },
    }),
  ),

  'no-state-mutation': rule(
    'Disallow changing a `useState` value or a prop in place.',
    'React does not see this change, and other components can break. Make a copy first, such as `items.toSorted()`.',
    (context, report) => {
      const isState = (node: Node): boolean => {
        let root = node
        while (root.type === 'MemberExpression') {
          root = root.object as Node
        }
        if (root.type !== 'Identifier') {
          return false
        }
        const definition = findVariable(context, root, root.name)?.defs[0]
        const declarator = definition?.type === 'Variable' ? definition.node : undefined
        return declarator?.id.type === 'ArrayPattern'
          && declarator.id.elements[0]?.type === 'Identifier'
          && declarator.id.elements[0].name === root.name
          && declarator.init?.type === 'CallExpression'
          && importedName(context, declarator.init.callee as Node, ['react']) === 'useState'
      }
      // `items` of `function List({ items })`
      const isProp = (node: Node): boolean => {
        if (node.type !== 'Identifier') {
          return false
        }
        const definition = findVariable(context, node, node.name)?.defs[0]
        return definition?.type === 'Parameter'
          && isComponent(definition.node as Node)
          && definition.node.params[0]?.type === 'ObjectPattern'
      }
      return {
        CallExpression(node) {
          const { callee } = node
          if (callee.type === 'MemberExpression' && ARRAY_MUTATORS.has(propertyName(callee as Node) ?? '') && isProp(callee.object as Node)) {
            report(node)
          }
          if (callee.type === 'MemberExpression' && MUTATORS.has(propertyName(callee as Node) ?? '') && isState(callee.object as Node)) {
            report(node)
          }
        },
        AssignmentExpression(node) {
          if (node.left.type === 'MemberExpression' && isState(node.left as Node)) {
            report(node)
          }
        },
      }
    },
  ),

  'no-await-in-loop': rule(
    'Disallow `await` for each item of a list.',
    'Each item waits for the one before. Use `Promise.all(items.map(...))`, or say in a comment why the order matters.',
    (context, report) => ({
      AwaitExpression(node) {
        for (const { parent, child } of ancestors(node)) {
          // A retry, a page after page, or a stream needs its order.
          if (/^(?:ForStatement|WhileStatement|DoWhileStatement)$/.test(parent.type)) {
            return
          }
          if (parent.type === 'ForOfStatement' && parent.body === child) {
            // A comment above the loop or at its start says why.
            const isExplained = context.sourceCode.getCommentsBefore(parent).length > 0
              || context.sourceCode.getCommentsBefore((child.type === 'BlockStatement' ? child.body[0] : undefined) ?? child).length > 0
            // A pause between the calls keeps to a limit of the other side.
            const hasPause = /\bawait (?:sleep|delay|wait|pause|setTimeout)\w*\(/i.test(context.sourceCode.getText(child))
            if (!parent.await && !isExplained && !hasPause) {
              report(node)
            }
            return
          }
        }
      },
    }),
  ),

  'no-placeholder-comment': rule(
    'Disallow comments that say that the real code is missing.',
    'This comment says that the code is not finished. Finish it, or throw an error that says what is missing.',
    (context) => ({
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (PLACEHOLDER_RE.test(comment.value) && comment.loc) {
            context.report({ loc: comment.loc, messageId: 'report' })
          }
        }
      },
    }),
  ),
}
