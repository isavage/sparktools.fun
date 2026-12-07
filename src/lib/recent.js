import { $ } from './helpers.js'
import { tools } from './registry.js'
import { toolIcons } from './icons.js'

const MAX_RECENT = 8
let recentTools = JSON.parse(localStorage.getItem('pantry-recent-tools') || '[]')
let recentFiles = JSON.parse(localStorage.getItem('pantry-recent-files') || '[]')

export function trackToolUse(toolId) {
  recentTools = recentTools.filter(id => id !== toolId)
  recentTools.unshift(toolId)
  if (recentTools.length > MAX_RECENT) recentTools = recentTools.slice(0, MAX_RECENT)
  localStorage.setItem('pantry-recent-tools', JSON.stringify(recentTools))
  renderRecent()
}

export function trackFileGenerated(name) {
  recentFiles = recentFiles.filter(f => f.name !== name)
  recentFiles.unshift({ name, time: Date.now() })
  if (recentFiles.length > MAX_RECENT) recentFiles = recentFiles.slice(0, MAX_RECENT)
  localStorage.setItem('pantry-recent-files', JSON.stringify(recentFiles))
  renderRecent()
}

function timeAgo(ts) {
  const sec = Math.floor((Date.now() - ts) / 1000)
  if (sec < 60) return 'Just now'
  if (sec < 3600) return `${Math.floor(sec / 60)}m ago`
  if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`
  return `${Math.floor(sec / 86400)}d ago`
}

export function renderRecent() {
  const container = $('#recent-grid')
  if (!container) return
  const hasRecent = recentTools.length > 0 || recentFiles.length > 0
  $('#recent-section').style.display = hasRecent ? '' : 'none'
  if (!hasRecent) return

  let html = ''
  recentTools.slice(0, 4).forEach(id => {
    const tool = tools.find(t => t.id === id)
    if (!tool) return
    html += `
      <div class="recent-item" data-id="${tool.id}" data-cat="${tool.cat}">
        <div class="recent-item-icon">${tool.icon}</div>
        <div class="recent-item-info">
          <div class="recent-item-name">${tool.name}</div>
          <div class="recent-item-meta">Recent tool</div>
        </div>
      </div>
    `
  })
  recentFiles.slice(0, 4).forEach(f => {
    html += `
      <div class="recent-item is-file">
        <div class="recent-item-icon">${toolIcons.file}</div>
        <div class="recent-item-info">
          <div class="recent-item-name">${f.name}</div>
          <div class="recent-item-meta">${timeAgo(f.time)}</div>
        </div>
      </div>
    `
  })
  container.innerHTML = html

  container.querySelectorAll('.recent-item[data-id]').forEach(el => {
    el.addEventListener('click', () => {
      const tool = tools.find(t => t.id === el.dataset.id)
      if (tool) openTool(tool)
    })
  })
}

// Import openTool lazily to avoid circular dependency
let _openTool = null
export function setOpenTool(fn) { _openTool = fn }
function openTool(tool) { if (_openTool) _openTool(tool) }