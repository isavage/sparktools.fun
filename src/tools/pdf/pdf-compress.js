import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { loadPdfLib, loadPdfJs } from '../../lib/pdf-engine.js'

export function renderPdfCompress(container) {
  container.innerHTML = `
    <div class="form-group" id="pdf-compress-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Compression Mode</label>
        <select class="tool-select" id="pdf-compress-mode">
          <option value="lossless">Lossless (keep sharp vector text)</option>
          <option value="raster">Strong JPEG Compression (best for scans/images)</option>
        </select>
      </div>
      <div class="form-group"><label>Output filename</label><input type="text" class="tool-input" id="pdf-compress-name" value="compressed.pdf"></div>
    </div>
    <div id="pdf-compress-lossless-opts" class="form-group">
      <label class="form-check"><input type="checkbox" id="pdf-strip-meta" checked> Strip document metadata (title, author, producer)</label>
    </div>
    <div id="pdf-compress-raster-opts" class="pdf-option-row" style="display:none;">
      <div class="form-group">
        <label>Image Quality: <span id="pdf-compress-q">65</span>%</label>
        <input type="range" id="pdf-compress-quality" min="15" max="95" value="65">
      </div>
      <div class="form-group">
        <label>Resolution Scale</label>
        <select class="tool-select" id="pdf-compress-scale">
          <option value="1">Standard (1.0x — smallest file)</option>
          <option value="1.5" selected>Balanced (1.5x)</option>
          <option value="2">High (2.0x)</option>
        </select>
      </div>
    </div>
    <div class="tool-preview" id="pdf-compress-info" style="display:block;text-align:left;font-size:0.82rem;color:var(--text-secondary);">
      Drop a PDF above to inspect and compress it.
    </div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="pdf-compress-btn" disabled>Compress &amp; Download</button>
    </div>
  `

  let currentFile = null
  let pageCount = 0

  function updateMode() {
    const isRaster = $('#pdf-compress-mode').value === 'raster'
    $('#pdf-compress-lossless-opts').style.display = isRaster ? 'none' : ''
    $('#pdf-compress-raster-opts').style.display = isRaster ? '' : 'none'
  }

  const drop = renderToolDropZone($('#pdf-compress-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF file here',
    onFile: async fileList => {
      currentFile = fileList[0]
      if (!currentFile) return
      const base = currentFile.name.replace(/\.pdf$/i, '')
      $('#pdf-compress-name').value = `${base}-compressed.pdf`
      showProcessing(container, 'Inspecting PDF...')
      try {
        const PDFLib = await loadPdfLib()
        const buf = await currentFile.arrayBuffer()
        const doc = await PDFLib.PDFDocument.load(buf)
        pageCount = doc.getPageCount()
        drop.setMeta(`${pageCount} page${pageCount === 1 ? '' : 's'}`)
        $('#pdf-compress-info').innerHTML = `<strong>${currentFile.name}</strong> — ${formatBytes(currentFile.size)} · ${pageCount} page${pageCount === 1 ? '' : 's'} ready.`
        $('#pdf-compress-btn').disabled = false
      } catch (e) {
        currentFile = null
        drop.clear()
        showToast('Failed to read PDF: ' + e.message)
      } finally {
        hideProcessing(container)
      }
    },
    onClear: () => {
      currentFile = null
      pageCount = 0
      $('#pdf-compress-info').textContent = 'Drop a PDF above to inspect and compress it.'
      $('#pdf-compress-btn').disabled = true
    }
  })

  $('#pdf-compress-mode').addEventListener('change', updateMode)
  $('#pdf-compress-quality').addEventListener('input', e => {
    $('#pdf-compress-q').textContent = e.target.value
  })

  $('#pdf-compress-btn').addEventListener('click', async () => {
    if (!currentFile) return
    const mode = $('#pdf-compress-mode').value
    showProcessing(container, mode === 'raster' ? 'Re-encoding pages...' : 'Optimizing PDF structure...')
    try {
      const PDFLib = await loadPdfLib()
      const buf = await currentFile.arrayBuffer()
      let pdfBytes

      if (mode === 'lossless') {
        const doc = await PDFLib.PDFDocument.load(buf)
        if ($('#pdf-strip-meta').checked) {
          doc.setTitle('')
          doc.setAuthor('')
          doc.setSubject('')
          doc.setKeywords([])
          doc.setProducer('')
          doc.setCreator('')
        }
        pdfBytes = await doc.save({ useObjectStreams: true })
      } else {
        const pdfjsLib = await loadPdfJs()
        const srcDoc = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise
        const outDoc = await PDFLib.PDFDocument.create()
        const quality = Number($('#pdf-compress-quality').value) / 100
        const scale = Number($('#pdf-compress-scale').value)

        for (let i = 1; i <= srcDoc.numPages; i++) {
          const page = await srcDoc.getPage(i)
          const origViewport = page.getViewport({ scale: 1 })
          const renderViewport = page.getViewport({ scale })
          const canvas = document.createElement('canvas')
          canvas.width = Math.max(1, Math.floor(renderViewport.width))
          canvas.height = Math.max(1, Math.floor(renderViewport.height))
          const ctx = canvas.getContext('2d')
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
          await page.render({ canvasContext: ctx, viewport: renderViewport }).promise

          const jpegBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality))
          const jpegBytes = await jpegBlob.arrayBuffer()
          const jpgImage = await outDoc.embedJpg(jpegBytes)
          const outPage = outDoc.addPage([origViewport.width, origViewport.height])
          outPage.drawImage(jpgImage, {
            x: 0,
            y: 0,
            width: origViewport.width,
            height: origViewport.height
          })
        }
        pdfBytes = await outDoc.save({ useObjectStreams: true })
      }

      const origSize = currentFile.size
      const newSize = pdfBytes.length
      const savedPct = ((1 - newSize / origSize) * 100).toFixed(1)
      const outName = $('#pdf-compress-name').value.trim() || 'compressed.pdf'

      downloadBlob(new Blob([pdfBytes], { type: 'application/pdf' }), outName)
      $('#pdf-compress-info').innerHTML = `
        <strong>${currentFile.name}</strong>: ${formatBytes(origSize)} → <strong>${formatBytes(newSize)}</strong>
        (${Number(savedPct) >= 0 ? `${savedPct}% smaller` : `${Math.abs(Number(savedPct)).toFixed(1)}% larger — try Strong JPEG mode or lower quality`})
      `
      showToast(`Compressed: ${formatBytes(origSize)} → ${formatBytes(newSize)} (${savedPct}% saved)`)
    } catch (e) {
      showToast('Compression failed: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
