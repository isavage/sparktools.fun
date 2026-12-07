import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderListCleaner(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Input Lines</label>
      <textarea class="tool-textarea" id="lc-in" placeholder="Paste one item per line..."></textarea>
    </div>
    <div class="form-group" style="display:flex;gap:14px;flex-wrap:wrap;">
      <label class="form-check"><input type="checkbox" id="lc-trim" checked> Trim whitespace</label>
      <label class="form-check"><input type="checkbox" id="lc-empty" checked> Remove empty lines</label>
      <label class="form-check"><input type="checkbox" id="lc-dedup" checked> Deduplicate</label>
      <label class="form-check"><input type="checkbox" id="lc-insensitive"> Case-insensitive dedup</label>
    </div>
    <div class="form-group">
      <label>Sort Order</label>
      <select class="tool-select" id="lc-sort">
        <option value="none">Keep original order</option>
        <option value="asc">Alphabetical (A → Z)</option>
        <option value="desc">Reverse (Z → A)</option>
        <option value="len">Shortest to longest</option>
      </select>
    </div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="lc-out" readonly></textarea>
      <button class="copy-btn" id="lc-copy">Copy</button>
    </div>
    <div class="pdf-summary-bar" id="lc-stats">0 input lines → 0 output lines</div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="lc-run">Clean List</button>
    </div>
  `

  function run() {
    let lines = $('#lc-in').value.split(/\r?\n/)
    const origCount = lines.length
    if ($('#lc-trim').checked) lines = lines.map(l => l.trim())
    if ($('#lc-empty').checked) lines = lines.filter(l => l.length > 0)
    if ($('#lc-dedup').checked) {
      const ci = $('#lc-insensitive').checked
      const seen = new Set()
      lines = lines.filter(l => {
        const key = ci ? l.toLowerCase() : l
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
    }
    const sort = $('#lc-sort').value
    if (sort === 'asc') lines.sort((a, b) => a.localeCompare(b))
    else if (sort === 'desc') lines.sort((a, b) => b.localeCompare(a))
    else if (sort === 'len') lines.sort((a, b) => a.length - b.length)

    $('#lc-out').value = lines.join('\n')
    $('#lc-stats').textContent = `${origCount} input line${origCount === 1 ? '' : 's'} → ${lines.length} output line${lines.length === 1 ? '' : 's'}`
  }

  $('#lc-run').addEventListener('click', () => { run(); showToast('List cleaned') })
  ;['lc-in', 'lc-trim', 'lc-empty', 'lc-dedup', 'lc-insensitive', 'lc-sort'].forEach(id => {
    $(`#${id}`).addEventListener('input', run)
  })
  $('#lc-copy').addEventListener('click', () => copyText($('#lc-out').value))
  run()
}
