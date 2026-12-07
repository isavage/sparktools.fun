import { $ } from '../../lib/helpers.js'

function ipToInt(ip) {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) return null
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
}

function intToIp(n) {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.')
}

export function renderCidrCalculator(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>IPv4 Address / CIDR Prefix</label>
      <input type="text" class="tool-input" id="cidr-in" value="192.168.1.0/24" placeholder="e.g. 10.0.0.0/16 or 192.168.1.42/24" style="font-family:var(--font-mono);">
    </div>
    <div class="pdf-file-list" id="cidr-out"></div>
  `

  function calc() {
    const raw = $('#cidr-in').value.trim()
    const [ipPart, prefixPart] = raw.split('/')
    const ip = ipToInt(ipPart || '')
    const prefix = prefixPart === undefined ? 32 : parseInt(prefixPart, 10)
    const out = $('#cidr-out')

    if (ip === null || isNaN(prefix) || prefix < 0 || prefix > 32) {
      out.innerHTML = '<div style="padding:12px;color:var(--cat-pdf);font-size:0.84rem;">Enter a valid IPv4 CIDR block (e.g. <code>192.168.1.0/24</code>).</div>'
      return
    }

    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
    const wildcard = (~mask) >>> 0
    const network = (ip & mask) >>> 0
    const broadcast = (network | wildcard) >>> 0
    const total = Math.pow(2, 32 - prefix)
    const usable = prefix >= 31 ? total : Math.max(0, total - 2)
    const firstHost = prefix >= 31 ? network : (network + 1) >>> 0
    const lastHost = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0

    const rows = [
      ['Network Address', `${intToIp(network)}/${prefix}`],
      ['Subnet Mask', intToIp(mask)],
      ['Wildcard Mask', intToIp(wildcard)],
      ['Broadcast Address', intToIp(broadcast)],
      ['First Usable Host', intToIp(firstHost)],
      ['Last Usable Host', intToIp(lastHost)],
      ['Total Addresses', total.toLocaleString()],
      ['Usable Host IPs', usable.toLocaleString()]
    ]

    out.innerHTML = rows.map(([k, v]) => `
      <div class="pdf-file-row">
        <span style="color:var(--text-muted);font-weight:600;font-size:0.82rem;">${k}</span>
        <span style="font-family:var(--font-mono);font-size:0.84rem;font-weight:600;">${v}</span>
      </div>
    `).join('')
  }

  $('#cidr-in').addEventListener('input', calc)
  calc()
}
