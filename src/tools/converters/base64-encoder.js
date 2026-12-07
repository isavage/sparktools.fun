import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderBase64Encoder(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input</label><textarea class="tool-textarea" id="txt" placeholder="Enter text..."></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="out" readonly></textarea><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="enc">Encode</button>
      <button class="btn btn-secondary" id="dec">Decode</button>
      <button class="btn btn-ghost" id="swap-b64">⇄ Swap</button>
    </div>
  `
  $('#enc').addEventListener('click', () => {
    try { $('#out').value = btoa(unescape(encodeURIComponent($('#txt').value))) }
    catch { showToast('Encoding failed') }
  })
  $('#dec').addEventListener('click', () => {
    try { $('#out').value = decodeURIComponent(escape(atob($('#txt').value))) }
    catch { showToast('Invalid Base64') }
  })
  $('#swap-b64').addEventListener('click', () => {
    const tmp = $('#txt').value
    $('#txt').value = $('#out').value
    $('#out').value = tmp
  })
  $('#copy').addEventListener('click', () => copyText($('#out').value))
}