import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'

export function renderPdfMetadata(container) {
  container.innerHTML = `
    <div class="form-group" id="pmeta-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Title</label><input type="text" class="tool-input" id="pmeta-title"></div>
      <div class="form-group"><label>Author</label><input type="text" class="tool-input" id="pmeta-author"></div>
      <div class="form-group"><label>Subject</label><input type="text" class="tool-input" id="pmeta-subject"></div>
      <div class="form-group"><label>Keywords (comma-separated)</label><input type="text" class="tool-input" id="pmeta-keywords"></div>
      <div class="form-group"><label>Creator</label><input type="text" class="tool-input" id="pmeta-creator"></div>
      <div class="form-group"><label>Producer</label><input type="text" class="tool-input" id="pmeta-producer"></div>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="pmeta-save" disabled>Save Metadata &amp; Download</button>
      <button type="button" class="btn btn-secondary" id="pmeta-strip" disabled>Strip All Metadata</button>
    </div>
  `

  let file = null

  const drop = renderToolDropZone($('#pmeta-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF file to inspect or edit metadata',
    onFile: async files => {
      file = files[0]
      if (!file) return
      showProcessing(container, 'Reading PDF metadata...')
      try {
        const PDFLib = await loadPdfLib()
        const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer())
        drop.setMeta(`${doc.getPageCount()} pages`)
        $('#pmeta-title').value = doc.getTitle() || ''
        $('#pmeta-author').value = doc.getAuthor() || ''
        $('#pmeta-subject').value = doc.getSubject() || ''
        $('#pmeta-keywords').value = doc.getKeywords() || ''
        $('#pmeta-creator').value = doc.getCreator() || ''
        $('#pmeta-producer').value = doc.getProducer() || ''
        $('#pmeta-save').disabled = false
        $('#pmeta-strip').disabled = false
      } catch (e) {
        file = null; drop.clear(); showToast('Could not read PDF: ' + e.message)
      } finally { hideProcessing(container) }
    },
    onClear: () => {
      file = null
      ;['title', 'author', 'subject', 'keywords', 'creator', 'producer'].forEach(k => { $(`#pmeta-${k}`).value = '' })
      $('#pmeta-save').disabled = true
      $('#pmeta-strip').disabled = true
    }
  })

  async function saveWith(stripAll) {
    if (!file) return
    showProcessing(container, 'Updating PDF...')
    try {
      const PDFLib = await loadPdfLib()
      const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer())
      if (stripAll) {
        doc.setTitle(''); doc.setAuthor(''); doc.setSubject(''); doc.setKeywords([]); doc.setCreator(''); doc.setProducer('')
      } else {
        doc.setTitle($('#pmeta-title').value)
        doc.setAuthor($('#pmeta-author').value)
        doc.setSubject($('#pmeta-subject').value)
        const kw = $('#pmeta-keywords').value.split(',').map(s => s.trim()).filter(Boolean)
        doc.setKeywords(kw)
        doc.setCreator($('#pmeta-creator').value)
        doc.setProducer($('#pmeta-producer').value)
      }
      const bytes = await doc.save()
      const outName = file.name.replace(/\.pdf$/i, '') + (stripAll ? '-clean.pdf' : '-meta.pdf')
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), outName)
      showToast(stripAll ? 'Stripped metadata & downloaded' : 'Saved updated metadata')
    } catch (e) {
      showToast('Failed: ' + e.message)
    } finally { hideProcessing(container) }
  }

  $('#pmeta-save').addEventListener('click', () => saveWith(false))
  $('#pmeta-strip').addEventListener('click', () => saveWith(true))
}
