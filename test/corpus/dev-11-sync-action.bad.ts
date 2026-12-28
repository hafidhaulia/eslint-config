// @path src/app/actions.ts
// @why Every export of a use server file must be async
'use server'

export function save(): string { // BAD
  return 'ok'
}
