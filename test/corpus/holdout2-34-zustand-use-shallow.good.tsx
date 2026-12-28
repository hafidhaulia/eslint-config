// @path src/components/editor/editor-toolbar.tsx
// @why The selector returns a new object, but useShallow keeps the result stable.
'use client'

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

type EditorState = {
  zoom: number
  showGrid: boolean
  setZoom: (zoom: number) => void
  toggleGrid: () => void
}

const MIN_ZOOM = 0.5
const MAX_ZOOM = 3

const useEditorStore = create<EditorState>()(set => ({
  zoom: 1,
  showGrid: false,
  setZoom: (zoom) => {
    set({ zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom)) })
  },
  toggleGrid: () => {
    set(state => ({ showGrid: !state.showGrid }))
  },
}))

export function EditorToolbar() {
  const { zoom, showGrid, setZoom, toggleGrid } = useEditorStore(
    useShallow(state => ({
      zoom: state.zoom,
      showGrid: state.showGrid,
      setZoom: state.setZoom,
      toggleGrid: state.toggleGrid,
    })),
  )

  return (
    <div role="toolbar" aria-label="Editor">
      <button type="button" onClick={() => setZoom(zoom - 0.25)}>Zoom out</button>
      <output>{`${Math.round(zoom * 100)}%`}</output>
      <button type="button" onClick={() => setZoom(zoom + 0.25)}>Zoom in</button>
      <button type="button" aria-pressed={showGrid} onClick={toggleGrid}>Grid</button>
    </div>
  )
}
