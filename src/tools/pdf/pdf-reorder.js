import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'

export function renderPdfReorder(container) {
  container.innerHTML = `
    <div class="form-group" id="preo-drop"></div>
    <div class="form-group">
      <label>Page Order (1-based, comma-separated)</label>
      <input type="text" class="tool-input" id="preo-order" placeholder="e.g. 3, 1, 2">
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-secondary btn-sm" id="preo-rev" disabled>Reverse Order</button>
      <button type="button" class="btn btn-primary" id="preo-btn" disabled>Apply Order &amp; Download</button>
    </div>
  `

  let file = null, pageCount = 0

  const drop = renderToolDropZone($('#preo-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF to reorder or reverse pages',
    onFile: async files => {
      file = files[0]
      if (!file) return
      showProcessing(container, 'Reading PDF...')
      try {
        const PDFLib = await loadPdfLib()
        const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer())
        pageCount = doc.getPageCount()
        drop.setMeta(`${pageCount} pages`)
        $('#preo-order').value = Array.from({ length: pageCount }, (_, i) => i + 1).join(', ')
        $('#preo-btn').disabled = false
        $('#preo-rev').disabled = false
      } catch (e) {
        file = null; drop.clear(); showToast('Failed to read PDF: ' + e.message)
      } finally { hideProcessing(container) }
    },
    onClear: () => { file = null; pageCount = 0; $('#preo-order').value = ''; $('#preo-btn').disabled = true; $('#preo-rev').disabled = true }
  })

  $('#preo-rev').addEventListener('click', () => {
    const nums = $('#preo-order').value.split(',').map(s => s.trim()).filter(Boolean).reverse()
    $('#preo-order').value = nums.join(', ')
  })

  $('#preo-btn').addEventListener('click', async () => {
    if (!file) return
    const indices = $('#preo-order').value.split(',').map(s => parseInt(s.trim(), 10) - 1)
    if (!indices.length || indices.some(i => isNaN(i) || i < 0 || i >= pageCount)) {
      return showToast(`Enter valid page numbers from 1 to ${pageCount}`)
    }
    showProcessing(container, 'Reordering pages...')
    try {
      const PDFLib = await loadPdfLib()
      const src = await PDFLib.PDFDocument.load(await file.arrayBuffer())
      const out = await PDFLib.PDFDocument.create()
      const copied = await out.copyPages(src, indices)
      copied.forEach(p => out.addPage(p))
      const bytes = await out.save()
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), file.name.replace(/\.pdf$/i, '') + '-reordered.pdf')
      showToast(`Saved ${indices.length} pages in custom order`)
    } catch (e) {
      showToast('Reorder failed: ' + e.message)
    } finally { hideProcessing(container) }
  })
}
