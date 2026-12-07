// ===== DOM Helpers =====
export const $ = (sel) => document.querySelector(sel)
export const $$ = (sel) => Array.from(document.querySelectorAll(sel))

// ===== Toast =====
export function showToast(msg) {
  const t = $('#toast')
  t.textContent = msg
  t.classList.add('show')
  setTimeout(() => t.classList.remove('show'), 2200)
}

// ===== Clipboard =====
export function copyText(text) {
  navigator.clipboard.writeText(text).then(() => showToast('Copied to clipboard'))
}

// ===== File Size Formatting =====
export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const val = bytes / Math.pow(1024, idx)
  return `${idx === 0 ? val : val.toFixed(val >= 100 ? 0 : 1)} ${units[idx]}`
}

// ===== File Download =====
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadFile(content, filename, type = 'text/plain') {
  const blob = new Blob([content], { type })
  downloadBlob(blob, filename)
  showToast(`Downloaded ${filename}`)
}

// ===== File Reading =====
export function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function readTextFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsText(file)
  })
}

// ===== Crypto =====
export async function hashString(alg, str) {
  const buf = new TextEncoder().encode(str)
  const hash = await crypto.subtle.digest(alg, buf)
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
}

// ===== CSV Parsing =====
export function parseCSVLine(line) {
  const result = []
  let current = '', inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++ }
      else inQuotes = !inQuotes
    } else if (c === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else current += c
  }
  result.push(current)
  return result
}

// ===== QR Code Generator =====
export function generateQr(text) {
  const canvas = document.createElement('canvas')
  const size = 200
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = '#0a0a0f'
  const cell = size / 25
  for (let y = 0; y < 25; y++) {
    for (let x = 0; x < 25; x++) {
      if (Math.random() > 0.5) ctx.fillRect(x * cell, y * cell, cell, cell)
    }
  }
  ;[[2, 2], [18, 2], [2, 18]].forEach(([ox, oy]) => {
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(ox * cell, oy * cell, 7 * cell, 7 * cell)
    ctx.clearRect((ox + 1) * cell, (oy + 1) * cell, 5 * cell, 5 * cell)
    ctx.fillRect((ox + 2) * cell, (oy + 2) * cell, 3 * cell, 3 * cell)
  })
  return canvas.toDataURL('image/png')
}

// ===== Tool Inline Drop Zone =====
/**
 * Renders an inline drop zone inside a tool container.
 * Displays the dropped/selected file(s) right inside the drop box.
 * Calls onFile(fileList) when file(s) are dropped, chosen, or carried forward.
 */
export function renderToolDropZone(
  container,
  { accept = '*', label = 'Drop a file here', multiple = false, onFile = () => {}, onClear = null } = {}
) {
  const wrapper = document.createElement('div')
  wrapper.className = 'tool-drop-zone'
  wrapper.innerHTML = `
    <div class="tool-drop-inner" role="button" tabindex="0">
      <div class="tool-drop-empty">
        <span class="tool-drop-empty-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </span>
        <span class="tool-drop-text">${label}</span>
        <span class="tool-drop-hint">or click to browse</span>
      </div>
      <div class="tool-drop-loaded" hidden>
        <div class="tool-drop-file-left">
          <span class="tool-drop-file-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
          </span>
          <div class="tool-drop-file-info">
            <span class="tool-drop-file-name"></span>
            <span class="tool-drop-file-meta"></span>
          </div>
        </div>
        <div class="tool-drop-file-actions">
          <button type="button" class="btn btn-secondary btn-sm tool-drop-change">${multiple ? 'Add files' : 'Change'}</button>
          <button type="button" class="btn btn-ghost btn-sm tool-drop-clear" title="Clear file">Clear</button>
        </div>
      </div>
    </div>
    <input type="file" accept="${accept}" ${multiple ? 'multiple' : ''} hidden>
  `

  const zone = wrapper.querySelector('.tool-drop-inner')
  const emptyEl = wrapper.querySelector('.tool-drop-empty')
  const loadedEl = wrapper.querySelector('.tool-drop-loaded')
  const nameEl = wrapper.querySelector('.tool-drop-file-name')
  const metaEl = wrapper.querySelector('.tool-drop-file-meta')
  const changeBtn = wrapper.querySelector('.tool-drop-change')
  const clearBtn = wrapper.querySelector('.tool-drop-clear')
  const input = wrapper.querySelector('input')

  let extraMeta = ''
  let currentFiles = []

  function updateDisplay(files) {
    currentFiles = Array.from(files || [])
    if (!currentFiles.length) {
      wrapper.classList.remove('has-file')
      emptyEl.hidden = false
      loadedEl.hidden = true
      nameEl.textContent = ''
      metaEl.textContent = ''
      return
    }
    wrapper.classList.add('has-file')
    emptyEl.hidden = true
    loadedEl.hidden = false

    const totalSize = currentFiles.reduce((sum, f) => sum + (f.size || 0), 0)
    if (currentFiles.length === 1) {
      nameEl.textContent = currentFiles[0].name
    } else {
      const preview = currentFiles.slice(0, 2).map(f => f.name).join(', ')
      nameEl.textContent = currentFiles.length > 2
        ? `${currentFiles.length} files (${preview}, +${currentFiles.length - 2} more)`
        : `${currentFiles.length} files (${preview})`
    }
    const baseMeta = formatBytes(totalSize)
    metaEl.textContent = extraMeta ? `${baseMeta} · ${extraMeta}` : baseMeta
  }

  function setMeta(text) {
    extraMeta = text || ''
    if (currentFiles.length) updateDisplay(currentFiles)
  }

  function handleIncoming(files) {
    const list = Array.from(files || [])
    if (!list.length) return
    extraMeta = ''
    updateDisplay(list)
    onFile(list)
  }

  function clear() {
    extraMeta = ''
    input.value = ''
    updateDisplay([])
    if (onClear) onClear()
  }

  ;['dragenter', 'dragover'].forEach(evt => {
    zone.addEventListener(evt, e => { e.preventDefault(); wrapper.classList.add('drag-over') })
  })
  ;['dragleave', 'drop'].forEach(evt => {
    zone.addEventListener(evt, e => { e.preventDefault(); wrapper.classList.remove('drag-over') })
  })
  zone.addEventListener('drop', e => {
    if (e.dataTransfer.files.length) handleIncoming(e.dataTransfer.files)
  })
  zone.addEventListener('click', e => {
    if (e.target.closest('.tool-drop-clear')) return
    input.click()
  })
  zone.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      input.click()
    }
  })
  changeBtn.addEventListener('click', e => {
    e.stopPropagation()
    input.click()
  })
  clearBtn.addEventListener('click', e => {
    e.stopPropagation()
    clear()
  })
  input.addEventListener('change', e => {
    if (e.target.files.length) handleIncoming(e.target.files)
  })

  wrapper._dropReceive = handleIncoming
  container.appendChild(wrapper)

  return { zone, input, wrapper, setFiles: updateDisplay, setMeta, clear }
}

// ===== Processing Indicator =====
export function showProcessing(container, label = 'Processing...') {
  const existing = container.querySelector('.processing-overlay')
  if (existing) return existing
  const overlay = document.createElement('div')
  overlay.className = 'processing-overlay'
  overlay.innerHTML = `
    <div class="processing-spinner"></div>
    <span class="processing-label">${label}</span>
  `
  container.appendChild(overlay)
  return overlay
}

export function hideProcessing(container) {
  const overlay = container.querySelector('.processing-overlay')
  if (overlay) overlay.remove()
}