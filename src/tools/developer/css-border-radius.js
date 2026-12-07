import { $, copyText } from '../../lib/helpers.js'

export function renderCssBorderRadius(container) {
  container.innerHTML = `
    <div class="tool-preview" style="padding:32px;background:var(--bg-input);">
      <div id="br-box" style="width:150px;height:150px;background:linear-gradient(135deg,#6366f1,#a855f7);transition:border-radius 120ms ease;"></div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Top Left: <span id="br-tlv">24</span>px</label><input type="range" id="br-tl" min="0" max="100" value="24"></div>
      <div class="form-group"><label>Top Right: <span id="br-trv">24</span>px</label><input type="range" id="br-tr" min="0" max="100" value="24"></div>
      <div class="form-group"><label>Bottom Right: <span id="br-brv">24</span>px</label><input type="range" id="br-br" min="0" max="100" value="24"></div>
      <div class="form-group"><label>Bottom Left: <span id="br-blv">24</span>px</label><input type="range" id="br-bl" min="0" max="100" value="24"></div>
    </div>
    <div class="form-group"><label class="form-check"><input type="checkbox" id="br-link"> Link all corners</label></div>
    <div class="tool-output">
      <input type="text" class="tool-input" id="br-css" readonly style="font-family:var(--font-mono);padding-right:64px;">
      <button type="button" class="copy-btn" id="br-copy">Copy</button>
    </div>
  `

  const ids = ['tl', 'tr', 'br', 'bl']

  function update(changed) {
    if ($('#br-link').checked && changed) {
      const val = $(`#br-${changed}`).value
      ids.forEach(k => { $(`#br-${k}`).value = val })
    }
    const vals = ids.map(k => {
      const v = $(`#br-${k}`).value
      $(`#br-${k}v`).textContent = v
      return `${v}px`
    })
    const same = vals.every(v => v === vals[0])
    const cssVal = same ? vals[0] : vals.join(' ')
    $('#br-box').style.borderRadius = cssVal
    $('#br-css').value = `border-radius: ${cssVal};`
  }

  ids.forEach(k => $(`#br-${k}`).addEventListener('input', () => update(k)))
  $('#br-link').addEventListener('change', () => update('tl'))
  $('#br-copy').addEventListener('click', () => copyText($('#br-css').value))
  update()
}
