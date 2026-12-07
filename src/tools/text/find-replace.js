import { $, showToast, copyText } from '../../lib/helpers.js'

export function renderFindReplace(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group"><label>Find</label><input type="text" class="tool-input" id="fr-find" placeholder="Search text or regex pattern..."></div>
      <div class="form-group"><label>Replace With</label><input type="text" class="tool-input" id="fr-rep" placeholder="Replacement text..."></div>
    </div>
    <div class="form-group" style="display:flex;gap:14px;flex-wrap:wrap;">
      <label class="form-check"><input type="checkbox" id="fr-regex"> Use Regular Expression</label>
      <label class="form-check"><input type="checkbox" id="fr-case"> Case sensitive</label>
    </div>
    <div class="form-group"><label>Source Text</label><textarea class="tool-textarea" id="fr-in" placeholder="Paste text here..."></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="fr-out" readonly></textarea><button type="button" class="copy-btn" id="fr-copy">Copy</button></div>
    <div class="pdf-summary-bar" id="fr-stats">0 replacements</div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="fr-run">Replace All</button></div>
  `

  function run() {
    const src = $('#fr-in').value
    const find = $('#fr-find').value
    const rep = $('#fr-rep').value
    if (!find) {
      $('#fr-out').value = src
      $('#fr-stats').textContent = '0 replacements'
      return
    }
    try {
      const flags = $('#fr-case').checked ? 'g' : 'gi'
      const pattern = $('#fr-regex').checked
        ? new RegExp(find, flags)
        : new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags)
      let count = 0
      const out = src.replace(pattern, () => { count++; return rep })
      $('#fr-out').value = out
      $('#fr-stats').textContent = `${count} replacement${count === 1 ? '' : 's'}`
    } catch (e) {
      showToast('Invalid regex: ' + e.message)
    }
  }

  $('#fr-run').addEventListener('click', run)
  ;['fr-find', 'fr-rep', 'fr-in', 'fr-regex', 'fr-case'].forEach(id => $(`#${id}`).addEventListener('input', run))
  $('#fr-copy').addEventListener('click', () => copyText($('#fr-out').value))
}
