import { $, copyText } from '../../lib/helpers.js'

export function renderUrlParser(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>URL</label>
      <input type="text" class="tool-input" id="url-in" value="https://api.example.com:8443/v2/users?role=admin&active=true&sort=desc#profile" placeholder="Paste any full URL...">
    </div>
    <div class="tool-preview" id="url-parts" style="display:block;text-align:left;font-size:0.82rem;"></div>
    <div class="tool-actions">
      <button type="button" class="btn btn-secondary" id="url-copy-clean">Copy URL without query</button>
    </div>
  `

  function parse() {
    const raw = $('#url-in').value.trim()
    const el = $('#url-parts')
    if (!raw) {
      el.innerHTML = '<span style="color:var(--text-muted);">Enter a URL above to inspect its components and query parameters.</span>'
      return
    }
    try {
      const u = new URL(raw)
      const params = Array.from(u.searchParams.entries())
      const fields = [
        ['Protocol', u.protocol],
        ['Host', u.hostname],
        ['Port', u.port || '(default)'],
        ['Path', u.pathname],
        ['Hash', u.hash || '(none)']
      ]

      el.innerHTML = `
        <div class="pdf-file-list" style="margin-bottom:${params.length ? '12px' : '0'};">
          ${fields.map(([k, v]) => `
            <div class="pdf-file-row">
              <span style="color:var(--text-muted);font-weight:600;">${k}</span>
              <span style="font-family:var(--font-mono);color:var(--text-primary);word-break:break-all;">${v}</span>
            </div>
          `).join('')}
        </div>
        ${params.length ? `
          <div style="font-size:0.74rem;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Query Parameters (${params.length})</div>
          <div class="pdf-file-list">
            ${params.map(([k, v]) => `
              <div class="pdf-file-row">
                <span style="font-family:var(--font-mono);font-weight:600;color:var(--accent);">${k}</span>
                <span style="font-family:var(--font-mono);color:var(--text-primary);word-break:break-all;">${v}</span>
              </div>
            `).join('')}
          </div>
        ` : '<div style="margin-top:8px;color:var(--text-muted);">No query parameters.</div>'}
      `
    } catch {
      el.innerHTML = '<span style="color:var(--cat-pdf);">Invalid URL. Include a scheme such as <code>https://</code>.</span>'
    }
  }

  $('#url-in').addEventListener('input', parse)
  $('#url-copy-clean').addEventListener('click', () => {
    try {
      const u = new URL($('#url-in').value.trim())
      copyText(`${u.origin}${u.pathname}`)
    } catch { /* ignore invalid */ }
  })
  parse()
}
