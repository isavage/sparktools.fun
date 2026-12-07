import { $ } from '../../lib/helpers.js'

function hexToRgb(hex) {
  const clean = hex.replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(clean)) return null
  const n = parseInt(clean, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function luminance([r, g, b]) {
  const [rs, gs, bs] = [r, g, b].map(v => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}

function contrastRatio(c1, c2) {
  const l1 = luminance(c1)
  const l2 = luminance(c2)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

export function renderContrastChecker(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Foreground (Text)</label>
        <div style="display:flex;gap:8px;align-items:center;">
          <input type="color" id="cc-fg-pick" value="#f4f4f5" style="width:44px;height:40px;border:none;background:none;cursor:pointer;">
          <input type="text" class="tool-input" id="cc-fg" value="#f4f4f5" style="font-family:var(--font-mono);">
        </div>
      </div>
      <div class="form-group">
        <label>Background</label>
        <div style="display:flex;gap:8px;align-items:center;">
          <input type="color" id="cc-bg-pick" value="#4f46e5" style="width:44px;height:40px;border:none;background:none;cursor:pointer;">
          <input type="text" class="tool-input" id="cc-bg" value="#4f46e5" style="font-family:var(--font-mono);">
        </div>
      </div>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-secondary btn-sm" id="cc-swap">⇄ Swap Colors</button>
    </div>
    <div class="tool-preview" id="cc-sample" style="display:block;text-align:left;padding:24px;">
      <div style="font-size:1.25rem;font-weight:700;margin-bottom:6px;">Large Heading Sample (20px Bold)</div>
      <div style="font-size:0.9rem;line-height:1.5;">Body text contrast preview. Readable typography depends on clear foreground-to-background luminance separation.</div>
    </div>
    <div class="pdf-file-list" id="cc-results"></div>
  `

  function update() {
    const fg = hexToRgb($('#cc-fg').value)
    const bg = hexToRgb($('#cc-bg').value)
    if (!fg || !bg) return

    const sample = $('#cc-sample')
    sample.style.color = $('#cc-fg').value
    sample.style.background = $('#cc-bg').value

    const ratio = contrastRatio(fg, bg)
    const badge = (pass) => pass
      ? '<span class="tool-card-tag" style="color:var(--cat-security);background:var(--cat-security-bg);font-weight:600;">PASS</span>'
      : '<span class="tool-card-tag" style="color:var(--cat-pdf);background:var(--cat-pdf-bg);font-weight:600;">FAIL</span>'

    $('#cc-results').innerHTML = `
      <div class="pdf-file-row">
        <span style="font-weight:600;">Contrast Ratio</span>
        <span style="font-size:1.1rem;font-weight:700;font-family:var(--font-mono);">${ratio.toFixed(2)}:1</span>
      </div>
      <div class="pdf-file-row">
        <span>WCAG AA Normal Text (≥ 4.5:1)</span>
        ${badge(ratio >= 4.5)}
      </div>
      <div class="pdf-file-row">
        <span>WCAG AAA Normal Text (≥ 7.0:1)</span>
        ${badge(ratio >= 7.0)}
      </div>
      <div class="pdf-file-row">
        <span>WCAG AA Large Text / UI (≥ 3.0:1)</span>
        ${badge(ratio >= 3.0)}
      </div>
    `
  }

  $('#cc-fg-pick').addEventListener('input', e => { $('#cc-fg').value = e.target.value; update() })
  $('#cc-bg-pick').addEventListener('input', e => { $('#cc-bg').value = e.target.value; update() })
  $('#cc-fg').addEventListener('input', e => {
    if (hexToRgb(e.target.value)) { $('#cc-fg-pick').value = e.target.value; update() }
  })
  $('#cc-bg').addEventListener('input', e => {
    if (hexToRgb(e.target.value)) { $('#cc-bg-pick').value = e.target.value; update() }
  })
  $('#cc-swap').addEventListener('click', () => {
    const tmp = $('#cc-fg').value
    $('#cc-fg').value = $('#cc-bg').value
    $('#cc-bg').value = tmp
    $('#cc-fg-pick').value = $('#cc-fg').value
    $('#cc-bg-pick').value = $('#cc-bg').value
    update()
  })

  update()
}
