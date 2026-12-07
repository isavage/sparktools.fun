import { $, copyText } from '../../lib/helpers.js'

export function renderTokenGenerator(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Format</label>
        <select class="tool-select" id="tk-fmt">
          <option value="hex">Hexadecimal (API Secret)</option>
          <option value="b64url">URL-safe Base64</option>
          <option value="alpha">Alphanumeric (A-Z, a-z, 0-9)</option>
        </select>
      </div>
      <div class="form-group">
        <label>Byte Entropy: <span id="tk-bv">32</span> bytes (256-bit)</label>
        <input type="range" id="tk-bytes" min="16" max="64" step="8" value="32">
      </div>
    </div>
    <div class="form-group"><label>Optional Prefix (e.g. sk_live_)</label><input type="text" class="tool-input" id="tk-prefix" placeholder="e.g. spk_live_"></div>
    <div class="tool-output">
      <input type="text" class="tool-input" id="tk-out" readonly style="font-family:var(--font-mono);font-size:0.84rem;padding-right:64px;">
      <button type="button" class="copy-btn" id="tk-copy">Copy</button>
    </div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="tk-gen">Regenerate Token</button></div>
  `

  const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

  function generate() {
    const n = Number($('#tk-bytes').value)
    $('#tk-bv').textContent = `${n}`
    const label = container.querySelector('label[for]') || $('#tk-bv').parentElement
    if (label) label.innerHTML = `Byte Entropy: <span id="tk-bv">${n}</span> bytes (${n * 8}-bit)`

    const raw = new Uint8Array(n)
    crypto.getRandomValues(raw)
    const fmt = $('#tk-fmt').value
    let token = ''
    if (fmt === 'hex') {
      token = Array.from(raw).map(b => b.toString(16).padStart(2, '0')).join('')
    } else if (fmt === 'b64url') {
      token = btoa(String.fromCharCode(...raw)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    } else {
      token = Array.from(raw).map(b => ALPHA[b % ALPHA.length]).join('')
    }
    $('#tk-out').value = ($('#tk-prefix').value || '') + token
  }

  ;['tk-fmt', 'tk-bytes', 'tk-prefix'].forEach(id => $(`#${id}`).addEventListener('input', generate))
  $('#tk-gen').addEventListener('click', generate)
  $('#tk-copy').addEventListener('click', () => copyText($('#tk-out').value))
  generate()
}
