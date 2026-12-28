// @path src/lib/booking/booking-reducer.ts
// @why The switch covers each action, and the never check fails the build when a new action is added.
export interface BookingState {
  step: 'dates' | 'room' | 'payment' | 'done'
  nights: number
  roomId: string | null
}

export type BookingAction =
  | { type: 'datesChosen', nights: number }
  | { type: 'roomChosen', roomId: string }
  | { type: 'paid' }
  | { type: 'reset' }

export const initialBookingState: BookingState = {
  step: 'dates',
  nights: 1,
  roomId: null,
}

export function bookingReducer(state: BookingState, action: BookingAction): BookingState {
  switch (action.type) {
    case 'datesChosen':
      return { ...state, step: 'room', nights: action.nights }
    case 'roomChosen':
      return { ...state, step: 'payment', roomId: action.roomId }
    case 'paid':
      return { ...state, step: 'done' }
    case 'reset':
      return initialBookingState
    default: {
      const unknownAction: never = action
      throw new Error(`Unknown action: ${JSON.stringify(unknownAction)}`)
    }
  }
}
