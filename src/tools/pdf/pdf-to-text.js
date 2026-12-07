import { $, showToast, showProcessing, hideProcessing, copyText, renderToolDropZone, downloadBlob } from '../../lib/helpers.js'
import { loadPdfJs } from '../../lib/pdf-engine.js'

export function renderPdfToText(container) {
  container.innerHTML = `
    <div class="form-group" id="pdf-text-drop"></div>
    <div class="form-group" style="display:flex;gap:16px;flex-wrap:wrap;">
      <label class="form-check"><input type="checkbox" id="pdf-text-pages" checked> Add page headings</label>
      <label class="form-check"><input type="checkbox" id="pdf-text-lines" checked> Preserve line breaks</label>
    </div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="pdf-text-out" readonly placeholder="Extracted text will appear here..." style="min-height:220px;"></textarea>
      <button class="copy-btn" id="pdf-text-copy">Copy</button>
    </div>
    <div class="pdf-summary-bar" id="pdf-text-stats" style="display:none;"></div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="pdf-text-btn" disabled>Extract Text</button>
      <button class="btn btn-secondary" id="pdf-text-download" disabled>Download .txt</button>
    </div>
  `

  let currentFile = null

  const drop = renderToolDropZone($('#pdf-text-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF file here',
    onFile: async fileList => {
      currentFile = fileList[0]
      $('#pdf-text-btn').disabled = !currentFile
      $('#pdf-text-out').value = ''
      $('#pdf-text-download').disabled = true
      $('#pdf-text-stats').style.display = 'none'
    },
    onClear: () => {
      currentFile = null
      $('#pdf-text-btn').disabled = true
      $('#pdf-text-out').value = ''
      $('#pdf-text-download').disabled = true
      $('#pdf-text-stats').style.display = 'none'
    }
  })

  $('#pdf-text-btn').addEventListener('click', async () => {
    if (!currentFile) return
    showProcessing(container, 'Extracting text...')
    try {
      const pdfjsLib = await loadPdfJs()
      const buf = await currentFile.arrayBuffer()
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise
      drop.setMeta(`${doc.numPages} page${doc.numPages === 1 ? '' : 's'}`)

      const addHeaders = $('#pdf-text-pages').checked
      const preserveLines = $('#pdf-text-lines').checked
      let text = ''

      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i)
        const content = await page.getTextContent()
        if (addHeaders) text += `--- Page ${i} ---\n`

        if (preserveLines) {
          let line = ''
          let lastY = null
          for (const item of content.items) {
            const y = item.transform?.[5]
            if (lastY !== null && typeof y === 'number' && Math.abs(y - lastY) > 4) {
              text += line.trimEnd() + '\n'
              line = ''
            }
            line += item.str + (item.hasEOL ? '\n' : ' ')
            if (item.hasEOL) {
              text += line
              line = ''
              lastY = null
            } else if (typeof y === 'number') {
              lastY = y
            }
          }
          if (line.trim()) text += line.trimEnd() + '\n'
          text += '\n'
        } else {
          text += content.items.map(item => item.str).join(' ') + '\n\n'
        }
      }

      const finalText = text.trim()
      $('#pdf-text-out').value = finalText
      $('#pdf-text-download').disabled = !finalText

      const words = finalText ? finalText.split(/\s+/).length : 0
      $('#pdf-text-stats').style.display = ''
      $('#pdf-text-stats').innerHTML = `<span><strong>${doc.numPages}</strong> pages extracted</span><span><strong>${words.toLocaleString()}</strong> words · ${finalText.length.toLocaleString()} characters</span>`

      showToast(`Extracted ${doc.numPages} page${doc.numPages === 1 ? '' : 's'}`)
    } catch (e) {
      showToast('Extraction failed: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })

  $('#pdf-text-copy').addEventListener('click', () => copyText($('#pdf-text-out').value))
  $('#pdf-text-download').addEventListener('click', () => {
    const outName = `${currentFile?.name.replace(/\.pdf$/i, '') || 'extracted'}.txt`
    downloadBlob(new Blob([$('#pdf-text-out').value], { type: 'text/plain' }), outName)
    showToast(`Downloaded ${outName}`)
  })
}
