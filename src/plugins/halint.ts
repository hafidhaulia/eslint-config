import ts from 'typescript'

import { strictTsconfig } from './strict-tsconfig'

import type { ESLint, Rule, Scope } from 'eslint'

const ASSET_FILE_RE = /\.(?:avif|gif|jpe?g|png|svg|webp)(?:\?.*)?$/

const TEST_CASE_IDENTIFIERS = new Set(['it', 'test'])
const TEST_CASE_MODIFIERS = new Set([
  'concurrent',
  'each',
  'fail',
  'failing',
  'fails',
  'for',
  'only',
  'runIf',
  'sequential',
  'skip',
  'skipIf',
])
const TEST_IDENTIFIERS = new Set(['describe', 'it', 'test', 'suite', 'context', 'specify'])
const ASSERTION_CALL_RE = /^(?:expect|assert)/
const FOCUSED_TEST_IDENTIFIERS = new Set(['fit', 'fdescribe'])
const SKIPPED_TEST_IDENTIFIERS = new Set(['xdescribe', 'xit', 'xtest'])
const UNFINISHED_ERROR_PATTERN = /\bnot implemented\b|^\s*todo\b/i
const EXPECTED_CATCH_COMMENT = /^\s*expected:\s*\S/i
const DOUBLE_CAST_INTERMEDIATE_TYPES = new Set(['TSUnknownKeyword', 'TSNeverKeyword', 'TSAnyKeyword'])
const BUILTIN_ERROR_CLASSES = new Set([
  'Error',
  'TypeError',
  'RangeError',
  'SyntaxError',
  'ReferenceError',
  'URIError',
  'EvalError',
  'AggregateError',
])

const AST_CHILD_SKIP_KEYS = new Set(['parent', 'loc', 'range', 'tokens', 'comments'])

function isVoidOfParam(node: Rule.Node, paramName: string | null): boolean {
  return (
    node.type === 'UnaryExpression'
    && node.operator === 'void'
    && (paramName === null || (node.argument.type === 'Identifier' && node.argument.name === paramName))
  )
}

function isLoggingCall(node: Rule.Node): boolean {
  if (node.type !== 'CallExpression' || node.callee.type !== 'MemberExpression') {
    return false
  }
  const obj = node.callee.object
  return obj.type === 'Identifier' && (obj.name === 'console' || obj.name === 'logger')
}

function hasHandledError(root: Rule.Node, paramName: string | null): boolean {
  let handled = false
  const visit = (node: unknown): void => {
    if (handled || !node || typeof node !== 'object') {
      return
    }
    if (Array.isArray(node)) {
      for (const item of node) {
        visit(item)
      }
      return
    }
    const astNode = node as Rule.Node & Record<string, unknown>
    if (typeof astNode.type !== 'string') {
      return
    }
    if (astNode.type === 'ThrowStatement' || isLoggingCall(astNode)) {
      handled = true
      return
    }
    if (isVoidOfParam(astNode, paramName)) {
      return
    }
    if (paramName !== null && astNode.type === 'Identifier' && astNode.name === paramName) {
      handled = true
      return
    }
    for (const [key, value] of Object.entries(astNode)) {
      if (AST_CHILD_SKIP_KEYS.has(key)) {
        continue
      }
      if (key === 'property' && astNode.type === 'MemberExpression' && !astNode.computed) {
        continue
      }
      visit(value)
    }
  }
  visit(root)
  return handled
}

function hasMemberProperty(node: Rule.Node, roots: Set<string>, propName: string): boolean {
  let current: Rule.Node = node
  let foundProp = false
  while (current.type === 'MemberExpression') {
    if (current.property.type === 'Identifier' && current.property.name === propName) {
      foundProp = true
    }
    current = current.object as Rule.Node
  }
  return foundProp && current.type === 'Identifier' && roots.has(current.name)
}

function isSilentCatchHandler(handler: Rule.Node): boolean {
  if (handler.type !== 'ArrowFunctionExpression' && handler.type !== 'FunctionExpression') {
    return false
  }
  const firstParam = handler.params[0]
  const paramName = firstParam?.type === 'Identifier' ? firstParam.name : null
  if (handler.body.type === 'BlockStatement') {
    return !hasHandledError(handler.body as Rule.Node, paramName)
  }
  return !hasHandledError(handler.body as Rule.Node, paramName)
}

const noDoubleCast: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow double type assertions (`x as unknown as T`).',
    },
    schema: [],
    messages: {
      noDoubleCast: 'Avoid double type assertions (`as unknown as T`). Fix the underlying types or validate with a type guard.',
    },
  },
  create(context) {
    return {
      TSAsExpression(node: Rule.Node) {
        const inner = Reflect.get(node, 'expression') as {
          type?: string
          expression?: { type?: string, name?: string }
          typeAnnotation?: { type?: string }
        } | undefined
        if (
          inner?.type === 'TSAsExpression'
          && !(inner.expression?.type === 'Identifier' && inner.expression.name === 'globalThis')
          && inner.typeAnnotation?.type
          && DOUBLE_CAST_INTERMEDIATE_TYPES.has(inner.typeAnnotation.type)
        ) {
          context.report({
            node,
            messageId: 'noDoubleCast',
          })
        }
      },
    }
  },
}

const noUnvalidatedJsonParse: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow unvalidated `JSON.parse(...) as T` and `response.json() as T` assertions.',
    },
    schema: [],
    messages: {
      noUnvalidatedJsonParse: 'Do not cast the result of `JSON.parse(...)` or `.json()`. Validate the parsed value (e.g. with Zod or a type guard) first.',
    },
  },
  create(context) {
    return {
      TSAsExpression(node: Rule.Node) {
        const typeAnnotation = Reflect.get(node, 'typeAnnotation') as { type?: string } | undefined
        if (typeAnnotation?.type === 'TSUnknownKeyword') {
          return
        }
        let inner = Reflect.get(node, 'expression') as Rule.Node
        if (inner.type === 'AwaitExpression') {
          inner = inner.argument as Rule.Node
        }
        if (
          inner.type !== 'CallExpression'
          || inner.callee.type !== 'MemberExpression'
          || inner.callee.property.type !== 'Identifier'
        ) {
          return
        }
        const { object, property } = inner.callee
        const isJsonParse = object.type === 'Identifier' && object.name === 'JSON' && property.name === 'parse'
        // `response.json()` of `fetch`
        const isResponseJson = property.name === 'json' && inner.arguments.length === 0
        if (isJsonParse || isResponseJson) {
          context.report({
            node,
            messageId: 'noUnvalidatedJsonParse',
          })
        }
      },
    }
  },
}

const noSilentCatch: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow silent `catch {}` blocks and empty `.catch(() => {})` handlers.',
    },
    schema: [],
    messages: {
      noSilentCatch: 'Avoid silent catch blocks. Handle, log, or rethrow the error.',
    },
  },
  create(context) {
    return {
      CatchClause(node) {
        const comments = context.sourceCode.getCommentsInside(node.body)
        if (comments.some((c) => EXPECTED_CATCH_COMMENT.test(c.value))) {
          return
        }
        const paramName = node.param?.type === 'Identifier' ? node.param.name : null
        if (!hasHandledError(node.body as Rule.Node, paramName)) {
          context.report({
            node,
            messageId: 'noSilentCatch',
          })
        }
      },
      CallExpression(node) {
        if (
          node.callee.type === 'MemberExpression'
          && node.callee.property.type === 'Identifier'
          && node.callee.property.name === 'catch'
          && node.arguments.length >= 1
        ) {
          const handler = node.arguments[0]
          if (!handler) {
            return
          }
          const comments = context.sourceCode.getCommentsInside(handler)
          if (comments.some((c) => EXPECTED_CATCH_COMMENT.test(c.value))) {
            return
          }
          if (isSilentCatchHandler(handler as Rule.Node)) {
            context.report({
              node,
              messageId: 'noSilentCatch',
            })
          }
        }
      },
    }
  },
}

const noOnlyTests: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow focused tests (`.only`).',
    },
    schema: [],
    messages: {
      noOnlyTests: 'Unexpected `.only` in test. Remove it before committing.',
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        if (
          hasMemberProperty(node.callee as Rule.Node, TEST_IDENTIFIERS, 'only')
          || (node.callee.type === 'Identifier' && FOCUSED_TEST_IDENTIFIERS.has(node.callee.name))
        ) {
          context.report({
            node,
            messageId: 'noOnlyTests',
          })
        }
      },
    }
  },
}

const noSkippedTests: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow skipped tests (`.skip`, `xit`, `xdescribe`, `xtest`).',
    },
    schema: [],
    messages: {
      noSkippedTests: 'Unexpected skipped test. Fix or remove it instead of skipping.',
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        const callee = node.callee.type === 'CallExpression' ? node.callee.callee : node.callee
        if (hasMemberProperty(callee as Rule.Node, TEST_IDENTIFIERS, 'skip')) {
          const secondArg = node.arguments[1]
          if (secondArg?.type === 'ArrowFunctionExpression' || secondArg?.type === 'FunctionExpression') {
            context.report({
              node,
              messageId: 'noSkippedTests',
            })
          }
        } else if (
          node.callee.type === 'Identifier'
          && SKIPPED_TEST_IDENTIFIERS.has(node.callee.name)
        ) {
          context.report({
            node,
            messageId: 'noSkippedTests',
          })
        }
      },
    }
  },
}

const noUnfinishedError: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow throwing placeholder `Not implemented` or `TODO` errors.',
    },
    schema: [],
    messages: {
      noUnfinishedError: 'Do not throw unfinished placeholder errors (`Not implemented` / `TODO`).',
    },
  },
  create(context) {
    return {
      ThrowStatement(node) {
        const arg = node.argument
        if (
          (arg.type === 'NewExpression' || arg.type === 'CallExpression')
          && arg.callee.type === 'Identifier'
        ) {
          if (arg.callee.name === 'NotImplementedError') {
            context.report({
              node,
              messageId: 'noUnfinishedError',
            })
            return
          }
          if (BUILTIN_ERROR_CLASSES.has(arg.callee.name) && arg.arguments.length >= 1) {
            const firstArg = arg.arguments[0]
            if (
              (firstArg?.type === 'Literal'
                && typeof firstArg.value === 'string'
                && UNFINISHED_ERROR_PATTERN.test(firstArg.value))
              || (firstArg?.type === 'TemplateLiteral'
                && firstArg.quasis.some((q) => UNFINISHED_ERROR_PATTERN.test(q.value.raw)))
            ) {
              context.report({
                node,
                messageId: 'noUnfinishedError',
              })
            }
          }
        }
      },
    }
  },
}

const noEmptyErrorMessage: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow `new Error()` without a message.',
    },
    schema: [],
    messages: {
      noEmptyErrorMessage: 'Provide a descriptive error message to `new Error(...)`.',
    },
  },
  create(context) {
    return {
      NewExpression(node) {
        if (
          node.callee.type === 'Identifier'
          && BUILTIN_ERROR_CLASSES.has(node.callee.name)
          && node.arguments.length === 0
        ) {
          context.report({
            node,
            messageId: 'noEmptyErrorMessage',
          })
        }
      },
    }
  },
}

function isTestCaseCallee(callee: Rule.Node): boolean {
  let current: Rule.Node = callee
  while (current.type === 'MemberExpression') {
    if (current.property.type !== 'Identifier' || !TEST_CASE_MODIFIERS.has(current.property.name)) {
      return false
    }
    current = current.object as Rule.Node
  }
  return current.type === 'Identifier' && TEST_CASE_IDENTIFIERS.has(current.name)
}

const noTestWithoutAssertion: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Require at least one `expect*` or `assert*` call in `it` and `test` callbacks.',
    },
    schema: [],
    messages: {
      noTestWithoutAssertion: 'Test has no assertion. Call `expect(...)` or an `expect*`/`assert*` helper.',
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        const callee = node.callee.type === 'CallExpression' ? node.callee.callee : node.callee
        if (!isTestCaseCallee(callee as Rule.Node)) {
          return
        }
        const callback = node.arguments.find(
          (arg) => arg.type === 'ArrowFunctionExpression' || arg.type === 'FunctionExpression',
        )
        if (!callback) {
          return
        }
        if (!hasAssertionCall(callback.body as Rule.Node)) {
          context.report({
            node,
            messageId: 'noTestWithoutAssertion',
          })
        }
      },
    }
  },
}

function isAssertionCall(node: Rule.Node): boolean {
  if (node.type !== 'CallExpression') {
    return false
  }
  const callee = node.callee
  if (callee.type === 'Identifier') {
    // `expect(value)` without a matcher checks nothing.
    if (callee.name === 'expect' && node.parent.type === 'ExpressionStatement') {
      return false
    }
    return ASSERTION_CALL_RE.test(callee.name)
  }
  if (callee.type === 'MemberExpression') {
    if (callee.property.type === 'Identifier' && ASSERTION_CALL_RE.test(callee.property.name)) {
      return true
    }
    let root: Rule.Node = callee.object as Rule.Node
    while (root.type === 'MemberExpression') {
      root = root.object as Rule.Node
    }
    return root.type === 'Identifier' && ASSERTION_CALL_RE.test(root.name)
  }
  return false
}

function hasAssertionCall(root: Rule.Node): boolean {
  let found = false
  const visit = (node: unknown): void => {
    if (found || !node || typeof node !== 'object') {
      return
    }
    if (Array.isArray(node)) {
      for (const item of node) {
        visit(item)
      }
      return
    }
    const astNode = node as Rule.Node & Record<string, unknown>
    if (typeof astNode.type !== 'string') {
      return
    }
    if (isAssertionCall(astNode)) {
      found = true
      return
    }
    for (const [key, value] of Object.entries(astNode)) {
      if (AST_CHILD_SKIP_KEYS.has(key)) {
        continue
      }
      visit(value)
    }
  }
  visit(root)
  return found
}

// The URL of a bundled file, such as `import logo from './logo.svg'`.
function isImportedAsset(node: Rule.Node, scope: Scope.Scope | null): boolean {
  if (node.type !== 'Identifier') {
    return false
  }
  for (let current = scope; current; current = current.upper) {
    const variable = current.set.get(node.name)
    if (variable) {
      return variable.defs.some((def) => def.type === 'ImportBinding' && ASSET_FILE_RE.test(String(def.parent.source.value)))
    }
  }
  return false
}

// Type information is there only when the type-aware rules are on.
function isNumber(node: Rule.Node, context: Rule.RuleContext): boolean {
  const { getTypeAtLocation } = context.sourceCode.parserServices as { getTypeAtLocation?: (node: Rule.Node) => ts.Type }
  return getTypeAtLocation !== undefined && (getTypeAtLocation(node).flags & ts.TypeFlags.NumberLike) !== 0
}

function isFixedText(node: Rule.Node, context: Rule.RuleContext): boolean {
  if (node.type === 'Literal') {
    return true
  }
  return node.type === 'TemplateLiteral' && node.expressions.every((expression) => (
    isImportedAsset(expression as Rule.Node, context.sourceCode.getScope(node))
    || isNumber(expression as Rule.Node, context)
  ))
}

const noInnerHtml: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow writing HTML that is not a fixed text to the page.',
    },
    schema: [],
    messages: {
      noInnerHtml: 'HTML from a variable can run scripts of an attacker. Use `textContent`, or sanitize it and say so in a disable comment.',
    },
  },
  create(context) {
    return {
      AssignmentExpression(node) {
        if (
          node.left.type === 'MemberExpression'
          && node.left.property.type === 'Identifier'
          && (node.left.property.name === 'innerHTML' || node.left.property.name === 'outerHTML')
          && !isFixedText(node.right as Rule.Node, context)
        ) {
          context.report({ node, messageId: 'noInnerHtml' })
        }
      },
      CallExpression(node) {
        if (node.callee.type !== 'MemberExpression' || node.callee.property.type !== 'Identifier') {
          return
        }
        const { object, property } = node.callee
        let html: typeof node.arguments[number] | undefined
        if (property.name === 'insertAdjacentHTML') {
          html = node.arguments[1]
        } else if (property.name === 'write' && object.type === 'Identifier' && object.name === 'document') {
          html = node.arguments[0]
        }
        if (html && !isFixedText(html as Rule.Node, context)) {
          context.report({ node, messageId: 'noInnerHtml' })
        }
      },
    }
  },
}

export const halintPlugin: ESLint.Plugin = {
  meta: {
    name: 'halint',
  },
  rules: {
    'no-double-cast': noDoubleCast,
    'no-unvalidated-json-parse': noUnvalidatedJsonParse,
    'no-silent-catch': noSilentCatch,
    'no-only-tests': noOnlyTests,
    'no-skipped-tests': noSkippedTests,
    'no-test-without-assertion': noTestWithoutAssertion,
    'no-unfinished-error': noUnfinishedError,
    'no-empty-error-message': noEmptyErrorMessage,
    'no-inner-html': noInnerHtml,
    'strict-tsconfig': strictTsconfig,
  },
}
