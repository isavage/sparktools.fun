import { $, copyText } from '../../lib/helpers.js'

export function renderRegexTester(container) {
  container.innerHTML = `
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Pattern</label><input type="text" class="tool-input" id="pattern" placeholder="e.g. \\b\\w+\\b" value="\\b\\w+\\b"></div>
      <div><label>Flags</label><input type="text" class="tool-input" id="flags" value="g" placeholder="g,i,m,s,u,y"></div>
    </div>
    <div class="form-group"><label>Test Text</label><textarea class="tool-textarea" id="text" placeholder="Enter test text..."></textarea></div>
    <div class="form-group"><label class="form-check"><input type="checkbox" id="regex-highlight" checked> Highlight matches in text</label></div>
    <div class="tool-preview" id="preview" style="display:block;text-align:left;white-space:pre-wrap;font-family:var(--font-mono);font-size:0.8rem;"></div>
    <div class="tool-actions"><button class="btn btn-secondary" id="copy-regex">Copy Pattern</button></div>
  `
  function test() {
    const p = $('#pattern').value
    const f = $('#flags').value
    const t = $('#text').value
    try {
      const re = new RegExp(p, f)
      const matches = Array.from(t.matchAll(re))
      const highlight = $('#regex-highlight').checked
      let html = `<strong>${matches.length} match${matches.length !== 1 ? 'es' : ''}</strong>`
      if (matches.length > 0) {
        html += ` — ${matches.reduce((s, m) => s + m[0].length, 0)} chars matched`
        html += '\n' + matches.map((m, i) => `${i + 1}: "${m[0].length > 50 ? m[0].slice(0, 50) + '...' : m[0]}" at index ${m.index}`).join('\n')
        if (highlight && t) {
          const hl = t.replace(re, '<mark style="background:#d4c9b0;color:#1e1c19;padding:0 1px;">$&</mark>')
          html += '\n\n' + hl
        }
      }
      $('#preview').innerHTML = html
    } catch (e) {
      $('#preview').textContent = 'Invalid regex: ' + e.message
    }
  }
  ;['pattern','flags','text', 'regex-highlight'].forEach(id => $(`#${id}`).addEventListener('input', test))
  $('#copy-regex').addEventListener('click', () => copyText($('#pattern').value))
  test()
}