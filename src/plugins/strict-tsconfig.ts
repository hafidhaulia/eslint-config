import { dirname } from 'node:path'

import ts from 'typescript'

import type { Rule } from 'eslint'

const STRICT_OPTIONS = ['strictNullChecks', 'noImplicitAny', 'strictFunctionTypes', 'strictBindCallApply', 'useUnknownInCatchVariables'] as const
const NO_INPUT_FILES = 18003

export function isStrictOptionOn(
  options: ts.CompilerOptions,
  name: typeof STRICT_OPTIONS[number],
  tsVersion = ts.versionMajorMinor,
): boolean {
  // `strict` is on by default since TypeScript 6.
  return options[name] ?? options.strict ?? Number.parseInt(tsVersion, 10) >= 6
}

export const strictTsconfig: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Require the `strict` mode of TypeScript in every tsconfig.',
    },
    schema: [],
    messages: {
      strictTsconfig: 'TypeScript is not strict here, so {{ options }} is off and mistakes with these pass. Set `"strict": true`.',
    },
  },
  create(context) {
    return {
      Program(node) {
        const { config } = ts.parseConfigFileTextToJson(context.filename, context.sourceCode.text) as { config?: unknown }
        if (!config) {
          return
        }
        const parsed = ts.parseJsonConfigFileContent(config, ts.sys, dirname(context.filename), undefined, context.filename)
        // An `extends` that cannot be read, or a file that only points to other tsconfigs.
        if (parsed.errors.some((error) => error.code !== NO_INPUT_FILES) || parsed.fileNames.length === 0) {
          return
        }
        const off = STRICT_OPTIONS.filter((name) => !isStrictOptionOn(parsed.options, name))
        if (off.length > 0) {
          context.report({
            node,
            messageId: 'strictTsconfig',
            data: { options: off.map((name) => `\`${name}\``).join(', ') },
          })
        }
      },
    }
  },
}
