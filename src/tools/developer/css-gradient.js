import { $, copyText } from '../../lib/helpers.js'

export function renderCssGradient(container) {
  container.innerHTML = `
    <div class="tool-preview" id="grad-preview" style="height:170px;border-radius:var(--radius-md);"></div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Gradient Type</label>
        <select class="tool-select" id="grad-type">
          <option value="linear">Linear</option>
          <option value="radial">Radial</option>
          <option value="conic">Conic</option>
        </select>
      </div>
      <div class="form-group">
        <label>Angle: <span id="grad-ang-val">135</span>°</label>
        <input type="range" id="grad-ang" min="0" max="360" value="135">
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">
      <div class="form-group">
        <label>Start Color</label>
        <input type="color" id="grad-c1" value="#6366f1" style="width:100%;height:40px;border:none;background:none;cursor:pointer;">
      </div>
      <div class="form-group">
        <label>Middle (optional)</label>
        <div style="display:flex;gap:8px;align-items:center;">
          <input type="checkbox" id="grad-mid-on" checked>
          <input type="color" id="grad-c2" value="#a855f7" style="width:100%;height:40px;border:none;background:none;cursor:pointer;">
        </div>
      </div>
      <div class="form-group">
        <label>End Color</label>
        <input type="color" id="grad-c3" value="#ec4899" style="width:100%;height:40px;border:none;background:none;cursor:pointer;">
      </div>
    </div>
    <div class="tool-output">
      <input type="text" class="tool-input" id="grad-css" readonly style="font-family:var(--font-mono);font-size:0.8rem;padding-right:64px;">
      <button type="button" class="copy-btn" id="grad-copy">Copy</button>
    </div>
  `

  function update() {
    const type = $('#grad-type').value
    const angle = $('#grad-ang').value
    $('#grad-ang-val').textContent = angle
    $('#grad-ang').disabled = type === 'radial'

    const stops = [$('#grad-c1').value]
    if ($('#grad-mid-on').checked) stops.push($('#grad-c2').value)
    stops.push($('#grad-c3').value)

    const expr =
      type === 'linear' ? `linear-gradient(${angle}deg, ${stops.join(', ')})`
      : type === 'radial' ? `radial-gradient(circle, ${stops.join(', ')})`
      : `conic-gradient(from ${angle}deg, ${stops.join(', ')})`

    $('#grad-preview').style.background = expr
    $('#grad-css').value = `background: ${expr};`
  }

  ;['grad-type', 'grad-ang', 'grad-c1', 'grad-c2', 'grad-c3', 'grad-mid-on'].forEach(id => {
    $(`#${id}`).addEventListener('input', update)
  })
  $('#grad-copy').addEventListener('click', () => copyText($('#grad-css').value))
  update()
}
