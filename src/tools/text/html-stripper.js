import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderHtmlStripper(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>HTML Input</label>
      <textarea class="tool-textarea" id="hs-in" placeholder="<article><h1>Hello</h1><p>Paste <strong>HTML</strong> here…</p></article>"></textarea>
    </div>
    <div class="form-group">
      <label class="form-check"><input type="checkbox" id="hs-ws" checked> Collapse extra whitespace &amp; blank lines</label>
    </div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="hs-out" readonly></textarea>
      <button type="button" class="copy-btn" id="hs-copy">Copy</button>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="hs-run">Strip HTML Tags</button>
    </div>
  `

  function strip() {
    const parser = new DOMParser()
    const doc = parser.parseFromString($('#hs-in').value, 'text/html')
    doc.querySelectorAll('script, style, noscript').forEach(el => el.remove())
    let text = doc.body.textContent || ''
    if ($('#hs-ws').checked) {
      text = text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
    }
    $('#hs-out').value = text
  }

  $('#hs-run').addEventListener('click', () => { strip(); showToast('HTML stripped') })
  $('#hs-in').addEventListener('input', strip)
  $('#hs-ws').addEventListener('change', strip)
  $('#hs-copy').addEventListener('click', () => copyText($('#hs-out').value))
}
