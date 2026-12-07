import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderUrlEncoder(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input</label><textarea class="tool-textarea" id="txt" placeholder="Enter text..."></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="out" readonly></textarea><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="enc">Encode</button>
      <button class="btn btn-secondary" id="dec">Decode</button>
      <button class="btn btn-ghost" id="swap-url">⇄ Swap</button>
    </div>
  `
  $('#enc').addEventListener('click', () => $('#out').value = encodeURIComponent($('#txt').value))
  $('#dec').addEventListener('click', () => {
    try { $('#out').value = decodeURIComponent($('#txt').value) }
    catch { showToast('Invalid URL encoding') }
  })
  $('#swap-url').addEventListener('click', () => {
    const tmp = $('#txt').value
    $('#txt').value = $('#out').value
    $('#out').value = tmp
  })
  $('#copy').addEventListener('click', () => copyText($('#out').value))
}