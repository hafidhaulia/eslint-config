// @path src/app/events/[id]/page.tsx
// @why The Next.js guide for JSON-LD: a script tag whose JSON escapes the < character.
import Image from 'next/image'
import { notFound } from 'next/navigation'

interface EventDetails {
  id: string
  imageUrl: string
  name: string
  startsAt: Date
}

declare function getEvent(id: string): Promise<EventDetails | null>

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const event = await getEvent(id)
  if (!event) {
    notFound()
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    'image': event.imageUrl,
    'name': event.name,
    'startDate': event.startsAt.toISOString(),
  }

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <h1>{event.name}</h1>
      <Image src={event.imageUrl} alt="" width={1200} height={630} preload />
      <time dateTime={event.startsAt.toISOString()}>{dateFormat.format(event.startsAt)}</time>
    </article>
  )
}
