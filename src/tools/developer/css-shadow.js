import { $, copyText } from '../../lib/helpers.js'

export function renderCssShadow(container) {
  container.innerHTML = `
    <div class="tool-preview" style="padding:36px 20px;background:var(--bg-input);">
      <div id="sh-box" style="width:160px;height:96px;border-radius:12px;background:var(--bg-card);border:1px solid var(--border-subtle);display:flex;align-items:center;justify-content:center;font-size:0.8rem;font-weight:600;">Preview Box</div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Horizontal Offset: <span id="sh-xv">0</span>px</label><input type="range" id="sh-x" min="-40" max="40" value="0"></div>
      <div class="form-group"><label>Vertical Offset: <span id="sh-yv">12</span>px</label><input type="range" id="sh-y" min="-40" max="40" value="12"></div>
      <div class="form-group"><label>Blur Radius: <span id="sh-bv">32</span>px</label><input type="range" id="sh-b" min="0" max="80" value="32"></div>
      <div class="form-group"><label>Spread Radius: <span id="sh-sv">-4</span>px</label><input type="range" id="sh-s" min="-25" max="25" value="-4"></div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Opacity: <span id="sh-ov">0.35</span></label><input type="range" id="sh-o" min="0" max="100" value="35"></div>
      <div class="form-group" style="display:flex;gap:16px;align-items:flex-end;">
        <div><label>Color</label><input type="color" id="sh-c" value="#000000" style="width:48px;height:36px;border:none;background:none;cursor:pointer;"></div>
        <label class="form-check" style="margin-bottom:8px;"><input type="checkbox" id="sh-inset"> Inset shadow</label>
      </div>
    </div>
    <div class="tool-output">
      <input type="text" class="tool-input" id="sh-css" readonly style="font-family:var(--font-mono);font-size:0.8rem;padding-right:64px;">
      <button type="button" class="copy-btn" id="sh-copy">Copy</button>
    </div>
  `

  function update() {
    const x = $('#sh-x').value
    const y = $('#sh-y').value
    const b = $('#sh-b').value
    const s = $('#sh-s').value
    const o = (Number($('#sh-o').value) / 100).toFixed(2)
    const hex = $('#sh-c').value
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const bl = parseInt(hex.slice(5, 7), 16)
    const inset = $('#sh-inset').checked ? 'inset ' : ''

    $('#sh-xv').textContent = x
    $('#sh-yv').textContent = y
    $('#sh-bv').textContent = b
    $('#sh-sv').textContent = s
    $('#sh-ov').textContent = o

    const shadow = `${inset}${x}px ${y}px ${b}px ${s}px rgba(${r}, ${g}, ${bl}, ${o})`
    $('#sh-box').style.boxShadow = shadow
    $('#sh-css').value = `box-shadow: ${shadow};`
  }

  ;['sh-x', 'sh-y', 'sh-b', 'sh-s', 'sh-o', 'sh-c', 'sh-inset'].forEach(id => {
    $(`#${id}`).addEventListener('input', update)
  })
  $('#sh-copy').addEventListener('click', () => copyText($('#sh-css').value))
  update()
}
