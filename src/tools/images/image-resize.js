import { $, showToast, renderToolDropZone } from '../../lib/helpers.js'

export function renderImageResize(container) {
  container.innerHTML = `
    <div class="form-group" id="img-resize-drop"></div>
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Width (px)</label><input type="number" id="rw" class="tool-input" value="800"></div>
      <div><label>Height (px)</label><input type="number" id="rh" class="tool-input" value="600"></div>
    </div>
    <div class="form-group"><label class="form-check"><input type="checkbox" id="ratio" checked> Maintain aspect ratio</label></div>
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Format</label><select class="tool-select" id="resize-fmt"><option value="png">PNG</option><option value="jpeg">JPEG</option><option value="webp">WebP</option></select></div>
      <div><label>Quality</label><input type="number" class="tool-input" id="resize-q" value="92" min="1" max="100"></div>
    </div>
    <div class="tool-preview" id="preview"></div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="resize">Resize</button>
      <button class="btn btn-secondary" id="dl-resized" disabled>Download</button>
    </div>
  `
  let currentFile = null
  let resizedUrl = null

  renderToolDropZone($('#img-resize-drop'), {
    accept: 'image/*',
    label: 'Drop an image here',
    onFile: files => {
      currentFile = files[0]
      const url = URL.createObjectURL(currentFile)
      const img = new Image()
      img.onload = () => {
        $('#rw').value = img.naturalWidth
        $('#rh').value = img.naturalHeight
        $('#preview').innerHTML = ''
        $('#preview').appendChild(img)
        img.className = 'img-preview'
      }
      img.src = url
      $('#dl-resized').disabled = true
    }
  })
  $('#resize').addEventListener('click', () => {
    if (!currentFile) return showToast('Please select an image first')
    const img = $('#preview img')
    const canvas = document.createElement('canvas')
    canvas.width = +$('#rw').value
    canvas.height = +$('#rh').value
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    const fmt = $('#resize-fmt').value
    const q = +$('#resize-q').value / 100
    const mime = fmt === 'jpeg' ? 'image/jpeg' : fmt === 'webp' ? 'image/webp' : 'image/png'
    resizedUrl = canvas.toDataURL(mime, q)
    $('#preview').innerHTML = `<img src="${resizedUrl}" class="img-preview">`
    $('#dl-resized').disabled = false
    showToast(`Resized to ${canvas.width}×${canvas.height}`)
  })
  $('#dl-resized').addEventListener('click', () => {
    const a = document.createElement('a')
    a.href = resizedUrl
    const ext = $('#resize-fmt').value === 'jpeg' ? '.jpg' : '.' + $('#resize-fmt').value
    a.download = 'resized-' + currentFile.name.replace(/\.[^.]+$/, ext)
    a.click()
  })
}