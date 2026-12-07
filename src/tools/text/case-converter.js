import { $, copyText } from '../../lib/helpers.js'

export function renderCaseConverter(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input Text</label><textarea class="tool-textarea" id="txt" placeholder="Enter text..."></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="out" readonly></textarea><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions" style="gap:8px;flex-wrap:wrap;">
      <button class="btn btn-secondary" data-case="lower">lower case</button>
      <button class="btn btn-secondary" data-case="upper">UPPER CASE</button>
      <button class="btn btn-secondary" data-case="title">Title Case</button>
      <button class="btn btn-secondary" data-case="sentence">Sentence case</button>
      <button class="btn btn-secondary" data-case="camel">camelCase</button>
      <button class="btn btn-secondary" data-case="snake">snake_case</button>
      <button class="btn btn-secondary" data-case="pascal">PascalCase</button>
      <button class="btn btn-secondary" data-case="kebab">kebab-case</button>
    </div>
  `
  const t = $('#txt'), out = $('#out')
  function convert(type) {
    const s = t.value
    switch (type) {
      case 'lower': out.value = s.toLowerCase(); break
      case 'upper': out.value = s.toUpperCase(); break
      case 'title': out.value = s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()); break
      case 'sentence': out.value = s.toLowerCase().replace(/(^|\s*\w|[\.!?]\s+\w)/g, m => m.toUpperCase()); break
      case 'camel': out.value = s.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (m, c) => c.toUpperCase()); break
      case 'snake': out.value = s.match(/[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g)?.map(x => x.toLowerCase()).join('_') || s; break
      case 'pascal': out.value = s.match(/[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g)?.map(x => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join('') || s; break
      case 'kebab': out.value = s.match(/[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g)?.map(x => x.toLowerCase()).join('-') || s; break
    }
  }
  container.querySelectorAll('[data-case]').forEach(btn => btn.addEventListener('click', () => convert(btn.dataset.case)))
  $('#copy').addEventListener('click', () => copyText(out.value))
}