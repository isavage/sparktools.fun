import { $, showToast, renderToolDropZone, downloadBlob, formatBytes } from '../../lib/helpers.js'

export function renderImageExifStrip(container) {
  container.innerHTML = `
    <div class="form-group" id="img-exif-drop"></div>
    <div class="tool-preview" id="img-exif-info" style="display:block;text-align:left;font-size:0.82rem;color:var(--text-secondary);">
      Re-encodes the image cleanly via Canvas to remove EXIF, GPS location, camera model, and embedded metadata.
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="img-exif-btn" disabled>Strip Metadata &amp; Download</button>
    </div>
  `

  let currentFile = null

  const drop = renderToolDropZone($('#img-exif-drop'), {
    accept: 'image/*',
    label: 'Drop an image to strip EXIF / GPS metadata',
    onFile: files => {
      currentFile = files[0]
      if (!currentFile) return
      const url = URL.createObjectURL(currentFile)
      const img = new Image()
      img.onload = () => {
        drop.setMeta(`${img.naturalWidth}×${img.naturalHeight}`)
        $('#img-exif-info').innerHTML = `
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
            <img src="${url}" class="img-preview" style="max-height:110px;">
            <div>
              <div><strong>${currentFile.name}</strong></div>
              <div style="margin-top:4px;">Dimensions: ${img.naturalWidth} × ${img.naturalHeight} px · Size: ${formatBytes(currentFile.size)}</div>
            </div>
          </div>
        `
        $('#img-exif-btn').disabled = false
      }
      img.src = url
    },
    onClear: () => {
      currentFile = null
      $('#img-exif-btn').disabled = true
      $('#img-exif-info').textContent = 'Re-encodes the image cleanly via Canvas to remove EXIF, GPS location, camera model, and embedded metadata.'
    }
  })

  $('#img-exif-btn').addEventListener('click', () => {
    if (!currentFile) return
    const url = URL.createObjectURL(currentFile)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      canvas.getContext('2d').drawImage(img, 0, 0)
      URL.revokeObjectURL(url)
      const mime = currentFile.type === 'image/jpeg' ? 'image/jpeg' : currentFile.type === 'image/webp' ? 'image/webp' : 'image/png'
      const ext = mime === 'image/jpeg' ? '.jpg' : mime === 'image/webp' ? '.webp' : '.png'
      canvas.toBlob(blob => {
        if (!blob) return showToast('Could not process image')
        const outName = currentFile.name.replace(/\.[^.]+$/, '') + '-clean' + ext
        downloadBlob(blob, outName)
        showToast(`Metadata stripped: ${formatBytes(currentFile.size)} → ${formatBytes(blob.size)}`)
      }, mime, 0.95)
    }
    img.src = url
  })
}
