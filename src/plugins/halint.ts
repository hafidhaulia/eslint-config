import type { ESLint, Rule } from 'eslint'

const TEST_IDENTIFIERS = new Set(['describe', 'it', 'test', 'suite', 'context', 'specify'])
const SKIPPED_TEST_IDENTIFIERS = new Set(['xdescribe', 'xit', 'xtest'])
const UNFINISHED_ERROR_PATTERN = /\b(?:not implemented|todo)\b/i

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
        const inner = (node as unknown as { expression?: { type?: string, typeAnnotation?: { type?: string } } }).expression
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
        const inner = (node as unknown as {
          expression?: {
            type?: string
            callee?: {
              type?: string
              object?: { type?: string, name?: string }
              property?: { type?: string, name?: string }
            }
          }
        }).expression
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
        if (node.param === null && node.body.body.length === 0) {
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
          if (
            (handler?.type === 'ArrowFunctionExpression' || handler?.type === 'FunctionExpression')
            && handler.body.type === 'BlockStatement'
            && handler.body.body.length === 0
          ) {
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
          node.callee.type === 'MemberExpression'
          && node.callee.object.type === 'Identifier'
          && TEST_IDENTIFIERS.has(node.callee.object.name)
          && node.callee.property.type === 'Identifier'
          && node.callee.property.name === 'only'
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
          context.report({
            node,
            messageId: 'noSkippedTests',
          })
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
          && arg.callee.name === 'Error'
          && arg.arguments.length >= 1
        ) {
          const firstArg = arg.arguments[0]
          if (
            firstArg?.type === 'Literal'
            && typeof firstArg.value === 'string'
            && UNFINISHED_ERROR_PATTERN.test(firstArg.value)
          ) {
            context.report({
              node,
              messageId: 'noUnfinishedError',
            })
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
          && node.callee.name === 'Error'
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
