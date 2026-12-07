import { $, copyText } from '../../lib/helpers.js'

const BASES = [
  { id: 'dec', label: 'Decimal (Base 10)', radix: 10, placeholder: 'e.g. 255' },
  { id: 'hex', label: 'Hexadecimal (Base 16)', radix: 16, placeholder: 'e.g. FF' },
  { id: 'bin', label: 'Binary (Base 2)', radix: 2, placeholder: 'e.g. 11111111' },
  { id: 'oct', label: 'Octal (Base 8)', radix: 8, placeholder: 'e.g. 377' }
]

function parseBigIntRadix(str, radix) {
  let clean = str.trim().replace(/^0[xXbBoO]/, '')
  if (!clean) return null
  const neg = clean.startsWith('-')
  if (neg) clean = clean.slice(1)
  if (!clean) return null
  const valid = radix === 2 ? /^[01]+$/ : radix === 8 ? /^[0-7]+$/ : radix === 10 ? /^[0-9]+$/ : /^[0-9a-fA-F]+$/
  if (!valid.test(clean)) return NaN

  const r = BigInt(radix)
  let acc = 0n
  for (const ch of clean.toLowerCase()) {
    const digit = BigInt(parseInt(ch, 16))
    acc = acc * r + digit
  }
  return neg ? -acc : acc
}

export function renderNumberBase(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      ${BASES.map(b => `
        <div class="form-group">
          <label>${b.label}</label>
          <div class="tool-output">
            <input type="text" class="tool-input" id="base-${b.id}" placeholder="${b.placeholder}" style="font-family:var(--font-mono);padding-right:64px;">
            <button type="button" class="copy-btn" data-copy="base-${b.id}">Copy</button>
          </div>
        </div>
      `).join('')}
    </div>
    <div id="base-status" style="font-size:0.8rem;color:var(--text-muted);">Type in any field to convert across all bases instantly.</div>
  `

  function updateFrom(sourceId, radix) {
    const raw = $(`#base-${sourceId}`).value
    const val = parseBigIntRadix(raw, radix)
    if (val === null) {
      BASES.forEach(b => { if (b.id !== sourceId) $(`#base-${b.id}`).value = '' })
      $('#base-status').textContent = 'Type in any field to convert across all bases instantly.'
      $('#base-status').style.color = 'var(--text-muted)'
      return
    }
    if (Number.isNaN(val)) {
      $('#base-status').textContent = `Invalid base-${radix} digits.`
      $('#base-status').style.color = 'var(--cat-pdf)'
      return
    }
    $('#base-status').textContent = 'Converted accurately with BigInt precision.'
    $('#base-status').style.color = 'var(--text-muted)'
    BASES.forEach(b => {
      if (b.id !== sourceId) {
        $(`#base-${b.id}`).value = val.toString(b.radix).toUpperCase()
      }
    })
  }

  BASES.forEach(b => {
    $(`#base-${b.id}`).addEventListener('input', () => updateFrom(b.id, b.radix))
  })
  container.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => copyText($(`#${btn.dataset.copy}`).value))
  })
  $('#base-dec').value = '255'
  updateFrom('dec', 10)
}
