import { $ } from '../../lib/helpers.js'

function parseSemver(s) {
  const m = s.trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/)
  if (!m) return null
  return { major: +m[1], minor: +m[2], patch: +m[3], pre: m[4] || '' }
}

function cmpSemver(a, b) {
  for (const k of ['major', 'minor', 'patch']) {
    if (a[k] !== b[k]) return a[k] > b[k] ? 1 : -1
  }
  if (!a.pre && b.pre) return 1
  if (a.pre && !b.pre) return -1
  return a.pre.localeCompare(b.pre)
}

export function renderSemverChecker(container) {
  container.innerHTML = `
    <div class="pdf-option-row">
      <div class="form-group"><label>Version A</label><input type="text" class="tool-input" id="sv-a" value="1.4.2" style="font-family:var(--font-mono);"></div>
      <div class="form-group"><label>Version B</label><input type="text" class="tool-input" id="sv-b" value="1.5.0-beta.1" style="font-family:var(--font-mono);"></div>
    </div>
    <div class="tool-preview" id="sv-out" style="display:block;text-align:left;font-size:0.84rem;"></div>
  `

  function update() {
    const a = parseSemver($('#sv-a').value)
    const b = parseSemver($('#sv-b').value)
    const el = $('#sv-out')
    if (!a || !b) {
      el.innerHTML = '<span style="color:var(--cat-pdf);">Enter valid semantic versions (e.g. <code>1.2.3</code> or <code>2.0.0-rc.1</code>).</span>'
      return
    }
    const c = cmpSemver(a, b)
    const rel = c === 0 ? 'is equal to' : c > 0 ? 'is newer than' : 'is older than'
    el.innerHTML = `
      <div style="margin-bottom:10px;"><strong>${$('#sv-a').value}</strong> ${rel} <strong>${$('#sv-b').value}</strong></div>
      <div class="pdf-file-list">
        <div class="pdf-file-row"><span>Next Patch (A)</span><code style="font-family:var(--font-mono);">${a.major}.${a.minor}.${a.patch + 1}</code></div>
        <div class="pdf-file-row"><span>Next Minor (A)</span><code style="font-family:var(--font-mono);">${a.major}.${a.minor + 1}.0</code></div>
        <div class="pdf-file-row"><span>Next Major (A)</span><code style="font-family:var(--font-mono);">${a.major + 1}.0.0</code></div>
      </div>
    `
  }

  $('#sv-a').addEventListener('input', update)
  $('#sv-b').addEventListener('input', update)
  update()
}
