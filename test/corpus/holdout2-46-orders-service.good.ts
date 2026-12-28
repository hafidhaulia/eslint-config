// @path src/orders/orders.service.ts
// @why A NestJS-like service with constructor injection and domain errors.
type Order = { id: string, customerId: string, status: 'open' | 'cancelled', totalCents: number }

interface OrdersRepository {
  findById: (id: string) => Promise<Order | null>
  save: (order: Order) => Promise<Order>
}

interface EventBus {
  publish: (event: { type: string, payload: Record<string, unknown> }) => Promise<void>
}

export class OrderNotFoundError extends Error {
  constructor(orderId: string) {
    super(`Order ${orderId} was not found`)
    this.name = 'OrderNotFoundError'
  }
}

export class OrdersService {
  constructor(
    private readonly orders: OrdersRepository,
    private readonly events: EventBus,
  ) {}

  async getOrder(id: string): Promise<Order> {
    const order = await this.orders.findById(id)
    if (!order) {
      throw new OrderNotFoundError(id)
    }
    return order
  }

  async cancelOrder(id: string, reason: string): Promise<Order> {
    const order = await this.getOrder(id)
    if (order.status === 'cancelled') {
      return order
    }

    const cancelled = await this.orders.save({ ...order, status: 'cancelled' })
    await this.events.publish({
      type: 'order.cancelled',
      payload: { orderId: cancelled.id, reason },
    })

    return cancelled
  }
}
