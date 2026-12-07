import { $, showToast, renderToolDropZone, downloadBlob } from '../../lib/helpers.js'

export function renderImageWatermark(container) {
  container.innerHTML = `
    <div class="form-group" id="iwm-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Watermark Text</label><input type="text" class="tool-input" id="iwm-text" value="sparktools.fun"></div>
      <div class="form-group">
        <label>Position</label>
        <select class="tool-select" id="iwm-pos">
          <option value="br">Bottom Right</option>
          <option value="bl">Bottom Left</option>
          <option value="center">Center</option>
          <option value="diag">Diagonal Tile</option>
        </select>
      </div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Font Size: <span id="iwm-szv">32</span>px</label><input type="range" id="iwm-sz" min="12" max="96" value="32"></div>
      <div class="form-group"><label>Opacity: <span id="iwm-opv">55</span>%</label><input type="range" id="iwm-op" min="10" max="100" value="55"></div>
    </div>
    <div class="form-group"><label>Text Color</label><input type="color" id="iwm-color" value="#ffffff" style="width:48px;height:36px;border:none;background:none;cursor:pointer;"></div>
    <div class="tool-preview" id="iwm-preview"><span style="font-size:0.82rem;color:var(--text-muted);">Drop an image above to preview watermark.</span></div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="iwm-dl" disabled>Download Image</button></div>
  `

  let file = null, img = null, outCanvas = null

  function draw() {
    if (!img) return
    const c = document.createElement('canvas')
    c.width = img.naturalWidth
    c.height = img.naturalHeight
    const ctx = c.getContext('2d')
    ctx.drawImage(img, 0, 0)

    const text = $('#iwm-text').value || 'sparktools.fun'
    const size = Number($('#iwm-sz').value)
    const opacity = Number($('#iwm-op').value) / 100
    const pos = $('#iwm-pos').value
    $('#iwm-szv').textContent = size
    $('#iwm-opv').textContent = Math.round(opacity * 100)

    ctx.save()
    ctx.globalAlpha = opacity
    ctx.fillStyle = $('#iwm-color').value
    ctx.font = `700 ${size}px Inter, system-ui, sans-serif`
    ctx.shadowColor = 'rgba(0,0,0,0.4)'
    ctx.shadowBlur = 4

    const pad = Math.max(16, size * 0.6)
    if (pos === 'diag') {
      ctx.translate(c.width / 2, c.height / 2)
      ctx.rotate(-Math.PI / 6)
      ctx.textAlign = 'center'
      ctx.fillText(text, 0, 0)
    } else if (pos === 'center') {
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, c.width / 2, c.height / 2)
    } else if (pos === 'bl') {
      ctx.textAlign = 'left'
      ctx.textBaseline = 'bottom'
      ctx.fillText(text, pad, c.height - pad)
    } else {
      ctx.textAlign = 'right'
      ctx.textBaseline = 'bottom'
      ctx.fillText(text, c.width - pad, c.height - pad)
    }
    ctx.restore()
    outCanvas = c
    $('#iwm-preview').innerHTML = `<img src="${c.toDataURL('image/png')}" class="img-preview">`
    $('#iwm-dl').disabled = false
  }

  renderToolDropZone($('#iwm-drop'), {
    accept: 'image/*',
    label: 'Drop an image to watermark',
    onFile: files => {
      file = files[0]
      if (!file) return
      const url = URL.createObjectURL(file)
      const i = new Image()
      i.onload = () => { img = i; URL.revokeObjectURL(url); draw() }
      i.src = url
    },
    onClear: () => { file = null; img = null; outCanvas = null; $('#iwm-dl').disabled = true; $('#iwm-preview').innerHTML = '<span style="font-size:0.82rem;color:var(--text-muted);">Drop an image above to preview watermark.</span>' }
  })

  ;['iwm-text', 'iwm-pos', 'iwm-sz', 'iwm-op', 'iwm-color'].forEach(id => $(`#${id}`).addEventListener('input', draw))
  $('#iwm-dl').addEventListener('click', () => {
    if (!outCanvas || !file) return
    outCanvas.toBlob(blob => {
      downloadBlob(blob, 'watermarked-' + file.name.replace(/\.[^.]+$/, '') + '.png')
      showToast('Downloaded watermarked image')
    }, 'image/png')
  })
}
