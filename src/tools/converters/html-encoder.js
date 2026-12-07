import { $, copyText } from '../../lib/helpers.js'

export function renderHtmlEncoder(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input</label><textarea class="tool-textarea" id="txt" placeholder="Enter HTML..."></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="out" readonly></textarea><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="enc">Encode</button>
      <button class="btn btn-secondary" id="dec">Decode</button>
      <button class="btn btn-ghost" id="swap-html">⇄ Swap</button>
    </div>
  `
  $('#enc').addEventListener('click', () => {
    const div = document.createElement('div')
    div.textContent = $('#txt').value
    $('#out').value = div.innerHTML
  })
  $('#dec').addEventListener('click', () => {
    const div = document.createElement('div')
    div.innerHTML = $('#txt').value
    $('#out').value = div.textContent
  })
  $('#swap-html').addEventListener('click', () => {
    const tmp = $('#txt').value
    $('#txt').value = $('#out').value
    $('#out').value = tmp
  })
  $('#copy').addEventListener('click', () => copyText($('#out').value))
}