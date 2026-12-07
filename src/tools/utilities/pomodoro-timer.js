import { $, showToast } from '../../lib/helpers.js'

export function renderPomodoroTimer(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group"><label>Focus Minutes</label><input type="number" class="tool-input" id="pm-focus" value="25" min="1" max="120"></div>
      <div class="form-group"><label>Break Minutes</label><input type="number" class="tool-input" id="pm-break" value="5" min="1" max="60"></div>
    </div>
    <div class="tool-preview" style="flex-direction:column;gap:8px;padding:28px;">
      <div id="pm-mode" style="font-size:0.78rem;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:var(--accent);">Focus Session</div>
      <div id="pm-clock" style="font-family:var(--font-mono);font-size:2.6rem;font-weight:700;">25:00</div>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="pm-toggle">Start</button>
      <button type="button" class="btn btn-secondary" id="pm-switch">Switch to Break</button>
      <button type="button" class="btn btn-ghost" id="pm-reset">Reset</button>
    </div>
  `

  let isFocus = true
  let remaining = 25 * 60
  let intervalId = null

  function chime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = 660
      gain.gain.setValueAtTime(0.15, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.5)
    } catch { /* audio optional */ }
  }

  function renderClock() {
    const m = String(Math.floor(remaining / 60)).padStart(2, '0')
    const s = String(remaining % 60).padStart(2, '0')
    $('#pm-clock').textContent = `${m}:${s}`
    $('#pm-mode').textContent = isFocus ? 'Focus Session' : 'Break Time'
    $('#pm-switch').textContent = isFocus ? 'Switch to Break' : 'Switch to Focus'
  }

  function stop() {
    clearInterval(intervalId)
    intervalId = null
    $('#pm-toggle').textContent = 'Start'
  }

  function reset() {
    stop()
    const mins = Number($(isFocus ? '#pm-focus' : '#pm-break').value) || 25
    remaining = mins * 60
    renderClock()
  }

  $('#pm-toggle').addEventListener('click', () => {
    if (intervalId) { stop(); return }
    $('#pm-toggle').textContent = 'Pause'
    intervalId = setInterval(() => {
      if (!document.contains(container)) { stop(); return }
      remaining--
      if (remaining <= 0) {
        chime()
        isFocus = !isFocus
        remaining = (Number($(isFocus ? '#pm-focus' : '#pm-break').value) || 5) * 60
        showToast(isFocus ? 'Break finished — back to focus!' : 'Focus complete — take a break!')
      }
      renderClock()
    }, 1000)
  })

  $('#pm-switch').addEventListener('click', () => { isFocus = !isFocus; reset() })
  $('#pm-reset').addEventListener('click', reset)
  $('#pm-focus').addEventListener('input', () => { if (!intervalId && isFocus) reset() })
  $('#pm-break').addEventListener('input', () => { if (!intervalId && !isFocus) reset() })
  renderClock()
}
