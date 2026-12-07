import { $, showToast } from '../../lib/helpers.js'

function sortDeep(val) {
  if (Array.isArray(val)) return val.map(sortDeep)
  if (val && typeof val === 'object') {
    return Object.keys(val).sort().reduce((acc, k) => {
      acc[k] = sortDeep(val[k])
      return acc
    }, {})
  }
  return val
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function lcsDiff(a, b) {
  const m = a.length, n = b.length
  const dp = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1))
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }
  const res = []
  let i = 0, j = 0
  while (i < m && j < n) {
    if (a[i] === b[j]) { res.push({ type: 'eq', line: a[i] }); i++; j++ }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { res.push({ type: 'del', line: a[i] }); i++ }
    else { res.push({ type: 'add', line: b[j] }); j++ }
  }
  while (i < m) res.push({ type: 'del', line: a[i++] })
  while (j < n) res.push({ type: 'add', line: b[j++] })
  return res
}

export function renderJsonDiff(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Original JSON</label>
        <textarea class="tool-textarea" id="jd-a" placeholder='{"name": "sparktools.fun", "version": 1}'></textarea>
      </div>
      <div class="form-group">
        <label>Modified JSON</label>
        <textarea class="tool-textarea" id="jd-b" placeholder='{"name": "sparktools.fun", "version": 2, "local": true}'></textarea>
      </div>
    </div>
    <div class="form-group">
      <label class="form-check"><input type="checkbox" id="jd-sort" checked> Sort object keys before comparing</label>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="jd-run">Compare JSON</button>
      <button type="button" class="btn btn-ghost" id="jd-swap">⇄ Swap</button>
    </div>
    <div class="tool-preview" id="jd-out" style="display:block;text-align:left;font-family:var(--font-mono);font-size:0.78rem;line-height:1.55;max-height:320px;overflow:auto;">
      <span style="font-family:var(--font-sans);color:var(--text-muted);">Paste two JSON documents above and click Compare JSON.</span>
    </div>
  `

  function compare() {
    try {
      const sort = $('#jd-sort').checked
      const objA = JSON.parse($('#jd-a').value)
      const objB = JSON.parse($('#jd-b').value)
      const linesA = JSON.stringify(sort ? sortDeep(objA) : objA, null, 2).split('\n')
      const linesB = JSON.stringify(sort ? sortDeep(objB) : objB, null, 2).split('\n')
      const diff = lcsDiff(linesA, linesB)

      let adds = 0, dels = 0
      const html = diff.map(d => {
        if (d.type === 'add') {
          adds++
          return `<div style="background:rgba(16,185,129,0.14);color:var(--cat-security);padding:1px 6px;">+ ${escapeHtml(d.line)}</div>`
        }
        if (d.type === 'del') {
          dels++
          return `<div style="background:rgba(225,29,72,0.14);color:var(--cat-pdf);padding:1px 6px;">- ${escapeHtml(d.line)}</div>`
        }
        return `<div style="color:var(--text-secondary);padding:1px 6px;">  ${escapeHtml(d.line)}</div>`
      }).join('')

      $('#jd-out').innerHTML = `
        <div style="font-family:var(--font-sans);font-size:0.76rem;color:var(--text-muted);margin-bottom:8px;">
          ${adds === 0 && dels === 0 ? 'JSON objects are identical.' : `${adds} added, ${dels} removed`}
        </div>
        ${html}
      `
    } catch (e) {
      showToast('Invalid JSON: ' + e.message)
    }
  }

  $('#jd-run').addEventListener('click', compare)
  $('#jd-swap').addEventListener('click', () => {
    const tmp = $('#jd-a').value
    $('#jd-a').value = $('#jd-b').value
    $('#jd-b').value = tmp
  })
}
