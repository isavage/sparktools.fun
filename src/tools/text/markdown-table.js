import { $, copyText, parseCSVLine } from '../../lib/helpers.js'

export function renderMarkdownTable(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Paste CSV / Tab-Separated Data (first row = headers)</label>
      <textarea class="tool-textarea" id="mdt-in" style="min-height:130px;">Name,Role,Status&#10;Ada,Engineer,Active&#10;Linus,Maintainer,Active</textarea>
    </div>
    <div class="form-group">
      <label>Alignment</label>
      <select class="tool-select" id="mdt-align">
        <option value="---">Left (:---)</option>
        <option value=":---:">Center (:---:)</option>
        <option value="---:">Right (---:)</option>
      </select>
    </div>
    <div class="tool-output"><textarea class="tool-textarea" id="mdt-out" readonly style="min-height:150px;"></textarea><button type="button" class="copy-btn" id="mdt-copy">Copy</button></div>
  `

  function build() {
    const lines = $('#mdt-in').value.trim().split(/\r?\n/).filter(Boolean)
    if (!lines.length) { $('#mdt-out').value = ''; return }
    const sepTab = lines[0].includes('\t') && !lines[0].includes(',')
    const rows = lines.map(l => sepTab ? l.split('\t') : parseCSVLine(l))
    const cols = Math.max(...rows.map(r => r.length))
    const align = $('#mdt-align').value === '---' ? ':---' : $('#mdt-align').value

    const norm = rows.map(r => Array.from({ length: cols }, (_, i) => (r[i] ?? '').trim().replace(/\|/g, '\\|')))
    const header = `| ${norm[0].join(' | ')} |`
    const divider = `| ${Array(cols).fill(align).join(' | ')} |`
    const body = norm.slice(1).map(r => `| ${r.join(' | ')} |`)
    $('#mdt-out').value = [header, divider, ...body].join('\n')
  }

  $('#mdt-in').addEventListener('input', build)
  $('#mdt-align').addEventListener('change', build)
  $('#mdt-copy').addEventListener('click', () => copyText($('#mdt-out').value))
  build()
}
