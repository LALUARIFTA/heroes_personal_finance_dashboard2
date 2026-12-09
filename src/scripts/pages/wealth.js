function renderWealthPage(container) {
  const totalVal = state.holdings.reduce((a, h) => a + h.units * h.currentPrice, 0);
  const totalCost = state.holdings.reduce((a, h) => a + h.units * h.avgPrice, 0);
  const totalGain = totalVal - totalCost;
  const gainPct = totalCost > 0 ? ((totalGain / totalCost) * 100).toFixed(1) : '0.0';

  container.innerHTML = `
    <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-stagger delay-1">
      <div class="bento-card p-5">
        <p class="text-xs font-medium text-slate-400">Total Portfolio Value</p>
        <p class="text-2xl font-bold text-slate-900 tabular-nums mt-1">${formatMoney(totalVal)}</p>
        <span class="inline-block mt-2 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">+${gainPct}% all time</span>
      </div>
      <div class="bento-card p-5">
        <p class="text-xs font-medium text-slate-400">Unrealized Gain</p>
        <p class="text-2xl font-bold text-emerald-600 tabular-nums mt-1">+${formatMoney(totalGain)}</p>
        <p class="text-[11px] text-slate-400 mt-2">Cost basis ${formatMoney(totalCost)}</p>
      </div>
      <div class="bento-card p-5">
        <p class="text-xs font-medium text-slate-400">Annual Dividend Yield</p>
        <p class="text-2xl font-bold text-indigo-600 tabular-nums mt-1">3.42%</p>
        <p class="text-[11px] text-slate-400 mt-2">Est. ${formatMoney(totalVal * 0.0342)} / year</p>
      </div>
      <div class="bento-card p-5">
        <p class="text-xs font-medium text-slate-400">Active Holdings</p>
        <p class="text-2xl font-bold text-slate-900 tabular-nums mt-1">${state.holdings.length} Assets</p>
        <button onclick="openHoldingModal()" class="mt-2 text-xs font-semibold text-indigo-600 hover:underline">+ Add New Asset</button>
      </div>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-stagger delay-2">
      <div class="lg:col-span-8 bento-card p-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-base font-bold text-slate-900">Portfolio Growth</h3>
            <p class="text-xs text-slate-400">Net asset value progression</p>
          </div>
          <div class="inline-flex bg-slate-100 p-1 rounded-full gap-1">
            ${['1M', '6M', '1Y'].map(r => `
              <button onclick="state.wealthRange='${r}'; saveState(); renderCurrentPage();" class="px-3 py-1 rounded-full text-xs font-semibold ${state.wealthRange === r ? 'bg-[#4F46E5] text-white' : 'text-slate-500'}">${r}</button>
            `).join('')}
          </div>
        </div>
        <div class="h-64 w-full"><canvas id="wealthGrowthChart"></canvas></div>
      </div>

      <div class="lg:col-span-4 bento-card p-6 flex flex-col justify-between">
        <div>
          <h3 class="text-base font-bold text-slate-900 mb-1">Asset Allocation</h3>
          <p class="text-xs text-slate-400 mb-4">Click a slice to filter holdings</p>
        </div>
        <div class="h-56 w-full"><canvas id="wealthAllocChart"></canvas></div>
      </div>
    </section>

    <section class="bento-card p-6 animate-stagger delay-3">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <h3 class="text-base font-bold text-slate-900">Portfolio Holdings</h3>
        <div class="flex flex-wrap items-center gap-2">
          <input type="text" value="${escapeHtml(tableState.wealth.search)}" oninput="updateTableFilter('wealth', 'search', this.value)" placeholder="Search ticker or asset..." class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500" />
          <select onchange="updateTableFilter('wealth', 'category', this.value)" class="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
            <option value="all" ${tableState.wealth.category === 'all' ? 'selected' : ''}>All Classes</option>
            ${['Stocks', 'ETF', 'Crypto', 'Real Estate', 'Bonds'].map(c => `<option value="${c}" ${tableState.wealth.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <button onclick="openHoldingModal()" class="px-4 py-2 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold">+ Add Holding</button>
        </div>
      </div>
      <div id="wealth-table-wrapper"></div>
    </section>
  `;

  renderWealthCharts(totalVal);
  renderWealthTable();
}

function renderWealthCharts(totalVal) {
  const gCtx = document.getElementById('wealthGrowthChart');
  if (gCtx) {
    const series = {
      '1M': { labels: ['W1', 'W2', 'W3', 'W4'], data: [totalVal * 0.92, totalVal * 0.95, totalVal * 0.97, totalVal] },
      '6M': { labels: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'], data: [totalVal * 0.78, totalVal * 0.83, totalVal * 0.86, totalVal * 0.91, totalVal * 0.96, totalVal] },
      '1Y': { labels: ['Q2 25', 'Q3 25', 'Q4 25', 'Q1 26', 'Now'], data: [totalVal * 0.68, totalVal * 0.76, totalVal * 0.84, totalVal * 0.93, totalVal] }
    }[state.wealthRange || '1Y'];

    chartInstances.wealthGrowth = new Chart(gCtx, {
      type: 'line',
      data: {
        labels: series.labels,
        datasets: [{
          label: 'Portfolio Value',
          data: series.data.map(v => Math.round(v)),
          borderColor: '#4F46E5',
          backgroundColor: 'rgba(79,70,229,0.14)',
          fill: true,
          tension: 0.4,
          borderWidth: 2.5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: '#1E1B4B', cornerRadius: 10, callbacks: { label: c => ` Value: ${formatMoney(c.raw)}` } }
        },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { color: '#F1F5F9' }, ticks: { callback: v => formatMoney(v, true) } }
        }
      }
    });
  }

  const aCtx = document.getElementById('wealthAllocChart');
  if (aCtx) {
    const byCat = {};
    state.holdings.forEach(h => { byCat[h.category] = (byCat[h.category] || 0) + h.units * h.currentPrice; });
    const labels = Object.keys(byCat);
    const vals = Object.values(byCat);
    const palette = ['#4F46E5', '#F59E0B', '#0EA5E9', '#8B5CF6', '#10B981'];

    chartInstances.wealthAlloc = new Chart(aCtx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{ data: vals, backgroundColor: palette, borderColor: '#FFF', borderWidth: 3, borderRadius: 8 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        onClick: (_, el) => {
          if (el.length > 0) {
            const cat = labels[el[0].index];
            updateTableFilter('wealth', 'category', tableState.wealth.category === cat ? 'all' : cat);
          }
        },
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, font: { size: 11 } } },
          tooltip: { backgroundColor: '#1E1B4B', cornerRadius: 10, callbacks: { label: c => ` ${c.label}: ${formatMoney(c.raw)}` } }
        }
      }
    });
  }
}

function renderWealthTable() {
  const wrap = document.getElementById('wealth-table-wrapper');
  if (!wrap) return;
  const st = tableState.wealth;
  const q = st.search.trim().toLowerCase();

  let rows = state.holdings.filter(h => {
    if (q && !h.name.toLowerCase().includes(q) && !h.ticker.toLowerCase().includes(q)) return false;
    if (st.category !== 'all' && h.category !== st.category) return false;
    return true;
  });

  rows.sort((a, b) => {
    const dir = st.sortDir === 'asc' ? 1 : -1;
    if (st.sortBy === 'name') return a.name.localeCompare(b.name) * dir;
    if (st.sortBy === 'value') return ((a.units * a.currentPrice) - (b.units * b.currentPrice)) * dir;
    return (a.change24h - b.change24h) * dir;
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / st.perPage));
  st.page = Math.min(st.page, totalPages);
  const start = (st.page - 1) * st.perPage;
  const pageRows = rows.slice(start, start + st.perPage);
  const pageIds = pageRows.map(r => r.id);

  if (total === 0) {
    wrap.innerHTML = `<div class="py-10 text-center text-xs text-slate-400">No holdings match your filter. <button onclick="resetTableFilter('wealth')" class="text-indigo-600 font-semibold ml-1">Reset</button></div>`;
    return;
  }

  wrap.innerHTML = `
    ${st.selected.size > 0 ? `
      <div class="mb-3 px-4 py-2 rounded-2xl bg-indigo-50 flex items-center justify-between text-xs">
        <span class="font-semibold text-indigo-900">${st.selected.size} holding(s) selected</span>
        <button onclick="bulkDeleteItems('holdings', 'wealth')" class="px-3 py-1 rounded-full bg-rose-600 text-white font-semibold">Delete Selected</button>
      </div>
    ` : ''}
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse min-w-[720px] text-xs">
        <thead>
          <tr class="border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase">
            <th class="py-3 px-3 w-8"><input type="checkbox" ${pageIds.every(id => st.selected.has(id)) ? 'checked' : ''} onchange="toggleSelectAll('wealth', ${JSON.stringify(pageIds).replace(/"/g, '&quot;')}, this.checked)" class="accent-indigo-600" /></th>
            <th onclick="sortTable('wealth', 'name')" class="py-3 px-3 cursor-pointer">Asset ${sortIcon('wealth', 'name')}</th>
            <th class="py-3 px-3">Class</th>
            <th class="py-3 px-3 text-right">Units</th>
            <th class="py-3 px-3 text-right">Price</th>
            <th onclick="sortTable('wealth', 'value')" class="py-3 px-3 text-right cursor-pointer">Market Value ${sortIcon('wealth', 'value')}</th>
            <th class="py-3 px-3 text-right">24h</th>
            <th class="py-3 px-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          ${pageRows.map(h => {
            const val = h.units * h.currentPrice;
            return `
              <tr class="hover:bg-slate-50/80">
                <td class="py-3 px-3"><input type="checkbox" ${st.selected.has(h.id) ? 'checked' : ''} onchange="toggleSelectRow('wealth', '${h.id}', this.checked)" class="accent-indigo-600" /></td>
                <td class="py-3 px-3">
                  <div class="flex items-center gap-3">
                    <img src="${h.image}" onerror="${imgFallback(h.ticker[0])}" class="w-9 h-9 rounded-xl object-cover border border-slate-200" />
                    <div><p class="font-semibold text-slate-900">${escapeHtml(h.name)}</p><p class="text-[11px] text-slate-400 font-mono">${escapeHtml(h.ticker)}</p></div>
                  </div>
                </td>
                <td class="py-3 px-3"><span class="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-medium">${escapeHtml(h.category)}</span></td>
                <td class="py-3 px-3 text-right tabular-nums">${h.units}</td>
                <td class="py-3 px-3 text-right tabular-nums">${formatMoney(h.currentPrice)}</td>
                <td class="py-3 px-3 text-right font-bold tabular-nums text-slate-900">${formatMoney(val)}</td>
                <td class="py-3 px-3 text-right font-semibold tabular-nums ${h.change24h >= 0 ? 'text-emerald-600' : 'text-rose-500'}">${h.change24h >= 0 ? '+' : ''}${h.change24h}%</td>
                <td class="py-3 px-3 text-right">
                  <button onclick="openHoldingModal('${h.id}')" class="p-1.5 text-slate-400 hover:text-amber-600"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                  <button onclick="confirmDeleteItem('holdings', '${h.id}', '${escapeHtml(h.name)}')" class="p-1.5 text-slate-400 hover:text-rose-600"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
    ${renderPagination('wealth', start, pageRows.length, total, st.page, totalPages, st.perPage)}
  `;
  lucide.createIcons({ nodes: [wrap] });
}
