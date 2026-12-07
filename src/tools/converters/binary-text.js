import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderBinaryText(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input (Text or 8-bit Binary)</label><textarea class="tool-textarea" id="bn-in" placeholder="Enter text or binary bytes (01001000 01101001)..."></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="bn-out" readonly></textarea><button type="button" class="copy-btn" id="bn-copy">Copy</button></div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="bn-enc">Text → Binary</button>
      <button type="button" class="btn btn-secondary" id="bn-dec">Binary → Text</button>
    </div>
  `

  $('#bn-enc').addEventListener('click', () => {
    const bytes = new TextEncoder().encode($('#bn-in').value)
    $('#bn-out').value = Array.from(bytes).map(b => b.toString(2).padStart(8, '0')).join(' ')
  })

  $('#bn-dec').addEventListener('click', () => {
    try {
      const chunks = $('#bn-in').value.trim().split(/\s+/).filter(Boolean)
      if (!chunks.length || chunks.some(c => !/^[01]{1,8}$/.test(c))) throw new Error('Invalid binary')
      const bytes = new Uint8Array(chunks.map(c => parseInt(c, 2)))
      $('#bn-out').value = new TextDecoder().decode(bytes)
    } catch { showToast('Invalid binary input') }
  })

  $('#bn-copy').addEventListener('click', () => copyText($('#bn-out').value))
}
