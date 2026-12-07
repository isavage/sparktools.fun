import { $, showToast, copyText, renderToolDropZone, readTextFile, downloadFile, formatBytes } from '../../lib/helpers.js'

export function renderSvgOptimizer(container) {
  container.innerHTML = `
    <div class="form-group" id="svgo-drop"></div>
    <div class="form-group"><label>SVG Input</label><textarea class="tool-textarea" id="svgo-in" placeholder="Paste <svg>...</svg> markup..."></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="svgo-out" readonly></textarea><button type="button" class="copy-btn" id="svgo-copy">Copy</button></div>
    <div class="pdf-summary-bar" id="svgo-stats" style="display:none;"></div>
    <div class="tool-preview" id="svgo-prev" style="min-height:90px;"></div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="svgo-btn">Minify SVG</button>
      <button type="button" class="btn btn-secondary" id="svgo-dl" disabled>Download .svg</button>
    </div>
  `

  function minify() {
    const raw = $('#svgo-in').value
    if (!raw.trim()) return showToast('Paste SVG markup first')
    const out = raw
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<\?xml[\s\S]*?\?>/gi, '')
      .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
      .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
      .replace(/\s+/g, ' ')
      .replace(/>\s+</g, '><')
      .trim()

    $('#svgo-out').value = out
    $('#svgo-dl').disabled = !out
    const saved = raw.length ? (((raw.length - out.length) / raw.length) * 100).toFixed(1) : '0.0'
    $('#svgo-stats').style.display = ''
    $('#svgo-stats').innerHTML = `<span>${formatBytes(raw.length)} → <strong>${formatBytes(out.length)}</strong></span><span><strong>${saved}%</strong> smaller</span>`
    const url = URL.createObjectURL(new Blob([out], { type: 'image/svg+xml' }))
    $('#svgo-prev').innerHTML = `<img src="${url}" class="img-preview" style="max-height:140px;">`
    showToast(`Minified SVG (${saved}% saved)`)
  }

  renderToolDropZone($('#svgo-drop'), {
    accept: '.svg,image/svg+xml',
    label: 'Drop an SVG file to minify',
    onFile: async files => {
      if (!files[0]) return
      $('#svgo-in').value = await readTextFile(files[0])
      minify()
    }
  })

  $('#svgo-btn').addEventListener('click', minify)
  $('#svgo-copy').addEventListener('click', () => copyText($('#svgo-out').value))
  $('#svgo-dl').addEventListener('click', () => downloadFile($('#svgo-out').value, 'optimized.svg', 'image/svg+xml'))
}
