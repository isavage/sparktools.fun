import { $, copyText, renderToolDropZone } from '../../lib/helpers.js'

export function renderImagePalette(container) {
  container.innerHTML = `
    <div class="form-group" id="pal-drop"></div>
    <div class="tool-preview" id="pal-preview"><span style="font-size:0.82rem;color:var(--text-muted);">Drop an image to extract its dominant color palette.</span></div>
    <div class="pdf-file-list" id="pal-colors"></div>
  `

  renderToolDropZone($('#pal-drop'), {
    accept: 'image/*',
    label: 'Drop an image to extract colors',
    onFile: files => {
      const file = files[0]
      if (!file) return
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.onload = () => {
        $('#pal-preview').innerHTML = `<img src="${url}" class="img-preview">`
        const c = document.createElement('canvas')
        const w = 64, h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * 64))
        c.width = w
        c.height = h
        const ctx = c.getContext('2d')
        ctx.drawImage(img, 0, 0, w, h)
        const data = ctx.getImageData(0, 0, w, h).data

        const buckets = new Map()
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 128) continue
          const r = Math.round(data[i] / 24) * 24
          const g = Math.round(data[i + 1] / 24) * 24
          const b = Math.round(data[i + 2] / 24) * 24
          const key = `${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)}`
          buckets.set(key, (buckets.get(key) || 0) + 1)
        }

        const top = Array.from(buckets.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([rgb]) => {
            const [r, g, b] = rgb.split(',').map(Number)
            const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
            return { hex, rgb: `rgb(${r}, ${g}, ${b})` }
          })

        $('#pal-colors').innerHTML = top.map(c => `
          <div class="pdf-file-row">
            <div class="pdf-file-row-info">
              <span style="width:28px;height:28px;border-radius:6px;background:${c.hex};border:1px solid var(--border-medium);flex-shrink:0;"></span>
              <div class="pdf-file-details">
                <div class="pdf-file-title" style="font-family:var(--font-mono);">${c.hex.toUpperCase()}</div>
                <div class="pdf-file-sub" style="font-family:var(--font-mono);">${c.rgb}</div>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm pal-copy" data-hex="${c.hex.toUpperCase()}">Copy Hex</button>
          </div>
        `).join('')

        container.querySelectorAll('.pal-copy').forEach(btn => {
          btn.addEventListener('click', () => copyText(btn.dataset.hex))
        })
      }
      img.src = url
    },
    onClear: () => {
      $('#pal-preview').innerHTML = '<span style="font-size:0.82rem;color:var(--text-muted);">Drop an image to extract its dominant color palette.</span>'
      $('#pal-colors').innerHTML = ''
    }
  })
}
