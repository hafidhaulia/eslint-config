import type { Rule, Scope } from 'eslint'

export type Node = Rule.Node

export function isFunction(node: Node): boolean {
  return node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression'
}

export function enclosingFunction(node: Node): Node | undefined {
  let current = node.parent as Node | undefined
  while (current && !isFunction(current)) {
    current = current.parent as Node | undefined
  }
  return current
}

/** The nodes around `node`, up to `end` or the function it is in, each with its child on the way. */
export function* ancestors(node: Node, end?: Node): Generator<{ parent: Node, child: Node }> {
  let child = node
  let parent = node.parent
  while (parent && (end ? parent !== end : !isFunction(parent))) {
    yield { parent, child }
    child = parent
    parent = parent.parent
  }
}

/** The name of a function, also of `const name = () => {}`. */
export function functionName(node: Node): string | undefined {
  if ((node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression') && node.id) {
    return node.id.name
  }
  const { parent } = node
  if (parent?.type === 'VariableDeclarator' && parent.id.type === 'Identifier') {
    return parent.id.name
  }
  // A property, or a method or field of a class
  const hasKey = parent?.type === 'Property' || parent?.type === 'MethodDefinition' || parent?.type === 'PropertyDefinition'
  return hasKey && parent.key.type === 'Identifier' ? parent.key.name : undefined
}

interface JsxAttribute {
  name?: { name: unknown }
  value?: { value?: unknown, expression?: Node } | null
}

/** The value of an attribute, such as `href` of `<a href="/x">`. */
export function jsxAttribute(element: Node, name: string): JsxAttribute | undefined {
  const attributes = Reflect.get(element, 'attributes') as JsxAttribute[]
  return attributes.find((attribute) => attribute.name?.name === name)
}

export function isComponent(node: Node | undefined): boolean {
  return node !== undefined && /^[A-Z]/.test(functionName(node) ?? '')
}

export function findVariable(context: Rule.RuleContext, node: Node, name: string): Scope.Variable | undefined {
  for (let scope: Scope.Scope | null = context.sourceCode.getScope(node); scope; scope = scope.upper) {
    const variable = scope.set.get(name)
    if (variable) {
      return variable
    }
  }
  return undefined
}

/** The name that `node` was imported with, when it comes from one of the modules. */
export function importedName(context: Rule.RuleContext, node: Node, modules: string[]): string | undefined {
  if (node.type === 'MemberExpression') {
    return node.object.type === 'Identifier'
      && node.property.type === 'Identifier'
      && importedName(context, node.object as Node, modules) !== undefined
      ? node.property.name
      : undefined
  }
  if (node.type !== 'Identifier') {
    return undefined
  }
  const definition = findVariable(context, node, node.name)?.defs[0]
  if (definition?.type !== 'ImportBinding' || !modules.includes(String(definition.parent.source.value))) {
    return undefined
  }
  const specifier = definition.node
  if (specifier.type !== 'ImportSpecifier') {
    return specifier.local.name
  }
  return specifier.imported.type === 'Identifier' ? specifier.imported.name : String(specifier.imported.value)
}

export function hasDirective(context: Rule.RuleContext, directive: string): boolean {
  return context.sourceCode.ast.body.some((node) => 'directive' in node && node.directive === directive)
}

export function isGlobal(context: Rule.RuleContext, node: Node, name: string): boolean {
  return node.type === 'Identifier' && node.name === name && !findVariable(context, node, name)?.defs.length
}

export function propertyName(node: Node): string | undefined {
  if (node.type !== 'MemberExpression') {
    return undefined
  }
  if (!node.computed && node.property.type === 'Identifier') {
    return node.property.name
  }
  return node.property.type === 'Literal' ? String(node.property.value) : undefined
}

/** A text that is written in the code, without values from elsewhere. */
export function isFixedText(node: Node): boolean {
  if (node.type === 'BinaryExpression') {
    return isFixedText(node.left as Node) && isFixedText(node.right as Node)
  }
  return node.type === 'Literal' || (node.type === 'TemplateLiteral' && node.expressions.length === 0)
}

export function rule(description: string, message: string, create: (context: Rule.RuleContext, report: (node: Node) => void) => Rule.RuleListener, schema: Rule.RuleMetaData['schema'] = []): Rule.RuleModule {
  return {
    meta: { type: 'problem', docs: { description }, schema, messages: { report: message } },
    create: (context) => create(context, (node) => {
      context.report({ node, messageId: 'report' })
    }),
  }
}

/** The fixed parts of a text, with `?` for each value. */
export function staticText(node: Node): string {
  if (node.type === 'TemplateLiteral') {
    return node.quasis.map((quasi) => quasi.value.raw).join('?')
  }
  if (node.type === 'BinaryExpression') {
    return `${staticText(node.left as Node)}${staticText(node.right as Node)}`
  }
  return node.type === 'Literal' && typeof node.value === 'string' ? node.value : '?'
}

/** The name that a value gets in `const name = value` or `{ name: value }`. */
export function targetName(node: Node): string | undefined {
  if (node.type === 'VariableDeclarator') {
    return node.id.type === 'Identifier' ? node.id.name : undefined
  }
  if (node.type !== 'Property') {
    return undefined
  }
  return node.key.type === 'Identifier' ? node.key.name : String(Reflect.get(node.key, 'value'))
}

/** The same rule without the reports that `isAllowed` accepts. */
export function allowReports(original: Rule.RuleModule, isAllowed: (node: Node, context: Rule.RuleContext) => boolean): Rule.RuleModule {
  return {
    ...original,
    create(context) {
      return original.create(Object.create(context, {
        report: {
          value(descriptor: Rule.ReportDescriptor) {
            const node: unknown = 'node' in descriptor ? descriptor.node : undefined
            if (!node || !isAllowed(node as Node, context)) {
              context.report(descriptor)
            }
          },
        },
      }) as Rule.RuleContext)
    },
  }
}
