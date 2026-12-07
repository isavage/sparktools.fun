import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderJsonFormatter(container) {
  container.innerHTML = `
    <div class="form-group"><label>JSON Input</label><textarea class="tool-textarea" id="json" placeholder="Paste JSON here..."></textarea></div>
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Indent Size</label><select class="tool-select" id="json-indent"><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="tab">Tab</option></select></div>
      <div><label>Sort Keys</label><label class="form-check" style="margin-top:6px;"><input type="checkbox" id="json-sort"> Sort alphabetically</label></div>
    </div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="format">Format</button>
      <button class="btn btn-secondary" id="minify">Minify</button>
      <button class="btn btn-secondary" id="validate">Validate</button>
      <button class="btn btn-secondary" id="copy">Copy</button>
    </div>
  `
  const ta = $('#json')
  function parse() {
    const indent = $('#json-indent').value === 'tab' ? '\t' : +$('#json-indent').value
    const sort = $('#json-sort').checked
    const obj = JSON.parse(ta.value)
    return sort ? JSON.stringify(obj, Object.keys(obj).sort(), indent) : JSON.stringify(obj, null, indent)
  }
  $('#format').addEventListener('click', () => {
    try { ta.value = parse(); showToast('JSON formatted') }
    catch { showToast('Invalid JSON') }
  })
  $('#minify').addEventListener('click', () => {
    try { ta.value = JSON.stringify(JSON.parse(ta.value)); showToast('JSON minified') }
    catch { showToast('Invalid JSON') }
  })
  $('#validate').addEventListener('click', () => {
    try { JSON.parse(ta.value); showToast('✅ Valid JSON') }
    catch (e) { showToast('❌ ' + e.message) }
  })
  $('#copy').addEventListener('click', () => copyText(ta.value))
}