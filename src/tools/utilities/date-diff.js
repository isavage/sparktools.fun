import { $ } from '../../lib/helpers.js'

export function renderDateDiff(container) {
  const today = new Date().toISOString().slice(0, 10)
  const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)

  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group"><label>Start Date</label><input type="date" class="tool-input" id="dd-a" value="${today}"></div>
      <div class="form-group"><label>End Date</label><input type="date" class="tool-input" id="dd-b" value="${nextMonth}"></div>
    </div>
    <div class="pdf-file-list" id="dd-out"></div>
  `

  function calc() {
    const d1 = new Date($('#dd-a').value + 'T00:00:00Z')
    const d2 = new Date($('#dd-b').value + 'T00:00:00Z')
    if (isNaN(d1) || isNaN(d2)) return
    const ms = Math.abs(d2 - d1)
    const days = Math.round(ms / 86400000)

    let business = 0
    const start = d1 <= d2 ? new Date(d1) : new Date(d2)
    const end = d1 <= d2 ? d2 : d1
    for (let d = new Date(start); d < end; d.setUTCDate(d.getUTCDate() + 1)) {
      const day = d.getUTCDay()
      if (day !== 0 && day !== 6) business++
    }

    const rows = [
      ['Total Days', days.toLocaleString()],
      ['Weeks', `${(days / 7).toFixed(2)} weeks`],
      ['Weekdays (Mon–Fri)', business.toLocaleString()],
      ['Total Hours', (days * 24).toLocaleString()]
    ]
    $('#dd-out').innerHTML = rows.map(([k, v]) => `
      <div class="pdf-file-row">
        <span style="color:var(--text-muted);font-weight:600;">${k}</span>
        <span style="font-family:var(--font-mono);font-weight:700;">${v}</span>
      </div>
    `).join('')
  }

  $('#dd-a').addEventListener('input', calc)
  $('#dd-b').addEventListener('input', calc)
  calc()
}
