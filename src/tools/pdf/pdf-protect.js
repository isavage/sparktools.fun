import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { loadPdfLib } from '../../lib/pdf-engine.js'

export function renderPdfProtect(container) {
  container.innerHTML = `
    <div class="form-group" id="pdf-protect-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Password</label>
        <input type="password" class="tool-input" id="pdf-protect-pw" placeholder="Enter a strong password...">
      </div>
      <div class="form-group">
        <label>Confirm Password</label>
        <input type="password" class="tool-input" id="pdf-protect-confirm" placeholder="Repeat password...">
      </div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Output filename</label>
        <input type="text" class="tool-input" id="pdf-protect-name" value="protected.pdf">
      </div>
      <div class="form-group">
        <label>Permissions</label>
        <div style="display:flex;gap:14px;flex-wrap:wrap;padding-top:6px;">
          <label class="form-check"><input type="checkbox" id="pdf-perm-print" checked> Allow printing</label>
          <label class="form-check"><input type="checkbox" id="pdf-perm-copy"> Allow copying</label>
          <label class="form-check"><input type="checkbox" id="pdf-perm-modify"> Allow editing</label>
        </div>
      </div>
    </div>
    <div class="form-group">
      <label class="form-check"><input type="checkbox" id="pdf-protect-show"> Show passwords</label>
    </div>
    <div class="tool-preview" id="pdf-protect-info" style="display:block;text-align:left;font-size:0.82rem;color:var(--text-secondary);">
      Drop a PDF above and enter a password to encrypt it with AES-256.
    </div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="pdf-protect-btn" disabled>Protect &amp; Download</button>
    </div>
  `

  let currentFile = null
  let pageCount = 0

  const update = () => {
    const pw = $('#pdf-protect-pw').value
    const confirm = $('#pdf-protect-confirm').value
    const info = $('#pdf-protect-info')

    if (!currentFile) {
      info.textContent = 'Drop a PDF above and enter a password to encrypt it with AES-256.'
      $('#pdf-protect-btn').disabled = true
      return
    }

    if (pw && confirm && pw !== confirm) {
      info.innerHTML = `<span style="color:var(--cat-pdf);">Passwords do not match.</span>`
      $('#pdf-protect-btn').disabled = true
      return
    }

    info.innerHTML = `<strong>${currentFile.name}</strong> — ${formatBytes(currentFile.size)} · ${pageCount} page${pageCount === 1 ? '' : 's'} ready for AES-256 encryption.`
    $('#pdf-protect-btn').disabled = !(pw && pw === confirm)
  }

  const drop = renderToolDropZone($('#pdf-protect-drop'), {
    accept: '.pdf,application/pdf',
    label: 'Drop a PDF file here',
    onFile: async fileList => {
      currentFile = fileList[0]
      if (!currentFile) return
      const base = currentFile.name.replace(/\.pdf$/i, '')
      $('#pdf-protect-name').value = `${base}-protected.pdf`
      showProcessing(container, 'Inspecting PDF...')
      try {
        const PDFLib = await loadPdfLib()
        const buf = await currentFile.arrayBuffer()
        const doc = await PDFLib.PDFDocument.load(buf)
        pageCount = doc.getPageCount()
        drop.setMeta(`${pageCount} page${pageCount === 1 ? '' : 's'}`)
        update()
      } catch (e) {
        currentFile = null
        pageCount = 0
        drop.clear()
        showToast('Failed to read PDF: ' + e.message)
      } finally {
        hideProcessing(container)
      }
    },
    onClear: () => {
      currentFile = null
      pageCount = 0
      update()
    }
  })

  $('#pdf-protect-pw').addEventListener('input', update)
  $('#pdf-protect-confirm').addEventListener('input', update)
  $('#pdf-protect-show').addEventListener('change', e => {
    const type = e.target.checked ? 'text' : 'password'
    $('#pdf-protect-pw').type = type
    $('#pdf-protect-confirm').type = type
  })

  $('#pdf-protect-btn').addEventListener('click', async () => {
    const pw = $('#pdf-protect-pw').value
    if (!currentFile || !pw) return
    showProcessing(container, 'Encrypting PDF (AES-256)...')
    try {
      const PDFLib = await loadPdfLib()
      const buf = await currentFile.arrayBuffer()
      const doc = await PDFLib.PDFDocument.load(buf)
      doc.encrypt({
        userPassword: pw,
        ownerPassword: pw,
        permissions: {
          printing: $('#pdf-perm-print').checked ? 'highResolution' : false,
          copying: $('#pdf-perm-copy').checked,
          modifying: $('#pdf-perm-modify').checked
        }
      })
      const pdfBytes = await doc.save()
      const outName = $('#pdf-protect-name').value.trim() || 'protected.pdf'
      downloadBlob(new Blob([pdfBytes], { type: 'application/pdf' }), outName)
      showToast(`Encrypted ${outName} with AES-256`)
    } catch (e) {
      showToast('Protection failed: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
