import { $, showToast, copyText } from '../../lib/helpers.js'

async function deriveKey(password, salt) {
  const enc = new TextEncoder()
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

export function renderAesEncrypt(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Text or Encrypted Payload</label>
      <textarea class="tool-textarea" id="aes-in" placeholder="Enter plaintext to encrypt, or Base64 payload to decrypt..."></textarea>
    </div>
    <div class="form-group">
      <label>Passphrase</label>
      <input type="password" class="tool-input" id="aes-pw" placeholder="Enter secret passphrase...">
    </div>
    <div class="form-group">
      <label class="form-check"><input type="checkbox" id="aes-show"> Show passphrase</label>
    </div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="aes-out" readonly placeholder="Encrypted/decrypted output..."></textarea>
      <button type="button" class="copy-btn" id="aes-copy">Copy</button>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="aes-enc">Encrypt (AES-256-GCM)</button>
      <button type="button" class="btn btn-secondary" id="aes-dec">Decrypt</button>
    </div>
  `

  $('#aes-show').addEventListener('change', e => {
    $('#aes-pw').type = e.target.checked ? 'text' : 'password'
  })

  $('#aes-enc').addEventListener('click', async () => {
    const text = $('#aes-in').value
    const pw = $('#aes-pw').value
    if (!text || !pw) return showToast('Enter both text and passphrase')
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16))
      const iv = crypto.getRandomValues(new Uint8Array(12))
      const key = await deriveKey(pw, salt)
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text)))
      const combined = new Uint8Array(salt.length + iv.length + ct.length)
      combined.set(salt, 0)
      combined.set(iv, salt.length)
      combined.set(ct, salt.length + iv.length)
      $('#aes-out').value = btoa(String.fromCharCode(...combined))
      showToast('Encrypted with AES-256-GCM')
    } catch (e) {
      showToast('Encryption failed: ' + e.message)
    }
  })

  $('#aes-dec').addEventListener('click', async () => {
    const b64 = $('#aes-in').value.trim()
    const pw = $('#aes-pw').value
    if (!b64 || !pw) return showToast('Enter encrypted payload and passphrase')
    try {
      const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0))
      if (raw.length < 29) throw new Error('Payload too short')
      const salt = raw.slice(0, 16)
      const iv = raw.slice(16, 28)
      const ct = raw.slice(28)
      const key = await deriveKey(pw, salt)
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct)
      $('#aes-out').value = new TextDecoder().decode(plain)
      showToast('Decrypted successfully')
    } catch {
      showToast('Decryption failed — wrong passphrase or invalid payload')
    }
  })

  $('#aes-copy').addEventListener('click', () => copyText($('#aes-out').value))
}
