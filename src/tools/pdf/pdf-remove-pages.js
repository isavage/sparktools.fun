import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'

export function renderPdfRemovePages(container) {
  container.innerHTML = `
    <div class="form-group" id="prem-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Pages to Remove (e.g. 2, 4-6)</label>
        <input type="text" class="tool-input" id="prem-pages" placeholder="e.g. 1, 3-5">
      </div>
      <div class="form-group">
        <label>Output filename</label>
        <input type="text" class="tool-input" id="prem-name" value="trimmed.pdf">
      </div>
    </div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="prem-btn" disabled>Remove Pages &amp; Download</button></div>
  `

  let file = null, pageCount = 0

  const drop = renderToolDropZone($('#prem-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF to delete pages from',
    onFile: async files => {
      file = files[0]
      if (!file) return
      $('#prem-name').value = file.name.replace(/\.pdf$/i, '') + '-trimmed.pdf'
      showProcessing(container, 'Reading PDF...')
      try {
        const PDFLib = await loadPdfLib()
        const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer())
        pageCount = doc.getPageCount()
        drop.setMeta(`${pageCount} pages`)
        $('#prem-btn').disabled = false
      } catch (e) {
        file = null; drop.clear(); showToast('Failed to read PDF: ' + e.message)
      } finally { hideProcessing(container) }
    },
    onClear: () => { file = null; pageCount = 0; $('#prem-btn').disabled = true }
  })

  $('#prem-btn').addEventListener('click', async () => {
    if (!file) return
    const toRemove = new Set()
    for (const part of $('#prem-pages').value.split(',').map(s => s.trim()).filter(Boolean)) {
      if (part.includes('-')) {
        const [a, b] = part.split('-').map(n => parseInt(n.trim(), 10))
        if (isNaN(a) || isNaN(b) || a < 1 || b < a || b > pageCount) return showToast(`Invalid range: ${part}`)
        for (let p = a; p <= b; p++) toRemove.add(p - 1)
      } else {
        const p = parseInt(part, 10)
        if (isNaN(p) || p < 1 || p > pageCount) return showToast(`Invalid page: ${part}`)
        toRemove.add(p - 1)
      }
    }
    if (!toRemove.size) return showToast('Specify at least one page to remove')
    if (toRemove.size >= pageCount) return showToast('Cannot remove every page from a PDF')

    showProcessing(container, 'Removing pages...')
    try {
      const PDFLib = await loadPdfLib()
      const src = await PDFLib.PDFDocument.load(await file.arrayBuffer())
      const out = await PDFLib.PDFDocument.create()
      const keep = Array.from({ length: pageCount }, (_, i) => i).filter(i => !toRemove.has(i))
      const copied = await out.copyPages(src, keep)
      copied.forEach(p => out.addPage(p))
      const bytes = await out.save()
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), $('#prem-name').value.trim() || 'trimmed.pdf')
      showToast(`Removed ${toRemove.size} page(s) · ${keep.length} remaining (${formatBytes(bytes.length)})`)
    } catch (e) {
      showToast('Failed: ' + e.message)
    } finally { hideProcessing(container) }
  })
}
