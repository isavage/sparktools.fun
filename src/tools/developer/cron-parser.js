import { $, copyText } from '../../lib/helpers.js'

const PRESETS = [
  { label: 'Every 5 mins', val: '*/5 * * * *' },
  { label: 'Every hour', val: '0 * * * *' },
  { label: 'Daily 9:00 AM', val: '0 9 * * *' },
  { label: 'Weekdays 9 AM', val: '0 9 * * 1-5' },
  { label: 'Monthly (1st)', val: '0 0 1 * *' }
]

function parseField(expr, min, max) {
  const set = new Set()
  for (const part of expr.split(',')) {
    const [rangePart, stepStr] = part.split('/')
    const step = stepStr ? parseInt(stepStr, 10) : 1
    if (isNaN(step) || step <= 0) return null

    let start = min, end = max
    if (rangePart !== '*') {
      if (rangePart.includes('-')) {
        const [a, b] = rangePart.split('-').map(n => parseInt(n, 10))
        if (isNaN(a) || isNaN(b) || a < min || b > max || a > b) return null
        start = a
        end = b
      } else {
        const n = parseInt(rangePart, 10)
        if (isNaN(n) || n < min || n > max) return null
        start = n
        end = stepStr ? max : n
      }
    }
    for (let v = start; v <= end; v += step) set.add(v)
  }
  return set
}

function describeField(expr, unit, names = null) {
  if (expr === '*') return `every ${unit}`
  if (expr.startsWith('*/')) return `every ${expr.slice(2)} ${unit}s`
  if (names) {
    return expr.split(',').map(p => p.split('-').map(n => names[Number(n)] ?? n).join('–')).join(', ')
  }
  return `${unit} ${expr}`
}

export function renderCronParser(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Cron Expression (minute hour day month weekday)</label>
      <input type="text" class="tool-input" id="cron-expr" value="0 9 * * 1-5" style="font-family:var(--font-mono);font-size:0.95rem;">
    </div>
    <div class="tool-actions">
      ${PRESETS.map(p => `<button type="button" class="btn btn-secondary btn-sm cron-preset" data-val="${p.val}">${p.label}</button>`).join('')}
      <button type="button" class="btn btn-ghost btn-sm" id="cron-copy">Copy</button>
    </div>
    <div class="tool-preview" id="cron-out" style="display:block;text-align:left;font-size:0.84rem;"></div>
  `

  const months = [null, 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  function update() {
    const raw = $('#cron-expr').value.trim()
    const parts = raw.split(/\s+/)
    const out = $('#cron-out')
    if (parts.length !== 5) {
      out.innerHTML = `<span style="color:var(--cat-pdf);">Expected 5 space-separated fields: <code>minute hour day month weekday</code>.</span>`
      return
    }
    const [mExpr, hExpr, domExpr, monExpr, dowExpr] = parts
    const mins = parseField(mExpr, 0, 59)
    const hours = parseField(hExpr, 0, 23)
    const doms = parseField(domExpr, 1, 31)
    const mons = parseField(monExpr, 1, 12)
    const dows = parseField(dowExpr, 0, 6)

    if (!mins || !hours || !doms || !mons || !dows) {
      out.innerHTML = `<span style="color:var(--cat-pdf);">Invalid cron syntax in one or more fields.</span>`
      return
    }

    const summary = `Runs at <strong>${describeField(mExpr, 'minute')}</strong> past <strong>${describeField(hExpr, 'hour')}</strong>, on <strong>${describeField(domExpr, 'day')}</strong>, in <strong>${describeField(monExpr, 'month', months)}</strong>, on <strong>${describeField(dowExpr, 'weekday', days)}</strong>.`

    const runs = []
    const cursor = new Date()
    cursor.setSeconds(0, 0)
    cursor.setMinutes(cursor.getMinutes() + 1)

    let checks = 0
    while (runs.length < 5 && checks < 525600) {
      checks++
      if (
        mons.has(cursor.getMonth() + 1) &&
        mins.has(cursor.getMinutes()) &&
        hours.has(cursor.getHours()) &&
        (domExpr === '*' || doms.has(cursor.getDate())) &&
        (dowExpr === '*' || dows.has(cursor.getDay()))
      ) {
        runs.push(new Date(cursor))
      }
      cursor.setMinutes(cursor.getMinutes() + 1)
    }

    out.innerHTML = `
      <div style="margin-bottom:12px;color:var(--text-primary);">${summary}</div>
      <div style="font-size:0.75rem;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Next 5 Scheduled Runs</div>
      <div class="pdf-file-list">
        ${runs.length
          ? runs.map((d, i) => `<div class="pdf-file-row"><span>${i + 1}. ${d.toLocaleString()}</span><span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-muted);">${d.toISOString()}</span></div>`).join('')
          : '<div style="color:var(--text-muted);">No matching run found within the next year.</div>'}
      </div>
    `
  }

  $('#cron-expr').addEventListener('input', update)
  container.querySelectorAll('.cron-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      $('#cron-expr').value = btn.dataset.val
      update()
    })
  })
  $('#cron-copy').addEventListener('click', () => copyText($('#cron-expr').value))
  update()
}
