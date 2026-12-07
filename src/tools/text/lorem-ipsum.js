import { $, copyText } from '../../lib/helpers.js'

export function renderLoremIpsum(container) {
  container.innerHTML = `
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Paragraphs: <span id="pval">3</span></label><input type="range" id="paras" min="1" max="50" value="3"></div>
      <div><label>Words per paragraph: <span id="wpval">40</span></label><input type="range" id="wpp" min="10" max="100" value="40"></div>
    </div>
    <div class="form-group"><label class="form-check"><input type="checkbox" id="lorem-html"> Generate as HTML paragraphs</label></div>
    <div class="tool-output"><textarea class="tool-textarea" id="out" readonly></textarea><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions"><button class="btn btn-primary" id="gen">Generate</button></div>
  `
  const words = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat'.split(' ')
  function gen() {
    const n = +$('#paras').value
    const wp = +$('#wpp').value
    const asHtml = $('#lorem-html').checked
    const out = Array.from({ length: n }, () => {
      const len = wp + Math.floor(Math.random() * 10) - 5
      const sent = Array.from({ length: len }, () => words[Math.floor(Math.random() * words.length)]).join(' ')
      const capped = sent.charAt(0).toUpperCase() + sent.slice(1)
      return asHtml ? `<p>${capped}.</p>` : capped + '.'
    }).join(asHtml ? '\n' : '\n\n')
    $('#out').value = out
  }
  $('#paras').addEventListener('input', e => { $('#pval').textContent = e.target.value; gen() })
  $('#wpp').addEventListener('input', e => { $('#wpval').textContent = e.target.value; gen() })
  $('#lorem-html').addEventListener('change', gen)
  $('#gen').addEventListener('click', gen)
  $('#copy').addEventListener('click', () => copyText($('#out').value))
  gen()
}