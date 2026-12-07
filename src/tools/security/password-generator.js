import { $, copyText } from '../../lib/helpers.js'

export function renderPasswordGenerator(container) {
  container.innerHTML = `
    <div class="form-group"><label>Length: <span id="plen">16</span></label><input type="range" id="len" min="4" max="128" value="16"></div>
    <div class="form-group" style="display:flex;gap:16px;flex-wrap:wrap;">
      <label class="form-check"><input type="checkbox" id="upper" checked> A-Z</label>
      <label class="form-check"><input type="checkbox" id="lower" checked> a-z</label>
      <label class="form-check"><input type="checkbox" id="nums" checked> 0-9</label>
      <label class="form-check"><input type="checkbox" id="sym" checked> !@#$%</label>
      <label class="form-check"><input type="checkbox" id="exclude-ambiguous"> Exclude ambiguous (il1o0O)</label>
    </div>
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Min Digits</label><input type="number" class="tool-input" id="min-digits" value="0" min="0"></div>
      <div><label>Min Symbols</label><input type="number" class="tool-input" id="min-syms" value="0" min="0"></div>
    </div>
    <div class="tool-output"><input type="text" class="tool-input" id="pwd" readonly style="font-family:var(--font-mono);letter-spacing:1px;font-size:0.9rem;"><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions"><button class="btn btn-primary" id="gen">Generate</button></div>
  `
  function generate() {
    const len = +$('#len').value
    const sets = []
    if ($('#upper').checked) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    if ($('#lower').checked) sets.push('abcdefghijklmnopqrstuvwxyz')
    if ($('#nums').checked) sets.push('0123456789')
    if ($('#sym').checked) sets.push('!@#$%^&*()_+-=[]{}|;:,.<>?')
    if (!sets.length) return
    const ambiguous = 'il1o0O'
    let chars = sets.join('')
    if ($('#exclude-ambiguous').checked) chars = chars.split('').filter(c => !ambiguous.includes(c)).join('')
    if (!chars.length) return
    let out = ''
    const arr = new Uint32Array(len)
    crypto.getRandomValues(arr)
    for (let i = 0; i < len; i++) out += chars[arr[i] % chars.length]
    // Enforce min digits/symbols
    const minD = +$('#min-digits').value
    const minS = +$('#min-syms').value
    if (minD > 0 || minS > 0) {
      const digits = '0123456789'
      const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?'
      let arr2 = out.split('')
      for (let i = 0; i < minD; i++) {
        const pos = Math.floor(Math.random() * arr2.length)
        arr2[pos] = digits[Math.floor(Math.random() * digits.length)]
      }
      for (let i = 0; i < minS; i++) {
        const pos = Math.floor(Math.random() * arr2.length)
        arr2[pos] = symbols[Math.floor(Math.random() * symbols.length)]
      }
      out = arr2.join('')
    }
    $('#pwd').value = out
  }
  $('#len').addEventListener('input', e => { $('#plen').textContent = e.target.value; generate() })
  ;['upper','lower','nums','sym','exclude-ambiguous','min-digits','min-syms'].forEach(id => $(`#${id}`).addEventListener('input', generate))
  $('#gen').addEventListener('click', generate)
  $('#copy').addEventListener('click', () => copyText($('#pwd').value))
  generate()
}