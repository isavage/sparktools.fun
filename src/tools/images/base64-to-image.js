import { $, showToast } from '../../lib/helpers.js'

export function renderBase64ToImage(container) {
  container.innerHTML = `
    <div class="form-group"><label>Base64 Data</label><textarea class="tool-textarea" id="b64" placeholder="Paste base64 image data (with or without data:image/... prefix)..."></textarea></div>
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Filename</label><input type="text" class="tool-input" id="dl-name" value="decoded-image.png"></div>
      <div><label>Format</label><select class="tool-select" id="dl-fmt"><option value="png">PNG</option><option value="jpg">JPEG</option><option value="webp">WebP</option></select></div>
    </div>
    <div class="tool-preview" id="preview"></div>
    <div class="tool-actions"><button class="btn btn-secondary" id="dl">Download Image</button></div>
  `
  $('#b64').addEventListener('input', e => {
    const val = e.target.value.trim()
    if (!val) { $('#preview').innerHTML = ''; return }
    try {
      const src = val.startsWith('data:') ? val : `data:image/png;base64,${val}`
      $('#preview').innerHTML = `<img src="${src}" class="img-preview" id="img-out">`
    } catch {
      $('#preview').innerHTML = '<span style="color:var(--text-muted)">Invalid base64 data</span>'
    }
  })
  $('#dl').addEventListener('click', () => {
    const img = $('#img-out')
    if (!img) return showToast('No image to download')
    const a = document.createElement('a')
    a.href = img.src
    a.download = $('#dl-name').value || 'decoded-image.png'
    a.click()
  })
}