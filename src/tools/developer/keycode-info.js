import { $ } from '../../lib/helpers.js'

export function renderKeycodeInfo(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Focus input and press any key or shortcut</label>
      <input type="text" class="tool-input" id="kc-capture" placeholder="Click here and press any key..." style="text-align:center;font-size:1rem;padding:18px;">
    </div>
    <div class="pdf-file-list" id="kc-out">
      <div class="pdf-file-row"><span style="color:var(--text-muted);">Waiting for key press…</span></div>
    </div>
  `

  $('#kc-capture').addEventListener('keydown', e => {
    e.preventDefault()
    const mods = ['ctrlKey', 'shiftKey', 'altKey', 'metaKey'].filter(m => e[m]).map(m => m.replace('Key', ''))
    const rows = [
      ['event.key', e.key === ' ' ? '" " (Space)' : e.key],
      ['event.code', e.code],
      ['event.keyCode', String(e.keyCode || e.which)],
      ['event.location', String(e.location)],
      ['Modifiers', mods.length ? mods.join(' + ') : 'None']
    ]
    $('#kc-capture').value = e.key === ' ' ? 'Space' : e.key
    $('#kc-out').innerHTML = rows.map(([k, v]) => `
      <div class="pdf-file-row">
        <span style="color:var(--text-muted);font-weight:600;">${k}</span>
        <span style="font-family:var(--font-mono);font-weight:700;">${v}</span>
      </div>
    `).join('')
  })
}
