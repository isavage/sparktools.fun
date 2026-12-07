import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderPiiRedactor(container) {
  container.innerHTML = `
    <div class="form-group"><label>Text / Logs to Sanitize</label><textarea class="tool-textarea" id="pii-in" placeholder="Contact jane@company.com, call 415-555-0192, or check server 192.168.1.42..."></textarea></div>
    <div class="form-group" style="display:flex;gap:14px;flex-wrap:wrap;">
      <label class="form-check"><input type="checkbox" id="pii-email" checked> Emails</label>
      <label class="form-check"><input type="checkbox" id="pii-phone" checked> Phone numbers</label>
      <label class="form-check"><input type="checkbox" id="pii-ip" checked> IPv4 addresses</label>
      <label class="form-check"><input type="checkbox" id="pii-card" checked> Card-like numbers</label>
    </div>
    <div class="tool-output"><textarea class="tool-textarea" id="pii-out" readonly></textarea><button type="button" class="copy-btn" id="pii-copy">Copy</button></div>
    <div class="pdf-summary-bar" id="pii-stats">0 items redacted</div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="pii-run">Redact PII</button></div>
  `

  function redact() {
    let txt = $('#pii-in').value
    let count = 0
    const mask = (re, tag) => {
      txt = txt.replace(re, () => { count++; return tag })
    }
    if ($('#pii-email').checked) mask(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL]')
    if ($('#pii-card').checked) mask(/\b(?:\d[ -]*?){13,19}\b/g, '[CARD]')
    if ($('#pii-ip').checked) mask(/\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d?\d)\b/g, '[IP]')
    if ($('#pii-phone').checked) mask(/(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/g, '[PHONE]')

    $('#pii-out').value = txt
    $('#pii-stats').textContent = `${count} sensitive item${count === 1 ? '' : 's'} redacted`
  }

  $('#pii-run').addEventListener('click', () => { redact(); showToast('PII redacted locally') })
  ;['pii-in', 'pii-email', 'pii-phone', 'pii-ip', 'pii-card'].forEach(id => $(`#${id}`).addEventListener('input', redact))
  $('#pii-copy').addEventListener('click', () => copyText($('#pii-out').value))
}
