// @path src/pages/orders/[id].tsx
// @why getServerSideProps can only return JSON values, so the Date object makes the page throw a serialization error.
import type { GetServerSideProps } from 'next'

interface OrderPageProps {
  id: string
  customer: string
  placedAt: Date
}

declare function findOrder(id: string, userId: string): Promise<OrderPageProps | null>
declare function getUserId(cookie: string | undefined): Promise<string | null>

export const getServerSideProps: GetServerSideProps<OrderPageProps> = async ({ params, req }) => {
  const userId = await getUserId(req.headers.cookie)
  if (userId === null) {
    return { redirect: { destination: '/login', permanent: false } }
  }

  const order = typeof params?.id === 'string' ? await findOrder(params.id, userId) : null
  if (!order) {
    return { notFound: true }
  }

  return {
    props: {
      id: order.id,
      customer: order.customer,
      placedAt: order.placedAt, // BAD
    },
  }
}

export default function OrderPage({ id, customer, placedAt }: OrderPageProps) {
  return (
    <main>
      <h1>{`Order ${id}`}</h1>
      <p>{`${customer}, ${placedAt.toISOString()}`}</p>
    </main>
  )
}
