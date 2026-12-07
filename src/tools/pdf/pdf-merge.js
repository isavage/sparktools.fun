import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'

export function renderPdfMerge(container) {
  container.innerHTML = `
    <div class="form-group" id="pdf-merge-drop"></div>
    <div class="form-group"><label>Output filename</label><input type="text" class="tool-input" id="pdf-merge-name" value="merged.pdf"></div>
    <div class="tool-preview" id="pdf-merge-list" style="display:block;text-align:left;font-size:0.8rem;">
      <span style="color:var(--text-muted);">Add 2 or more PDF files above. You can reorder or remove files before merging.</span>
    </div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="pdf-merge-btn" disabled>Merge &amp; Download</button>
      <button class="btn btn-ghost" id="pdf-merge-clear" style="display:none;">Clear list</button>
    </div>
  `

  let items = [] // { file, pages }

  function renderList() {
    const listEl = $('#pdf-merge-list')
    const totalPages = items.reduce((sum, item) => sum + (item.pages || 0), 0)
    const totalSize = items.reduce((sum, item) => sum + item.file.size, 0)

    drop.setFiles(items.map(i => i.file))
    if (items.length) {
      drop.setMeta(`${totalPages} total page${totalPages === 1 ? '' : 's'}`)
    }

    if (!items.length) {
      listEl.innerHTML = `<span style="color:var(--text-muted);">Add 2 or more PDF files above. You can reorder or remove files before merging.</span>`
      $('#pdf-merge-btn').disabled = true
      $('#pdf-merge-clear').style.display = 'none'
      return
    }

    listEl.innerHTML = `
      <div class="pdf-file-list">
        ${items.map((item, idx) => `
          <div class="pdf-file-row">
            <div class="pdf-file-row-info">
              <span class="pdf-file-index">${idx + 1}</span>
              <div class="pdf-file-details">
                <div class="pdf-file-title">${item.file.name}</div>
                <div class="pdf-file-sub">${formatBytes(item.file.size)} · ${item.pages} page${item.pages === 1 ? '' : 's'}</div>
              </div>
            </div>
            <div class="pdf-file-controls">
              <button type="button" class="pdf-icon-btn" data-move="up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''} title="Move up">↑</button>
              <button type="button" class="pdf-icon-btn" data-move="down" data-idx="${idx}" ${idx === items.length - 1 ? 'disabled' : ''} title="Move down">↓</button>
              <button type="button" class="pdf-icon-btn" data-remove="${idx}" title="Remove">×</button>
            </div>
          </div>
        `).join('')}
        <div class="pdf-summary-bar">
          <span><strong>${items.length}</strong> file${items.length === 1 ? '' : 's'} queued</span>
          <span><strong>${totalPages}</strong> pages · ${formatBytes(totalSize)}</span>
        </div>
      </div>
    `

    listEl.querySelectorAll('[data-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.idx)
        const target = btn.dataset.move === 'up' ? i - 1 : i + 1
        if (target < 0 || target >= items.length) return
        ;[items[i], items[target]] = [items[target], items[i]]
        renderList()
      })
    })
    listEl.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        items.splice(Number(btn.dataset.remove), 1)
        renderList()
      })
    })

    $('#pdf-merge-btn').disabled = items.length < 2
    $('#pdf-merge-clear').style.display = ''
  }

  const drop = renderToolDropZone($('#pdf-merge-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop PDF files here (add one or multiple)',
    multiple: true,
    onFile: async fileList => {
      const incoming = Array.from(fileList)
      if (!incoming.length) return
      showProcessing(container, 'Reading PDF files...')
      try {
        const PDFLib = await loadPdfLib()
        for (const file of incoming) {
          const buf = await file.arrayBuffer()
          const doc = await PDFLib.PDFDocument.load(buf)
          items.push({ file, pages: doc.getPageCount() })
        }
        renderList()
      } catch (e) {
        showToast('Could not read PDF: ' + e.message)
        renderList()
      } finally {
        hideProcessing(container)
      }
    },
    onClear: () => {
      items = []
      renderList()
    }
  })

  $('#pdf-merge-clear').addEventListener('click', () => drop.clear())

  $('#pdf-merge-btn').addEventListener('click', async () => {
    if (items.length < 2) {
      showToast('Select at least 2 PDF files')
      return
    }
    showProcessing(container, 'Merging PDFs...')
    try {
      const PDFLib = await loadPdfLib()
      const merged = await PDFLib.PDFDocument.create()
      for (const item of items) {
        const buf = await item.file.arrayBuffer()
        const doc = await PDFLib.PDFDocument.load(buf)
        const pages = await merged.copyPages(doc, doc.getPageIndices())
        pages.forEach(p => merged.addPage(p))
      }
      const pdfBytes = await merged.save()
      const outName = $('#pdf-merge-name').value.trim() || 'merged.pdf'
      downloadBlob(new Blob([pdfBytes], { type: 'application/pdf' }), outName)
      showToast(`Merged ${items.length} PDFs (${merged.getPageCount()} pages · ${formatBytes(pdfBytes.length)})`)
    } catch (e) {
      showToast('Merge failed: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
