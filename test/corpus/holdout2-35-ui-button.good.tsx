// @path src/components/ui/button.tsx
// @why A button in the shadcn/ui style that passes all native props through.
import type { ComponentProps } from 'react'

const baseClasses
  = 'inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50'

const variantClasses = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/90',
  destructive: 'bg-destructive text-white hover:bg-destructive/90',
  outline: 'border bg-background hover:bg-accent',
  ghost: 'hover:bg-accent hover:text-accent-foreground',
} as const

const sizeClasses = {
  default: 'h-9 px-4 py-2',
  sm: 'h-8 px-3',
  icon: 'size-9',
} as const

type ButtonProps = ComponentProps<'button'> & {
  variant?: keyof typeof variantClasses
  size?: keyof typeof sizeClasses
}

export function Button({
  className,
  variant = 'default',
  size = 'default',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      data-slot="button"
      type={type}
      className={[baseClasses, variantClasses[variant], sizeClasses[size], className].filter(Boolean).join(' ')}
      {...props}
    />
  )
}
