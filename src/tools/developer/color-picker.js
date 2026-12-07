import { $, copyText } from '../../lib/helpers.js'

export function renderColorPicker(container) {
  container.innerHTML = `
    <div class="form-group" style="display:flex;align-items:center;gap:16px;">
      <input type="color" id="color" value="#8b5cf6" style="width:64px;height:64px;border:none;cursor:pointer;">
      <div style="flex:1"><label>Hex</label><input type="text" class="tool-input" id="hex" value="#8b5cf6"></div>
      <div style="flex:1"><label>RGB</label><input type="text" class="tool-input" id="rgb" value="rgb(139, 92, 246)" readonly></div>
      <div style="flex:1"><label>HSL</label><input type="text" class="tool-input" id="hsl" value="hsl(258, 90%, 66%)" readonly></div>
    </div>
    <div class="tool-preview" id="preview" style="height:120px;"></div>
    <div class="tool-actions">
      <button class="btn btn-secondary" id="copy-hex">Copy Hex</button>
      <button class="btn btn-secondary" id="copy-rgb">Copy RGB</button>
      <button class="btn btn-secondary" id="copy-hsl">Copy HSL</button>
    </div>
  `
  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255
    const max = Math.max(r, g, b), min = Math.min(r, g, b)
    let h, s, l = (max + min) / 2
    if (max === min) { h = s = 0 } else {
      const d = max - min
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break
        case g: h = (b - r) / d + 2; break
        case b: h = (r - g) / d + 4; break
      }
      h /= 6
    }
    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
  }
  function update(hex) {
    const [r, g, b] = hexToRgb(hex)
    const [h, s, l] = rgbToHsl(r, g, b)
    $('#hex').value = hex
    $('#rgb').value = `rgb(${r}, ${g}, ${b})`
    $('#hsl').value = `hsl(${h}, ${s}%, ${l}%)`
    $('#preview').style.background = hex
  }
  $('#color').addEventListener('input', e => update(e.target.value))
  $('#hex').addEventListener('input', e => { if (/^#[0-9a-f]{6}$/i.test(e.target.value)) update(e.target.value) })
  $('#copy-hex').addEventListener('click', () => copyText($('#hex').value))
  $('#copy-rgb').addEventListener('click', () => copyText($('#rgb').value))
  $('#copy-hsl').addEventListener('click', () => copyText($('#hsl').value))
}