import { $ } from '../../lib/helpers.js'

export function renderLoanCalculator(container) {
  container.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
      <div class="form-group"><label>Loan Amount (\$)</label><input type="number" class="tool-input" id="ln-amt" value="25000" min="1"></div>
      <div class="form-group"><label>Annual Rate (%)</label><input type="number" class="tool-input" id="ln-rate" value="6.5" step="0.1" min="0"></div>
      <div class="form-group"><label>Term (Years)</label><input type="number" class="tool-input" id="ln-yrs" value="5" min="1" max="50"></div>
    </div>
    <div class="pdf-file-list" id="ln-out"></div>
  `

  function calc() {
    const p = Math.max(0, Number($('#ln-amt').value) || 0)
    const annual = Math.max(0, Number($('#ln-rate').value) || 0)
    const months = Math.max(1, Math.round((Number($('#ln-yrs').value) || 1) * 12))
    const r = annual / 100 / 12

    const monthly = r === 0 ? p / months : (p * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
    const total = monthly * months
    const interest = total - p
    const fmt = n => n.toLocaleString(undefined, { style: 'currency', currency: 'USD' })

    $('#ln-out').innerHTML = [
      ['Monthly Payment', fmt(monthly)],
      ['Total Principal', fmt(p)],
      ['Total Interest', fmt(interest)],
      ['Total Cost of Loan', fmt(total)]
    ].map(([k, v]) => `
      <div class="pdf-file-row">
        <span style="color:var(--text-muted);font-weight:600;">${k}</span>
        <span style="font-family:var(--font-mono);font-weight:700;">${v}</span>
      </div>
    `).join('')
  }

  ;['ln-amt', 'ln-rate', 'ln-yrs'].forEach(id => $(`#${id}`).addEventListener('input', calc))
  calc()
}
