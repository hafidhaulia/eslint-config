// @path src/components/orders/orders-table.tsx
// @why The status filter is not in the query key, so changing it shows the cached rows of the old filter.
'use client'

import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

type OrderStatus = 'pending' | 'paid' | 'shipped'
type Order = { id: string, reference: string, status: OrderStatus }

declare function fetchOrders(params: { customerId: string, status: OrderStatus }): Promise<Order[]>

const statuses: OrderStatus[] = ['pending', 'paid', 'shipped']

export function OrdersTable({ customerId }: { customerId: string }) {
  const [status, setStatus] = useState<OrderStatus>('pending')
  const { data: orders, isPending, isError } = useQuery({
    queryKey: ['orders', customerId], // BAD
    queryFn: () => fetchOrders({ customerId, status }),
  })

  return (
    <section>
      {statuses.map(option => (
        <button
          key={option}
          type="button"
          aria-pressed={option === status}
          onClick={() => {
            setStatus(option)
          }}
        >
          {option}
        </button>
      ))}
      {isPending && <p>Loading orders…</p>}
      {isError && <p role="alert">Could not load the orders.</p>}
      <ul>
        {orders?.map(order => <li key={order.id}>{order.reference}</li>)}
      </ul>
    </section>
  )
}
