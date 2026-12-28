// @path src/lib/realtime/reconnect.ts
// @why Math.random only spreads the reconnect times and protects no secret. Looks like a weak random token.
const BASE_DELAY_MS = 500
const MAX_DELAY_MS = 30_000

export function reconnectDelay(attempt: number, random: () => number = Math.random): number {
  const ceiling = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** attempt)
  return Math.round(ceiling / 2 + random() * (ceiling / 2))
}

export class ReconnectingSocket {
  #attempt = 0
  #timer: ReturnType<typeof setTimeout> | undefined
  #socket: WebSocket | undefined

  constructor(
    private readonly url: string,
    private readonly onMessage: (data: string) => void,
  ) {}

  open(): void {
    const socket = new WebSocket(this.url)
    this.#socket = socket

    socket.addEventListener('open', () => {
      this.#attempt = 0
    })
    socket.addEventListener('message', (event: MessageEvent<string>) => {
      this.onMessage(event.data)
    })
    socket.addEventListener('close', () => {
      if (this.#socket === socket) {
        this.#timer = setTimeout(() => this.open(), reconnectDelay(this.#attempt))
        this.#attempt += 1
      }
    })
  }

  close(): void {
    clearTimeout(this.#timer)
    const socket = this.#socket
    this.#socket = undefined
    socket?.close()
  }
}
