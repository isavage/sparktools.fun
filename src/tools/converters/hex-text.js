import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderHexText(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input (Text or Hex bytes)</label><textarea class="tool-textarea" id="hx-in" placeholder="Enter text or space-separated hex bytes (e.g. 48 65 6c 6c 6f)..."></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="hx-out" readonly></textarea><button type="button" class="copy-btn" id="hx-copy">Copy</button></div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="hx-enc">Text → Hex</button>
      <button type="button" class="btn btn-secondary" id="hx-dec">Hex → Text</button>
    </div>
  `

  $('#hx-enc').addEventListener('click', () => {
    const bytes = new TextEncoder().encode($('#hx-in').value)
    $('#hx-out').value = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ')
  })

  $('#hx-dec').addEventListener('click', () => {
    try {
      const clean = $('#hx-in').value.replace(/[^0-9a-fA-F]/g, '')
      if (clean.length % 2 !== 0) throw new Error('Odd hex length')
      const bytes = new Uint8Array(clean.length / 2)
      for (let i = 0; i < clean.length; i += 2) bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16)
      $('#hx-out').value = new TextDecoder().decode(bytes)
    } catch { showToast('Invalid hex string') }
  })

  $('#hx-copy').addEventListener('click', () => copyText($('#hx-out').value))
}
