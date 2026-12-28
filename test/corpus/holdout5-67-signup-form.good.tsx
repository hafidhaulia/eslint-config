// @path src/components/signup-form.tsx
// @why The async submit handler from react-hook-form is explicitly voided.
'use client'

import { useForm } from 'react-hook-form'

type Values = { email: string; company: string }

type Props = {
  onCreate: (values: Values) => Promise<void>
}

export function SignupForm({ onCreate }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ defaultValues: { email: '', company: '' } })

  const submit = handleSubmit(async (values) => {
    try {
      await onCreate(values)
    } catch {
      setError('root', { message: 'Signup failed. Try again.' })
    }
  })

  return (
    <form onSubmit={(event) => void submit(event)}>
      <input type="email" aria-label="Email" {...register('email')} />
      <input aria-label="Company" {...register('company')} />
      {errors.root ? <p role="alert">{errors.root.message}</p> : null}
      <button type="submit" disabled={isSubmitting}>
        Sign up
      </button>
    </form>
  )
}
