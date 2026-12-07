import { $, showToast, copyText } from '../../lib/helpers.js'

const CLAUSE_BREAKS = [
  'SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN',
  'CROSS JOIN', 'JOIN', 'ON', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET',
  'UNION ALL', 'UNION', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM'
]

const KEYWORDS = [
  ...CLAUSE_BREAKS, 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'AS', 'ASC', 'DESC',
  'DISTINCT', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'BETWEEN', 'LIKE', 'EXISTS'
]

function formatSql(sql, uppercase) {
  let normalized = sql.replace(/\s+/g, ' ').trim()
  if (!normalized) return ''

  // Preserve string literals temporarily
  const strings = []
  normalized = normalized.replace(/'(?:''|[^'])*'/g, m => {
    strings.push(m)
    return `__STR_${strings.length - 1}__`
  })

  for (const kw of KEYWORDS) {
    const re = new RegExp(`\\b${kw.replace(/\s+/g, '\\s+')}\\b`, 'gi')
    normalized = normalized.replace(re, uppercase ? kw : kw.toLowerCase())
  }

  for (const clause of CLAUSE_BREAKS) {
    const re = new RegExp(`\\s*\\b(${clause.replace(/\s+/g, '\\s+')})\\b`, 'gi')
    normalized = normalized.replace(re, (_, m) => `\n${uppercase ? m.toUpperCase() : m.toLowerCase()}`)
  }

  normalized = normalized
    .replace(/\s+\b(AND|OR)\b/gi, (_, m) => `\n  ${uppercase ? m.toUpperCase() : m.toLowerCase()}`)
    .replace(/,\s*/g, ',\n  ')
    .replace(/^\n+/, '')
    .replace(/__STR_(\d+)__/g, (_, i) => strings[Number(i)])

  return normalized
}

export function renderSqlFormatter(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>SQL Query</label>
      <textarea class="tool-textarea" id="sql-in" placeholder="select id, name, email from users left join orders on orders.user_id = users.id where users.active = 1 and orders.total > 50 order by users.created_at desc limit 20"></textarea>
    </div>
    <div class="form-group">
      <label class="form-check"><input type="checkbox" id="sql-upper" checked> Uppercase SQL keywords</label>
    </div>
    <div class="tool-output">
      <textarea class="tool-textarea" id="sql-out" readonly></textarea>
      <button class="copy-btn" id="sql-copy">Copy</button>
    </div>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" id="sql-fmt">Format SQL</button>
      <button type="button" class="btn btn-secondary" id="sql-min">Minify</button>
    </div>
  `

  $('#sql-fmt').addEventListener('click', () => {
    const out = formatSql($('#sql-in').value, $('#sql-upper').checked)
    $('#sql-out').value = out
    if (out) showToast('SQL formatted')
  })
  $('#sql-min').addEventListener('click', () => {
    const out = $('#sql-in').value.replace(/\s+/g, ' ').trim()
    $('#sql-out').value = out
    if (out) showToast('SQL minified')
  })
  $('#sql-copy').addEventListener('click', () => copyText($('#sql-out').value))
}
