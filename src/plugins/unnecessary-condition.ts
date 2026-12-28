import tseslint from 'typescript-eslint'

import { allowReports, findVariable } from './ast'

import type { Node } from './ast'
import type { Rule } from 'eslint'

/** `list[i]`, `match[2]`, or `map[key]`, but not `item['name']` */
function isIndexed(node: Node): boolean {
  return node.type === 'MemberExpression'
    && node.computed
    && !(node.property.type === 'Literal' && typeof node.property.value === 'string')
}

/** A value that can be missing although its type does not say so, such as an optional group of a regular expression. */
function canBeMissing(node: Node, context: Rule.RuleContext): boolean {
  if (isIndexed(node)) {
    return true
  }
  if (node.type === 'ChainExpression' || node.type === 'UnaryExpression') {
    return canBeMissing((node.type === 'ChainExpression' ? node.expression : node.argument) as Node, context)
  }
  if (node.type === 'LogicalExpression' || node.type === 'BinaryExpression') {
    return canBeMissing(node.left as Node, context)
  }
  if (node.type === 'MemberExpression' || node.type === 'CallExpression') {
    return canBeMissing((node.type === 'MemberExpression' ? node.object : node.callee) as Node, context)
  }
  if (node.type !== 'Identifier') {
    return false
  }
  const definition = findVariable(context, node, node.name)?.defs[0]
  if (definition?.type !== 'Variable') {
    return false
  }
  const { id, init } = definition.node
  return id.type === 'ArrayPattern' || (id.type === 'Identifier' && Boolean(init) && isIndexed(init as Node))
}

const { rules } = tseslint.plugin as { rules?: Record<string, unknown> }
const original = rules?.['no-unnecessary-condition']
if (!original) {
  throw new Error('typescript-eslint is missing the rule no-unnecessary-condition')
}

export const unnecessaryCondition = allowReports(original as Rule.RuleModule, canBeMissing)
