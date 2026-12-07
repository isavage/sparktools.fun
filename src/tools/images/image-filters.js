import { $, showToast, renderToolDropZone, downloadBlob } from '../../lib/helpers.js'

const FILTERS = [
  { id: 'brightness', label: 'Brightness', min: 0, max: 200, val: 100, unit: '%' },
  { id: 'contrast', label: 'Contrast', min: 0, max: 200, val: 100, unit: '%' },
  { id: 'saturate', label: 'Saturation', min: 0, max: 200, val: 100, unit: '%' },
  { id: 'grayscale', label: 'Grayscale', min: 0, max: 100, val: 0, unit: '%' },
  { id: 'sepia', label: 'Sepia', min: 0, max: 100, val: 0, unit: '%' },
  { id: 'blur', label: 'Blur', min: 0, max: 20, val: 0, unit: 'px' }
]

export function renderImageFilters(container) {
  container.innerHTML = `
    <div class="form-group" id="flt-drop"></div>
    <div class="pdf-option-row">
      ${FILTERS.map(f => `
        <div class="form-group">
          <label>${f.label}: <span id="flt-v-${f.id}">${f.val}${f.unit}</span></label>
          <input type="range" id="flt-${f.id}" min="${f.min}" max="${f.max}" value="${f.val}">
        </div>
      `).join('')}
    </div>
    <div class="tool-preview" id="flt-preview">
      <span style="font-size:0.82rem;color:var(--text-muted);">Drop an image above to adjust filters in real time.</span>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="flt-dl" disabled>Download Image</button>
      <button type="button" class="btn btn-ghost" id="flt-reset">Reset Filters</button>
    </div>
  `

  let currentFile = null
  let sourceImg = null

  function getFilterStr() {
    return FILTERS.map(f => `${f.id}(${$(`#flt-${f.id}`).value}${f.unit})`).join(' ')
  }

  function update() {
    FILTERS.forEach(f => {
      $(`#flt-v-${f.id}`).textContent = `${$(`#flt-${f.id}`).value}${f.unit}`
    })
    const imgEl = $('#flt-img')
    if (imgEl) imgEl.style.filter = getFilterStr()
  }

  renderToolDropZone($('#flt-drop'), {
    accept: 'image/*',
    label: 'Drop an image to apply filters',
    onFile: files => {
      currentFile = files[0]
      if (!currentFile) return
      const url = URL.createObjectURL(currentFile)
      const img = new Image()
      img.onload = () => {
        sourceImg = img
        $('#flt-preview').innerHTML = `<img id="flt-img" src="${url}" class="img-preview">`
        $('#flt-dl').disabled = false
        update()
      }
      img.src = url
    },
    onClear: () => {
      currentFile = null
      sourceImg = null
      $('#flt-preview').innerHTML = '<span style="font-size:0.82rem;color:var(--text-muted);">Drop an image above to adjust filters in real time.</span>'
      $('#flt-dl').disabled = true
    }
  })

  FILTERS.forEach(f => $(`#flt-${f.id}`).addEventListener('input', update))

  $('#flt-reset').addEventListener('click', () => {
    FILTERS.forEach(f => { $(`#flt-${f.id}`).value = f.val })
    update()
  })

  $('#flt-dl').addEventListener('click', () => {
    if (!sourceImg || !currentFile) return
    const canvas = document.createElement('canvas')
    canvas.width = sourceImg.naturalWidth
    canvas.height = sourceImg.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.filter = getFilterStr()
    ctx.drawImage(sourceImg, 0, 0)
    canvas.toBlob(blob => {
      if (!blob) return showToast('Export failed')
      downloadBlob(blob, 'filtered-' + currentFile.name.replace(/\.[^.]+$/, '') + '.png')
      showToast('Downloaded filtered image')
    }, 'image/png')
  })
}
