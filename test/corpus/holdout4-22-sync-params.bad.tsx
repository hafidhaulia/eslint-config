// @path src/app/hotels/[hotelId]/page.tsx
// @why Since Next.js 16 params is a promise, so hotelId is undefined at run time and each page is a 404.
import { notFound } from 'next/navigation'

interface Hotel {
  id: string
  name: string
  city: string
  rooms: { id: string, name: string }[]
}

declare function getHotel(id: string): Promise<Hotel | null>

interface HotelPageProps {
  params: { hotelId: string } // BAD
}

export default async function HotelPage({ params }: HotelPageProps) {
  const hotel = await getHotel(params.hotelId)

  if (!hotel) {
    notFound()
  }

  return (
    <main>
      <h1>{hotel.name}</h1>
      <p>{hotel.city}</p>
      <ul>
        {hotel.rooms.map(room => <li key={room.id}>{room.name}</li>)}
      </ul>
    </main>
  )
}
