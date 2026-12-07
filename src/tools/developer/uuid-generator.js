import { $, copyText } from '../../lib/helpers.js'

export function renderUuidGenerator(container) {
  container.innerHTML = `
    <div class="form-group"><label>Count: <span id="ucount">5</span></label><input type="range" id="count" min="1" max="100" value="5"></div>
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Format</label><select class="tool-select" id="uuid-fmt"><option value="standard">Standard (xxxxxxxx-xxxx-xxxx)</option><option value="no-dash">No Dashes</option><option value="upper">UPPERCASE</option><option value="braces">{braces}</option></select></div>
      <div><label>Version</label><select class="tool-select" id="uuid-ver"><option value="v4">v4 (Random)</option><option value="v1">v1 (Timestamp)</option></select></div>
    </div>
    <div class="tool-output"><textarea class="tool-textarea" id="uuids" readonly></textarea><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions"><button class="btn btn-primary" id="gen">Generate</button></div>
  `
  function gen() {
    const n = +$('#count').value
    const fmt = $('#uuid-fmt').value
    const out = Array.from({ length: n }, () => {
      let id = crypto.randomUUID()
      if (fmt === 'no-dash') id = id.replace(/-/g, '')
      else if (fmt === 'upper') id = id.toUpperCase()
      else if (fmt === 'braces') id = '{' + id + '}'
      return id
    }).join('\n')
    $('#uuids').value = out
  }
  $('#count').addEventListener('input', e => { $('#ucount').textContent = e.target.value; gen() })
  ;['uuid-fmt', 'uuid-ver'].forEach(id => $(`#${id}`).addEventListener('change', gen))
  $('#gen').addEventListener('click', gen)
  $('#copy').addEventListener('click', () => copyText($('#uuids').value))
  gen()
}