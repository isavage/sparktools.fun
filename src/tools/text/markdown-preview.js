import { $, copyText } from '../../lib/helpers.js'

export function renderMarkdownPreview(container) {
  container.innerHTML = `
    <div class="form-group" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div><label>Markdown</label><textarea class="tool-textarea" id="md" placeholder="Type Markdown..." style="min-height:250px;"></textarea></div>
      <div><label>Preview</label><div class="tool-preview" id="preview" style="display:block;text-align:left;white-space:normal;min-height:250px;overflow-y:auto;"></div></div>
    </div>
    <div class="tool-actions"><button class="btn btn-secondary" id="copy-md">Copy Markdown</button></div>
  `
  function render() {
    let md = $('#md').value
    md = md.replace(/^### (.*$)/gim, '<h3>$1</h3>')
           .replace(/^## (.*$)/gim, '<h2>$1</h2>')
           .replace(/^# (.*$)/gim, '<h1>$1</h1>')
           .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
           .replace(/\*(.*)\*/gim, '<em>$1</em>')
           .replace(/`([^`]+)`/gim, '<code>$1</code>')
           .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" target="_blank" rel="noopener">$1</a>')
           .replace(/^\- (.*$)/gim, '<li>$1</li>')
           .replace(/\n/gim, '<br>')
    $('#preview').innerHTML = md
  }
  $('#md').addEventListener('input', render)
  $('#copy-md').addEventListener('click', () => copyText($('#md').value))
}