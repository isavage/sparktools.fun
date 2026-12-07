import { $, showToast, renderToolDropZone, downloadBlob } from '../../lib/helpers.js'

export function renderImageRotate(container) {
  container.innerHTML = `
    <div class="form-group" id="img-rot-drop"></div>
    <div class="tool-actions">
      <button type="button" class="btn btn-secondary" id="rot-left">↺ Rotate 90° Left</button>
      <button type="button" class="btn btn-secondary" id="rot-right">↻ Rotate 90° Right</button>
      <button type="button" class="btn btn-secondary" id="flip-h">⇄ Flip Horizontal</button>
      <button type="button" class="btn btn-secondary" id="flip-v">⇅ Flip Vertical</button>
      <button type="button" class="btn btn-ghost" id="rot-reset">Reset</button>
    </div>
    <div class="tool-preview" id="img-rot-preview">
      <span style="font-size:0.82rem;color:var(--text-muted);">Drop an image above to rotate or flip it.</span>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="img-rot-dl" disabled>Download Image</button>
    </div>
  `

  let currentFile = null
  let sourceImg = null
  let angle = 0
  let flipX = false
  let flipY = false
  let renderedCanvas = null

  function draw() {
    if (!sourceImg) return
    const swap = angle % 180 !== 0
    const w = swap ? sourceImg.naturalHeight : sourceImg.naturalWidth
    const h = swap ? sourceImg.naturalWidth : sourceImg.naturalHeight

    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.translate(w / 2, h / 2)
    ctx.rotate((angle * Math.PI) / 180)
    ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1)
    ctx.drawImage(sourceImg, -sourceImg.naturalWidth / 2, -sourceImg.naturalHeight / 2)
    renderedCanvas = canvas

    $('#img-rot-preview').innerHTML = ''
    const previewImg = new Image()
    previewImg.className = 'img-preview'
    previewImg.src = canvas.toDataURL('image/png')
    $('#img-rot-preview').appendChild(previewImg)
    $('#img-rot-dl').disabled = false
  }

  renderToolDropZone($('#img-rot-drop'), {
    accept: 'image/*',
    label: 'Drop an image here',
    onFile: files => {
      currentFile = files[0]
      if (!currentFile) return
      const url = URL.createObjectURL(currentFile)
      const img = new Image()
      img.onload = () => {
        sourceImg = img
        angle = 0
        flipX = false
        flipY = false
        draw()
        URL.revokeObjectURL(url)
      }
      img.src = url
    },
    onClear: () => {
      currentFile = null
      sourceImg = null
      renderedCanvas = null
      $('#img-rot-preview').innerHTML = '<span style="font-size:0.82rem;color:var(--text-muted);">Drop an image above to rotate or flip it.</span>'
      $('#img-rot-dl').disabled = true
    }
  })

  $('#rot-left').addEventListener('click', () => { if (sourceImg) { angle = (angle + 270) % 360; draw() } })
  $('#rot-right').addEventListener('click', () => { if (sourceImg) { angle = (angle + 90) % 360; draw() } })
  $('#flip-h').addEventListener('click', () => { if (sourceImg) { flipX = !flipX; draw() } })
  $('#flip-v').addEventListener('click', () => { if (sourceImg) { flipY = !flipY; draw() } })
  $('#rot-reset').addEventListener('click', () => { if (sourceImg) { angle = 0; flipX = false; flipY = false; draw() } })

  $('#img-rot-dl').addEventListener('click', () => {
    if (!renderedCanvas || !currentFile) return
    const mime = currentFile.type === 'image/jpeg' ? 'image/jpeg' : currentFile.type === 'image/webp' ? 'image/webp' : 'image/png'
    const ext = mime === 'image/jpeg' ? '.jpg' : mime === 'image/webp' ? '.webp' : '.png'
    renderedCanvas.toBlob(blob => {
      if (!blob) return showToast('Export failed')
      downloadBlob(blob, 'edited-' + currentFile.name.replace(/\.[^.]+$/, '') + ext)
      showToast('Downloaded transformed image')
    }, mime, 0.94)
  })
}
