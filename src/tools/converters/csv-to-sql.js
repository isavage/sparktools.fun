import { $, showToast, copyText, parseCSVLine } from '../../lib/helpers.js'

export function renderCsvToSql(container) {
  container.innerHTML = `
    <div class="form-group"><label>Table Name</label><input type="text" class="tool-input" id="csql-tbl" value="users"></div>
    <div class="form-group"><label>CSV Input (first row = column names)</label><textarea class="tool-textarea" id="csql-in" placeholder="id,name,email&#10;1,Ada,ada@example.com"></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="csql-out" readonly></textarea><button type="button" class="copy-btn" id="csql-copy">Copy</button></div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="csql-btn">Generate SQL</button></div>
  `

  $('#csql-btn').addEventListener('click', () => {
    const lines = $('#csql-in').value.trim().split(/\r?\n/).filter(Boolean)
    if (lines.length < 2) return showToast('Provide a header row and at least one data row')
    const tbl = $('#csql-tbl').value.trim().replace(/[^a-zA-Z0-9_]/g, '') || 'my_table'
    const cols = parseCSVLine(lines[0]).map(c => c.trim())
    const stmts = lines.slice(1).map(line => {
      const vals = parseCSVLine(line).map(v => {
        const t = v.trim()
        if (t === '' || t.toLowerCase() === 'null') return 'NULL'
        if (/^-?\d+(\.\d+)?$/.test(t)) return t
        return `'${t.replace(/'/g, "''")}'`
      })
      return `INSERT INTO ${tbl} (${cols.join(', ')}) VALUES (${vals.join(', ')});`
    })
    $('#csql-out').value = stmts.join('\n')
    showToast(`Generated ${stmts.length} INSERT statements`)
  })
  $('#csql-copy').addEventListener('click', () => copyText($('#csql-out').value))
}
