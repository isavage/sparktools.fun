import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'
import { createZipBlob } from '../../lib/zip.js'

function parsePageSelection(input, maxPages) {
  const parts = input.split(',').map(s => s.trim()).filter(Boolean)
  if (!parts.length) return []
  const indices = []
  const seen = new Set()

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-').map(s => s.trim())
      const start = parseInt(startStr, 10)
      const end = parseInt(endStr, 10)
      if (isNaN(start) || isNaN(end) || start < 1 || end < start || end > maxPages) {
        return null
      }
      for (let p = start; p <= end; p++) {
        if (!seen.has(p - 1)) {
          seen.add(p - 1)
          indices.push(p - 1)
        }
      }
    } else {
      const p = parseInt(part, 10)
      if (isNaN(p) || p < 1 || p > maxPages) return null
      if (!seen.has(p - 1)) {
        seen.add(p - 1)
        indices.push(p - 1)
      }
    }
  }
  return indices
}

export function renderPdfSplit(container) {
  container.innerHTML = `
    <div class="form-group" id="pdf-split-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Split Mode</label>
        <select class="tool-select" id="pdf-split-mode">
          <option value="all">All pages (1 PDF per page)</option>
          <option value="range">Specific pages / ranges (separate PDFs)</option>
          <option value="extract">Extract pages into one PDF</option>
          <option value="every">Split every N pages</option>
        </select>
      </div>
      <div class="form-group" id="pdf-split-output-wrap">
        <label>Download Format</label>
        <select class="tool-select" id="pdf-split-output">
          <option value="zip">ZIP Archive (.zip)</option>
          <option value="individual">Individual PDF files</option>
        </select>
      </div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group" id="pdf-split-range-wrap" style="display:none;">
        <label>Pages (e.g. 1-3, 5, 8-10)</label>
        <input type="text" class="tool-input" id="pdf-split-range" placeholder="e.g. 1-3, 5">
      </div>
      <div class="form-group" id="pdf-split-every-wrap" style="display:none;">
        <label>Pages per file</label>
        <input type="number" class="tool-input" id="pdf-split-every" value="2" min="1">
      </div>
      <div class="form-group">
        <label>Filename prefix</label>
        <input type="text" class="tool-input" id="pdf-split-prefix" value="page">
      </div>
    </div>
    <div class="tool-preview" id="pdf-split-info" style="display:block;text-align:left;font-size:0.82rem;color:var(--text-secondary);">
      Drop a PDF above to inspect pages and choose split options.
    </div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="pdf-split-btn" disabled>Split &amp; Download</button>
    </div>
  `

  let pdfDoc = null
  let pageCount = 0
  let fileName = 'document'

  function updateModeUI() {
    const mode = $('#pdf-split-mode').value
    $('#pdf-split-range-wrap').style.display = (mode === 'range' || mode === 'extract') ? '' : 'none'
    $('#pdf-split-every-wrap').style.display = mode === 'every' ? '' : 'none'
    $('#pdf-split-output-wrap').style.display = mode === 'extract' ? 'none' : ''
    updateSummary()
  }

  function updateSummary() {
    if (!pdfDoc) {
      $('#pdf-split-info').textContent = 'Drop a PDF above to inspect pages and choose split options.'
      $('#pdf-split-btn').disabled = true
      return
    }
    const mode = $('#pdf-split-mode').value
    const asZip = $('#pdf-split-output').value === 'zip' && mode !== 'extract'
    let summary = `<strong>${pageCount}</strong> page${pageCount === 1 ? '' : 's'} ready.`
    if (mode === 'all') {
      summary += ` Will produce <strong>${pageCount}</strong> PDF${pageCount === 1 ? '' : 's'}${asZip ? ' inside a ZIP archive' : ''}.`
    } else if (mode === 'every') {
      const n = Math.max(1, parseInt($('#pdf-split-every').value, 10) || 1)
      const chunks = Math.ceil(pageCount / n)
      summary += ` Splitting every <strong>${n}</strong> page${n === 1 ? '' : 's'} into <strong>${chunks}</strong> PDF${chunks === 1 ? '' : 's'}${asZip ? ' (ZIP)' : ''}.`
    } else if (mode === 'extract') {
      summary += ` Enter pages to combine into a single extracted PDF.`
    } else {
      summary += ` Enter page numbers or ranges (e.g. <code>1-3, 5</code>) to export${asZip ? ' as a ZIP archive' : ''}.`
    }
    $('#pdf-split-info').innerHTML = summary
    $('#pdf-split-btn').disabled = false
  }

  const drop = renderToolDropZone($('#pdf-split-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF file here',
    onFile: async fileList => {
      const file = fileList[0]
      if (!file) return
      fileName = file.name.replace(/\.pdf$/i, '') || 'document'
      $('#pdf-split-prefix').value = fileName
      showProcessing(container, 'Reading PDF...')
      try {
        const PDFLib = await loadPdfLib()
        const buf = await file.arrayBuffer()
        pdfDoc = await PDFLib.PDFDocument.load(buf)
        pageCount = pdfDoc.getPageCount()
        drop.setMeta(`${pageCount} page${pageCount === 1 ? '' : 's'}`)
        updateSummary()
      } catch (e) {
        pdfDoc = null
        pageCount = 0
        drop.clear()
        showToast('Failed to read PDF: ' + e.message)
      } finally {
        hideProcessing(container)
      }
    },
    onClear: () => {
      pdfDoc = null
      pageCount = 0
      updateSummary()
    }
  })

  $('#pdf-split-mode').addEventListener('change', updateModeUI)
  $('#pdf-split-output').addEventListener('change', updateSummary)
  $('#pdf-split-every').addEventListener('input', updateSummary)
  updateModeUI()

  $('#pdf-split-btn').addEventListener('click', async () => {
    if (!pdfDoc) return
    const mode = $('#pdf-split-mode').value
    const prefix = $('#pdf-split-prefix').value.trim() || 'page'
    const asZip = $('#pdf-split-output').value === 'zip'

    let groups = []
    if (mode === 'all') {
      groups = Array.from({ length: pageCount }, (_, i) => ({
        name: `${prefix}-page-${i + 1}.pdf`,
        indices: [i]
      }))
    } else if (mode === 'every') {
      const n = Math.max(1, parseInt($('#pdf-split-every').value, 10) || 1)
      for (let i = 0; i < pageCount; i += n) {
        const end = Math.min(i + n, pageCount)
        const indices = Array.from({ length: end - i }, (_, k) => i + k)
        const label = n === 1 ? `page-${i + 1}` : `pages-${i + 1}-${end}`
        groups.push({ name: `${prefix}-${label}.pdf`, indices })
      }
    } else {
      const rangeText = $('#pdf-split-range').value.trim()
      const parsed = parsePageSelection(rangeText, pageCount)
      if (!parsed || !parsed.length) {
        showToast(`Enter valid pages between 1 and ${pageCount} (e.g. 1-3, 5)`)
        return
      }
      if (mode === 'extract') {
        groups = [{ name: `${prefix}-extracted.pdf`, indices: parsed }]
      } else {
        groups = parsed.map(idx => ({
          name: `${prefix}-page-${idx + 1}.pdf`,
          indices: [idx]
        }))
      }
    }

    showProcessing(container, `Creating ${groups.length} PDF${groups.length === 1 ? '' : 's'}...`)
    try {
      const PDFLib = await loadPdfLib()
      const outputs = []
      for (const group of groups) {
        const newDoc = await PDFLib.PDFDocument.create()
        const copied = await newDoc.copyPages(pdfDoc, group.indices)
        copied.forEach(p => newDoc.addPage(p))
        const bytes = await newDoc.save()
        outputs.push({ name: group.name, data: bytes })
      }

      if (mode !== 'extract' && asZip && outputs.length > 1) {
        const zipBlob = createZipBlob(outputs)
        const zipName = `${prefix}-split.zip`
        downloadBlob(zipBlob, zipName)
        showToast(`Downloaded ${zipName} (${outputs.length} PDFs · ${formatBytes(zipBlob.size)})`)
      } else {
        for (const out of outputs) {
          downloadBlob(new Blob([out.data], { type: 'application/pdf' }), out.name)
        }
        showToast(`Downloaded ${outputs.length} PDF file${outputs.length === 1 ? '' : 's'}`)
      }
    } catch (e) {
      showToast('Split failed: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
