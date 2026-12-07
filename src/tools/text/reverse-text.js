import { $, copyText } from '../../lib/helpers.js'

export function renderReverseText(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input Text</label><textarea class="tool-textarea" id="rv-in" placeholder="Type or paste text..."></textarea></div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="rv-chars">Reverse Characters</button>
      <button type="button" class="btn btn-secondary" id="rv-words">Reverse Words</button>
      <button type="button" class="btn btn-secondary" id="rv-lines">Reverse Lines</button>
    </div>
    <div class="tool-output"><textarea class="tool-textarea" id="rv-out" readonly></textarea><button type="button" class="copy-btn" id="rv-copy">Copy</button></div>
  `

  $('#rv-chars').addEventListener('click', () => {
    $('#rv-out').value = Array.from($('#rv-in').value).reverse().join('')
  })
  $('#rv-words').addEventListener('click', () => {
    $('#rv-out').value = $('#rv-in').value.split(/\r?\n/).map(l => l.split(/\s+/).reverse().join(' ')).join('\n')
  })
  $('#rv-lines').addEventListener('click', () => {
    $('#rv-out').value = $('#rv-in').value.split(/\r?\n/).reverse().join('\n')
  })
  $('#rv-copy').addEventListener('click', () => copyText($('#rv-out').value))
}
