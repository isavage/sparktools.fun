import { $, copyText } from '../../lib/helpers.js'

export function renderLineNumbers(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input Lines</label><textarea class="tool-textarea" id="ln-in" placeholder="Line one&#10;Line two&#10;Line three"></textarea></div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Separator</label><input type="text" class="tool-input" id="ln-sep" value=". "></div>
      <div class="form-group"><label>Start Number</label><input type="number" class="tool-input" id="ln-start" value="1"></div>
    </div>
    <div class="form-group"><label class="form-check"><input type="checkbox" id="ln-pad"> Zero-pad numbers (01, 02…)</label></div>
    <div class="tool-output"><textarea class="tool-textarea" id="ln-out" readonly></textarea><button type="button" class="copy-btn" id="ln-copy">Copy</button></div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="ln-add">Add Line Numbers</button>
      <button type="button" class="btn btn-secondary" id="ln-strip">Strip Line Numbers</button>
    </div>
  `

  $('#ln-add').addEventListener('click', () => {
    const lines = $('#ln-in').value.split(/\r?\n/)
    const start = Number($('#ln-start').value) || 1
    const sep = $('#ln-sep').value
    const width = String(start + lines.length - 1).length
    const pad = $('#ln-pad').checked
    $('#ln-out').value = lines.map((l, i) => {
      const n = String(start + i)
      return `${pad ? n.padStart(width, '0') : n}${sep}${l}`
    }).join('\n')
  })

  $('#ln-strip').addEventListener('click', () => {
    $('#ln-out').value = $('#ln-in').value
      .split(/\r?\n/)
      .map(l => l.replace(/^\s*\d+[\s.:)\]-]+\s*/, ''))
      .join('\n')
  })

  $('#ln-copy').addEventListener('click', () => copyText($('#ln-out').value))
}
