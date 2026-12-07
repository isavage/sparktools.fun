import { $, showToast, copyText } from '../../lib/helpers.js'

const PATTERNS = {
  emails: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  urls: /https?:\/\/[^\s<>"')]+/g,
  ips: /\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d?\d)\b/g,
  hashtags: /#[a-zA-Z0-9_]+/g
}

export function renderTextExtractor(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Source Text</label>
      <textarea class="tool-textarea" id="ext-in" placeholder="Paste logs, emails, articles, or HTML containing emails, URLs, IP addresses..."></textarea>
    </div>
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Extract Type</label>
        <select class="tool-select" id="ext-type">
          <option value="emails">Email Addresses</option>
          <option value="urls">URLs (http / https)</option>
          <option value="ips">IPv4 Addresses</option>
          <option value="hashtags">Hashtags (#tag)</option>
        </select>
      </div>
      <div class="form-group" style="justify-content:flex-end;">
        <label class="form-check"><input type="checkbox" id="ext-dedup" checked> Remove duplicates</label>
        <label class="form-check"><input type="checkbox" id="ext-sort"> Sort alphabetically</label>
      </div>
    </div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="ext-out" readonly></textarea>
      <button type="button" class="copy-btn" id="ext-copy">Copy</button>
    </div>
    <div class="pdf-summary-bar" id="ext-count">0 matches</div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="ext-run">Extract</button>
    </div>
  `

  function run() {
    const raw = $('#ext-in').value
    const re = PATTERNS[$('#ext-type').value]
    let matches = raw.match(re) || []
    if ($('#ext-dedup').checked) matches = Array.from(new Set(matches))
    if ($('#ext-sort').checked) matches.sort((a, b) => a.localeCompare(b))
    $('#ext-out').value = matches.join('\n')
    $('#ext-count').textContent = `${matches.length} match${matches.length === 1 ? '' : 'es'} found`
  }

  $('#ext-run').addEventListener('click', () => { run(); showToast('Extraction complete') })
  ;['ext-in', 'ext-type', 'ext-dedup', 'ext-sort'].forEach(id => $(`#${id}`).addEventListener('input', run))
  $('#ext-copy').addEventListener('click', () => copyText($('#ext-out').value))
}
