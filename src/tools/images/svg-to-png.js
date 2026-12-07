import { $, showToast, renderToolDropZone, downloadBlob, readTextFile } from '../../lib/helpers.js'

export function renderSvgToPng(container) {
  container.innerHTML = `
    <div class="form-group" id="svgpng-drop"></div>
    <div class="form-group"><label>Or Paste SVG Markup</label><textarea class="tool-textarea" id="svgpng-in" placeholder="<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256' viewBox='0 0 24 24'>...</svg>" style="min-height:110px;"></textarea></div>
    <div class="form-group"><label>Scale Multiplier</label><select class="tool-select" id="svgpng-scale"><option value="1">1x (Original)</option><option value="2" selected>2x (Retina)</option><option value="4">4x (High-res)</option></select></div>
    <div class="tool-preview" id="svgpng-preview"><span style="font-size:0.82rem;color:var(--text-muted);">Preview will appear here.</span></div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="svgpng-dl" disabled>Export PNG</button></div>
  `

  let lastSvg = ''

  function renderPreview(svgCode) {
    lastSvg = svgCode.trim()
    if (!lastSvg.includes('<svg')) {
      $('#svgpng-dl').disabled = true
      return
    }
    const blob = new Blob([lastSvg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    $('#svgpng-preview').innerHTML = `<img src="${url}" class="img-preview">`
    $('#svgpng-dl').disabled = false
  }

  renderToolDropZone($('#svgpng-drop'), {
    accept: '.svg,image/svg+xml',
    label: 'Drop an SVG file here',
    onFile: async files => {
      if (!files[0]) return
      const txt = await readTextFile(files[0])
      $('#svgpng-in').value = txt
      renderPreview(txt)
    }
  })

  $('#svgpng-in').addEventListener('input', e => renderPreview(e.target.value))

  $('#svgpng-dl').addEventListener('click', () => {
    if (!lastSvg) return
    const scale = Number($('#svgpng-scale').value)
    const blob = new Blob([lastSvg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      const w = (img.naturalWidth || 512) * scale
      const h = (img.naturalHeight || 512) * scale
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      c.getContext('2d').drawImage(img, 0, 0, w, h)
      URL.revokeObjectURL(url)
      c.toBlob(png => {
        if (!png) return showToast('Export failed')
        downloadBlob(png, 'converted.png')
        showToast(`Exported ${w}×${h} PNG`)
      }, 'image/png')
    }
    img.onerror = () => { URL.revokeObjectURL(url); showToast('Invalid SVG markup') }
    img.src = url
  })
}
