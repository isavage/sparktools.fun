import { $, copyText } from '../../lib/helpers.js'

const WORDS = [
  'amber', 'anchor', 'apple', 'apron', 'arch', 'arrow', 'atlas', 'autumn', 'badge', 'bamboo',
  'beacon', 'berry', 'birch', 'blade', 'blanket', 'blaze', 'bloom', 'boulder', 'breeze', 'bridge',
  'brook', 'cabin', 'cactus', 'candle', 'canyon', 'carpet', 'cedar', 'chalk', 'cherry', 'chime',
  'cider', 'cliff', 'cloud', 'clover', 'cobalt', 'comet', 'copper', 'coral', 'crane', 'creek',
  'crest', 'crimson', 'crystal', 'cypress', 'daisy', 'dawn', 'delta', 'desert', 'diamond', 'dolphin',
  'drift', 'dusk', 'eagle', 'echo', 'ember', 'emerald', 'falcon', 'feather', 'fern', 'field',
  'flint', 'flora', 'forest', 'fossil', 'fountain', 'frost', 'galaxy', 'garden', 'garnet', 'glacier',
  'glade', 'globe', 'granite', 'harbor', 'harvest', 'hazel', 'hearth', 'horizon', 'island', 'ivory',
  'jasper', 'juniper', 'kayak', 'kettle', 'kestrel', 'lagoon', 'lantern', 'larch', 'laurel', 'lemon',
  'lichen', 'lilac', 'linen', 'lotus', 'lunar', 'maple', 'marble', 'meadow', 'melon', 'meteor',
  'mist', 'monarch', 'mosaic', 'moss', 'mountain', 'nectar', 'nimbus', 'north', 'oak', 'oasis',
  'ocean', 'olive', 'onyx', 'opal', 'orbit', 'orchid', 'oriole', 'osprey', 'otter', 'pantry',
  'paper', 'pebble', 'pelican', 'pepper', 'petal', 'phoenix', 'pine', 'planet', 'plume', 'pocket',
  'polar', 'pond', 'poplar', 'prism', 'quartz', 'quiver', 'rain', 'raven', 'redwood', 'reef',
  'ridge', 'ripple', 'river', 'robin', 'rocket', 'saffron', 'sage', 'salmon', 'sand', 'sapphire',
  'scarlet', 'sequoia', 'shadow', 'shell', 'sierra', 'silver', 'skyline', 'slate', 'snow', 'solar',
  'sparrow', 'spruce', 'star', 'stone', 'storm', 'stream', 'summit', 'sunbeam', 'swift', 'sycamore',
  'tangerine', 'thistle', 'thunder', 'timber', 'topaz', 'torch', 'trail', 'tulip', 'tundra', 'umber',
  'valley', 'velvet', 'vermilion', 'violet', 'voyage', 'walnut', 'waterfall', 'willow', 'wind', 'zenith'
]

export function renderPassphraseGen(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group">
        <label>Word Count: <span id="pp-wv">5</span></label>
        <input type="range" id="pp-words" min="3" max="10" value="5">
      </div>
      <div class="form-group">
        <label>Separator</label>
        <select class="tool-select" id="pp-sep">
          <option value="-">Hyphen (-)</option>
          <option value=" ">Space ( )</option>
          <option value="_">Underscore (_)</option>
          <option value=".">Dot (.)</option>
        </select>
      </div>
    </div>
    <div class="form-group" style="display:flex;gap:16px;flex-wrap:wrap;">
      <label class="form-check"><input type="checkbox" id="pp-cap" checked> Capitalize words</label>
      <label class="form-check"><input type="checkbox" id="pp-num"> Append random digit</label>
    </div>
    <div class="tool-output">
      <input type="text" class="tool-input" id="pp-out" readonly style="font-family:var(--font-mono);font-size:0.9rem;padding-right:64px;">
      <button type="button" class="copy-btn" id="pp-copy">Copy</button>
    </div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="pp-gen">Generate Passphrase</button></div>
  `

  function generate() {
    const count = Number($('#pp-words').value)
    $('#pp-wv').textContent = count
    const arr = new Uint32Array(count + 1)
    crypto.getRandomValues(arr)
    const cap = $('#pp-cap').checked
    const chosen = Array.from({ length: count }, (_, i) => {
      const w = WORDS[arr[i] % WORDS.length]
      return cap ? w[0].toUpperCase() + w.slice(1) : w
    })
    let out = chosen.join($('#pp-sep').value)
    if ($('#pp-num').checked) out += String(arr[count] % 10)
    $('#pp-out').value = out
  }

  ;['pp-words', 'pp-sep', 'pp-cap', 'pp-num'].forEach(id => $(`#${id}`).addEventListener('input', generate))
  $('#pp-gen').addEventListener('click', generate)
  $('#pp-copy').addEventListener('click', () => copyText($('#pp-out').value))
  generate()
}
