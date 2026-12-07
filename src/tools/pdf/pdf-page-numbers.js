import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'

export function renderPdfPageNumbers(container) {
  container.innerHTML = `
    <div class="form-group" id="pdf-num-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Format</label>
        <select class="tool-select" id="pdf-num-fmt">
          <option value="page_of">Page 1 of N</option>
          <option value="slash">1 / N</option>
          <option value="num">1, 2, 3…</option>
        </select>
      </div>
      <div class="form-group">
        <label>Position</label>
        <select class="tool-select" id="pdf-num-pos">
          <option value="bc">Bottom Center</option>
          <option value="br">Bottom Right</option>
          <option value="bl">Bottom Left</option>
          <option value="tc">Top Center</option>
          <option value="tr">Top Right</option>
          <option value="tl">Top Left</option>
        </select>
      </div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Font Size (pt)</label>
        <input type="number" class="tool-input" id="pdf-num-size" value="11" min="7" max="32">
      </div>
      <div class="form-group">
        <label>Output filename</label>
        <input type="text" class="tool-input" id="pdf-num-name" value="numbered.pdf">
      </div>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="pdf-num-btn" disabled>Add Page Numbers &amp; Download</button>
    </div>
  `

  let currentFile = null

  const drop = renderToolDropZone($('#pdf-num-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF file here',
    onFile: async files => {
      currentFile = files[0]
      if (!currentFile) return
      $('#pdf-num-name').value = currentFile.name.replace(/\.pdf$/i, '') + '-numbered.pdf'
      showProcessing(container, 'Reading PDF...')
      try {
        const PDFLib = await loadPdfLib()
        const doc = await PDFLib.PDFDocument.load(await currentFile.arrayBuffer())
        drop.setMeta(`${doc.getPageCount()} page${doc.getPageCount() === 1 ? '' : 's'}`)
        $('#pdf-num-btn').disabled = false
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
      $('#pdf-num-btn').disabled = true
    }
  })

  $('#pdf-num-btn').addEventListener('click', async () => {
    if (!currentFile) return
    showProcessing(container, 'Adding page numbers...')
    try {
      const PDFLib = await loadPdfLib()
      const doc = await PDFLib.PDFDocument.load(await currentFile.arrayBuffer())
      const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica)
      const pages = doc.getPages()
      const total = pages.length
      const fmt = $('#pdf-num-fmt').value
      const pos = $('#pdf-num-pos').value
      const size = Math.max(7, Math.min(32, Number($('#pdf-num-size').value) || 11))
      const margin = 24

      pages.forEach((page, i) => {
        const n = i + 1
        const label = fmt === 'page_of' ? `Page ${n} of ${total}` : fmt === 'slash' ? `${n} / ${total}` : `${n}`
        const { width, height } = page.getSize()
        const textW = font.widthOfTextAtSize(label, size)

        const x = pos.endsWith('l') ? margin : pos.endsWith('r') ? width - textW - margin : (width - textW) / 2
        const y = pos.startsWith('t') ? height - margin - size : margin

        page.drawText(label, {
          x,
          y,
          size,
          font,
          color: PDFLib.rgb(0.25, 0.25, 0.28)
        })
      })

      const bytes = await doc.save()
      const outName = $('#pdf-num-name').value.trim() || 'numbered.pdf'
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), outName)
      showToast(`Numbered ${total} pages (${formatBytes(bytes.length)})`)
    } catch (e) {
      showToast('Failed: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
