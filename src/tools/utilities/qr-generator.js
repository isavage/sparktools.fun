import { $, generateQr } from '../../lib/helpers.js'

export function renderQrGenerator(container) {
  container.innerHTML = `
    <div class="form-group"><label>URL or Text</label><input type="text" class="tool-input" id="text" placeholder="Enter URL or text..." value="https://sparktools.fun"></div>
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Size</label><select class="tool-select" id="qr-size"><option value="128">Small (128px)</option><option value="256" selected>Medium (256px)</option><option value="512">Large (512px)</option></select></div>
      <div><label>Filename</label><input type="text" class="tool-input" id="qr-name" value="qr-code.png"></div>
    </div>
    <div class="tool-preview" id="preview"></div>
    <div class="tool-actions"><button class="btn btn-primary" id="gen">Generate</button><button class="btn btn-secondary" id="dl">Download</button></div>
  `
  let url = ''
  function generate() {
    const text = $('#text').value || 'https://sparktools.fun'
    const size = +$('#qr-size').value
    url = generateQr(text, size)
    $('#preview').innerHTML = `<img src="${url}" style="max-width:${size}px;">`
  }
  $('#gen').addEventListener('click', generate)
  $('#text').addEventListener('keydown', e => { if (e.key === 'Enter') generate() })
  $('#qr-size').addEventListener('change', generate)
  $('#dl').addEventListener('click', () => {
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = $('#qr-name').value || 'qr-code.png'
    a.click()
  })
  generate()
}