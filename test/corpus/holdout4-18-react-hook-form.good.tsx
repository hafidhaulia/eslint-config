// @path src/components/admin/edit-user-form.tsx
// @why handleSubmit returns a promise, and React ignores the return value of onSubmit. The save error is shown.
'use client'

import type { SubmitHandler } from 'react-hook-form'
import { useForm } from 'react-hook-form'

interface UserValues {
  name: string
  email: string
  role: 'admin' | 'member'
}

interface EditUserFormProps {
  defaultValues: UserValues
  save: (values: UserValues) => Promise<{ error?: string }>
}

export function EditUserForm({ defaultValues, save }: EditUserFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserValues>({ defaultValues })

  const onSubmit: SubmitHandler<UserValues> = async (values) => {
    const result = await save(values)
    if (result.error !== undefined) {
      setError('root', { message: result.error })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label htmlFor="name">Name</label>
      <input id="name" aria-invalid={errors.name !== undefined} {...register('name', { required: 'Enter a name' })} />
      {errors.name && <p role="alert">{errors.name.message}</p>}

      <label htmlFor="email">Email</label>
      <input id="email" type="email" {...register('email', { required: 'Enter an email address' })} />
      {errors.email && <p role="alert">{errors.email.message}</p>}

      <label htmlFor="role">Role</label>
      <select id="role" {...register('role')}>
        <option value="member">Member</option>
        <option value="admin">Admin</option>
      </select>

      {errors.root && <p role="alert">{errors.root.message}</p>}
      <button type="submit" disabled={isSubmitting}>Save</button>
    </form>
  )
}
