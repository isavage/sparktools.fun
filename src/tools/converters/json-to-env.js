import { $, showToast, copyText } from '../../lib/helpers.js'

function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = (prefix ? `${prefix}_${k}` : k).toUpperCase().replace(/[^A-Z0-9_]/g, '_')
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out)
    else out[key] = Array.isArray(v) ? JSON.stringify(v) : String(v ?? '')
  }
  return out
}

export function renderJsonToEnv(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input (JSON or .env)</label><textarea class="tool-textarea" id="je-in" placeholder='{"port": 3000, "db": {"host": "localhost"}}'></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="je-out" readonly></textarea><button type="button" class="copy-btn" id="je-copy">Copy</button></div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="je-to-env">JSON → .env</button>
      <button type="button" class="btn btn-secondary" id="je-to-json">.env → JSON</button>
    </div>
  `

  $('#je-to-env').addEventListener('click', () => {
    try {
      const flat = flatten(JSON.parse($('#je-in').value))
      $('#je-out').value = Object.entries(flat).map(([k, v]) => `${k}=${/\s|#/.test(v) ? JSON.stringify(v) : v}`).join('\n')
      showToast('Converted JSON to .env')
    } catch { showToast('Invalid JSON input') }
  })

  $('#je-to-json').addEventListener('click', () => {
    const obj = {}
    for (const raw of $('#je-in').value.split(/\r?\n/)) {
      const line = raw.trim()
      if (!line || line.startsWith('#')) continue
      const idx = line.indexOf('=')
      if (idx === -1) continue
      const k = line.slice(0, idx).trim()
      let v = line.slice(idx + 1).trim()
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1)
      obj[k] = v
    }
    $('#je-out').value = JSON.stringify(obj, null, 2)
    showToast('Converted .env to JSON')
  })

  $('#je-copy').addEventListener('click', () => copyText($('#je-out').value))
}
