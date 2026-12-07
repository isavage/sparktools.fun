import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderJwtDecoder(container) {
  container.innerHTML = `
    <div class="form-group"><label>JWT Token</label><textarea class="tool-textarea" id="jwt" placeholder="Paste JWT token (header.payload.signature)..."></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="out" readonly></textarea><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="decode">Decode</button>
      <button class="btn btn-secondary" id="decode-clear">Clear</button>
    </div>
  `
  $('#decode').addEventListener('click', () => {
    try {
      const parts = $('#jwt').value.trim().split('.')
      if (parts.length !== 3) throw new Error('invalid')
      const header = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')))
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
      const info = { header, payload }
      if (payload.exp) info.expiresAt = new Date(payload.exp * 1000).toLocaleString()
      if (payload.iat) info.issuedAt = new Date(payload.iat * 1000).toLocaleString()
      $('#out').value = JSON.stringify(info, null, 2)
      showToast('JWT decoded')
    } catch {
      showToast('Invalid JWT token')
    }
  })
  $('#decode-clear').addEventListener('click', () => { $('#jwt').value = ''; $('#out').value = '' })
  $('#copy').addEventListener('click', () => copyText($('#out').value))
}