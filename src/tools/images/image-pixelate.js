import { $, showToast, renderToolDropZone, downloadBlob } from '../../lib/helpers.js'

export function renderImagePixelate(container) {
  container.innerHTML = `
    <div class="form-group" id="px-drop"></div>
    <div class="form-group">
      <label>Pixel Block Size: <span id="px-val">16</span>px</label>
      <input type="range" id="px-size" min="2" max="64" value="16">
    </div>
    <div class="tool-preview" id="px-preview"><span style="font-size:0.82rem;color:var(--text-muted);">Drop an image above to pixelate it for privacy or retro styling.</span></div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="px-dl" disabled>Download PNG</button></div>
  `

  let file = null, img = null, outCanvas = null

  function draw() {
    if (!img) return
    const block = Number($('#px-size').value)
    $('#px-val').textContent = block
    const w = img.naturalWidth, h = img.naturalHeight
    const sw = Math.max(1, Math.round(w / block))
    const sh = Math.max(1, Math.round(h / block))

    const small = document.createElement('canvas')
    small.width = sw
    small.height = sh
    small.getContext('2d').drawImage(img, 0, 0, sw, sh)

    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(small, 0, 0, sw, sh, 0, 0, w, h)
    outCanvas = c
    $('#px-preview').innerHTML = `<img src="${c.toDataURL('image/png')}" class="img-preview">`
    $('#px-dl').disabled = false
  }

  renderToolDropZone($('#px-drop'), {
    accept: 'image/*',
    label: 'Drop an image to pixelate',
    onFile: files => {
      file = files[0]
      if (!file) return
      const url = URL.createObjectURL(file)
      const i = new Image()
      i.onload = () => { img = i; URL.revokeObjectURL(url); draw() }
      i.src = url
    },
    onClear: () => { file = null; img = null; outCanvas = null; $('#px-dl').disabled = true; $('#px-preview').innerHTML = '<span style="font-size:0.82rem;color:var(--text-muted);">Drop an image above to pixelate it.</span>' }
  })

  $('#px-size').addEventListener('input', draw)
  $('#px-dl').addEventListener('click', () => {
    if (!outCanvas || !file) return
    outCanvas.toBlob(blob => {
      downloadBlob(blob, 'pixelated-' + file.name.replace(/\.[^.]+$/, '') + '.png')
      showToast('Downloaded pixelated image')
    }, 'image/png')
  })
}
