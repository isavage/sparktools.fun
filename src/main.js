import './style.css'
import { $, $$, showToast, formatBytes, readTextFile } from './lib/helpers.js'
import { categories, tools, quickIds, findToolsForFile } from './lib/registry.js'
import { trackToolUse, renderRecent, setOpenTool } from './lib/recent.js'
import { pinIcon, isPinned, getPinnedTools, isDefaultPins, wirePinButton, restoreDefaultPins } from './lib/pins.js'

const GITHUB_REPO_URL = 'https://github.com/isavage/sparktools.fun'

let activeCategory = 'all'
let pendingFile = null

const arrowUpRight = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`
const arrowRight = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`

// ===== Rendering =====
function renderToolCard(tool) {
  const pinned = isPinned(tool.id)
  const el = document.createElement('div')
  el.className = 'tool-card'
  el.dataset.cat = tool.cat
  el.setAttribute('role', 'button')
  el.setAttribute('tabindex', '0')
  el.innerHTML = `
    <div class="tool-card-top">
      <div class="tool-card-icon">${tool.icon}</div>
      <div class="tool-card-top-actions">
        <button type="button" class="pin-btn ${pinned ? 'pinned' : ''}" data-pin-id="${tool.id}" aria-pressed="${pinned}" aria-label="Pin ${tool.name} to Quick Access" title="${pinned ? 'Unpin from Quick Access' : 'Pin to Quick Access'}">${pinIcon}</button>
        <span class="tool-card-arrow">${arrowUpRight}</span>
      </div>
    </div>
    <div class="tool-card-body">
      <div class="tool-card-title">${tool.name}</div>
      <div class="tool-card-desc">${tool.desc}</div>
    </div>
    <div class="tool-card-footer">
      <span class="tool-card-tag">${categories[tool.cat].label}</span>
    </div>
  `
  wirePinButton(el.querySelector('.pin-btn'), tool, renderQuickGrid)
  el.addEventListener('click', () => openTool(tool))
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openTool(tool)
    }
  })
  return el
}

function renderQuickCard(tool) {
  const el = document.createElement('div')
  el.className = 'quick-card'
  el.dataset.cat = tool.cat
  el.setAttribute('role', 'button')
  el.setAttribute('tabindex', '0')
  el.innerHTML = `
    <div class="quick-card-icon">${tool.icon}</div>
    <div class="quick-card-info">
      <div class="quick-card-title">${tool.name}</div>
      <div class="quick-card-cat">${categories[tool.cat].label}</div>
    </div>
    <div class="quick-card-actions">
      <button type="button" class="pin-btn pinned" data-pin-id="${tool.id}" aria-pressed="true" aria-label="Unpin ${tool.name} from Quick Access" title="Unpin from Quick Access">${pinIcon}</button>
      <span class="quick-card-arrow">${arrowRight}</span>
    </div>
  `
  wirePinButton(el.querySelector('.pin-btn'), tool, renderQuickGrid)
  el.addEventListener('click', () => openTool(tool))
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openTool(tool)
    }
  })
  return el
}

function renderGrid(container, list) {
  container.innerHTML = ''
  list.forEach(tool => container.appendChild(renderToolCard(tool)))
}

function renderQuickGrid() {
  const container = $('#quick-grid')
  if (!container) return
  container.innerHTML = ''

  const pinnedTools = getPinnedTools()
  const desc = $('#quick-desc')
  if (desc) {
    desc.textContent = pinnedTools.length
      ? `${pinnedTools.length} pinned tool${pinnedTools.length === 1 ? '' : 's'}`
      : 'Pin any tool below for instant access'
  }

  const resetBtn = $('#quick-reset')
  if (resetBtn) {
    resetBtn.style.display = isDefaultPins() ? 'none' : ''
  }

  if (!pinnedTools.length) {
    const empty = document.createElement('div')
    empty.className = 'quick-empty'
    empty.innerHTML = `
      <span>No pinned tools yet. Click the pin icon on any card below to add it here.</span>
      <button type="button" class="btn btn-secondary btn-sm" id="quick-empty-reset">Restore defaults</button>
    `
    empty.querySelector('#quick-empty-reset').addEventListener('click', () => restoreDefaultPins(renderQuickGrid))
    container.appendChild(empty)
    return
  }

  pinnedTools.forEach(tool => container.appendChild(renderQuickCard(tool)))
}

function renderCategoryPills() {
  const container = $('#category-pills')
  if (!container) return
  const entries = [['all', 'All'], ...Object.entries(categories).map(([k, v]) => [k, v.label])]
  container.innerHTML = entries
    .map(([key, label]) => `<button type="button" class="cat-pill ${key === activeCategory ? 'active' : ''}" data-cat="${key}">${label}</button>`)
    .join('')

  container.querySelectorAll('.cat-pill').forEach(btn => {
    btn.addEventListener('click', () => filterCategory(btn.dataset.cat, { scroll: false }))
  })
}

function updateCounts() {
  $('#count-all').textContent = tools.length
  const heroCount = $('#hero-tool-count')
  if (heroCount) heroCount.textContent = tools.length
  Object.keys(categories).forEach(cat => {
    const n = tools.filter(t => t.cat === cat).length
    const el = $(`#count-${cat}`)
    if (el) el.textContent = n
  })
}

function setSectionTitle(cat) {
  if (cat === 'all') {
    $('#section-title').textContent = 'All Tools'
    $('#section-desc').textContent = `${tools.length} utilities available`
    $('#breadcrumb-current').textContent = 'All Tools'
  } else {
    const label = categories[cat].label
    const count = tools.filter(t => t.cat === cat).length
    $('#section-title').textContent = label
    $('#section-desc').textContent = `${count} tool${count === 1 ? '' : 's'}`
    $('#breadcrumb-current').textContent = label
  }
}

function closeMobileSidebar() {
  $('#sidebar').classList.remove('open')
  $('#sidebar-backdrop').classList.remove('open')
}

function filterCategory(cat, { scroll = true, keepPending = false } = {}) {
  activeCategory = cat
  if (!keepPending) pendingFile = null
  clearMatchBanner()
  if ($('#tool-page').classList.contains('active')) {
    closeToolPage()
  }

  $$('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.cat === cat))
  $$('.cat-pill').forEach(p => p.classList.toggle('active', p.dataset.cat === cat))
  setSectionTitle(cat)

  const list = cat === 'all' ? tools : tools.filter(t => t.cat === cat)
  renderGrid($('#tool-grid'), list)

  const isFiltered = cat !== 'all'
  $('#quick-section').style.display = isFiltered ? 'none' : ''

  closeMobileSidebar()
  if (scroll && isFiltered) {
    const section = $('#tools-section')
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// ===== Modal helpers =====
function openModal(id) { $(`#${id}`).classList.add('active') }
function closeModal(id) { $(`#${id}`).classList.remove('active') }

async function applyCarriedFile(formEl, file) {
  const dropZone = formEl.querySelector('.tool-drop-zone')
  if (dropZone && typeof dropZone._dropReceive === 'function') {
    dropZone._dropReceive([file])
    return
  }
  const textarea = formEl.querySelector('textarea:not([readonly])')
  if (textarea) {
    try {
      const content = await readTextFile(file)
      textarea.value = content
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
      showToast(`Loaded ${file.name}`)
    } catch {
      showToast(`Could not read ${file.name}`)
    }
  }
}

// ===== In-Page Tool Workspace =====
function openTool(tool) {
  const carriedFile = pendingFile
  pendingFile = null

  trackToolUse(tool.id)
  closeMobileSidebar()

  $('#hero-section').style.display = 'none'
  $('#tools-section').style.display = 'none'
  $('#quick-section').style.display = 'none'
  $('#recent-section').style.display = 'none'

  const page = $('#tool-page')
  page.classList.add('active')

  const iconEl = $('#tool-page-icon')
  iconEl.innerHTML = tool.icon
  iconEl.setAttribute('data-cat', tool.cat)

  $('#tool-page-title').textContent = tool.name
  $('#tool-page-desc').textContent = tool.desc
  $('#tool-page-cat').textContent = categories[tool.cat].label
  $('#breadcrumb-current').textContent = tool.name

  $('#tool-page-body').innerHTML = '<div class="tool-form"></div>'
  const formEl = $('#tool-page-body .tool-form')
  tool.render(formEl)

  if (carriedFile) {
    applyCarriedFile(formEl, carriedFile)
  }

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function closeToolPage() {
  $('#tool-page').classList.remove('active')
  $('#hero-section').style.display = ''
  $('#tools-section').style.display = ''

  const isFiltered = activeCategory !== 'all'
  $('#quick-section').style.display = isFiltered ? 'none' : ''
  setSectionTitle(activeCategory)

  const recentGrid = $('#recent-grid')
  if (recentGrid && recentGrid.children.length > 0 && !isFiltered) {
    $('#recent-section').style.display = ''
  }
}

function setupToolPage() {
  $('#tool-page-back').addEventListener('click', closeToolPage)
  $('#logo-home').addEventListener('click', e => {
    e.preventDefault()
    filterCategory('all', { scroll: false })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })
}

function setupModals() {
  const openSearch = () => {
    openModal('search-modal')
    setTimeout(() => {
      const inp = $('#search-input')
      inp.focus()
      inp.select()
    }, 40)
  }

  $('#search-trigger').addEventListener('click', openSearch)
  $('#top-search-trigger').addEventListener('click', openSearch)
  $('#search-modal .modal-overlay').addEventListener('click', () => closeModal('search-modal'))
  $('#drop-modal .modal-overlay').addEventListener('click', () => closeModal('drop-modal'))
  $('#drop-trigger').addEventListener('click', () => openModal('drop-modal'))

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal('search-modal')
      closeModal('drop-modal')
      closeMobileSidebar()
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      if ($('#search-modal').classList.contains('active')) {
        closeModal('search-modal')
      } else {
        openSearch()
      }
    }
  })

  setupToolPage()
}

// ===== Command Palette Search =====
function setupSearch() {
  const input = $('#search-input')
  const results = $('#search-results')
  let activeIndex = 0
  let currentMatches = []

  function updateSelection() {
    const items = results.querySelectorAll('.search-result-item')
    items.forEach((el, idx) => {
      el.classList.toggle('is-selected', idx === activeIndex)
    })
    if (items[activeIndex]) {
      items[activeIndex].scrollIntoView({ block: 'nearest' })
    }
  }

  function renderResults(query) {
    const q = query.toLowerCase().trim()
    const isEmpty = !q

    const pinned = getPinnedTools()
    currentMatches = isEmpty
      ? (pinned.length ? pinned : quickIds.map(id => tools.find(t => t.id === id)).filter(Boolean))
      : tools.filter(t =>
          t.name.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q) ||
          categories[t.cat].label.toLowerCase().includes(q)
        )

    if (!currentMatches.length) {
      results.innerHTML = '<div class="search-empty">No matching tools found. Try searching by format (e.g. JSON, PDF, image).</div>'
      activeIndex = -1
      return
    }

    activeIndex = 0
    const groupHeader = isEmpty ? '<div class="search-group-label">Suggested Tools</div>' : ''
    results.innerHTML = groupHeader + currentMatches.map((t, i) => `
      <div class="search-result-item ${i === 0 ? 'is-selected' : ''}" data-index="${i}" data-id="${t.id}" data-cat="${t.cat}">
        <div class="result-icon">${t.icon}</div>
        <div class="result-info">
          <div class="result-title">${t.name}</div>
          <div class="result-desc">${t.desc}</div>
        </div>
        <span class="result-tag">${categories[t.cat].label}</span>
      </div>
    `).join('')

    results.querySelectorAll('.search-result-item').forEach(item => {
      item.addEventListener('click', () => {
        const tool = tools.find(t => t.id === item.dataset.id)
        closeModal('search-modal')
        input.value = ''
        renderResults('')
        if (tool) openTool(tool)
      })
      item.addEventListener('mouseenter', () => {
        activeIndex = Number(item.dataset.index)
        updateSelection()
      })
    })
  }

  input.addEventListener('input', e => renderResults(e.target.value))

  input.addEventListener('keydown', e => {
    const items = results.querySelectorAll('.search-result-item')
    if (!items.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      activeIndex = (activeIndex + 1) % items.length
      updateSelection()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      activeIndex = (activeIndex - 1 + items.length) % items.length
      updateSelection()
    } else if (e.key === 'Enter' && activeIndex >= 0 && items[activeIndex]) {
      e.preventDefault()
      items[activeIndex].click()
    }
  })

  renderResults('')
}

// ===== Theme =====
function setupTheme() {
  const applyThemeLabel = (theme) => {
    const lbl = $('#theme-label')
    if (lbl) lbl.textContent = theme === 'dark' ? 'Dark Mode' : 'Light Mode'
  }
  const saved = localStorage.getItem('pantry-theme') || 'light'
  document.documentElement.setAttribute('data-theme', saved)
  applyThemeLabel(saved)

  $('#theme-toggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme')
    const next = current === 'dark' ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    localStorage.setItem('pantry-theme', next)
    applyThemeLabel(next)
  })
}

// ===== File Matching =====
function clearMatchBanner() {
  const banner = $('#match-banner')
  if (banner) banner.remove()
}

function showMatchingTools(file) {
  const matches = findToolsForFile(file)
  if (!matches.length) {
    showToast(`No matching tools found for ${file.name}`)
    return
  }

  filterCategory('all', { scroll: false, keepPending: true })
  pendingFile = file
  $('#quick-section').style.display = 'none'
  $('#section-title').textContent = 'Compatible Tools'
  $('#section-desc').textContent = `${matches.length} tool${matches.length > 1 ? 's' : ''} ready — pick one to open with your file`
  renderGrid($('#tool-grid'), matches)

  const grid = $('#tool-grid')
  const banner = document.createElement('div')
  banner.id = 'match-banner'
  banner.className = 'match-banner'
  banner.innerHTML = `
    <div class="match-banner-info">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
      <span><strong>${file.name}</strong> (${formatBytes(file.size)}) — click any tool below to open with this file</span>
    </div>
    <button class="btn btn-secondary btn-sm" id="clear-match-filter" type="button">Show all tools</button>
  `
  grid.parentNode.insertBefore(banner, grid)
  $('#clear-match-filter').addEventListener('click', () => filterCategory('all', { scroll: false }))

  const section = $('#tools-section')
  if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// ===== Drop Zone =====
function setupDropZone() {
  const zone = $('#drop-zone')
  const input = $('#drop-input')
  const heroDrop = $('#hero-drop')

  const handleFiles = async (files) => {
    if (!files.length) return
    const file = files[0]
    closeModal('drop-modal')
    showMatchingTools(file)
  }

  ;['dragenter', 'dragover'].forEach(evt => {
    zone.addEventListener(evt, e => {
      e.preventDefault()
      zone.classList.add('drag-over')
    })
  })
  ;['dragleave', 'drop'].forEach(evt => {
    zone.addEventListener(evt, e => {
      e.preventDefault()
      zone.classList.remove('drag-over')
    })
  })
  zone.addEventListener('drop', e => handleFiles(e.dataTransfer.files))
  $('#drop-choose').addEventListener('click', () => input.click())
  input.addEventListener('change', e => handleFiles(e.target.files))
  $('#drop-paste').addEventListener('click', async () => {
    try {
      const items = await navigator.clipboard.read()
      for (const item of items) {
        for (const type of item.types) {
          const blob = await item.getType(type)
          await handleFiles([new File([blob], 'pasted', { type })])
          return
        }
      }
    } catch {
      showToast('Clipboard paste not supported in this browser')
    }
  })

  if (heroDrop) {
    ;['dragenter', 'dragover'].forEach(evt => {
      heroDrop.addEventListener(evt, e => {
        e.preventDefault()
        heroDrop.classList.add('drag-over')
      })
    })
    ;['dragleave', 'drop'].forEach(evt => {
      heroDrop.addEventListener(evt, e => {
        e.preventDefault()
        heroDrop.classList.remove('drag-over')
      })
    })
    heroDrop.addEventListener('drop', e => handleFiles(e.dataTransfer.files))
    const openPicker = () => {
      const hiddenInput = document.createElement('input')
      hiddenInput.type = 'file'
      hiddenInput.style.display = 'none'
      document.body.appendChild(hiddenInput)
      hiddenInput.addEventListener('change', e => {
        handleFiles(e.target.files)
        hiddenInput.remove()
      })
      hiddenInput.click()
    }
    heroDrop.addEventListener('click', openPicker)
    heroDrop.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        openPicker()
      }
    })
  }
}

// ===== Sidebar Toggle =====
function setupSidebar() {
  $('#sidebar-toggle').addEventListener('click', () => {
    if (window.innerWidth <= 900) {
      $('#sidebar').classList.toggle('open')
      $('#sidebar-backdrop').classList.toggle('open')
    } else {
      document.body.classList.toggle('sidebar-collapsed')
    }
  })
  $('#sidebar-backdrop').addEventListener('click', closeMobileSidebar)
}

// ===== Init =====
function init() {
  setOpenTool(openTool)
  setupTheme()

  updateCounts()
  renderQuickGrid()
  renderCategoryPills()
  renderGrid($('#tool-grid'), tools)
  setSectionTitle('all')
  renderRecent()

  $$('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault()
      filterCategory(link.dataset.cat)
    })
  })

  setupSidebar()
  setupSearch()
  setupModals()
  setupDropZone()
  $('#quick-reset')?.addEventListener('click', () => restoreDefaultPins(renderQuickGrid))
  $$('.github-repo-link').forEach(el => { el.href = GITHUB_REPO_URL })
}

init()
