import type { ESLint, Rule } from 'eslint'

const TEST_IDENTIFIERS = new Set(['describe', 'it', 'test', 'suite', 'context', 'specify'])
const FOCUSED_TEST_IDENTIFIERS = new Set(['fit', 'fdescribe'])
const SKIPPED_TEST_IDENTIFIERS = new Set(['xdescribe', 'xit', 'xtest'])
const UNFINISHED_ERROR_PATTERN = /\b(?:not implemented|todo)\b/i
const EXPECTED_CATCH_COMMENT = /^\s*expected:\s*\S/i

function isVoidOfIdentifier(stmt: Rule.Node, paramName: string | null): boolean {
  if (stmt.type !== 'ExpressionStatement') {
    return false
  }
  const expr = stmt.expression
  if (expr.type !== 'UnaryExpression' || expr.operator !== 'void') {
    return false
  }
  return paramName === null || (expr.argument.type === 'Identifier' && expr.argument.name === paramName)
}

function isSilentBlock(body: Rule.Node[], paramName: string | null): boolean {
  if (body.length === 0) {
    return true
  }
  return body.every((stmt) =>
    stmt.type === 'ReturnStatement' || isVoidOfIdentifier(stmt, paramName))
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
    return isSilentBlock(handler.body.body as Rule.Node[], paramName)
  }
  return (
    handler.body.type === 'Literal'
    || (handler.body.type === 'Identifier' && handler.body.name === 'undefined')
    || (handler.body.type === 'UnaryExpression' && handler.body.operator === 'void')
  )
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
        const typeAnnotation = Reflect.get(node, 'typeAnnotation') as { type?: string } | undefined
        if (typeAnnotation?.type === 'TSUnknownKeyword') {
          return
        }
        const inner = Reflect.get(node, 'expression') as { type?: string, typeAnnotation?: { type?: string } } | undefined
        if (inner?.type === 'TSAsExpression' && inner.typeAnnotation?.type === 'TSUnknownKeyword') {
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
      description: 'Disallow unvalidated `JSON.parse(...) as T` assertions.',
    },
    schema: [],
    messages: {
      noUnvalidatedJsonParse: 'Do not cast `JSON.parse(...)` directly. Validate the parsed value (e.g. with Zod or a type guard) first.',
    },
  },
  create(context) {
    return {
      TSAsExpression(node: Rule.Node) {
        const typeAnnotation = Reflect.get(node, 'typeAnnotation') as { type?: string } | undefined
        if (typeAnnotation?.type === 'TSUnknownKeyword') {
          return
        }
        const inner = Reflect.get(node, 'expression') as {
          type?: string
          callee?: {
            type?: string
            object?: { type?: string, name?: string }
            property?: { type?: string, name?: string }
          }
        } | undefined
        if (
          inner?.type === 'CallExpression'
          && inner.callee?.type === 'MemberExpression'
          && inner.callee.object?.type === 'Identifier'
          && inner.callee.object.name === 'JSON'
          && inner.callee.property?.type === 'Identifier'
          && inner.callee.property.name === 'parse'
        ) {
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
        if (isSilentBlock(node.body.body as Rule.Node[], paramName)) {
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
        if (
          node.callee.type === 'MemberExpression'
          && node.callee.object.type === 'Identifier'
          && TEST_IDENTIFIERS.has(node.callee.object.name)
          && node.callee.property.type === 'Identifier'
          && node.callee.property.name === 'skip'
        ) {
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
          if (arg.callee.name === 'Error' && arg.arguments.length >= 1) {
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
          && node.callee.name.endsWith('Error')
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
    'no-unfinished-error': noUnfinishedError,
    'no-empty-error-message': noEmptyErrorMessage,
  },
}
