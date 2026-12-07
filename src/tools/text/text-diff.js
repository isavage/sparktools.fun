import { $, copyText } from '../../lib/helpers.js'

export function renderTextDiff(container) {
  container.innerHTML = `
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Original</label><textarea class="tool-textarea" id="a" style="min-height:150px;" placeholder="Original text..."></textarea></div>
      <div><label>Modified</label><textarea class="tool-textarea" id="b" style="min-height:150px;" placeholder="Modified text..."></textarea></div>
    </div>
    <div class="tool-output"><textarea class="tool-textarea" id="out" readonly></textarea><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions">
      <button class="btn btn-primary" id="diff">Compare</button>
      <button class="btn btn-ghost" id="diff-swap">⇄ Swap</button>
    </div>
  `
  $('#diff').addEventListener('click', () => {
    const a = $('#a').value.split('\n'), b = $('#b').value.split('\n')
    const max = Math.max(a.length, b.length)
    let added = 0, removed = 0, unchanged = 0
    let out = []
    for (let i = 0; i < max; i++) {
      if (a[i] === b[i]) { out.push('  ' + (a[i] ?? '')); unchanged++ }
      else {
        if (a[i] !== undefined) { out.push('- ' + a[i]); removed++ }
        if (b[i] !== undefined) { out.push('+ ' + b[i]); added++ }
      }
    }
    $('#out').value = out.join('\n')
    $('#out').value += `\n\n---\n${unchanged} unchanged, ${removed} removed, ${added} added`
  })
  $('#diff-swap').addEventListener('click', () => {
    const tmp = $('#a').value
    $('#a').value = $('#b').value
    $('#b').value = tmp
  })
  $('#copy').addEventListener('click', () => copyText($('#out').value))
}