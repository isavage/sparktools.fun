import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderJsonToCsv(container) {
  container.innerHTML = `
    <div class="form-group"><label>JSON Array</label><textarea class="tool-textarea" id="json" placeholder='Paste JSON array, e.g. [{"name":"John","age":30}]'></textarea></div>
    <div class="form-group"><label class="form-check"><input type="checkbox" id="json-csv-header" checked> Include header row</label></div>
    <div class="tool-output"><textarea class="tool-textarea" id="csv" readonly></textarea><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions"><button class="btn btn-primary" id="convert">Convert to CSV</button></div>
  `
  $('#convert').addEventListener('click', () => {
    try {
      const arr = JSON.parse($('#json').value)
      if (!Array.isArray(arr) || !arr.length) throw new Error('empty')
      const keys = Object.keys(arr[0])
      const lines = []
      if ($('#json-csv-header').checked) lines.push(keys.join(','))
      arr.forEach(row => lines.push(keys.map(k => {
        const v = row[k]
        if (v === null || v === undefined) return ''
        const s = String(v)
        return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s
      }).join(',')))
      $('#csv').value = lines.join('\n')
      showToast(`Converted ${arr.length} rows to CSV`)
    } catch { showToast('Invalid JSON array') }
  })
  $('#copy').addEventListener('click', () => copyText($('#csv').value))
}