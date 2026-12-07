import { $, showToast, showProcessing, hideProcessing, renderToolDropZone, downloadBlob, formatBytes, copyText } from '../../lib/helpers.js'
import { createZipBlob } from '../../lib/zip.js'

const SIZES = [
  { size: 16, name: 'favicon-16x16.png' },
  { size: 32, name: 'favicon-32x32.png' },
  { size: 48, name: 'favicon-48x48.png' },
  { size: 180, name: 'apple-touch-icon.png' },
  { size: 192, name: 'android-chrome-192x192.png' },
  { size: 512, name: 'android-chrome-512x512.png' }
]

const HTML_SNIPPET = `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">`

export function renderFaviconGenerator(container) {
  container.innerHTML = `
    <div class="form-group" id="fav-drop"></div>
    <div class="tool-preview" id="fav-preview" style="gap:16px;flex-wrap:wrap;">
      <span style="font-size:0.82rem;color:var(--text-muted);">Drop a square logo or image (PNG, SVG, JPG) to generate all standard favicon sizes as a ZIP.</span>
    </div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="fav-html" readonly style="min-height:84px;">${HTML_SNIPPET}</textarea>
      <button type="button" class="copy-btn" id="fav-copy">Copy HTML</button>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="fav-btn" disabled>Download Favicon Pack (.zip)</button>
    </div>
  `

  let sourceImg = null

  const drop = renderToolDropZone($('#fav-drop'), {
    accept: 'image/*',
    label: 'Drop a logo or icon image here',
    onFile: files => {
      const file = files[0]
      if (!file) return
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.onload = () => {
        sourceImg = img
        drop.setMeta(`${img.naturalWidth}×${img.naturalHeight}`)
        $('#fav-preview').innerHTML = [16, 32, 48, 96].map(sz => `
          <div style="text-align:center;">
            <img src="${url}" style="width:${sz}px;height:${sz}px;object-fit:cover;border-radius:6px;border:1px solid var(--border-medium);display:block;margin:0 auto 4px;">
            <span style="font-size:0.7rem;color:var(--text-muted);">${sz}px</span>
          </div>
        `).join('')
        $('#fav-btn').disabled = false
      }
      img.src = url
    },
    onClear: () => {
      sourceImg = null
      $('#fav-preview').innerHTML = '<span style="font-size:0.82rem;color:var(--text-muted);">Drop a square logo or image (PNG, SVG, JPG) to generate all standard favicon sizes as a ZIP.</span>'
      $('#fav-btn').disabled = true
    }
  })

  $('#fav-copy').addEventListener('click', () => copyText($('#fav-html').value))

  $('#fav-btn').addEventListener('click', async () => {
    if (!sourceImg) return
    showProcessing(container, 'Generating favicon pack...')
    try {
      const entries = []
      for (const spec of SIZES) {
        const canvas = document.createElement('canvas')
        canvas.width = spec.size
        canvas.height = spec.size
        const ctx = canvas.getContext('2d')
        ctx.drawImage(sourceImg, 0, 0, spec.size, spec.size)
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
        entries.push({ name: spec.name, data: new Uint8Array(await blob.arrayBuffer()) })
      }
      entries.push({ name: 'head-tags.html', data: new TextEncoder().encode(HTML_SNIPPET + '\n') })
      const zipBlob = createZipBlob(entries)
      downloadBlob(zipBlob, 'favicons.zip')
      showToast(`Downloaded favicons.zip (${SIZES.length} PNGs · ${formatBytes(zipBlob.size)})`)
    } catch (e) {
      showToast('Failed to generate favicons: ' + e.message)
    } finally {
      hideProcessing(container)
    }
  })
}
