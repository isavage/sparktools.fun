import { $, copyText, hashString } from '../../lib/helpers.js'

export function renderHashGenerator(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input Text</label><textarea class="tool-textarea" id="text" placeholder="Enter text to hash..."></textarea></div>
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Algorithm</label><select class="tool-select" id="alg"><option value="SHA-256">SHA-256</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option><option value="SHA-1">SHA-1</option></select></div>
      <div><label>Output Format</label><select class="tool-select" id="hash-fmt"><option value="hex">Hex</option><option value="base64">Base64</option></select></div>
    </div>
    <div class="tool-output"><input type="text" class="tool-input" id="hash" readonly style="font-family:var(--font-mono);font-size:0.8rem;"><button class="copy-btn" id="copy">Copy</button></div>
    <div class="tool-actions"><button class="btn btn-primary" id="compute">Generate Hash</button></div>
  `
  $('#compute').addEventListener('click', async () => {
    const text = $('#text').value
    if (!text) return
    const alg = $('#alg').value.replace('-', '')
    const fmt = $('#hash-fmt').value
    const hash = await hashString(alg, text)
    $('#hash').value = fmt === 'base64' ? btoa(hash) : hash
  })
  $('#copy').addEventListener('click', () => copyText($('#hash').value))
}