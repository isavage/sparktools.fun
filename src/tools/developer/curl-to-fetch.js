import { $, showToast, copyText } from '../../lib/helpers.js'

function tokenizeShell(cmd) {
  const tokens = []
  let cur = '', quote = null
  const clean = cmd.replace(/\\\r?\n/g, ' ')
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i]
    if (quote) {
      if (c === quote) quote = null
      else cur += c
    } else if (c === '"' || c === "'") {
      quote = c
    } else if (/\s/.test(c)) {
      if (cur) { tokens.push(cur); cur = '' }
    } else {
      cur += c
    }
  }
  if (cur) tokens.push(cur)
  return tokens
}

export function renderCurlToFetch(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>cURL Command</label>
      <textarea class="tool-textarea" id="ctf-in" placeholder="curl -X POST https://api.example.com/items -H 'Content-Type: application/json' -d '{\"name\":\"spark\"}'"></textarea>
    </div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="ctf-out" readonly style="min-height:170px;"></textarea>
      <button type="button" class="copy-btn" id="ctf-copy">Copy</button>
    </div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="ctf-btn">Convert to fetch()</button></div>
  `

  $('#ctf-btn').addEventListener('click', () => {
    const tokens = tokenizeShell($('#ctf-in').value)
    if (!tokens.length) return showToast('Paste a curl command first')
    let url = ''
    let method = null
    const headers = {}
    let body = null

    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i]
      if (t === 'curl') continue
      if (t === '-X' || t === '--request') { method = tokens[++i]?.toUpperCase(); continue }
      if (t === '-H' || t === '--header') {
        const h = tokens[++i] || ''
        const idx = h.indexOf(':')
        if (idx > 0) headers[h.slice(0, idx).trim()] = h.slice(idx + 1).trim()
        continue
      }
      if (t === '-d' || t === '--data' || t === '--data-raw' || t === '--data-binary') {
        body = tokens[++i] ?? ''
        continue
      }
      if (t === '-u' || t === '--user') {
        headers['Authorization'] = `Basic ${btoa(tokens[++i] || '')}`
        continue
      }
      if (!t.startsWith('-') && !url) url = t
    }

    if (!url) return showToast('Could not detect a URL in command')
    const finalMethod = method || (body !== null ? 'POST' : 'GET')
    const opts = {}
    if (finalMethod !== 'GET') opts.method = finalMethod
    if (Object.keys(headers).length) opts.headers = headers
    if (body !== null) opts.body = body

    const hasOpts = Object.keys(opts).length > 0
    const code = hasOpts
      ? `const response = await fetch(${JSON.stringify(url)}, ${JSON.stringify(opts, null, 2)});\nconst data = await response.json();`
      : `const response = await fetch(${JSON.stringify(url)});\nconst data = await response.json();`

    $('#ctf-out').value = code
    showToast('Converted to fetch()')
  })
  $('#ctf-copy').addEventListener('click', () => copyText($('#ctf-out').value))
}
