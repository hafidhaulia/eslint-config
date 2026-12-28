// @path src/components/profile/profile-form.tsx
// @why A React 19 form that shows the state returned by a Server Action.
'use client'

import { useActionState } from 'react'

type ProfileState = {
  message: string | null
  fieldErrors: { displayName?: string[] }
}

type ProfileFormProps = {
  displayName: string
  updateProfile: (state: ProfileState, formData: FormData) => Promise<ProfileState>
}

const initialState: ProfileState = { message: null, fieldErrors: {} }

export function ProfileForm({ displayName, updateProfile }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(updateProfile, initialState)
  const errors = state.fieldErrors.displayName ?? []

  return (
    <form action={formAction}>
      <label htmlFor="displayName">Display name</label>
      <input
        id="displayName"
        name="displayName"
        defaultValue={displayName}
        aria-invalid={errors.length > 0}
        aria-describedby="displayName-error"
        required
      />
      <div id="displayName-error" aria-live="polite">
        {errors.map(error => <p key={error}>{error}</p>)}
      </div>
      <button type="submit" disabled={isPending}>
        {isPending ? 'Saving…' : 'Save'}
      </button>
      {state.message !== null && <p role="status">{state.message}</p>}
    </form>
  )
}
