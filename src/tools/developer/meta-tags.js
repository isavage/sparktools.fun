import { $, copyText } from '../../lib/helpers.js'

function esc(s) {
  return s.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function renderMetaTags(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group"><label>Page Title</label><input type="text" class="tool-input" id="og-title" value="sparktools.fun — Open-Source Browser Tools"></div>
      <div class="form-group"><label>Canonical URL</label><input type="text" class="tool-input" id="og-url" value="https://sparktools.fun"></div>
    </div>
    <div class="form-group"><label>Description</label><textarea class="tool-textarea" id="og-desc" style="min-height:72px;">100+ fast, open-source utilities that run 100% locally in your browser with zero uploads.</textarea></div>
    <div class="pdf-option-row">
      <div class="form-group"><label>OG Image URL</label><input type="text" class="tool-input" id="og-img" placeholder="https://sparktools.fun/og-image.png"></div>
      <div class="form-group"><label>Twitter Card</label><select class="tool-select" id="og-tw"><option value="summary_large_image">summary_large_image</option><option value="summary">summary</option></select></div>
    </div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="og-out" readonly style="min-height:175px;"></textarea>
      <button type="button" class="copy-btn" id="og-copy">Copy</button>
    </div>
  `

  function generate() {
    const title = esc($('#og-title').value.trim())
    const desc = esc($('#og-desc').value.trim())
    const url = esc($('#og-url').value.trim())
    const img = esc($('#og-img').value.trim())
    const tw = $('#og-tw').value

    const tags = [
      `<title>${title}</title>`,
      `<meta name="description" content="${desc}">`,
      `<meta property="og:type" content="website">`,
      title && `<meta property="og:title" content="${title}">`,
      desc && `<meta property="og:description" content="${desc}">`,
      url && `<meta property="og:url" content="${url}">`,
      img && `<meta property="og:image" content="${img}">`,
      `<meta name="twitter:card" content="${tw}">`,
      title && `<meta name="twitter:title" content="${title}">`,
      desc && `<meta name="twitter:description" content="${desc}">`,
      img && `<meta name="twitter:image" content="${img}">`
    ].filter(Boolean)

    $('#og-out').value = tags.join('\n')
  }

  ;['og-title', 'og-url', 'og-desc', 'og-img', 'og-tw'].forEach(id => $(`#${id}`).addEventListener('input', generate))
  $('#og-copy').addEventListener('click', () => copyText($('#og-out').value))
  generate()
}
