// @path src/stores/notification-store.ts
// @why A zustand store updates arrays immutably and drafts are not mutated.
import { create } from 'zustand'

type Notice = { id: string; message: string }

type NoticeState = {
  notices: Notice[]
  push: (message: string) => void
  dismiss: (id: string) => void
}

export const useNoticeStore = create<NoticeState>()((set) => ({
  notices: [],
  push: (message) =>
    set((state) => ({
      notices: [...state.notices, { id: crypto.randomUUID(), message }],
    })),
  dismiss: (id) =>
    set((state) => ({
      notices: state.notices.filter((notice) => notice.id !== id),
    })),
}))
