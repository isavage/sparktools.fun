import { $, copyText } from '../../lib/helpers.js'

const MORSE = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', '/': '-..-.', '-': '-....-', ' ': '/'
}
const REV_MORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]))

export function renderMorseCode(container) {
  container.innerHTML = `
    <div class="form-group"><label>Input (Text or Morse Code)</label><textarea class="tool-textarea" id="mr-in" placeholder="Hello World or .... . .-.. .-.. --- / .-- --- .-. .-.. -.."></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="mr-out" readonly></textarea><button type="button" class="copy-btn" id="mr-copy">Copy</button></div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="mr-enc">Text → Morse</button>
      <button type="button" class="btn btn-secondary" id="mr-dec">Morse → Text</button>
    </div>
  `

  $('#mr-enc').addEventListener('click', () => {
    $('#mr-out').value = $('#mr-in').value.toUpperCase().split('').map(c => MORSE[c] || '').filter(Boolean).join(' ')
  })
  $('#mr-dec').addEventListener('click', () => {
    $('#mr-out').value = $('#mr-in').value.trim().split(/\s+/).map(code => REV_MORSE[code] ?? '').join('')
  })
  $('#mr-copy').addEventListener('click', () => copyText($('#mr-out').value))
}
