import { $, copyText } from '../../lib/helpers.js'

export function renderSlugGenerator(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Title or Text</label>
      <input type="text" class="tool-input" id="slug-in" placeholder="e.g. Hello World! 10 Best Privacy Tools in 2026" value="Hello World! Essential Browser Tools">
    </div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Separator</label>
        <select class="tool-select" id="slug-sep">
          <option value="-">Hyphen (-)</option>
          <option value="_">Underscore (_)</option>
          <option value=".">Dot (.)</option>
        </select>
      </div>
      <div class="form-group" style="justify-content:flex-end;">
        <label class="form-check"><input type="checkbox" id="slug-lower" checked> Lowercase only</label>
        <label class="form-check"><input type="checkbox" id="slug-ascii" checked> Strip accents / diacritics</label>
      </div>
    </div>
    <div class="tool-output">
      <input type="text" class="tool-input" id="slug-out" readonly style="font-family:var(--font-mono);">
      <button class="copy-btn" id="slug-copy">Copy</button>
    </div>
  `

  function generate() {
    let txt = $('#slug-in').value
    if ($('#slug-ascii').checked) {
      txt = txt.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    }
    if ($('#slug-lower').checked) txt = txt.toLowerCase()
    const sep = $('#slug-sep').value
    const escaped = sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const slug = txt
      .replace(/[^a-zA-Z0-9]+/g, sep)
      .replace(new RegExp(`^${escaped}+|${escaped}+$`, 'g'), '')
    $('#slug-out').value = slug
  }

  ;['slug-in', 'slug-sep', 'slug-lower', 'slug-ascii'].forEach(id => {
    $(`#${id}`).addEventListener('input', generate)
  })
  $('#slug-copy').addEventListener('click', () => copyText($('#slug-out').value))
  generate()
}
