import { $, copyText } from '../../lib/helpers.js'

const ROLES = ['Owner', 'Group', 'Public']
const PERMS = [
  { key: 'r', label: 'Read (4)', val: 4 },
  { key: 'w', label: 'Write (2)', val: 2 },
  { key: 'x', label: 'Execute (1)', val: 1 }
]

export function renderChmodCalculator(container) {
  container.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
      ${ROLES.map((role, ri) => `
        <div class="tool-preview" style="display:block;text-align:left;">
          <div style="font-weight:700;font-size:0.85rem;margin-bottom:10px;">${role}</div>
          ${PERMS.map(p => `
            <label class="form-check" style="margin-bottom:6px;">
              <input type="checkbox" class="ch-box" data-r="${ri}" data-v="${p.val}" ${(ri === 0 || p.val !== 2) ? 'checked' : ''}>
              ${p.label}
            </label>
          `).join('')}
        </div>
      `).join('')}
    </div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Octal Mode</label>
        <div class="tool-output">
          <input type="text" class="tool-input" id="ch-octal" value="755" style="font-family:var(--font-mono);font-size:1rem;font-weight:700;">
          <button type="button" class="copy-btn" id="ch-copy-oct">Copy</button>
        </div>
      </div>
      <div class="form-group">
        <label>Symbolic Mode</label>
        <div class="tool-output">
          <input type="text" class="tool-input" id="ch-sym" readonly style="font-family:var(--font-mono);font-size:1rem;">
          <button type="button" class="copy-btn" id="ch-copy-sym">Copy</button>
        </div>
      </div>
    </div>
    <div class="tool-output">
      <input type="text" class="tool-input" id="ch-cmd" readonly style="font-family:var(--font-mono);">
      <button type="button" class="copy-btn" id="ch-copy-cmd">Copy</button>
    </div>
  `

  function syncFromBoxes() {
    const digits = [0, 0, 0]
    container.querySelectorAll('.ch-box').forEach(cb => {
      if (cb.checked) digits[Number(cb.dataset.r)] += Number(cb.dataset.v)
    })
    updateDisplay(digits)
  }

  function updateDisplay(digits) {
    const oct = digits.join('')
    const sym = digits.map(d => `${d & 4 ? 'r' : '-'}${d & 2 ? 'w' : '-'}${d & 1 ? 'x' : '-'}`).join('')
    $('#ch-octal').value = oct
    $('#ch-sym').value = sym
    $('#ch-cmd').value = `chmod ${oct} filename`
  }

  container.querySelectorAll('.ch-box').forEach(cb => cb.addEventListener('change', syncFromBoxes))
  $('#ch-octal').addEventListener('input', e => {
    const val = e.target.value.trim()
    if (!/^[0-7]{3}$/.test(val)) return
    const digits = val.split('').map(Number)
    container.querySelectorAll('.ch-box').forEach(cb => {
      const d = digits[Number(cb.dataset.r)]
      cb.checked = Boolean(d & Number(cb.dataset.v))
    })
    updateDisplay(digits)
  })
  $('#ch-copy-oct').addEventListener('click', () => copyText($('#ch-octal').value))
  $('#ch-copy-sym').addEventListener('click', () => copyText($('#ch-sym').value))
  $('#ch-copy-cmd').addEventListener('click', () => copyText($('#ch-cmd').value))
  syncFromBoxes()
}
