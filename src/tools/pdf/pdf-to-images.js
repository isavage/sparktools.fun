import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { loadPdfJs } from '../../lib/pdf-engine.js'
import { createZipBlob } from '../../lib/zip.js'

export function renderPdfToImages(container) {
  container.innerHTML = `
    <div class="form-group" id="pdf-img-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Image Format</label>
        <select class="tool-select" id="pdf-img-fmt">
          <option value="png">PNG (sharp text &amp; graphics)</option>
          <option value="jpeg">JPEG (smaller file size)</option>
        </select>
      </div>
      <div class="form-group">
        <label>Resolution Scale</label>
        <select class="tool-select" id="pdf-img-scale">
          <option value="1">1.0x (72 DPI)</option>
          <option value="1.5">1.5x (108 DPI)</option>
          <option value="2" selected>2.0x (144 DPI — crisp)</option>
        </select>
      </div>
    </div>
    <div class="tool-preview" id="pdf-img-info" style="display:block;text-align:left;font-size:0.82rem;color:var(--text-secondary);">
      Drop a PDF above to render its pages as images (multi-page PDFs export as a ZIP archive).
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="pdf-img-btn" disabled>Convert to Images</button>
    </div>
  `

  let currentFile = null
  let pageCount = 0

  const drop = renderToolDropZone($('#pdf-img-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF file here',
    onFile: async files => {
      currentFile = files[0]
      if (!currentFile) return
      showProcessing(container, 'Inspecting PDF...')
      try {
        const pdfjsLib = await loadPdfJs()
        const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await currentFile.arrayBuffer()) }).promise
        pageCount = doc.numPages
        drop.setMeta(`${pageCount} page${pageCount === 1 ? '' : 's'}`)
        $('#pdf-img-info').innerHTML = `<strong>${currentFile.name}</strong> — ${pageCount} page${pageCount === 1 ? '' : 's'} ready. ${pageCount > 1 ? 'Will export as a ZIP archive.' : 'Will download as an image.'}`
        $('#pdf-img-btn').disabled = false
      } catch (e) {
        currentFile = null
        drop.clear()
        showToast('Could not read PDF: ' + e.message)
      } finally {
        hideProcessing(container)
      }
    },
    onClear: () => {
      currentFile = null
      pageCount = 0
      $('#pdf-img-info').textContent = 'Drop a PDF above to render its pages as images (multi-page PDFs export as a ZIP archive).'
      $('#pdf-img-btn').disabled = true
    }
  })

  $('#pdf-img-btn').addEventListener('click', async () => {
    if (!currentFile) return
    const fmt = $('#pdf-img-fmt').value
    const mime = `image/${fmt}`
    const ext = fmt === 'jpeg' ? 'jpg' : 'png'
    const scale = Number($('#pdf-img-scale').value)
    const baseName = currentFile.name.replace(/\.pdf$/i, '') || 'page'

    showProcessing(container, `Rendering ${pageCount} page${pageCount === 1 ? '' : 's'}...`)
    try {
      const pdfjsLib = await loadPdfJs()
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await currentFile.arrayBuffer()) }).promise
      const entries = []

      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i)
        const viewport = page.getViewport({ scale })
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.floor(viewport.width))
        canvas.height = Math.max(1, Math.floor(viewport.height))
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        await page.render({ canvasContext: ctx, viewport }).promise
        const blob = await new Promise(resolve => canvas.toBlob(resolve, mime, 0.92))
        entries.push({
          name: `${baseName}-page-${i}.${ext}`,
          data: new Uint8Array(await blob.arrayBuffer()),
          blob
        })
      }

      if (entries.length === 1) {
        downloadBlob(entries[0].blob, entries[0].name)
        showToast(`Downloaded ${entries[0].name}`)
      } else {
        const zipBlob = createZipBlob(entries)
        downloadBlob(zipBlob, `${baseName}-images.zip`)
        showToast(`Downloaded ${baseName}-images.zip (${entries.length} images · ${formatBytes(zipBlob.size)})`)
      }
    } catch (e) {
      showToast('Render failed: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
