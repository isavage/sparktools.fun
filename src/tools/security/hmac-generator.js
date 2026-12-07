import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderHmacGenerator(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Message</label>
      <textarea class="tool-textarea" id="hmac-msg" placeholder="Enter message payload..." style="min-height:110px;"></textarea>
    </div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Secret Key</label>
        <input type="text" class="tool-input" id="hmac-key" placeholder="Enter secret key...">
      </div>
      <div class="form-group">
        <label>Algorithm</label>
        <select class="tool-select" id="hmac-alg">
          <option value="SHA-256">HMAC-SHA256</option>
          <option value="SHA-384">HMAC-SHA384</option>
          <option value="SHA-512">HMAC-SHA512</option>
          <option value="SHA-1">HMAC-SHA1</option>
        </select>
      </div>
    </div>
    <div class="form-group">
      <label>Output Format</label>
      <select class="tool-select" id="hmac-fmt">
        <option value="hex">Hexadecimal</option>
        <option value="base64">Base64</option>
      </select>
    </div>
    <div class="tool-output">
      <input type="text" class="tool-input" id="hmac-out" readonly style="font-family:var(--font-mono);font-size:0.82rem;" placeholder="HMAC signature will appear here...">
      <button class="copy-btn" id="hmac-copy">Copy</button>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="hmac-btn">Generate HMAC</button>
    </div>
  `

  async function compute() {
    const msg = $('#hmac-msg').value
    const keyStr = $('#hmac-key').value
    if (!keyStr) return showToast('Enter a secret key')
    const enc = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(keyStr),
      { name: 'HMAC', hash: $('#hmac-alg').value },
      false,
      ['sign']
    )
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(msg)))
    if ($('#hmac-fmt').value === 'base64') {
      $('#hmac-out').value = btoa(String.fromCharCode(...sig))
    } else {
      $('#hmac-out').value = Array.from(sig).map(b => b.toString(16).padStart(2, '0')).join('')
    }
    showToast('HMAC generated')
  }

  $('#hmac-btn').addEventListener('click', compute)
  $('#hmac-copy').addEventListener('click', () => copyText($('#hmac-out').value))
}
