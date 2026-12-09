function renderCardsPage(container) {
  const cardThemes = {
    indigo: 'from-[#4F46E5] via-[#4338CA] to-[#1E1B4B] text-white',
    obsidian: 'from-slate-900 via-slate-800 to-slate-950 text-white',
    slate: 'from-slate-700 via-slate-600 to-slate-800 text-white',
    amber: 'from-amber-500 via-amber-600 to-orange-700 text-white'
  };

  container.innerHTML = `
    <section class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-stagger delay-1">
      <div>
        <h2 class="text-xl font-bold text-slate-900">Your Heroes Cards</h2>
        <p class="text-xs text-slate-400">Manage physical metal cards, virtual cards, spending limits & security</p>
      </div>
      <button onclick="openCardModal()" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-sm self-start sm:self-auto">
        <i data-lucide="plus" class="w-4 h-4"></i> Issue New Card
      </button>
    </section>

    <section class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 animate-stagger delay-2">
      ${state.cards.map(c => {
        const pct = Math.min(100, Math.round((c.used / (c.limit || 1)) * 100));
        const frozen = c.status === 'Frozen';
        return `
          <div class="flex flex-col gap-3">
            <div class="credit-card-3d rounded-[24px] p-5 bg-gradient-to-br ${cardThemes[c.theme] || cardThemes.indigo} relative overflow-hidden shadow-lg ${frozen ? 'opacity-65 grayscale-[40%]' : ''}">
              <div class="flex items-center justify-between mb-6">
                <span class="text-xs font-bold tracking-wide opacity-90">${escapeHtml(c.name)}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${frozen ? 'bg-rose-500/90 text-white' : 'bg-white/20 text-white'}">${c.status}</span>
              </div>
              <p class="font-mono text-sm tracking-widest mb-5">${c.showDetails ? c.fullNumber : '•••• •••• •••• ' + c.last4}</p>
              <div class="flex items-end justify-between text-[11px]">
                <div>
                  <p class="opacity-65 text-[10px]">CARD HOLDER</p>
                  <p class="font-semibold">${escapeHtml(c.holder)}</p>
                </div>
                <div>
                  <p class="opacity-65 text-[10px]">EXP / CVV</p>
                  <p class="font-mono font-semibold">${c.expiry} &bull; ${c.showDetails ? c.cvv : '•••'}</p>
                </div>
              </div>
            </div>
            <div class="bento-card p-4 space-y-3">
              <div>
                <div class="flex justify-between text-[11px] mb-1">
                  <span class="text-slate-500">Monthly Spend</span>
                  <span class="font-bold text-slate-800 tabular-nums">${formatMoney(c.used)} / ${formatMoney(c.limit)}</span>
                </div>
                <div class="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full ${pct > 80 ? 'bg-amber-500' : 'bg-[#4F46E5]'} rounded-full" style="width:${pct}%"></div>
                </div>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <button onclick="toggleCardDetails('${c.id}')" class="flex-1 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 font-semibold">${c.showDetails ? 'Hide' : 'Reveal'}</button>
                <button onclick="toggleCardFreeze('${c.id}')" class="flex-1 py-1.5 rounded-xl ${frozen ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'} font-semibold">${frozen ? 'Unfreeze' : 'Freeze'}</button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-stagger delay-3">
      <div class="lg:col-span-5 bento-card p-6">
        <h3 class="text-base font-bold text-slate-900 mb-1">Monthly Spend by Card</h3>
        <p class="text-xs text-slate-400 mb-4">Used balance vs card limit comparison</p>
        <div class="h-60 w-full"><canvas id="cardsSpendChart"></canvas></div>
      </div>
      <div class="lg:col-span-7 bento-card p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h3 class="text-base font-bold text-slate-900">Card Management Ledger</h3>
          <input type="text" value="${escapeHtml(tableState.cards.search)}" oninput="updateTableFilter('cards', 'search', this.value)" placeholder="Filter cards..." class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500" />
        </div>
        <div id="cards-table-wrapper"></div>
      </div>
    </section>
  `;

  renderCardsChart();
  renderCardsTable();
}

function renderCardsChart() {
  const ctx = document.getElementById('cardsSpendChart');
  if (!ctx) return;
  chartInstances.cardsSpend = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: state.cards.map(c => c.name.split(' ').slice(0, 2).join(' ')),
      datasets: [
        { label: 'Used', data: state.cards.map(c => c.used), backgroundColor: '#4F46E5', borderRadius: 8 },
        { label: 'Remaining Limit', data: state.cards.map(c => Math.max(0, c.limit - c.used)), backgroundColor: '#E0E7FF', borderRadius: 8 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 8, font: { size: 11 } } },
        tooltip: { backgroundColor: '#1E1B4B', cornerRadius: 10, callbacks: { label: c => ` ${c.dataset.label}: ${formatMoney(c.raw)}` } }
      },
      scales: {
        x: { stacked: true, grid: { display: false } },
        y: { stacked: true, grid: { color: '#F1F5F9' }, ticks: { callback: v => formatMoney(v, true) } }
      }
    }
  });
}

function renderCardsTable() {
  const wrap = document.getElementById('cards-table-wrapper');
  if (!wrap) return;
  const q = tableState.cards.search.trim().toLowerCase();
  const rows = state.cards.filter(c => !q || c.name.toLowerCase().includes(q) || c.network.toLowerCase().includes(q));

  wrap.innerHTML = `
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse min-w-[540px] text-xs">
        <thead>
          <tr class="border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase">
            <th class="py-3 px-3">Card</th>
            <th class="py-3 px-3">Network</th>
            <th class="py-3 px-3 text-right">Used / Limit</th>
            <th class="py-3 px-3">Status</th>
            <th class="py-3 px-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          ${rows.map(c => `
            <tr class="hover:bg-slate-50/80">
              <td class="py-3 px-3"><p class="font-semibold text-slate-900">${escapeHtml(c.name)}</p><p class="text-[11px] text-slate-400 font-mono">•••• ${c.last4}</p></td>
              <td class="py-3 px-3 text-slate-600">${escapeHtml(c.network)}</td>
              <td class="py-3 px-3 text-right tabular-nums font-semibold">${formatMoney(c.used)} <span class="text-slate-400 font-normal">/ ${formatMoney(c.limit)}</span></td>
              <td class="py-3 px-3">
                <button onclick="toggleCardFreeze('${c.id}')" class="px-2.5 py-1 rounded-full text-[11px] font-semibold ${c.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}">${c.status}</button>
              </td>
              <td class="py-3 px-3 text-right">
                <button onclick="openCardModal('${c.id}')" class="p-1.5 text-slate-400 hover:text-amber-600"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                <button onclick="confirmDeleteItem('cards', '${c.id}', '${escapeHtml(c.name)}')" class="p-1.5 text-slate-400 hover:text-rose-600"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
  lucide.createIcons({ nodes: [wrap] });
}
