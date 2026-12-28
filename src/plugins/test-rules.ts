import { ancestors, isFunction, propertyName, rule } from './ast'

import type { Node } from './ast'
import type { Rule } from 'eslint'

function calleeRoot(node: Node): string | undefined {
  let current = node
  while (current.type === 'MemberExpression' || current.type === 'CallExpression') {
    current = (current.type === 'MemberExpression' ? current.object : current.callee) as Node
  }
  return current.type === 'Identifier' ? current.name : undefined
}

function isTestCall(node: Node): boolean {
  return node.type === 'CallExpression' && /^(?:it|test)$/.test(calleeRoot(node.callee as Node) ?? '')
}

export const testRules: Record<string, Rule.RuleModule> = {
  'no-constant-assertion': rule(
    'Disallow `expect(true).toBe(true)`.',
    'This assertion always gives the same result. Check a value that the code under test returns.',
    (_context, report) => ({
      'CallExpression[callee.name="expect"]': (node: Node) => {
        if (node.type !== 'CallExpression' || node.arguments[0]?.type !== 'Literal') {
          return
        }
        // `expect('text').toMatch(PATTERN)` checks the pattern.
        const matchers = [...ancestors(node)].filter(({ parent }) => parent.type === 'CallExpression').slice(0, 1)
        if (matchers.every(({ parent }) => parent.type === 'CallExpression' && parent.arguments.every((argument) => argument.type === 'Literal'))) {
          report(node)
        }
      },
    }),
  ),

  'no-conditional-assertion': rule(
    'Disallow a test in which every assertion is inside a condition.',
    'When the condition is false, this test checks nothing and passes. Assert the condition first.',
    (_context, report) => {
      const tests: { node: Node, first?: Node, always: boolean }[] = []
      return {
        CallExpression(node) {
          if (isTestCall(node) && node.arguments.some((argument) => isFunction(argument as Node))) {
            tests.push({ node, always: false })
          }
          const current = tests.at(-1)
          if (!current || !/^(?:expect|assert)/.test(calleeRoot(node.callee as Node) ?? '')) {
            return
          }
          let isConditional = false
          for (const { parent, child } of ancestors(node, current.node)) {
            // With an `else`, one of the two sides runs. A `throw` at the end of `try` makes the `catch` run.
            const canSkip = parent.type === 'IfStatement'
              ? parent.test !== child && !parent.alternate
              : parent.type === 'TryStatement' && parent.handler === child && parent.block.body.at(-1)?.type !== 'ThrowStatement'
            if (canSkip) {
              isConditional = true
            }
          }
          if (isConditional) {
            current.first ??= node
          } else {
            current.always = true
          }
        },
        'CallExpression:exit': (node: Node) => {
          if (tests.at(-1)?.node === node) {
            const { first, always } = tests.pop() ?? {}
            if (first && !always) {
              report(first)
            }
          }
        },
      }
    },
  ),

  'no-duplicate-test-title': rule(
    'Disallow two tests with the same title in one group.',
    'Another test in this group has the same title. Say what is different.',
    (_context, report) => {
      const groups: Set<string>[] = [new Set()]
      const isGroup = (node: Node) => node.type === 'CallExpression'
        && (calleeRoot(node.callee as Node) === 'describe' || propertyName(node.callee as Node) === 'describe')
      return {
        CallExpression(node) {
          if (isGroup(node)) {
            groups.push(new Set())
            return
          }
          const title = node.arguments[0]
          if (node.callee.type !== 'Identifier' || !isTestCall(node) || title?.type !== 'Literal') {
            return
          }
          const titles = groups.at(-1)
          if (titles?.has(String(title.value))) {
            report(node)
          }
          titles?.add(String(title.value))
        },
        'CallExpression:exit': (node: Node) => {
          if (isGroup(node)) {
            groups.pop()
          }
        },
      }
    },
  ),

  'no-fixed-wait': rule(
    'Disallow `page.waitForTimeout()`.',
    'A fixed wait is slow and still fails at times. Wait for what the user sees, such as `await expect(locator).toBeVisible()`.',
    (_context, report) => ({ 'CallExpression[callee.property.name="waitForTimeout"]': report }),
  ),
}
