// @path src/hooks/use-bookings.tsx
// @why The status is not part of the query key, so a filter change shows the cached rows of the other status.
'use client'

import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

type BookingStatus = 'pending' | 'confirmed' | 'cancelled'

interface Booking {
  id: string
  guest: string
}

declare function fetchBookings(hotelId: string, status: BookingStatus): Promise<Booking[]>

export function useBookings(hotelId: string, status: BookingStatus) {
  return useQuery({
    queryKey: ['bookings', hotelId], // BAD
    queryFn: () => fetchBookings(hotelId, status),
  })
}

export function BookingList({ hotelId }: { hotelId: string }) {
  const [status, setStatus] = useState<BookingStatus>('pending')
  const { data, isPending, isError } = useBookings(hotelId, status)

  return (
    <section>
      <button type="button" onClick={() => setStatus('confirmed')}>Show confirmed</button>
      {isPending && <p>Loading</p>}
      {isError && <p role="alert">Bookings could not be loaded.</p>}
      <ul>{data?.map(booking => <li key={booking.id}>{booking.guest}</li>)}</ul>
    </section>
  )
}
