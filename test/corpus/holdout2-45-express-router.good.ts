// @path src/server/routes/bookings.ts
// @why Express 5 forwards rejected async handlers to the error middleware, so no try/catch is needed.
import { Router } from 'express'
import { z } from 'zod'

type Booking = { id: string, roomId: string, startsAt: Date, endsAt: Date }

type BookingService = {
  findById: (id: string) => Promise<Booking | null>
  create: (input: Omit<Booking, 'id'>) => Promise<Booking>
}

const createBookingSchema = z
  .object({
    roomId: z.uuid(),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
  })
  .refine(input => input.endsAt > input.startsAt, {
    path: ['endsAt'],
    error: 'The end must be after the start',
  })

export function createBookingsRouter(bookings: BookingService): Router {
  const router = Router()

  router.get('/:id', async (request, response) => {
    const booking = await bookings.findById(request.params.id)

    if (!booking) {
      response.status(404).json({ error: 'Booking not found' })
      return
    }

    response.json({ booking })
  })

  router.post('/', async (request, response) => {
    const parsed = createBookingSchema.safeParse(request.body)

    if (!parsed.success) {
      response.status(400).json({ error: z.flattenError(parsed.error) })
      return
    }

    const booking = await bookings.create(parsed.data)
    response.status(201).json({ booking })
  })

  return router
}
