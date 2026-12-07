import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'

export function renderPdfRotate(container) {
  container.innerHTML = `
    <div class="form-group" id="pdf-rot-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Rotation Angle</label>
        <select class="tool-select" id="pdf-rot-angle">
          <option value="90">90° Clockwise</option>
          <option value="180">180°</option>
          <option value="270">90° Counter-Clockwise (270°)</option>
        </select>
      </div>
      <div class="form-group">
        <label>Pages (blank = all pages, or e.g. 1-3, 5)</label>
        <input type="text" class="tool-input" id="pdf-rot-pages" placeholder="All pages">
      </div>
    </div>
    <div class="form-group">
      <label>Output filename</label>
      <input type="text" class="tool-input" id="pdf-rot-name" value="rotated.pdf">
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="pdf-rot-btn" disabled>Rotate &amp; Download</button>
    </div>
  `

  let currentFile = null
  let pageCount = 0

  const drop = renderToolDropZone($('#pdf-rot-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF file here',
    onFile: async fileList => {
      currentFile = fileList[0]
      if (!currentFile) return
      $('#pdf-rot-name').value = currentFile.name.replace(/\.pdf$/i, '') + '-rotated.pdf'
      showProcessing(container, 'Reading PDF...')
      try {
        const PDFLib = await loadPdfLib()
        const doc = await PDFLib.PDFDocument.load(await currentFile.arrayBuffer())
        pageCount = doc.getPageCount()
        drop.setMeta(`${pageCount} page${pageCount === 1 ? '' : 's'}`)
        $('#pdf-rot-btn').disabled = false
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
      $('#pdf-rot-btn').disabled = true
    }
  })

  function parsePages(raw, max) {
    if (!raw.trim()) return Array.from({ length: max }, (_, i) => i)
    const set = new Set()
    for (const part of raw.split(',').map(s => s.trim()).filter(Boolean)) {
      if (part.includes('-')) {
        const [a, b] = part.split('-').map(n => parseInt(n.trim(), 10))
        if (isNaN(a) || isNaN(b) || a < 1 || b < a || b > max) return null
        for (let p = a; p <= b; p++) set.add(p - 1)
      } else {
        const p = parseInt(part, 10)
        if (isNaN(p) || p < 1 || p > max) return null
        set.add(p - 1)
      }
    }
    return Array.from(set)
  }

  $('#pdf-rot-btn').addEventListener('click', async () => {
    if (!currentFile) return
    const indices = parsePages($('#pdf-rot-pages').value, pageCount)
    if (!indices || !indices.length) {
      showToast(`Enter valid pages between 1 and ${pageCount}`)
      return
    }
    showProcessing(container, 'Rotating pages...')
    try {
      const PDFLib = await loadPdfLib()
      const doc = await PDFLib.PDFDocument.load(await currentFile.arrayBuffer())
      const delta = Number($('#pdf-rot-angle').value)
      const pages = doc.getPages()
      for (const idx of indices) {
        const page = pages[idx]
        const current = page.getRotation().angle || 0
        page.setRotation(PDFLib.degrees((current + delta) % 360))
      }
      const bytes = await doc.save()
      const outName = $('#pdf-rot-name').value.trim() || 'rotated.pdf'
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), outName)
      showToast(`Rotated ${indices.length} page${indices.length === 1 ? '' : 's'} (${formatBytes(bytes.length)})`)
    } catch (e) {
      showToast('Rotation failed: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
