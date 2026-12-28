// @path src/components/auth/login-form.tsx
// @why A React Hook Form login form with field errors and a root error.
'use client'

import type { SubmitHandler } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'

type LoginValues = { email: string, password: string }

declare function signIn(values: LoginValues): Promise<{ ok: boolean }>

export function LoginForm() {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ defaultValues: { email: '', password: '' } })

  const onSubmit: SubmitHandler<LoginValues> = async (values) => {
    const result = await signIn(values)

    if (!result.ok) {
      setError('root', { message: 'Wrong email or password.' })
      return
    }

    router.push('/dashboard')
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="email" {...register('email', { required: 'Enter your email.' })} />
      {errors.email && <p role="alert">{errors.email.message}</p>}

      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        autoComplete="current-password"
        {...register('password', { required: 'Enter your password.' })}
      />
      {errors.password && <p role="alert">{errors.password.message}</p>}

      {errors.root && <p role="alert">{errors.root.message}</p>}
      <button type="submit" disabled={isSubmitting}>Sign in</button>
    </form>
  )
}
