import { $, copyText } from '../../lib/helpers.js'

const TABLE = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
  [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
  [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
]
const MAP = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }

function toRoman(num) {
  if (!Number.isInteger(num) || num < 1 || num > 3999) return ''
  let res = ''
  for (const [v, sym] of TABLE) {
    while (num >= v) { res += sym; num -= v }
  }
  return res
}

function fromRoman(str) {
  const s = str.trim().toUpperCase()
  if (!s || !/^[MDCLXVI]+$/.test(s)) return null
  let total = 0
  for (let i = 0; i < s.length; i++) {
    const cur = MAP[s[i]], next = MAP[s[i + 1]] || 0
    total += cur < next ? -cur : cur
  }
  return toRoman(total) === s ? total : null
}

export function renderRomanNumeral(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Number (1 – 3999)</label>
        <div class="tool-output">
          <input type="number" class="tool-input" id="rm-num" value="2026" min="1" max="3999">
          <button type="button" class="copy-btn" id="rm-copy-n">Copy</button>
        </div>
      </div>
      <div class="form-group">
        <label>Roman Numeral</label>
        <div class="tool-output">
          <input type="text" class="tool-input" id="rm-str" value="MMXXVI" style="font-family:var(--font-mono);text-transform:uppercase;">
          <button type="button" class="copy-btn" id="rm-copy-r">Copy</button>
        </div>
      </div>
    </div>
    <div id="rm-msg" style="font-size:0.8rem;color:var(--text-muted);">Type in either field to convert instantly.</div>
  `

  $('#rm-num').addEventListener('input', e => {
    const r = toRoman(Number(e.target.value))
    $('#rm-str').value = r
    $('#rm-msg').textContent = r ? 'Valid number (1–3999)' : 'Enter an integer between 1 and 3999.'
  })
  $('#rm-str').addEventListener('input', e => {
    const n = fromRoman(e.target.value)
    if (n !== null) {
      $('#rm-num').value = n
      $('#rm-msg').textContent = 'Valid Roman numeral'
    } else {
      $('#rm-msg').textContent = 'Invalid Roman numeral syntax.'
    }
  })
  $('#rm-copy-n').addEventListener('click', () => copyText($('#rm-num').value))
  $('#rm-copy-r').addEventListener('click', () => copyText($('#rm-str').value))
}
