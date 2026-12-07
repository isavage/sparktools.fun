import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, copyText } from '../../lib/helpers.js'

const ALGS = ['SHA-256', 'SHA-512', 'SHA-384', 'SHA-1']

export function renderFileHash(container) {
  container.innerHTML = `
    <div class="form-group" id="fhash-drop"></div>
    <div class="form-group">
      <label>Verify Against Expected Checksum (optional)</label>
      <input type="text" class="tool-input" id="fhash-expect" placeholder="Paste expected SHA-256 / SHA-512 hex checksum to verify..." style="font-family:var(--font-mono);font-size:0.8rem;">
    </div>
    <div id="fhash-verify" style="font-size:0.82rem;"></div>
    <div class="pdf-file-list" id="fhash-out"></div>
  `

  let hashes = {}

  function checkMatch() {
    const exp = $('#fhash-expect').value.trim().toLowerCase()
    const el = $('#fhash-verify')
    if (!exp || !Object.keys(hashes).length) {
      el.innerHTML = ''
      return
    }
    const matched = Object.entries(hashes).find(([, val]) => val === exp)
    el.innerHTML = matched
      ? `<span class="tool-card-tag" style="color:var(--cat-security);background:var(--cat-security-bg);font-weight:600;">✓ Matches ${matched[0]} checksum</span>`
      : `<span class="tool-card-tag" style="color:var(--cat-pdf);background:var(--cat-pdf-bg);font-weight:600;">✕ Does not match any computed checksum</span>`
  }

  renderToolDropZone($('#fhash-drop'), {
    accept: '*',
    label: 'Drop any file to compute SHA-256, SHA-512, SHA-384, SHA-1',
    onFile: async files => {
      const file = files[0]
      if (!file) return
      showProcessing(container, 'Computing checksums...')
      try {
        const buf = await file.arrayBuffer()
        hashes = {}
        for (const alg of ALGS) {
          const digest = await crypto.subtle.digest(alg, buf)
          hashes[alg] = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('')
        }
        $('#fhash-out').innerHTML = ALGS.map(alg => `
          <div class="pdf-file-row" style="gap:12px;">
            <span style="font-weight:600;color:var(--text-muted);width:68px;flex-shrink:0;">${alg}</span>
            <span style="font-family:var(--font-mono);font-size:0.75rem;word-break:break-all;flex:1;">${hashes[alg]}</span>
            <button type="button" class="btn btn-secondary btn-sm fhash-copy" data-alg="${alg}">Copy</button>
          </div>
        `).join('')
        container.querySelectorAll('.fhash-copy').forEach(btn => {
          btn.addEventListener('click', () => copyText(hashes[btn.dataset.alg]))
        })
        checkMatch()
        showToast(`Computed checksums for ${file.name}`)
      } catch (e) {
        showToast('Hashing failed: ' + e.message)
      } finally {
        hideProcessing(container)
      }
    },
    onClear: () => {
      hashes = {}
      $('#fhash-out').innerHTML = ''
      $('#fhash-verify').innerHTML = ''
    }
  })

  $('#fhash-expect').addEventListener('input', checkMatch)
}
