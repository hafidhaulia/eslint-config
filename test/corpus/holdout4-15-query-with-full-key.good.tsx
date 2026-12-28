// @path src/components/admin/orders-table.tsx
// @why The query key holds each input of the query function.
'use client'

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

interface OrderPage {
  orders: { id: string, customer: string, shipped: boolean }[]
  pageCount: number
}

declare function fetchOrders(page: number, signal: AbortSignal): Promise<OrderPage>
declare function shipOrder(id: string): Promise<void>

export function OrdersTable() {
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()

  const orders = useQuery({
    queryKey: ['orders', { page }],
    queryFn: ({ signal }) => fetchOrders(page, signal),
    placeholderData: keepPreviousData,
  })

  const ship = useMutation({
    mutationFn: shipOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  })

  if (orders.isPending) {
    return <p>Loading orders</p>
  }
  if (orders.isError) {
    return <p role="alert">Orders could not be loaded.</p>
  }

  return (
    <section>
      <ul>
        {orders.data.orders.map(order => (
          <li key={order.id}>
            {order.customer}
            <button type="button" disabled={order.shipped || ship.isPending} onClick={() => ship.mutate(order.id)}>
              Ship
            </button>
          </li>
        ))}
      </ul>
      {ship.isError && <p role="alert">The order could not be shipped.</p>}
      <button type="button" disabled={page >= orders.data.pageCount} onClick={() => setPage(page + 1)}>
        Next page
      </button>
    </section>
  )
}
