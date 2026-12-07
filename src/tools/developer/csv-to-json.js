import { $, showToast, copyText, parseCSVLine } from '../../lib/helpers.js'

export function renderCsvToJson(container) {
  container.innerHTML = `
    <div class="form-group"><label>CSV Input</label><textarea class="tool-textarea" id="csv" placeholder="Paste CSV here (first row = headers)..."></textarea></div>
    <div class="form-group"><label class="form-check"><input type="checkbox" id="csv-json-pretty" checked> Pretty print</label></div>
    <div class="tool-output"><textarea class="tool-textarea" id="json" readonly></textarea><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions"><button class="btn btn-primary" id="convert">Convert to JSON</button></div>
  `
  $('#convert').addEventListener('click', () => {
    const text = $('#csv').value.trim()
    if (!text) return showToast('Paste CSV data first')
    const rows = text.split('\n').map(r => parseCSVLine(r))
    if (rows.length < 2) return showToast('CSV needs a header and at least one row')
    const headers = rows[0]
    const out = rows.slice(1).map(row => Object.fromEntries(headers.map((h, i) => [h, row[i] ?? ''])))
    $('#json').value = $('#csv-json-pretty').checked ? JSON.stringify(out, null, 2) : JSON.stringify(out)
    showToast(`Converted ${out.length} rows`)
  })
  $('#copy').addEventListener('click', () => copyText($('#json').value))
}