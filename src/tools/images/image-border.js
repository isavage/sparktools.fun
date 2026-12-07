import { $, showToast, renderToolDropZone, downloadBlob } from '../../lib/helpers.js'

export function renderImageBorder(container) {
  container.innerHTML = `
    <div class="form-group" id="ib-drop"></div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Corner Radius: <span id="ib-rv">20</span>px</label><input type="range" id="ib-r" min="0" max="120" value="20"></div>
      <div class="form-group"><label>Padding: <span id="ib-pv">32</span>px</label><input type="range" id="ib-p" min="0" max="120" value="32"></div>
    </div>
    <div class="pdf-option-row">
      <div class="form-group"><label>Background Color</label><input type="color" id="ib-bg" value="#4f46e5" style="width:52px;height:36px;border:none;background:none;cursor:pointer;"></div>
      <div class="form-group"><label class="form-check" style="margin-top:22px;"><input type="checkbox" id="ib-sh" checked> Drop shadow</label></div>
    </div>
    <div class="tool-preview" id="ib-preview"><span style="font-size:0.82rem;color:var(--text-muted);">Drop a screenshot or image to frame it cleanly.</span></div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="ib-dl" disabled>Download PNG</button></div>
  `

  let file = null, img = null, outCanvas = null

  function draw() {
    if (!img) return
    const r = Number($('#ib-r').value)
    const p = Number($('#ib-p').value)
    $('#ib-rv').textContent = r
    $('#ib-pv').textContent = p

    const c = document.createElement('canvas')
    c.width = img.naturalWidth + p * 2
    c.height = img.naturalHeight + p * 2
    const ctx = c.getContext('2d')

    ctx.fillStyle = $('#ib-bg').value
    ctx.fillRect(0, 0, c.width, c.height)

    ctx.save()
    if ($('#ib-sh').checked) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.42)'
      ctx.shadowBlur = Math.max(18, p * 0.8)
      ctx.shadowOffsetY = Math.max(8, p * 0.3)
    }

    const x = p, y = p, w = img.naturalWidth, h = img.naturalHeight
    const rr = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, rr)
    ctx.fillStyle = '#000'
    ctx.fill()
    ctx.restore()

    ctx.save()
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, rr)
    ctx.clip()
    ctx.drawImage(img, x, y)
    ctx.restore()

    outCanvas = c
    $('#ib-preview').innerHTML = `<img src="${c.toDataURL('image/png')}" class="img-preview">`
    $('#ib-dl').disabled = false
  }

  renderToolDropZone($('#ib-drop'), {
    accept: 'image/*',
    label: 'Drop an image to frame',
    onFile: files => {
      file = files[0]
      if (!file) return
      const url = URL.createObjectURL(file)
      const i = new Image()
      i.onload = () => { img = i; URL.revokeObjectURL(url); draw() }
      i.src = url
    },
    onClear: () => { file = null; img = null; outCanvas = null; $('#ib-dl').disabled = true; $('#ib-preview').innerHTML = '<span style="font-size:0.82rem;color:var(--text-muted);">Drop a screenshot or image to frame it cleanly.</span>' }
  })

  ;['ib-r', 'ib-p', 'ib-bg', 'ib-sh'].forEach(id => $(`#${id}`).addEventListener('input', draw))
  $('#ib-dl').addEventListener('click', () => {
    if (!outCanvas || !file) return
    outCanvas.toBlob(blob => {
      downloadBlob(blob, 'framed-' + file.name.replace(/\.[^.]+$/, '') + '.png')
      showToast('Downloaded framed image')
    }, 'image/png')
  })
}
