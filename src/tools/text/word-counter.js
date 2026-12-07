import { $ } from '../../lib/helpers.js'

export function renderWordCounter(container) {
  container.innerHTML = `
    <div class="form-group"><label>Text</label><textarea class="tool-textarea" id="txt" placeholder="Type or paste text..." style="min-height:200px;"></textarea></div>
    <div class="tool-preview" id="stats" style="justify-content:space-around;flex-wrap:wrap;gap:16px;"></div>
  `
  function update() {
    const t = $('#txt').value
    const words = t.trim() ? t.trim().split(/\s+/).length : 0
    const chars = t.length
    const charsNoSpace = t.replace(/\s/g, '').length
    const lines = t === '' ? 0 : t.split(/\r\n|\r|\n/).length
    const sentences = t === '' ? 0 : t.split(/[.!?]+/).filter(s => s.trim()).length
    const readingTime = Math.ceil(words / 200)
    $('#stats').innerHTML = `
      <div style="text-align:center"><div style="font-size:1.5rem;font-weight:700">${words}</div><div style="font-size:0.75rem;color:var(--text-muted)">Words</div></div>
      <div style="text-align:center"><div style="font-size:1.5rem;font-weight:700">${chars}</div><div style="font-size:0.75rem;color:var(--text-muted)">Characters</div></div>
      <div style="text-align:center"><div style="font-size:1.5rem;font-weight:700">${charsNoSpace}</div><div style="font-size:0.75rem;color:var(--text-muted)">No Spaces</div></div>
      <div style="text-align:center"><div style="font-size:1.5rem;font-weight:700">${lines}</div><div style="font-size:0.75rem;color:var(--text-muted)">Lines</div></div>
      <div style="text-align:center"><div style="font-size:1.5rem;font-weight:700">${sentences}</div><div style="font-size:0.75rem;color:var(--text-muted)">Sentences</div></div>
      <div style="text-align:center"><div style="font-size:1.5rem;font-weight:700">${readingTime}</div><div style="font-size:0.75rem;color:var(--text-muted)">Min Read</div></div>
    `
  }
  $('#txt').addEventListener('input', update)
  update()
}