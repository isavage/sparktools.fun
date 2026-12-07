import { $, copyText } from '../../lib/helpers.js'

function shiftText(str, shift) {
  const s = ((shift % 26) + 26) % 26
  return str.replace(/[a-zA-Z]/g, ch => {
    const base = ch <= 'Z' ? 65 : 97
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base)
  })
}

export function renderCaesarCipher(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input Text</label><textarea class="tool-textarea" id="cs-in" placeholder="Enter text for ROT13 or Caesar shift..."></textarea></div>
    <div class="form-group">
      <label>Shift Amount: <span id="cs-sv">13</span> (13 = ROT13)</label>
      <input type="range" id="cs-shift" min="1" max="25" value="13">
    </div>
    <div class="tool-output"><textarea class="tool-textarea" id="cs-out" readonly></textarea><button type="button" class="copy-btn" id="cs-copy">Copy</button></div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="cs-enc">Encode (+Shift)</button>
      <button type="button" class="btn btn-secondary" id="cs-dec">Decode (-Shift)</button>
    </div>
  `

  let mode = 1
  function update() {
    const shift = Number($('#cs-shift').value)
    $('#cs-sv').textContent = shift
    $('#cs-out').value = shiftText($('#cs-in').value, shift * mode)
  }

  $('#cs-shift').addEventListener('input', update)
  $('#cs-in').addEventListener('input', update)
  $('#cs-enc').addEventListener('click', () => { mode = 1; update() })
  $('#cs-dec').addEventListener('click', () => { mode = -1; update() })
  $('#cs-copy').addEventListener('click', () => copyText($('#cs-out').value))
}
