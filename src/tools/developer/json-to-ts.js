import { $, showToast, copyText } from '../../lib/helpers.js'

function toPascal(s) {
  return s.replace(/(^|[^a-zA-Z0-9]+)([a-zA-Z0-9])/g, (_, __, c) => c.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '') || 'Item'
}

function generateTs(json, rootName) {
  const interfaces = []
  const seen = new Set()

  function infer(val, name) {
    if (val === null) return 'null'
    if (Array.isArray(val)) {
      if (!val.length) return 'unknown[]'
      const types = Array.from(new Set(val.map(v => infer(v, name + 'Item'))))
      return types.length === 1 ? `${types[0]}[]` : `(${types.join(' | ')})[]`
    }
    if (typeof val === 'object') {
      let ifaceName = toPascal(name)
      if (seen.has(ifaceName)) return ifaceName
      seen.add(ifaceName)
      const fields = Object.entries(val).map(([k, v]) => {
        const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k)
        return `  ${safeKey}: ${infer(v, k)};`
      })
      interfaces.push(`export interface ${ifaceName} {\n${fields.join('\n')}\n}`)
      return ifaceName
    }
    return typeof val
  }

  const top = infer(json, rootName)
  if (!interfaces.length) return `export type ${toPascal(rootName)} = ${top};`
  return interfaces.reverse().join('\n\n')
}

export function renderJsonToTs(container) {
  container.innerHTML = `
    <div class="form-group"><label>Root Interface Name</label><input type="text" class="tool-input" id="jts-name" value="Root"></div>
    <div class="form-group"><label>JSON Input</label><textarea class="tool-textarea" id="jts-in" placeholder='{"id": 1, "user": {"name": "Ada", "roles": ["admin"]}}'></textarea></div>
    <div class="tool-output"><textarea class="tool-textarea" id="jts-out" readonly style="min-height:180px;"></textarea><button type="button" class="copy-btn" id="jts-copy">Copy</button></div>
    <div class="tool-actions"><button type="button" class="btn btn-primary" id="jts-btn">Generate TypeScript</button></div>
  `

  $('#jts-btn').addEventListener('click', () => {
    try {
      const obj = JSON.parse($('#jts-in').value)
      $('#jts-out').value = generateTs(obj, $('#jts-name').value.trim() || 'Root')
      showToast('Generated TypeScript interfaces')
    } catch {
      showToast('Invalid JSON input')
    }
  })
  $('#jts-copy').addEventListener('click', () => copyText($('#jts-out').value))
}
