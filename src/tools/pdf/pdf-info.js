import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, formatBytes } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'

export function renderPdfInfo(container) {
  container.innerHTML = `
    <div class="form-group" id="pinfo-drop"></div>
    <div class="pdf-file-list" id="pinfo-out"></div>
  `

  const drop = renderToolDropZone($('#pinfo-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF to inspect page sizes & document info',
    onFile: async files => {
      const file = files[0]
      if (!file) return
      showProcessing(container, 'Inspecting PDF...')
      try {
        const PDFLib = await loadPdfLib()
        const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true })
        const pages = doc.getPages()
        drop.setMeta(`${pages.length} pages`)

        const summaryRows = [
          ['Filename', file.name],
          ['File Size', formatBytes(file.size)],
          ['Page Count', String(pages.length)],
          ['Encrypted', doc.isEncrypted ? 'Yes' : 'No'],
          ['Title', doc.getTitle() || '(none)'],
          ['Author', doc.getAuthor() || '(none)']
        ]

        const pageRows = pages.slice(0, 30).map((p, idx) => {
          const { width, height } = p.getSize()
          const inW = (width / 72).toFixed(2)
          const inH = (height / 72).toFixed(2)
          const orient = width > height ? 'Landscape' : 'Portrait'
          return `
            <div class="pdf-file-row">
              <span style="font-weight:600;">Page ${idx + 1}</span>
              <span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);">${Math.round(width)} × ${Math.round(height)} pt (${inW}″ × ${inH}″) · ${orient}</span>
            </div>
          `
        }).join('')

        $('#pinfo-out').innerHTML = summaryRows.map(([k, v]) => `
          <div class="pdf-file-row">
            <span style="color:var(--text-muted);font-weight:600;">${k}</span>
            <span style="font-family:var(--font-mono);font-size:0.82rem;">${v}</span>
          </div>
        `).join('') + pageRows
      } catch (e) {
        drop.clear(); showToast('Could not inspect PDF: ' + e.message)
      } finally { hideProcessing(container) }
    },
    onClear: () => { $('#pinfo-out').innerHTML = '' }
  })
}
