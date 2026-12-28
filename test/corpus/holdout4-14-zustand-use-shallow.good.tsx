// @path src/components/files/selection-bar.tsx
// @why useShallow keeps the selected object stable. Looks like the zustand selector that causes a render loop.
'use client'

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

interface SelectionState {
  selectedIds: string[]
  toggle: (id: string) => void
  clear: () => void
}

export const useSelectionStore = create<SelectionState>()(set => ({
  selectedIds: [],
  toggle: id => set(state => ({
    selectedIds: state.selectedIds.includes(id)
      ? state.selectedIds.filter(selected => selected !== id)
      : [...state.selectedIds, id],
  })),
  clear: () => set({ selectedIds: [] }),
}))

export function SelectionBar({ onDownload }: { onDownload: (ids: string[]) => void }) {
  const { selectedIds, clear } = useSelectionStore(
    useShallow(state => ({ selectedIds: state.selectedIds, clear: state.clear })),
  )

  if (selectedIds.length === 0) {
    return null
  }

  return (
    <div role="toolbar" aria-label="Selection">
      <span>{`${selectedIds.length} selected`}</span>
      <button type="button" onClick={() => onDownload(selectedIds)}>Download</button>
      <button type="button" onClick={clear}>Clear</button>
    </div>
  )
}
