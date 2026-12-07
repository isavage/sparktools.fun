import { $, showToast, showProcessing, hideProcessing, renderToolDropZone } from '../../lib/helpers.js'

export function renderImageCompress(container) {
  container.innerHTML = `
    <div class="form-group" id="img-compress-drop"></div>
    <div class="form-group">
      <label>Quality: <span id="qval">80</span>%</label>
      <input type="range" id="quality" min="10" max="100" value="80">
    </div>
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Format</label><select class="tool-select" id="fmt"><option value="jpeg">JPEG</option><option value="png">PNG</option><option value="webp">WebP</option></select></div>
      <div><label>Max Width</label><input type="number" class="tool-input" id="maxw" value="0" placeholder="0 = auto"></div>
    </div>
    <div class="tool-preview" id="preview"></div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="compress">Compress</button>
      <button class="btn btn-secondary" id="dl-compressed" disabled>Download</button>
    </div>
  `
  let currentFile = null
  let compressedUrl = null

  renderToolDropZone($('#img-compress-drop'), {
    accept: 'image/*',
    label: 'Drop an image here',
    onFile: files => {
      currentFile = files[0]
      const url = URL.createObjectURL(currentFile)
      $('#preview').innerHTML = `<img src="${url}" class="img-preview" id="src-img">`
      $('#dl-compressed').disabled = true
    }
  })

  $('#quality').addEventListener('input', e => $('#qval').textContent = e.target.value)

  $('#compress').addEventListener('click', () => {
    if (!currentFile) return showToast('Please select an image first')
    const img = $('#src-img')
    const canvas = document.createElement('canvas')
    const maxW = +$('#maxw').value
    let w = img.naturalWidth, h = img.naturalHeight
    if (maxW > 0 && w > maxW) { h = Math.round(h * maxW / w); w = maxW }
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0, w, h)
    const q = $('#quality').value / 100
    const fmt = $('#fmt').value
    const mime = fmt === 'png' ? 'image/png' : fmt === 'webp' ? 'image/webp' : 'image/jpeg'
    compressedUrl = canvas.toDataURL(mime, q)
    const ext = fmt === 'png' ? '.png' : fmt === 'webp' ? '.webp' : '.jpg'
    $('#preview').innerHTML = `<img src="${compressedUrl}" class="img-preview">`
    $('#dl-compressed').disabled = false
    showToast(`Compressed: ${(currentFile.size / 1024).toFixed(0)} KB → ${Math.round(compressedUrl.length / 1.37 / 1024)} KB`)
  })

  $('#dl-compressed').addEventListener('click', () => {
    const a = document.createElement('a')
    a.href = compressedUrl
    const ext = $('#fmt').value === 'png' ? '.png' : $('#fmt').value === 'webp' ? '.webp' : '.jpg'
    a.download = 'compressed-' + currentFile.name.replace(/\.[^.]+$/, ext)
    a.click()
  })
}