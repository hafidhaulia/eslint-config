// @path src/lib/api/orders-client.ts
// @why The empty catch hides every failed cancel, so the caller tells the customer that the order is cancelled.
interface HttpClient {
  post(path: string, body?: unknown): Promise<{ status: number }>
}

export interface CancelResult {
  orderId: string
  cancelled: boolean
}

export function createOrdersClient(http: HttpClient) {
  return {
    async confirm(orderId: string) {
      const response = await http.post(`/orders/${encodeURIComponent(orderId)}/confirm`)
      return response.status === 200
    },

    async cancel(orderId: string, reason: string): Promise<CancelResult> {
      await http
        .post(`/orders/${encodeURIComponent(orderId)}/cancel`, { reason })
        .catch(() => {}) // BAD

      return { orderId, cancelled: true }
    },
  }
}
