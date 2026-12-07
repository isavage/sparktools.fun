import { $, showToast, renderToolDropZone, downloadBlob } from '../../lib/helpers.js'

export function renderImageCrop(container) {
  container.innerHTML = `
    <div class="form-group" id="crop-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Aspect Ratio Preset</label>
        <select class="tool-select" id="crop-ratio">
          <option value="free">Freeform</option>
          <option value="1:1">1:1 (Square / Avatar)</option>
          <option value="16:9">16:9 (Widescreen)</option>
          <option value="4:3">4:3 (Classic)</option>
          <option value="9:16">9:16 (Vertical / Story)</option>
        </select>
      </div>
      <div class="form-group">
        <label>Output Format</label>
        <select class="tool-select" id="crop-fmt">
          <option value="png">PNG</option>
          <option value="jpeg">JPEG</option>
          <option value="webp">WebP</option>
        </select>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
      <div class="form-group"><label>X (px)</label><input type="number" class="tool-input" id="crop-x" value="0" min="0"></div>
      <div class="form-group"><label>Y (px)</label><input type="number" class="tool-input" id="crop-y" value="0" min="0"></div>
      <div class="form-group"><label>Width</label><input type="number" class="tool-input" id="crop-w" value="0" min="1"></div>
      <div class="form-group"><label>Height</label><input type="number" class="tool-input" id="crop-h" value="0" min="1"></div>
    </div>
    <div class="tool-preview" id="crop-preview" style="position:relative;overflow:hidden;">
      <span style="font-size:0.82rem;color:var(--text-muted);">Drop an image above, then drag across the preview or set exact pixel coordinates.</span>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="crop-dl" disabled>Crop &amp; Download</button>
      <button type="button" class="btn btn-ghost" id="crop-reset" disabled>Select Full Image</button>
    </div>
  `

  let currentFile = null
  let sourceImg = null
  let canvas = null
  let dragStart = null

  function clampBox(x, y, w, h) {
    const maxW = sourceImg.naturalWidth
    const maxH = sourceImg.naturalHeight
    const cx = Math.max(0, Math.min(Math.round(x), maxW - 1))
    const cy = Math.max(0, Math.min(Math.round(y), maxH - 1))
    const cw = Math.max(1, Math.min(Math.round(w), maxW - cx))
    const ch = Math.max(1, Math.min(Math.round(h), maxH - cy))
    return { x: cx, y: cy, w: cw, h: ch }
  }

  function applyRatio(w, h) {
    const r = $('#crop-ratio').value
    if (r === 'free') return { w, h }
    const [rw, rh] = r.split(':').map(Number)
    return { w, h: Math.max(1, Math.round((w * rh) / rw)) }
  }

  function renderCanvas() {
    if (!sourceImg || !canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(sourceImg, 0, 0, canvas.width, canvas.height)

    const scaleX = canvas.width / sourceImg.naturalWidth
    const scaleY = canvas.height / sourceImg.naturalHeight
    const bx = Number($('#crop-x').value) * scaleX
    const by = Number($('#crop-y').value) * scaleY
    const bw = Number($('#crop-w').value) * scaleX
    const bh = Number($('#crop-h').value) * scaleY

    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'
    ctx.fillRect(0, 0, canvas.width, by)
    ctx.fillRect(0, by + bh, canvas.width, canvas.height - (by + bh))
    ctx.fillRect(0, by, bx, bh)
    ctx.fillRect(bx + bw, by, canvas.width - (bx + bw), bh)

    ctx.strokeStyle = '#818cf8'
    ctx.lineWidth = 2
    ctx.strokeRect(bx, by, bw, bh)
  }

  function setBox(x, y, w, h) {
    const box = clampBox(x, y, w, h)
    $('#crop-x').value = box.x
    $('#crop-y').value = box.y
    $('#crop-w').value = box.w
    $('#crop-h').value = box.h
    renderCanvas()
  }

  function setupPreview() {
    const maxPreviewW = 640
    const scale = Math.min(1, maxPreviewW / sourceImg.naturalWidth)
    canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(sourceImg.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(sourceImg.naturalHeight * scale))
    canvas.style.cssText = 'max-width:100%;height:auto;cursor:crosshair;border-radius:var(--radius-xs);'

    const toImgCoords = (e) => {
      const rect = canvas.getBoundingClientRect()
      const sx = sourceImg.naturalWidth / rect.width
      const sy = sourceImg.naturalHeight / rect.height
      return {
        x: Math.max(0, Math.min(sourceImg.naturalWidth, (e.clientX - rect.left) * sx)),
        y: Math.max(0, Math.min(sourceImg.naturalHeight, (e.clientY - rect.top) * sy))
      }
    }

    canvas.addEventListener('mousedown', e => {
      dragStart = toImgCoords(e)
    })
    window.addEventListener('mousemove', e => {
      if (!dragStart || !sourceImg) return
      const cur = toImgCoords(e)
      const x = Math.min(dragStart.x, cur.x)
      const y = Math.min(dragStart.y, cur.y)
      const rawW = Math.max(4, Math.abs(cur.x - dragStart.x))
      const rawH = Math.max(4, Math.abs(cur.y - dragStart.y))
      const { w, h } = applyRatio(rawW, rawH)
      setBox(x, y, w, h)
    })
    window.addEventListener('mouseup', () => { dragStart = null })

    $('#crop-preview').innerHTML = ''
    $('#crop-preview').appendChild(canvas)
    setBox(0, 0, sourceImg.naturalWidth, sourceImg.naturalHeight)
    $('#crop-dl').disabled = false
    $('#crop-reset').disabled = false
  }

  const drop = renderToolDropZone($('#crop-drop'), {
    accept: 'image/*',
    label: 'Drop an image to crop',
    onFile: files => {
      currentFile = files[0]
      if (!currentFile) return
      const url = URL.createObjectURL(currentFile)
      const img = new Image()
      img.onload = () => {
        sourceImg = img
        drop.setMeta(`${img.naturalWidth}×${img.naturalHeight}`)
        setupPreview()
        URL.revokeObjectURL(url)
      }
      img.src = url
    },
    onClear: () => {
      currentFile = null
      sourceImg = null
      canvas = null
      $('#crop-preview').innerHTML = '<span style="font-size:0.82rem;color:var(--text-muted);">Drop an image above, then drag across the preview or set exact pixel coordinates.</span>'
      $('#crop-dl').disabled = true
      $('#crop-reset').disabled = true
    }
  })

  ;['crop-x', 'crop-y', 'crop-w', 'crop-h'].forEach(id => {
    $(`#${id}`).addEventListener('input', () => {
      if (sourceImg) setBox($('#crop-x').value, $('#crop-y').value, $('#crop-w').value, $('#crop-h').value)
    })
  })
  $('#crop-ratio').addEventListener('change', () => {
    if (!sourceImg) return
    const { w, h } = applyRatio(Number($('#crop-w').value), Number($('#crop-h').value))
    setBox($('#crop-x').value, $('#crop-y').value, w, h)
  })
  $('#crop-reset').addEventListener('click', () => {
    if (sourceImg) setBox(0, 0, sourceImg.naturalWidth, sourceImg.naturalHeight)
  })

  $('#crop-dl').addEventListener('click', () => {
    if (!sourceImg || !currentFile) return
    const box = clampBox($('#crop-x').value, $('#crop-y').value, $('#crop-w').value, $('#crop-h').value)
    const out = document.createElement('canvas')
    out.width = box.w
    out.height = box.h
    out.getContext('2d').drawImage(sourceImg, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h)

    const fmt = $('#crop-fmt').value
    const mime = `image/${fmt}`
    const ext = fmt === 'jpeg' ? '.jpg' : `.${fmt}`
    out.toBlob(blob => {
      if (!blob) return showToast('Crop failed')
      downloadBlob(blob, 'cropped-' + currentFile.name.replace(/\.[^.]+$/, '') + ext)
      showToast(`Cropped to ${box.w}×${box.h}`)
    }, mime, 0.94)
  })
}
