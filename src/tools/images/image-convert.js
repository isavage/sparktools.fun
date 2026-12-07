import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { createZipBlob } from '../../lib/zip.js'

export function renderImageConvert(container) {
  container.innerHTML = `
    <div class="form-group" id="img-conv-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Target Format</label>
        <select class="tool-select" id="img-conv-fmt">
          <option value="webp">WebP (modern, small)</option>
          <option value="png">PNG (lossless)</option>
          <option value="jpeg">JPEG (universal)</option>
        </select>
      </div>
      <div class="form-group">
        <label>Quality: <span id="img-conv-qval">90</span>%</label>
        <input type="range" id="img-conv-q" min="10" max="100" value="90">
      </div>
    </div>
    <div class="tool-preview" id="img-conv-preview" style="display:block;text-align:left;font-size:0.82rem;color:var(--text-secondary);">
      Drop one or more images above to convert them locally.
    </div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="img-conv-btn" disabled>Convert &amp; Download</button>
    </div>
  `

  let files = []

  const drop = renderToolDropZone($('#img-conv-drop'), {
    accept: 'image/*',
    label: 'Drop images here (single or batch)',
    multiple: true,
    onFile: incoming => {
      files = Array.from(incoming)
      $('#img-conv-btn').disabled = !files.length
      if (files.length === 1) {
        const url = URL.createObjectURL(files[0])
        $('#img-conv-preview').innerHTML = `<div style="display:flex;justify-content:center;"><img src="${url}" class="img-preview" alt="${files[0].name}"></div>`
      } else {
        $('#img-conv-preview').innerHTML = `<strong>${files.length}</strong> images ready (${formatBytes(files.reduce((s, f) => s + f.size, 0))}). Batch conversions download as a ZIP archive.`
      }
    },
    onClear: () => {
      files = []
      $('#img-conv-btn').disabled = true
      $('#img-conv-preview').textContent = 'Drop one or more images above to convert them locally.'
    }
  })

  $('#img-conv-q').addEventListener('input', e => {
    $('#img-conv-qval').textContent = e.target.value
  })

  function convertOne(file, mime, quality) {
    return new Promise((resolve, reject) => {
      const img = new Image()
      const url = URL.createObjectURL(file)
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.naturalWidth
        canvas.height = img.naturalHeight
        const ctx = canvas.getContext('2d')
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
        }
        ctx.drawImage(img, 0, 0)
        URL.revokeObjectURL(url)
        canvas.toBlob(blob => {
          if (!blob) reject(new Error(`Conversion failed for ${file.name}`))
          else resolve(blob)
        }, mime, quality)
      }
      img.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error(`Could not load ${file.name}`))
      }
      img.src = url
    })
  }

  $('#img-conv-btn').addEventListener('click', async () => {
    if (!files.length) return
    const fmt = $('#img-conv-fmt').value
    const ext = fmt === 'jpeg' ? '.jpg' : `.${fmt}`
    const mime = `image/${fmt}`
    const quality = Number($('#img-conv-q').value) / 100

    showProcessing(container, `Converting ${files.length} image${files.length === 1 ? '' : 's'}...`)
    try {
      if (files.length === 1) {
        const blob = await convertOne(files[0], mime, quality)
        const outName = files[0].name.replace(/\.[^.]+$/, '') + ext
        downloadBlob(blob, outName)
        showToast(`Converted to ${fmt.toUpperCase()} (${formatBytes(blob.size)})`)
      } else {
        const entries = []
        for (const f of files) {
          const blob = await convertOne(f, mime, quality)
          entries.push({
            name: f.name.replace(/\.[^.]+$/, '') + ext,
            data: new Uint8Array(await blob.arrayBuffer())
          })
        }
        const zipBlob = createZipBlob(entries)
        downloadBlob(zipBlob, `converted-${fmt}.zip`)
        showToast(`Downloaded converted-${fmt}.zip (${entries.length} images)`)
      }
    } catch (e) {
      showToast(e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
