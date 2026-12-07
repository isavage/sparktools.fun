import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { createZipBlob } from '../../lib/zip.js'

export function renderImageSplit(container) {
  container.innerHTML = `
    <div class="form-group" id="ispl-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Rows</label><input type="number" class="tool-input" id="ispl-rows" value="3" min="1" max="10"></div>
      <div class="form-group"><label>Columns</label><input type="number" class="tool-input" id="ispl-cols" value="3" min="1" max="10"></div>
    </div>
    <div class="tool-preview" id="ispl-preview"><span style="font-size:0.82rem;color:var(--text-muted);">Drop an image to slice into equal grid tiles and download as a ZIP.</span></div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="ispl-btn" disabled>Split &amp; Download ZIP</button></div>
  `

  let file = null, img = null

  renderToolDropZone($('#ispl-drop'), {
    accept: 'image/*',
    label: 'Drop an image to split into tiles',
    onFile: files => {
      file = files[0]
      if (!file) return
      const url = URL.createObjectURL(file)
      const i = new Image()
      i.onload = () => {
        img = i
        $('#ispl-preview').innerHTML = `<img src="${url}" class="img-preview">`
        $('#ispl-btn').disabled = false
      }
      i.src = url
    },
    onClear: () => { file = null; img = null; $('#ispl-btn').disabled = true; $('#ispl-preview').innerHTML = '<span style="font-size:0.82rem;color:var(--text-muted);">Drop an image to slice into equal grid tiles.</span>' }
  })

  $('#ispl-btn').addEventListener('click', async () => {
    if (!img || !file) return
    const rows = Math.max(1, Math.min(10, Number($('#ispl-rows').value) || 3))
    const cols = Math.max(1, Math.min(10, Number($('#ispl-cols').value) || 3))
    const tileW = Math.floor(img.naturalWidth / cols)
    const tileH = Math.floor(img.naturalHeight / rows)
    const base = file.name.replace(/\.[^.]+$/, '') || 'tile'

    showProcessing(container, `Slicing ${rows * cols} tiles...`)
    try {
      const entries = []
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const canvas = document.createElement('canvas')
          canvas.width = tileW
          canvas.height = tileH
          canvas.getContext('2d').drawImage(img, c * tileW, r * tileH, tileW, tileH, 0, 0, tileW, tileH)
          const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
          entries.push({
            name: `${base}-r${r + 1}-c${c + 1}.png`,
            data: new Uint8Array(await blob.arrayBuffer())
          })
        }
      }
      const zip = createZipBlob(entries)
      downloadBlob(zip, `${base}-${rows}x${cols}.zip`)
      showToast(`Downloaded ${entries.length} tiles (${formatBytes(zip.size)})`)
    } catch (e) {
      showToast('Split failed: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
