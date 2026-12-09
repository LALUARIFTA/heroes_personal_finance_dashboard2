// =========================================================================
// 2. STATE MANAGEMENT & LOCALSTORAGE PERSISTENCE
// =========================================================================
let state = loadState();
let chartInstances = {};

// Table UI state (non-persisted filters/pagination/selection)
const tableState = {
  tx: { search: '', type: 'all', category: 'all', status: 'all', sortBy: 'date', sortDir: 'desc', page: 1, perPage: 5, selected: new Set() },
  wealth: { search: '', category: 'all', status: 'all', sortBy: 'value', sortDir: 'desc', page: 1, perPage: 5, selected: new Set() },
  cards: { search: '', status: 'all', sortBy: 'used', sortDir: 'desc', page: 1, perPage: 5, selected: new Set() },
  goals: { search: '', status: 'all', sortBy: 'dueDate', sortDir: 'asc', page: 1, perPage: 5, selected: new Set() },
};

// Spending Donut hidden categories
let hiddenSpendingCats = new Set();

// Tools Calculator state
const calcState = {
  convAmount: 1000,
  convFrom: 'USD',
  convTo: 'IDR',
  initialDeposit: 10000,
  monthlyContrib: 800,
  annualReturn: 9.5,
  years: 10
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_STATE), ...parsed };
  } catch (e) {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Could not persist state to localStorage', e);
  }
}

// =========================================================================
// 3. FORMATTING & CALCULATION HELPERS
// =========================================================================
function formatMoney(usdAmount, compact = false) {
  const curr = CURRENCIES[state.currency] || CURRENCIES.USD;
  const converted = usdAmount * curr.rate;
  const absVal = Math.abs(converted);
  const sign = converted < 0 ? '-' : '';
  if (compact && absVal >= 1_000_000) {
    return `${sign}${curr.symbol}${(absVal / 1_000_000).toFixed(2)}M`;
  }
  if (compact && absVal >= 100_000) {
    return `${sign}${curr.symbol}${(absVal / 1_000).toFixed(1)}K`;
  }
  return `${sign}${curr.symbol}${absVal.toLocaleString(curr.locale, {
    minimumFractionDigits: curr.decimals,
    maximumFractionDigits: curr.decimals,
  })}`;
}

function getActiveBalanceUSD() {
  const net = state.transactions.reduce((acc, tx) => {
    if (tx.status === 'Flagged') return acc;
    return acc + (tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount));
  }, 0);
  return state.baseBalanceOffset + net;
}

function getSpendingByMonth(month) {
  const cats = { Rent: 0, Transport: 0, Food: 0, Entertainment: 0 };
  state.transactions
    .filter(t => t.type === 'expense' && (month === 'All Months' || t.month === month) && cats.hasOwnProperty(t.category))
    .forEach(t => { cats[t.category] += Number(t.amount); });
  return cats;
}

function getEarningByCategory() {
  const cats = { Investment: 0, Salary: 0, Freelance: 0, Others: 0 };
  state.transactions
    .filter(t => t.type === 'income' && t.month === 'April')
    .forEach(t => {
      const key = cats.hasOwnProperty(t.category) ? t.category : 'Others';
      cats[key] += Number(t.amount);
    });
  return cats;
}

function destroyAllCharts() {
  Object.values(chartInstances).forEach(ch => {
    if (ch && typeof ch.destroy === 'function') ch.destroy();
  });
  chartInstances = {};
}

function animateCountUp(el, targetUsd, duration = 650) {
  if (!el) return;
  const startTime = performance.now();
  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = formatMoney(targetUsd * eased);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = formatMoney(targetUsd);
  }
  requestAnimationFrame(step);
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function imgFallback(letter = 'H') {
  return `this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 80 80%22><rect width=%2280%22 height=%2280%22 fill=%22%23EEF2FF%22/><text x=%2250%25%22 y=%2254%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%234F46E5%22 font-family=%22sans-serif%22 font-weight=%22700%22 font-size=%2228%22>${letter}</text></svg>';`;
}

// =========================================================================
// 4. TOASTS, CLIPBOARD, NOTIFICATIONS & NAVIGATION
// =========================================================================
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const colors = {
    success: 'bg-slate-900 text-white border-emerald-500/40',
    info: 'bg-indigo-600 text-white border-indigo-400/40',
    warning: 'bg-amber-500 text-white border-amber-300/40',
    danger: 'bg-rose-600 text-white border-rose-400/40',
  };
  const icons = {
    success: 'check-circle-2',
    info: 'info',
    warning: 'alert-triangle',
    danger: 'trash-2',
  };
  const toast = document.createElement('div');
  toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-xl text-xs font-semibold ${colors[type] || colors.success} animate-stagger`;
  toast.innerHTML = `<i data-lucide="${icons[type] || 'info'}" class="w-4 h-4 shrink-0"></i><span class="leading-snug">${escapeHtml(message)}</span>`;
  container.appendChild(toast);
  lucide.createIcons({ nodes: [toast] });
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3000);
}

function copyText(text, label = 'Copied to clipboard') {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(label, 'info');
  } catch (e) {
    showToast('Copy failed', 'danger');
  }
  document.body.removeChild(ta);
}

function toggleMobileDrawer(open) {
  const el = document.getElementById('mobile-drawer');
  el.classList.toggle('hidden', !open);
}

function toggleNotifications() {
  const dd = document.getElementById('notif-dropdown');
  dd.classList.toggle('hidden');
  renderNotifications();
}

function renderNotifications() {
  const list = document.getElementById('notif-list');
  const countEl = document.getElementById('notif-count');
  const innerBadge = document.getElementById('notif-badge-inner');
  const dot = document.getElementById('notif-dot');

  countEl.textContent = state.unreadNotifCount;
  innerBadge.textContent = `${state.unreadNotifCount} new`;
  dot.classList.toggle('hidden', state.unreadNotifCount === 0);

  if (!list) return;
  list.innerHTML = state.notifications.map(n => `
    <div class="px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-3 ${n.read ? 'opacity-65' : ''}">
      <span class="w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.read ? 'bg-slate-300' : 'bg-indigo-600'}"></span>
      <div class="min-w-0 flex-1">
        <p class="text-xs font-semibold text-slate-900">${escapeHtml(n.title)}</p>
        <p class="text-[11px] text-slate-500 mt-0.5">${escapeHtml(n.desc)}</p>
        <p class="text-[10px] text-slate-400 mt-1">${escapeHtml(n.time)}</p>
      </div>
    </div>
  `).join('');
}

function markAllNotificationsRead() {
  state.notifications.forEach(n => n.read = true);
  state.unreadNotifCount = 0;
  saveState();
  renderNotifications();
  showToast('All notifications marked as read', 'info');
}

function navigateTo(page) {
  state.activePage = page;
  saveState();
  updateNavPills();
  renderCurrentPage();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateNavPills() {
  document.querySelectorAll('.nav-pill').forEach(btn => {
    const active = btn.dataset.nav === state.activePage;
    btn.className = active
      ? 'nav-pill px-3.5 lg:px-5 py-1.5 lg:py-2 rounded-full text-xs lg:text-sm font-semibold bg-[#4F46E5] text-white shadow-sm transition-all duration-200 shrink-0'
      : 'nav-pill px-3.5 lg:px-5 py-1.5 lg:py-2 rounded-full text-xs lg:text-sm font-medium text-slate-500 hover:text-slate-900 hover:bg-white/80 transition-all duration-200 shrink-0';
  });
  document.querySelectorAll('[data-mobile-nav]').forEach(btn => {
    const active = btn.dataset.mobileNav === state.activePage;
    btn.className = active
      ? 'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold bg-indigo-600 text-white shadow-sm'
      : 'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100';
  });
}

function setCurrency(code) {
  if (!CURRENCIES[code]) return;
  state.currency = code;
  saveState();
  renderCurrentPage();
  showToast(`Currency switched to ${code}`, 'info');
}

// =========================================================================
// 5. PAGE RENDERER ROUTER
// =========================================================================
function renderCurrentPage() {
  destroyAllCharts();
  const container = document.getElementById('main-content');
  if (state.activePage === 'overview') renderOverviewPage(container);
  else if (state.activePage === 'wealth') renderWealthPage(container);
  else if (state.activePage === 'cards') renderCardsPage(container);
  else if (state.activePage === 'tools') renderToolsPage(container);
  lucide.createIcons();
  renderNotifications();
}

// =========================================================================
// 12. SHARED TABLE & UI UTILITIES
// =========================================================================
function updateTableFilter(key, field, value) {
  tableState[key][field] = value;
  tableState[key].page = 1;
  if (key === 'tx') renderTxTable();
  else if (key === 'wealth') renderWealthTable();
  else if (key === 'cards') renderCardsTable();
  else if (key === 'goals') renderGoalsTable();
}

function resetTableFilter(key) {
  tableState[key].search = '';
  if ('type' in tableState[key]) tableState[key].type = 'all';
  if ('category' in tableState[key]) tableState[key].category = 'all';
  if ('status' in tableState[key]) tableState[key].status = 'all';
  tableState[key].page = 1;
  renderCurrentPage();
}

function sortTable(key, col) {
  const st = tableState[key];
  if (st.sortBy === col) st.sortDir = st.sortDir === 'asc' ? 'desc' : 'asc';
  else { st.sortBy = col; st.sortDir = 'asc'; }
  if (key === 'tx') renderTxTable();
  else if (key === 'wealth') renderWealthTable();
}

function sortIcon(key, col) {
  const st = tableState[key];
  if (st.sortBy !== col) return '<span class="opacity-30">↕</span>';
  return st.sortDir === 'asc' ? '<span class="text-indigo-600">↑</span>' : '<span class="text-indigo-600">↓</span>';
}

function toggleSelectRow(key, id, checked) {
  if (checked) tableState[key].selected.add(id);
  else tableState[key].selected.delete(id);
  if (key === 'tx') renderTxTable();
  else if (key === 'wealth') renderWealthTable();
}

function toggleSelectAll(key, ids, checked) {
  ids.forEach(id => checked ? tableState[key].selected.add(id) : tableState[key].selected.delete(id));
  if (key === 'tx') renderTxTable();
  else if (key === 'wealth') renderWealthTable();
}

function changePage(key, p) {
  tableState[key].page = p;
  if (key === 'tx') renderTxTable();
  else if (key === 'wealth') renderWealthTable();
}

function changePerPage(key, n) {
  tableState[key].perPage = Number(n);
  tableState[key].page = 1;
  if (key === 'tx') renderTxTable();
  else if (key === 'wealth') renderWealthTable();
}

function renderPagination(key, start, count, total, page, totalPages, perPage) {
  return `
    <div class="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
      <div class="flex items-center gap-3">
        <span>Showing <strong class="text-slate-800">${start + 1}–${start + count}</strong> of <strong class="text-slate-800">${total}</strong></span>
        <select onchange="changePerPage('${key}', this.value)" class="px-2 py-1 rounded-lg border border-slate-200 text-xs">
          ${[5, 10, 20].map(n => `<option value="${n}" ${perPage === n ? 'selected' : ''}>${n} / page</option>`).join('')}
        </select>
      </div>
      <div class="flex items-center gap-1.5">
        <button onclick="changePage('${key}', ${Math.max(1, page - 1)})" ${page <= 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 font-semibold">Prev</button>
        <span class="px-2.5 py-1.5 font-semibold text-indigo-600">Page ${page} / ${totalPages}</span>
        <button onclick="changePage('${key}', ${Math.min(totalPages, page + 1)})" ${page >= totalPages ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 font-semibold">Next</button>
      </div>
    </div>
  `;
}

function statusBadgeClass(status) {
  if (status === 'Completed') return 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100';
  if (status === 'Pending') return 'bg-amber-50 text-amber-700 hover:bg-amber-100';
  return 'bg-rose-50 text-rose-600 hover:bg-rose-100';
}

function toggleEl(id) {
  document.getElementById(id)?.classList.toggle('hidden');
}

function exportData(format) {
  let content = '', mime = 'application/json', filename = 'heroes-finance-backup.json';
  if (format === 'csv') {
    const headers = ['ID', 'Title', 'Type', 'Category', 'Amount(USD)', 'Date', 'Status'];
    const rows = state.transactions.map(t => [t.id, `"${t.title}"`, t.type, t.category, t.amount, t.date, t.status].join(','));
    content = [headers.join(','), ...rows].join('\n');
    mime = 'text/csv';
    filename = 'heroes-transactions.csv';
  } else {
    content = JSON.stringify(state, null, 2);
  }
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
  showToast(`Exported ${filename}`, 'success');
}

function getFlagSVG(code) {
  if (code === 'USD') {
    return `<svg class="w-4 h-4 rounded-full shrink-0" viewBox="0 0 24 24"><rect width="24" height="24" fill="#B22234"/><path d="M0 3h24M0 7h24M0 11h24M0 15h24M0 19h24M0 23h24" stroke="#FFF" stroke-width="2"/><rect width="12" height="12" fill="#3C3B6E"/></svg>`;
  }
  if (code === 'IDR') {
    return `<svg class="w-4 h-4 rounded-full shrink-0 border border-slate-200" viewBox="0 0 24 24"><rect width="24" height="12" fill="#DC2626"/><rect y="12" width="24" height="12" fill="#FFFFFF"/></svg>`;
  }
  return `<svg class="w-4 h-4 rounded-full shrink-0" viewBox="0 0 24 24"><rect width="24" height="24" fill="#DC2626"/><path d="M0 4h24M0 8h24M0 12h24M0 16h24M0 20h24" stroke="#FFF" stroke-width="2"/><rect width="12" height="12" fill="#1E3A8A"/><circle cx="6" cy="6" r="2.5" fill="#FACC15"/></svg>`;
}

// =========================================================================
// 13. GLOBAL LISTENERS & INITIALIZATION
// =========================================================================
async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (err) {
    showToast('Mode layar penuh diblokir oleh browser atau iframe.', 'warning');
  }
}

function updateFullscreenIcon() {
  const btn = document.getElementById('fullscreen-btn');
  if (!btn) return;
  const isFs = Boolean(document.fullscreenElement);
  btn.title = isFs ? 'Keluar Layar Penuh' : 'Mode Layar Penuh';
  btn.innerHTML = `<i id="fullscreen-icon" data-lucide="${isFs ? 'minimize-2' : 'maximize-2'}" class="w-[17px] h-[17px]"></i>`;
  lucide.createIcons({ nodes: [btn] });
}

document.addEventListener('fullscreenchange', updateFullscreenIcon);

window.addEventListener('scroll', () => {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  const show = window.scrollY > 280;
  btn.classList.toggle('opacity-0', !show);
  btn.classList.toggle('pointer-events-none', !show);
  btn.classList.toggle('translate-y-3', !show);
});

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearchModal();
  }
  if (e.key === 'Escape') {
    closeModal();
    closeDrawer();
    document.getElementById('notif-dropdown')?.classList.add('hidden');
  }
});

document.addEventListener('click', (e) => {
  const dd = document.getElementById('notif-dropdown');
  const btn = document.getElementById('notif-btn');
  if (dd && !dd.classList.contains('hidden') && !dd.contains(e.target) && !btn.contains(e.target)) {
    dd.classList.add('hidden');
  }
  const sDd = document.getElementById('settings-dropdown');
  const sBtn = document.getElementById('settings-btn');
  if (sDd && !sDd.classList.contains('hidden') && !sDd.contains(e.target) && !sBtn.contains(e.target)) {
    sDd.classList.add('hidden');
  }
});

window.addEventListener('DOMContentLoaded', () => {
  updateNavPills();
  renderCurrentPage();
});
