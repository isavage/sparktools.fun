import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'
import { createZipBlob } from '../../lib/zip.js'

export function renderZipCreator(container) {
  container.innerHTML = `
    <div class="form-group" id="zip-drop"></div>
    <div class="form-group">
      <label>Archive Filename</label>
      <input type="text" class="tool-input" id="zip-name" value="archive.zip">
    </div>
    <div class="tool-preview" id="zip-list" style="display:block;text-align:left;font-size:0.8rem;">
      <span style="color:var(--text-muted);">Drop any files above to bundle them into a ZIP archive in your browser.</span>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="zip-btn" disabled>Create ZIP &amp; Download</button>
      <button type="button" class="btn btn-ghost" id="zip-clear" style="display:none;">Clear list</button>
    </div>
  `

  let files = []

  function renderList() {
    drop.setFiles(files)
    const listEl = $('#zip-list')
    if (!files.length) {
      listEl.innerHTML = `<span style="color:var(--text-muted);">Drop any files above to bundle them into a ZIP archive in your browser.</span>`
      $('#zip-btn').disabled = true
      $('#zip-clear').style.display = 'none'
      return
    }
    const totalSize = files.reduce((s, f) => s + f.size, 0)
    listEl.innerHTML = `
      <div class="pdf-file-list">
        ${files.map((f, idx) => `
          <div class="pdf-file-row">
            <div class="pdf-file-row-info">
              <span class="pdf-file-index">${idx + 1}</span>
              <div class="pdf-file-details">
                <div class="pdf-file-title">${f.name}</div>
                <div class="pdf-file-sub">${formatBytes(f.size)}</div>
              </div>
            </div>
            <button type="button" class="pdf-icon-btn" data-remove="${idx}" title="Remove">×</button>
          </div>
        `).join('')}
        <div class="pdf-summary-bar">
          <span><strong>${files.length}</strong> file${files.length === 1 ? '' : 's'}</span>
          <span>Total ${formatBytes(totalSize)}</span>
        </div>
      </div>
    `
    listEl.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        files.splice(Number(btn.dataset.remove), 1)
        renderList()
      })
    })
    $('#zip-btn').disabled = false
    $('#zip-clear').style.display = ''
  }

  const drop = renderToolDropZone($('#zip-drop'), {
    accept: '*',
    label: 'Drop any files here to create a ZIP',
    multiple: true,
    onFile: incoming => {
      files.push(...Array.from(incoming))
      renderList()
    },
    onClear: () => {
      files = []
      renderList()
    }
  })

  $('#zip-clear').addEventListener('click', () => drop.clear())

  $('#zip-btn').addEventListener('click', async () => {
    if (!files.length) return
    showProcessing(container, 'Creating ZIP archive...')
    try {
      const entries = []
      for (const f of files) {
        entries.push({ name: f.name, data: new Uint8Array(await f.arrayBuffer()) })
      }
      const blob = createZipBlob(entries)
      const outName = $('#zip-name').value.trim() || 'archive.zip'
      downloadBlob(blob, outName.endsWith('.zip') ? outName : `${outName}.zip`)
      showToast(`Created ${outName} (${formatBytes(blob.size)})`)
    } catch (e) {
      showToast('ZIP creation failed: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
