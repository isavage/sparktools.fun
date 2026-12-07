import { $, copyText } from '../../lib/helpers.js'

export function renderTimestampConverter(container) {
  container.innerHTML = `
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Unix Timestamp (seconds)</label><input type="number" class="tool-input" id="ts" placeholder="e.g. 1712000000"></div>
      <div><label>Date / Time</label><input type="datetime-local" class="tool-input" id="dt"></div>
    </div>
    <div class="tool-output" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>UTC String</label><textarea class="tool-textarea" id="utc" readonly style="min-height:40px;"></textarea></div>
      <div><label>ISO 8601</label><textarea class="tool-textarea" id="iso" readonly style="min-height:40px;"></textarea></div>
    </div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="now-btn">Now</button>
      <button class="btn btn-secondary" id="copy-ts">Copy Unix</button>
      <button class="btn btn-secondary" id="copy-iso">Copy ISO</button>
    </div>
  `
  function fromTs() {
    const s = +$('#ts').value
    if (!s) return
    const d = new Date(s * 1000)
    $('#dt').value = d.toISOString().slice(0, 16)
    update(d)
  }
  function fromDt() {
    const v = $('#dt').value
    if (!v) return
    const d = new Date(v)
    $('#ts').value = Math.floor(d.getTime() / 1000)
    update(d)
  }
  function update(d) {
    $('#utc').value = d.toUTCString()
    $('#iso').value = d.toISOString()
  }
  function now() {
    const d = new Date()
    $('#ts').value = Math.floor(d.getTime() / 1000)
    $('#dt').value = d.toISOString().slice(0, 16)
    update(d)
  }
  $('#ts').addEventListener('input', fromTs)
  $('#dt').addEventListener('input', fromDt)
  $('#now-btn').addEventListener('click', now)
  $('#copy-ts').addEventListener('click', () => copyText($('#ts').value))
  $('#copy-iso').addEventListener('click', () => copyText($('#iso').value))
  now()
}