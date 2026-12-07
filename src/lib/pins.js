import { $, $$, showToast } from './helpers.js'
import { tools, quickIds } from './registry.js'

const PIN_STORAGE_KEY = 'pantry-pinned-tools'

export const pinIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`

let pinnedIds = loadPinnedIds()

function loadPinnedIds() {
  try {
    const raw = localStorage.getItem(PIN_STORAGE_KEY)
    if (raw !== null) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed.filter(id => tools.some(t => t.id === id))
      }
    }
  } catch { /* ignore invalid storage */ }
  return [...quickIds]
}

function savePinnedIds() {
  localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(pinnedIds))
}

export function isPinned(id) {
  return pinnedIds.includes(id)
}

export function getPinnedTools() {
  return pinnedIds.map(id => tools.find(t => t.id === id)).filter(Boolean)
}

export function isDefaultPins() {
  return pinnedIds.length === quickIds.length && pinnedIds.every((id, i) => id === quickIds[i])
}

export function syncCardPinStates() {
  $$('.tool-card .pin-btn').forEach(btn => {
    const pinned = isPinned(btn.dataset.pinId)
    btn.classList.toggle('pinned', pinned)
    btn.setAttribute('aria-pressed', String(pinned))
    btn.title = pinned ? 'Unpin from Quick Access' : 'Pin to Quick Access'
  })
}

export function togglePin(tool, onUpdate) {
  if (isPinned(tool.id)) {
    pinnedIds = pinnedIds.filter(id => id !== tool.id)
    showToast(`Unpinned ${tool.name} from Quick Access`)
  } else {
    pinnedIds = [...pinnedIds, tool.id]
    showToast(`Pinned ${tool.name} to Quick Access`)
  }
  savePinnedIds()
  syncCardPinStates()
  if (onUpdate) onUpdate()
}

export function restoreDefaultPins(onUpdate) {
  pinnedIds = [...quickIds]
  savePinnedIds()
  syncCardPinStates()
  if (onUpdate) onUpdate()
  showToast('Restored default Quick Access pins')
}

export function wirePinButton(btn, tool, onUpdate) {
  btn.addEventListener('click', e => {
    e.stopPropagation()
    togglePin(tool, onUpdate)
  })
  btn.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      e.stopPropagation()
      togglePin(tool, onUpdate)
    }
  })
}
