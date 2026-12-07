import { $, copyText } from '../../lib/helpers.js'

export function renderCssGlass(container) {
  container.innerHTML = `
    <div class="tool-preview" style="padding:36px 20px;background:linear-gradient(135deg,#4f46e5,#ec4899 55%,#f59e0b);">
      <div id="glass-card" style="width:240px;padding:22px;color:#ffffff;text-align:left;border-radius:16px;">
        <div style="font-weight:700;font-size:0.95rem;">Glass Card</div>
        <div style="font-size:0.78rem;opacity:0.9;margin-top:4px;">Frosted backdrop blur with subtle border highlight.</div>
      </div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Blur: <span id="gl-bv">14</span>px</label><input type="range" id="gl-b" min="0" max="40" value="14"></div>
      <div class="form-group"><label>Opacity: <span id="gl-ov">0.18</span></label><input type="range" id="gl-o" min="0" max="80" value="18"></div>
      <div class="form-group"><label>Border Opacity: <span id="gl-brv">0.28</span></label><input type="range" id="gl-br" min="0" max="100" value="28"></div>
      <div class="form-group"><label>Tint Color</label><input type="color" id="gl-c" value="#ffffff" style="width:48px;height:36px;border:none;background:none;cursor:pointer;"></div>
    </div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="gl-css" readonly style="min-height:110px;"></textarea>
      <button type="button" class="copy-btn" id="gl-copy">Copy</button>
    </div>
  `

  function update() {
    const blur = $('#gl-b').value
    const op = (Number($('#gl-o').value) / 100).toFixed(2)
    const br = (Number($('#gl-br').value) / 100).toFixed(2)
    const hex = $('#gl-c').value
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)

    $('#gl-bv').textContent = blur
    $('#gl-ov').textContent = op
    $('#gl-brv').textContent = br

    const card = $('#glass-card')
    card.style.background = `rgba(${r}, ${g}, ${b}, ${op})`
    card.style.backdropFilter = `blur(${blur}px)`
    card.style.webkitBackdropFilter = `blur(${blur}px)`
    card.style.border = `1px solid rgba(255, 255, 255, ${br})`

    $('#gl-css').value = [
      `background: rgba(${r}, ${g}, ${b}, ${op});`,
      `backdrop-filter: blur(${blur}px);`,
      `-webkit-backdrop-filter: blur(${blur}px);`,
      `border: 1px solid rgba(255, 255, 255, ${br});`,
      `border-radius: 16px;`
    ].join('\n')
  }

  ;['gl-b', 'gl-o', 'gl-br', 'gl-c'].forEach(id => $(`#${id}`).addEventListener('input', update))
  $('#gl-copy').addEventListener('click', () => copyText($('#gl-css').value))
  update()
}
