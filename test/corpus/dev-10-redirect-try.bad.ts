// @path src/app/actions.ts
// @why redirect throws, so the catch swallows it
'use server'

import { redirect } from 'next/navigation'

export async function save(): Promise<void> {
  try {
    await fetch('https://api.test/save')
    redirect('/done') // BAD
  } catch (error) {
    console.error(error)
  }
}
