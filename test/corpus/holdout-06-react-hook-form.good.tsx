// @path src/components/sign-up-form.tsx
// @why The documented React Hook Form pattern, with an async submit handler and accessible errors.
'use client'

import type { SubmitHandler } from 'react-hook-form'
import { useForm } from 'react-hook-form'

interface SignUpValues {
  email: string
  password: string
}

interface SignUpFormProps {
  onRegister: (values: SignUpValues) => Promise<{ error?: string }>
}

export function SignUpForm({ onRegister }: SignUpFormProps) {
  const { formState: { errors, isSubmitting }, handleSubmit, register, reset, setError } = useForm<SignUpValues>({
    defaultValues: { email: '', password: '' },
  })

  const onSubmit: SubmitHandler<SignUpValues> = async (values) => {
    const result = await onRegister(values)
    if (result.error) {
      setError('root', { message: result.error })
      return
    }
    reset()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" aria-invalid={!!errors.email} {...register('email', { required: 'Email is required' })} />
      {errors.email && <p role="alert">{errors.email.message}</p>}

      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        aria-invalid={!!errors.password}
        {...register('password', { minLength: { message: 'Use at least 12 characters', value: 12 } })}
      />
      {errors.password && <p role="alert">{errors.password.message}</p>}

      {errors.root && <p role="alert">{errors.root.message}</p>}
      <button type="submit" disabled={isSubmitting}>Create account</button>
    </form>
  )
}
