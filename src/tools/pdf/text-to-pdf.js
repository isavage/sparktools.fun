import { $, showToast, showProcessing, hideProcessing, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'

export function renderTextToPdf(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Document Text</label>
      <textarea class="tool-textarea" id="ttp-in" placeholder="Type or paste plain text here..." style="min-height:200px;"></textarea>
    </div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Page Size</label>
        <select class="tool-select" id="ttp-size"><option value="a4">A4</option><option value="letter">US Letter</option></select>
      </div>
      <div class="form-group">
        <label>Font Size (pt)</label>
        <input type="number" class="tool-input" id="ttp-font" value="12" min="8" max="28">
      </div>
    </div>
    <div class="form-group"><label>Output filename</label><input type="text" class="tool-input" id="ttp-name" value="document.pdf"></div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="ttp-btn">Generate PDF &amp; Download</button></div>
  `

  $('#ttp-btn').addEventListener('click', async () => {
    const raw = $('#ttp-in').value
    if (!raw.trim()) return showToast('Enter some text first')
    showProcessing(container, 'Generating PDF...')
    try {
      const PDFLib = await loadPdfLib()
      const doc = await PDFLib.PDFDocument.create()
      const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica)
      const [pw, ph] = $('#ttp-size').value === 'letter' ? [612, 792] : [595.28, 841.89]
      const fontSize = Math.max(8, Math.min(28, Number($('#ttp-font').value) || 12))
      const margin = 48
      const maxWidth = pw - margin * 2
      const lineHeight = fontSize * 1.45

      const wrappedLines = []
      for (const para of raw.split(/\r?\n/)) {
        if (!para.trim()) { wrappedLines.push(''); continue }
        const words = para.split(/\s+/)
        let line = ''
        for (const w of words) {
          const test = line ? `${line} ${w}` : w
          if (font.widthOfTextAtSize(test, fontSize) <= maxWidth) {
            line = test
          } else {
            if (line) wrappedLines.push(line)
            line = w
          }
        }
        if (line) wrappedLines.push(line)
      }

      let page = doc.addPage([pw, ph])
      let y = ph - margin - fontSize
      for (const line of wrappedLines) {
        if (y < margin) {
          page = doc.addPage([pw, ph])
          y = ph - margin - fontSize
        }
        if (line) {
          page.drawText(line, { x: margin, y, size: fontSize, font, color: PDFLib.rgb(0.1, 0.1, 0.12) })
        }
        y -= lineHeight
      }

      const bytes = await doc.save()
      const outName = $('#ttp-name').value.trim() || 'document.pdf'
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), outName)
      showToast(`Generated ${doc.getPageCount()}-page PDF (${formatBytes(bytes.length)})`)
    } catch (e) {
      showToast('Failed: ' + e.message)
    } finally { hideProcessing(container) }
  })
}
