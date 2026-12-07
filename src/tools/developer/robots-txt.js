import { $, copyText, downloadFile } from '../../lib/helpers.js'

export function renderRobotsTxt(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group"><label>Default Policy</label><select class="tool-select" id="rb-policy"><option value="allow">Allow all crawlers</option><option value="disallow">Disallow all crawlers</option></select></div>
      <div class="form-group"><label>Crawl Delay (seconds, optional)</label><input type="number" class="tool-input" id="rb-delay" placeholder="e.g. 5" min="0"></div>
    </div>
    <div class="form-group"><label>Disallow Paths (one per line)</label><textarea class="tool-textarea" id="rb-dis" style="min-height:86px;" placeholder="/admin/&#10;/api/private/">/admin/</textarea></div>
    <div class="form-group"><label>Sitemap URL (optional)</label><input type="text" class="tool-input" id="rb-map" value="https://sparktools.fun/sitemap.xml"></div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="rb-out" readonly style="min-height:140px;"></textarea>
      <button type="button" class="copy-btn" id="rb-copy">Copy</button>
    </div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="rb-dl">Download robots.txt</button></div>
  `

  function generate() {
    const lines = ['User-agent: *']
    if ($('#rb-policy').value === 'disallow') {
      lines.push('Disallow: /')
    } else {
      const dis = $('#rb-dis').value.split(/\r?\n/).map(s => s.trim()).filter(Boolean)
      if (dis.length) dis.forEach(p => lines.push(`Disallow: ${p}`))
      else lines.push('Allow: /')
    }
    const delay = $('#rb-delay').value.trim()
    if (delay) lines.push(`Crawl-delay: ${delay}`)
    const map = $('#rb-map').value.trim()
    if (map) { lines.push(''); lines.push(`Sitemap: ${map}`) }
    $('#rb-out').value = lines.join('\n')
  }

  ;['rb-policy', 'rb-delay', 'rb-dis', 'rb-map'].forEach(id => $(`#${id}`).addEventListener('input', generate))
  $('#rb-copy').addEventListener('click', () => copyText($('#rb-out').value))
  $('#rb-dl').addEventListener('click', () => downloadFile($('#rb-out').value, 'robots.txt'))
  generate()
}
