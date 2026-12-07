import { $ } from '../../lib/helpers.js'

function gcd(a, b) {
  a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b))
  while (b) { [a, b] = [b, a % b] }
  return a || 1
}

export function renderAspectRatio(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group"><label>Original Width</label><input type="number" class="tool-input" id="ar-w1" value="1920" min="1"></div>
      <div class="form-group"><label>Original Height</label><input type="number" class="tool-input" id="ar-h1" value="1080" min="1"></div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Target Width</label><input type="number" class="tool-input" id="ar-w2" value="1280" min="1"></div>
      <div class="form-group"><label>Target Height</label><input type="number" class="tool-input" id="ar-h2" value="720" min="1"></div>
    </div>
    <div class="tool-preview" id="ar-out" style="font-family:var(--font-mono);font-size:0.9rem;"></div>
  `

  function update(source) {
    const w1 = Number($('#ar-w1').value) || 1
    const h1 = Number($('#ar-h1').value) || 1
    if (source === 'w2' || source === 'base') {
      const w2 = Number($('#ar-w2').value) || 1
      $('#ar-h2').value = Math.max(1, Math.round((w2 * h1) / w1))
    } else if (source === 'h2') {
      const h2 = Number($('#ar-h2').value) || 1
      $('#ar-w2').value = Math.max(1, Math.round((h2 * w1) / h1))
    }
    const g = gcd(w1, h1)
    $('#ar-out').textContent = `Ratio: ${w1 / g}:${h1 / g} (${(w1 / h1).toFixed(3)}) · Scaled: ${$('#ar-w2').value} × ${$('#ar-h2').value}`
  }

  $('#ar-w1').addEventListener('input', () => update('base'))
  $('#ar-h1').addEventListener('input', () => update('base'))
  $('#ar-w2').addEventListener('input', () => update('w2'))
  $('#ar-h2').addEventListener('input', () => update('h2'))
  update('base')
}
