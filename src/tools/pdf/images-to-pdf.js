import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'

const PAGE_SIZES = {
  fit: null,
  a4: [595.28, 841.89],
  letter: [612, 792]
}

export function renderImagesToPdf(container) {
  container.innerHTML = `
    <div class="form-group" id="img-pdf-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Page Size</label>
        <select class="tool-select" id="img-pdf-size">
          <option value="fit">Fit to each image</option>
          <option value="a4">A4 (Portrait)</option>
          <option value="letter">US Letter (Portrait)</option>
        </select>
      </div>
      <div class="form-group">
        <label>Output filename</label>
        <input type="text" class="tool-input" id="img-pdf-name" value="images.pdf">
      </div>
    </div>
    <div class="tool-preview" id="img-pdf-list" style="display:block;text-align:left;font-size:0.8rem;">
      <span style="color:var(--text-muted);">Add PNG, JPEG, or WebP images above. Reorder pages before creating your PDF.</span>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="img-pdf-btn" disabled>Create PDF &amp; Download</button>
      <button type="button" class="btn btn-ghost" id="img-pdf-clear" style="display:none;">Clear list</button>
    </div>
  `

  let files = []

  function renderList() {
    drop.setFiles(files)
    const listEl = $('#img-pdf-list')
    if (!files.length) {
      listEl.innerHTML = `<span style="color:var(--text-muted);">Add PNG, JPEG, or WebP images above. Reorder pages before creating your PDF.</span>`
      $('#img-pdf-btn').disabled = true
      $('#img-pdf-clear').style.display = 'none'
      return
    }
    drop.setMeta(`${files.length} page${files.length === 1 ? '' : 's'}`)
    listEl.innerHTML = `
      <div class="pdf-file-list">
        ${files.map((f, idx) => `
          <div class="pdf-file-row">
            <div class="pdf-file-row-info">
              <span class="pdf-file-index">${idx + 1}</span>
              <div class="pdf-file-details">
                <div class="pdf-file-title">${f.name}</div>
                <div class="pdf-file-sub">${formatBytes(f.size)}</div>
              </div>
            </div>
            <div class="pdf-file-controls">
              <button type="button" class="pdf-icon-btn" data-move="up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="pdf-icon-btn" data-move="down" data-idx="${idx}" ${idx === files.length - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="pdf-icon-btn" data-remove="${idx}">×</button>
            </div>
          </div>
        `).join('')}
      </div>
    `
    listEl.querySelectorAll('[data-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.idx)
        const target = btn.dataset.move === 'up' ? i - 1 : i + 1
        if (target < 0 || target >= files.length) return
        ;[files[i], files[target]] = [files[target], files[i]]
        renderList()
      })
    })
    listEl.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        files.splice(Number(btn.dataset.remove), 1)
        renderList()
      })
    })
    $('#img-pdf-btn').disabled = false
    $('#img-pdf-clear').style.display = ''
  }

  const drop = renderToolDropZone($('#img-pdf-drop'), {
    accept: 'image/*',
    label: 'Drop images here (PNG, JPG, WebP)',
    multiple: true,
    onFile: incoming => {
      files.push(...Array.from(incoming))
      renderList()
    },
    onClear: () => {
      files = []
      renderList()
    }
  })

  $('#img-pdf-clear').addEventListener('click', () => drop.clear())

  async function toPngBytes(file) {
    const url = URL.createObjectURL(file)
    const img = await new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = reject
      i.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    canvas.getContext('2d').drawImage(img, 0, 0)
    URL.revokeObjectURL(url)
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
    return new Uint8Array(await blob.arrayBuffer())
  }

  $('#img-pdf-btn').addEventListener('click', async () => {
    if (!files.length) return
    showProcessing(container, 'Building PDF...')
    try {
      const PDFLib = await loadPdfLib()
      const doc = await PDFLib.PDFDocument.create()
      const sizePreset = PAGE_SIZES[$('#img-pdf-size').value]

      for (const file of files) {
        let embedded
        if (file.type === 'image/jpeg') {
          embedded = await doc.embedJpg(await file.arrayBuffer())
        } else if (file.type === 'image/png') {
          embedded = await doc.embedPng(await file.arrayBuffer())
        } else {
          embedded = await doc.embedPng(await toPngBytes(file))
        }

        if (!sizePreset) {
          const page = doc.addPage([embedded.width, embedded.height])
          page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height })
        } else {
          const [pw, ph] = sizePreset
          const margin = 24
          const availW = pw - margin * 2
          const availH = ph - margin * 2
          const scale = Math.min(availW / embedded.width, availH / embedded.height, 1)
          const dw = embedded.width * scale
          const dh = embedded.height * scale
          const page = doc.addPage([pw, ph])
          page.drawImage(embedded, {
            x: (pw - dw) / 2,
            y: (ph - dh) / 2,
            width: dw,
            height: dh
          })
        }
      }

      const bytes = await doc.save()
      const outName = $('#img-pdf-name').value.trim() || 'images.pdf'
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), outName)
      showToast(`Created ${outName} (${files.length} page${files.length === 1 ? '' : 's'})`)
    } catch (e) {
      showToast('Failed to create PDF: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
