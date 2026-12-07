import { $, copyText } from '../../lib/helpers.js'

export function renderTextRepeater(container) {
  container.innerHTML = `
    <div class="form-group"><label>Text to Repeat</label><textarea class="tool-textarea" id="tr-in" style="min-height:90px;" placeholder="Enter text...">sparktools.fun</textarea></div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Repeat Count</label><input type="number" class="tool-input" id="tr-count" value="5" min="1" max="5000"></div>
      <div class="form-group">
        <label>Separator</label>
        <select class="tool-select" id="tr-sep">
          <option value="\n">New line</option>
          <option value=", ">Comma + space</option>
          <option value=" ">Space</option>
          <option value="">None</option>
        </select>
      </div>
    </div>
    <div class="tool-output"><textarea class="tool-textarea" id="tr-out" readonly></textarea><button type="button" class="copy-btn" id="tr-copy">Copy</button></div>
  `

  function run() {
    const count = Math.max(1, Math.min(5000, Number($('#tr-count').value) || 1))
    const txt = $('#tr-in').value
    const sep = $('#tr-sep').value
    $('#tr-out').value = Array(count).fill(txt).join(sep)
  }

  ;['tr-in', 'tr-count', 'tr-sep'].forEach(id => $(`#${id}`).addEventListener('input', run))
  $('#tr-copy').addEventListener('click', () => copyText($('#tr-out').value))
  run()
}
