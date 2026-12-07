import { $, showToast, copyText } from '../../lib/helpers.js'

function jsonToYaml(val, indent = 0) {
  const pad = '  '.repeat(indent)
  if (val === null) return 'null'
  if (typeof val === 'boolean' || typeof val === 'number') return String(val)
  if (typeof val === 'string') {
    if (val === '' || /[:#\-\n\[\]{}]|^\s|\s$/.test(val) || /^(true|false|null|\d+(\.\d+)?)$/i.test(val)) {
      return JSON.stringify(val)
    }
    return val
  }
  if (Array.isArray(val)) {
    if (!val.length) return '[]'
    return val.map(item => {
      if (item && typeof item === 'object') {
        const inner = jsonToYaml(item, indent + 1)
        const lines = inner.split('\n')
        return `${pad}- ${lines[0].trimStart()}\n${lines.slice(1).join('\n')}`.trimEnd()
      }
      return `${pad}- ${jsonToYaml(item, 0)}`
    }).join('\n')
  }
  const entries = Object.entries(val)
  if (!entries.length) return '{}'
  return entries.map(([k, v]) => {
    const key = /[:\s#]/.test(k) ? JSON.stringify(k) : k
    if (v && typeof v === 'object' && ((Array.isArray(v) && v.length) || (!Array.isArray(v) && Object.keys(v).length))) {
      return `${pad}${key}:\n${jsonToYaml(v, indent + 1)}`
    }
    return `${pad}${key}: ${jsonToYaml(v, 0)}`
  }).join('\n')
}

function parseScalar(str) {
  const s = str.trim()
  if (s === 'null' || s === '~') return null
  if (s === 'true') return true
  if (s === 'false') return false
  if (s === '[]') return []
  if (s === '{}') return {}
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s)
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1)
  }
  return s
}

function yamlToJson(yamlStr) {
  const rawLines = yamlStr
    .split(/\r?\n/)
    .map(l => l.replace(/\s+#.*$/, ''))
    .filter(l => l.trim() && !l.trim().startsWith('#'))

  let idx = 0

  function parseBlock(minIndent) {
    if (idx >= rawLines.length) return {}
    const firstTrim = rawLines[idx].trimStart()
    if (firstTrim.startsWith('- ')) {
      const arr = []
      while (idx < rawLines.length) {
        const line = rawLines[idx]
        const indent = line.length - line.trimStart().length
        if (indent < minIndent || !line.trimStart().startsWith('- ')) break
        const rest = line.trimStart().slice(2).trim()
        idx++
        if (!rest) {
          arr.push(parseBlock(indent + 2))
        } else if (rest.includes(':') && !rest.startsWith('"') && !rest.startsWith("'")) {
          // Inline object start inside list item
          const colon = rest.indexOf(':')
          const obj = {}
          const k = rest.slice(0, colon).trim()
          const v = rest.slice(colon + 1).trim()
          obj[k] = v ? parseScalar(v) : parseBlock(indent + 4)
          while (idx < rawLines.length) {
            const nl = rawLines[idx]
            const ni = nl.length - nl.trimStart().length
            if (ni <= indent || nl.trimStart().startsWith('- ')) break
            Object.assign(obj, parseBlock(ni))
          }
          arr.push(obj)
        } else {
          arr.push(parseScalar(rest))
        }
      }
      return arr
    }

    const obj = {}
    while (idx < rawLines.length) {
      const line = rawLines[idx]
      const indent = line.length - line.trimStart().length
      if (indent < minIndent || line.trimStart().startsWith('- ')) break
      const trimmed = line.trim()
      const colon = trimmed.indexOf(':')
      if (colon === -1) throw new Error(`Invalid YAML line: ${trimmed}`)
      const key = trimmed.slice(0, colon).trim().replace(/^["']|["']$/g, '')
      const valPart = trimmed.slice(colon + 1).trim()
      idx++
      if (valPart) {
        obj[key] = parseScalar(valPart)
      } else if (idx < rawLines.length) {
        const nextIndent = rawLines[idx].length - rawLines[idx].trimStart().length
        obj[key] = nextIndent > indent ? parseBlock(nextIndent) : null
      } else {
        obj[key] = null
      }
    }
    return obj
  }

  return parseBlock(0)
}

export function renderYamlJson(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Input (JSON or YAML)</label>
      <textarea class="tool-textarea" id="yj-in" placeholder='{"name": "sparktools.fun", "local": true, "tools": ["pdf", "image"]}'></textarea>
    </div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="yj-out" readonly></textarea>
      <button class="copy-btn" id="yj-copy">Copy</button>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="yj-to-yaml">JSON → YAML</button>
      <button type="button" class="btn btn-secondary" id="yj-to-json">YAML → JSON</button>
    </div>
  `

  $('#yj-to-yaml').addEventListener('click', () => {
    try {
      const obj = JSON.parse($('#yj-in').value)
      $('#yj-out').value = jsonToYaml(obj)
      showToast('Converted JSON to YAML')
    } catch {
      showToast('Invalid JSON input')
    }
  })
  $('#yj-to-json').addEventListener('click', () => {
    try {
      const obj = yamlToJson($('#yj-in').value)
      $('#yj-out').value = JSON.stringify(obj, null, 2)
      showToast('Converted YAML to JSON')
    } catch (e) {
      showToast('YAML parse failed: ' + e.message)
    }
  })
  $('#yj-copy').addEventListener('click', () => copyText($('#yj-out').value))
}
