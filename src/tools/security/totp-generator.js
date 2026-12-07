import { $, copyText } from '../../lib/helpers.js'

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

function decodeBase32(str) {
  const clean = str.toUpperCase().replace(/[^A-Z2-7]/g, '')
  let bits = ''
  for (const ch of clean) {
    const idx = B32.indexOf(ch)
    if (idx === -1) continue
    bits += idx.toString(2).padStart(5, '0')
  }
  const bytes = []
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2))
  }
  return new Uint8Array(bytes)
}

async function computeTotp(secretB32, period = 30, digits = 6) {
  const keyBytes = decodeBase32(secretB32)
  if (!keyBytes.length) return null
  const counter = Math.floor(Date.now() / 1000 / period)
  const msg = new Uint8Array(8)
  let c = counter
  for (let i = 7; i >= 0; i--) { msg[i] = c & 0xff; c = Math.floor(c / 256) }

  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const hmac = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg))
  const offset = hmac[hmac.length - 1] & 0x0f
  const bin = ((hmac[offset] & 0x7f) << 24) | (hmac[offset + 1] << 16) | (hmac[offset + 2] << 8) | hmac[offset + 3]
  return String(bin % Math.pow(10, digits)).padStart(digits, '0')
}

export function renderTotpGenerator(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Base32 Secret Key</label>
      <input type="text" class="tool-input" id="totp-secret" value="JBSWY3DPEHPK3PXP" placeholder="Enter Base32 2FA secret..." style="font-family:var(--font-mono);">
    </div>
    <div class="tool-preview" style="flex-direction:column;gap:8px;padding:24px;">
      <div id="totp-code" style="font-family:var(--font-mono);font-size:2.1rem;font-weight:700;letter-spacing:6px;">------</div>
      <div id="totp-timer" style="font-size:0.78rem;color:var(--text-muted);">Refreshes in 30s</div>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="totp-copy">Copy Code</button>
    </div>
  `

  let timerId = null

  async function refresh() {
    if (!document.contains(container)) {
      clearInterval(timerId)
      return
    }
    const rem = 30 - (Math.floor(Date.now() / 1000) % 30)
    $('#totp-timer').textContent = `Refreshes in ${rem}s`
    const code = await computeTotp($('#totp-secret').value)
    $('#totp-code').textContent = code ? `${code.slice(0, 3)} ${code.slice(3)}` : 'INVALID'
  }

  $('#totp-secret').addEventListener('input', refresh)
  $('#totp-copy').addEventListener('click', () => {
    const raw = $('#totp-code').textContent.replace(/\s+/g, '')
    if (/^\d{6}$/.test(raw)) copyText(raw)
  })

  refresh()
  timerId = setInterval(refresh, 1000)
}
