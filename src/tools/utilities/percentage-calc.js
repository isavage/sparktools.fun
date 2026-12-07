import { $ } from '../../lib/helpers.js'

export function renderPercentageCalc(container) {
  container.innerHTML = `
    <div class="pdf-file-list">
      <div class="pdf-file-row" style="flex-wrap:wrap;gap:10px;">
        <span style="font-weight:600;min-width:140px;">What is X% of Y?</span>
        <div style="display:flex;align-items:center;gap:8px;flex:1;flex-wrap:wrap;">
          <input type="number" class="tool-input" id="p1-x" value="15" style="width:90px;"> % of
          <input type="number" class="tool-input" id="p1-y" value="240" style="width:110px;"> =
          <strong id="p1-out" style="font-family:var(--font-mono);color:var(--accent);">36</strong>
        </div>
      </div>
      <div class="pdf-file-row" style="flex-wrap:wrap;gap:10px;">
        <span style="font-weight:600;min-width:140px;">X is what % of Y?</span>
        <div style="display:flex;align-items:center;gap:8px;flex:1;flex-wrap:wrap;">
          <input type="number" class="tool-input" id="p2-x" value="45" style="width:90px;"> of
          <input type="number" class="tool-input" id="p2-y" value="180" style="width:110px;"> =
          <strong id="p2-out" style="font-family:var(--font-mono);color:var(--accent);">25%</strong>
        </div>
      </div>
      <div class="pdf-file-row" style="flex-wrap:wrap;gap:10px;">
        <span style="font-weight:600;min-width:140px;">% Change (X → Y)</span>
        <div style="display:flex;align-items:center;gap:8px;flex:1;flex-wrap:wrap;">
          <input type="number" class="tool-input" id="p3-x" value="80" style="width:90px;"> →
          <input type="number" class="tool-input" id="p3-y" value="100" style="width:110px;"> =
          <strong id="p3-out" style="font-family:var(--font-mono);color:var(--accent);">+25%</strong>
        </div>
      </div>
    </div>
  `

  function calc() {
    const x1 = Number($('#p1-x').value), y1 = Number($('#p1-y').value)
    $('#p1-out').textContent = Number(((x1 / 100) * y1).toFixed(4))

    const x2 = Number($('#p2-x').value), y2 = Number($('#p2-y').value)
    $('#p2-out').textContent = y2 ? `${Number(((x2 / y2) * 100).toFixed(4))}%` : '—'

    const x3 = Number($('#p3-x').value), y3 = Number($('#p3-y').value)
    if (x3) {
      const ch = ((y3 - x3) / Math.abs(x3)) * 100
      $('#p3-out').textContent = `${ch >= 0 ? '+' : ''}${Number(ch.toFixed(4))}%`
    } else {
      $('#p3-out').textContent = '—'
    }
  }

  container.querySelectorAll('input').forEach(inp => inp.addEventListener('input', calc))
  calc()
}
