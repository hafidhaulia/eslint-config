// @path src/components/wizard-provider.tsx
// @why A reducer with a discriminated union, an exhaustive check and a guarded context hook.
'use client'

import type { Dispatch, ReactNode } from 'react'
import { createContext, use, useReducer } from 'react'

interface WizardState {
  answers: Record<string, string>
  step: number
}

type WizardAction =
  | { key: string, type: 'answered', value: string }
  | { type: 'reset' }
  | { type: 'went_back' }

const initialState: WizardState = { answers: {}, step: 0 }

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'answered':
      return { answers: { ...state.answers, [action.key]: action.value }, step: state.step + 1 }
    case 'went_back':
      return { ...state, step: Math.max(0, state.step - 1) }
    case 'reset':
      return initialState
    default: {
      const unknownAction: never = action
      throw new Error(`Unknown action: ${JSON.stringify(unknownAction)}`)
    }
  }
}

const WizardContext = createContext<[WizardState, Dispatch<WizardAction>] | null>(null)

export function WizardProvider({ children }: { children: ReactNode }) {
  const value = useReducer(wizardReducer, initialState)

  return <WizardContext value={value}>{children}</WizardContext>
}

export function useWizard() {
  const context = use(WizardContext)
  if (context === null) {
    throw new Error('useWizard must be used inside WizardProvider')
  }
  return context
}
