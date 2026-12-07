import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'

export function renderPdfWatermark(container) {
  container.innerHTML = `
    <div class="form-group" id="pdf-wm-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Watermark Text</label>
        <input type="text" class="tool-input" id="pdf-wm-text" value="CONFIDENTIAL" placeholder="e.g. CONFIDENTIAL, DRAFT">
      </div>
      <div class="form-group">
        <label>Position</label>
        <select class="tool-select" id="pdf-wm-pos">
          <option value="diagonal">Diagonal (45° across center)</option>
          <option value="center">Horizontal center</option>
        </select>
      </div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Font Size: <span id="pdf-wm-sz-val">48</span> pt</label>
        <input type="range" id="pdf-wm-sz" min="16" max="96" value="48">
      </div>
      <div class="form-group">
        <label>Opacity: <span id="pdf-wm-op-val">25</span>%</label>
        <input type="range" id="pdf-wm-op" min="5" max="85" value="25">
      </div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Color</label>
        <input type="color" id="pdf-wm-color" value="#6b7280" style="width:48px;height:38px;border:none;background:none;cursor:pointer;">
      </div>
      <div class="form-group">
        <label>Output filename</label>
        <input type="text" class="tool-input" id="pdf-wm-name" value="watermarked.pdf">
      </div>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="pdf-wm-btn" disabled>Add Watermark &amp; Download</button>
    </div>
  `

  let currentFile = null

  const drop = renderToolDropZone($('#pdf-wm-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF file here',
    onFile: async files => {
      currentFile = files[0]
      if (!currentFile) return
      $('#pdf-wm-name').value = currentFile.name.replace(/\.pdf$/i, '') + '-watermarked.pdf'
      showProcessing(container, 'Reading PDF...')
      try {
        const PDFLib = await loadPdfLib()
        const doc = await PDFLib.PDFDocument.load(await currentFile.arrayBuffer())
        drop.setMeta(`${doc.getPageCount()} page${doc.getPageCount() === 1 ? '' : 's'}`)
        $('#pdf-wm-btn').disabled = false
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
      $('#pdf-wm-btn').disabled = true
    }
  })

  $('#pdf-wm-sz').addEventListener('input', e => { $('#pdf-wm-sz-val').textContent = e.target.value })
  $('#pdf-wm-op').addEventListener('input', e => { $('#pdf-wm-op-val').textContent = e.target.value })

  $('#pdf-wm-btn').addEventListener('click', async () => {
    const text = $('#pdf-wm-text').value.trim()
    if (!currentFile || !text) return showToast('Enter watermark text')
    showProcessing(container, 'Stamping watermark...')
    try {
      const PDFLib = await loadPdfLib()
      const doc = await PDFLib.PDFDocument.load(await currentFile.arrayBuffer())
      const font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold)
      const size = Number($('#pdf-wm-sz').value)
      const opacity = Number($('#pdf-wm-op').value) / 100
      const hex = $('#pdf-wm-color').value
      const r = parseInt(hex.slice(1, 3), 16) / 255
      const g = parseInt(hex.slice(3, 5), 16) / 255
      const b = parseInt(hex.slice(5, 7), 16) / 255
      const diagonal = $('#pdf-wm-pos').value === 'diagonal'

      const textW = font.widthOfTextAtSize(text, size)
      for (const page of doc.getPages()) {
        const { width, height } = page.getSize()
        const rad = diagonal ? Math.PI / 4 : 0
        const x = width / 2 - (textW / 2) * Math.cos(rad)
        const y = height / 2 - (textW / 2) * Math.sin(rad)
        page.drawText(text, {
          x,
          y,
          size,
          font,
          color: PDFLib.rgb(r, g, b),
          opacity,
          rotate: PDFLib.degrees(diagonal ? 45 : 0)
        })
      }

      const bytes = await doc.save()
      const outName = $('#pdf-wm-name').value.trim() || 'watermarked.pdf'
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), outName)
      showToast(`Watermarked ${doc.getPageCount()} pages (${formatBytes(bytes.length)})`)
    } catch (e) {
      showToast('Watermark failed: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
