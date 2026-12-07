import { $, readFile, copyText, renderToolDropZone } from '../../lib/helpers.js'

export function renderImageToBase64(container) {
  container.innerHTML = `
    <div class="form-group" id="img-b64-drop"></div>
    <div class="form-group"><label class="form-check"><input type="checkbox" id="incl-mime" checked> Include data:image/... prefix</label></div>
    <div class="tool-preview" id="preview"></div>
    <div class="tool-output"><textarea class="tool-textarea" id="out" readonly></textarea><button class="copy-btn" id="copy">Copy</button></div>
  `
  renderToolDropZone($('#img-b64-drop'), {
    accept: 'image/*',
    label: 'Drop an image here',
    onFile: async files => {
      const file = files[0]
      if (!file) return
      const url = URL.createObjectURL(file)
      $('#preview').innerHTML = `<img src="${url}" class="img-preview">`
      const b64 = await readFile(file)
      $('#out').value = $('#incl-mime').checked ? b64 : b64.split(',')[1] || b64
    }
  })
}