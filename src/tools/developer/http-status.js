import { $ } from '../../lib/helpers.js'

const STATUS_CODES = [
  [100, 'Continue', 'Server received request headers; client should proceed to send body.'],
  [101, 'Switching Protocols', 'Server is switching protocols (e.g. upgrading to WebSocket).'],
  [200, 'OK', 'Request succeeded.'],
  [201, 'Created', 'Request succeeded and a new resource was created.'],
  [204, 'No Content', 'Request succeeded with no response body.'],
  [206, 'Partial Content', 'Returning requested byte range of a resource.'],
  [301, 'Moved Permanently', 'Resource permanently moved to a new URL.'],
  [302, 'Found', 'Temporary redirect to another URL.'],
  [304, 'Not Modified', 'Cached version is still valid; no body returned.'],
  [307, 'Temporary Redirect', 'Temporary redirect preserving HTTP method.'],
  [308, 'Permanent Redirect', 'Permanent redirect preserving HTTP method.'],
  [400, 'Bad Request', 'Malformed syntax or invalid parameters from client.'],
  [401, 'Unauthorized', 'Authentication is required or credentials are invalid.'],
  [403, 'Forbidden', 'Authenticated, but lacking permission for this resource.'],
  [404, 'Not Found', 'Requested resource does not exist on the server.'],
  [405, 'Method Not Allowed', 'HTTP method is not supported for this endpoint.'],
  [408, 'Request Timeout', 'Server timed out waiting for the client request.'],
  [409, 'Conflict', 'Request conflicts with current resource state.'],
  [413, 'Payload Too Large', 'Request body exceeds server size limits.'],
  [415, 'Unsupported Media Type', 'Content-Type is not supported by the endpoint.'],
  [422, 'Unprocessable Content', 'Syntax is valid, but semantic validation failed.'],
  [429, 'Too Many Requests', 'Rate limit exceeded by client.'],
  [500, 'Internal Server Error', 'Unexpected server error occurred.'],
  [502, 'Bad Gateway', 'Upstream server returned an invalid response.'],
  [503, 'Service Unavailable', 'Server is temporarily overloaded or under maintenance.'],
  [504, 'Gateway Timeout', 'Upstream server did not respond in time.']
]

export function renderHttpStatus(container) {
  container.innerHTML = `
    <div class="form-group">
      <label>Filter by code, name, or meaning</label>
      <input type="text" class="tool-input" id="http-q" placeholder="e.g. 429, redirect, auth, timeout...">
    </div>
    <div class="pdf-file-list" id="http-list"></div>
  `

  function render(query) {
    const q = query.toLowerCase().trim()
    const filtered = STATUS_CODES.filter(([code, name, desc]) =>
      !q || String(code).includes(q) || name.toLowerCase().includes(q) || desc.toLowerCase().includes(q)
    )
    $('#http-list').innerHTML = filtered.length
      ? filtered.map(([code, name, desc]) => {
          const cat = code < 200 ? 'text' : code < 300 ? 'security' : code < 400 ? 'developer' : code < 500 ? 'converters' : 'pdf'
          return `
            <div class="pdf-file-row">
              <div class="pdf-file-row-info">
                <span class="tool-card-tag" style="font-family:var(--font-mono);font-weight:700;color:var(--cat-${cat});background:var(--cat-${cat}-bg);">${code}</span>
                <div class="pdf-file-details">
                  <div class="pdf-file-title">${name}</div>
                  <div class="pdf-file-sub">${desc}</div>
                </div>
              </div>
            </div>
          `
        }).join('')
      : '<div style="padding:16px;text-align:center;color:var(--text-muted);font-size:0.84rem;">No matching HTTP status codes.</div>'
  }

  $('#http-q').addEventListener('input', e => render(e.target.value))
  render('')
}
