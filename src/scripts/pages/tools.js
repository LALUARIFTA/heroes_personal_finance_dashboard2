function renderToolsPage(container) {
  const convertedVal = (calcState.convAmount / CURRENCIES[calcState.convFrom].rate) * CURRENCIES[calcState.convTo].rate;

  container.innerHTML = `
    <section class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-stagger delay-1">
      <div>
        <h2 class="text-xl font-bold text-slate-900">Financial Tools & Savings Goals</h2>
        <p class="text-xs text-slate-400">Live FX converter, compound growth simulator & goal tracker</p>
      </div>
      <button onclick="openGoalModal()" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-sm self-start sm:self-auto">
        <i data-lucide="plus" class="w-4 h-4"></i> New Savings Goal
      </button>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-stagger delay-1">
      <!-- LIVE FX CONVERTER -->
      <div class="lg:col-span-4 bento-card p-6 flex flex-col justify-between">
        <div>
          <h3 class="text-sm font-bold text-slate-900 mb-1">Instant FX Converter</h3>
          <p class="text-xs text-slate-400 mb-4">Real-time USD, IDR & MYR conversion</p>
          <div class="space-y-3 text-xs">
            <div>
              <label class="font-semibold text-slate-600">Amount</label>
              <input type="number" min="0" value="${calcState.convAmount}" oninput="calcState.convAmount=Number(this.value)||0; updateConverterUI();" class="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 font-bold tabular-nums focus:outline-none focus:border-indigo-500" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="font-semibold text-slate-600">From</label>
                <select onchange="calcState.convFrom=this.value; updateConverterUI();" class="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold">
                  ${Object.keys(CURRENCIES).map(c => `<option value="${c}" ${calcState.convFrom === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="font-semibold text-slate-600">To</label>
                <select onchange="calcState.convTo=this.value; updateConverterUI();" class="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold">
                  ${Object.keys(CURRENCIES).map(c => `<option value="${c}" ${calcState.convTo === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-5 p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
          <p class="text-[11px] font-medium text-indigo-600">Converted Result</p>
          <p id="conv-result-val" class="text-2xl font-bold text-indigo-950 tabular-nums mt-1">
            ${CURRENCIES[calcState.convTo].symbol}${convertedVal.toLocaleString(CURRENCIES[calcState.convTo].locale, { maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <!-- COMPOUND GROWTH CALCULATOR + LIVE CHART -->
      <div class="lg:col-span-8 bento-card p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Compound Growth Projector</h3>
            <p class="text-xs text-slate-400">Drag sliders to simulate future portfolio value</p>
          </div>
          <div class="text-right">
            <span class="text-[11px] text-slate-400 block">Projected Value</span>
            <span id="calc-final-val" class="text-lg font-bold text-indigo-600 tabular-nums"></span>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4 text-xs">
          <div>
            <div class="flex justify-between mb-1"><span class="text-slate-500">Initial</span><strong id="lbl-init">${formatMoney(calcState.initialDeposit)}</strong></div>
            <input type="range" min="1000" max="100000" step="1000" value="${calcState.initialDeposit}" oninput="calcState.initialDeposit=+this.value; updateCompoundChart();" class="w-full" />
          </div>
          <div>
            <div class="flex justify-between mb-1"><span class="text-slate-500">Monthly</span><strong id="lbl-mo">${formatMoney(calcState.monthlyContrib)}</strong></div>
            <input type="range" min="100" max="5000" step="100" value="${calcState.monthlyContrib}" oninput="calcState.monthlyContrib=+this.value; updateCompoundChart();" class="w-full" />
          </div>
          <div>
            <div class="flex justify-between mb-1"><span class="text-slate-500">Return %</span><strong id="lbl-ret">${calcState.annualReturn}%</strong></div>
            <input type="range" min="2" max="20" step="0.5" value="${calcState.annualReturn}" oninput="calcState.annualReturn=+this.value; updateCompoundChart();" class="w-full" />
          </div>
          <div>
            <div class="flex justify-between mb-1"><span class="text-slate-500">Years</span><strong id="lbl-yrs">${calcState.years}y</strong></div>
            <input type="range" min="3" max="30" step="1" value="${calcState.years}" oninput="calcState.years=+this.value; updateCompoundChart();" class="w-full" />
          </div>
        </div>

        <div class="h-48 w-full"><canvas id="compoundChart"></canvas></div>
      </div>
    </section>

    <!-- SAVINGS GOALS & RECURRING BILLS CRUD TABLE -->
    <section class="bento-card p-6 animate-stagger delay-2">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h3 class="text-base font-bold text-slate-900">Savings Goals & Recurring Bills</h3>
        <input type="text" value="${escapeHtml(tableState.goals.search)}" oninput="updateTableFilter('goals', 'search', this.value)" placeholder="Search goals..." class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500" />
      </div>
      <div id="goals-table-wrapper"></div>
    </section>
  `;

  updateCompoundChart();
  renderGoalsTable();
}

function updateConverterUI() {
  const el = document.getElementById('conv-result-val');
  if (!el) return;
  const convertedVal = (calcState.convAmount / CURRENCIES[calcState.convFrom].rate) * CURRENCIES[calcState.convTo].rate;
  const target = CURRENCIES[calcState.convTo];
  el.textContent = `${target.symbol}${convertedVal.toLocaleString(target.locale, { maximumFractionDigits: 2 })}`;
}

function updateCompoundChart() {
  const labels = [], balances = [], contributed = [];
  let bal = calcState.initialDeposit;
  let contrib = calcState.initialDeposit;
  const r = calcState.annualReturn / 100;

  for (let y = 0; y <= calcState.years; y++) {
    labels.push(`Yr ${y}`);
    balances.push(Math.round(bal));
    contributed.push(Math.round(contrib));
    bal = (bal + calcState.monthlyContrib * 12) * (1 + r);
    contrib += calcState.monthlyContrib * 12;
  }

  const finalEl = document.getElementById('calc-final-val');
  if (finalEl) finalEl.textContent = formatMoney(balances[balances.length - 1]);
  if (document.getElementById('lbl-init')) document.getElementById('lbl-init').textContent = formatMoney(calcState.initialDeposit, true);
  if (document.getElementById('lbl-mo')) document.getElementById('lbl-mo').textContent = formatMoney(calcState.monthlyContrib, true);
  if (document.getElementById('lbl-ret')) document.getElementById('lbl-ret').textContent = `${calcState.annualReturn}%`;
  if (document.getElementById('lbl-yrs')) document.getElementById('lbl-yrs').textContent = `${calcState.years}y`;

  const ctx = document.getElementById('compoundChart');
  if (!ctx) return;
  if (chartInstances.compound) chartInstances.compound.destroy();

  chartInstances.compound = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Projected Balance', data: balances, borderColor: '#4F46E5', backgroundColor: 'rgba(79,70,229,0.14)', fill: true, tension: 0.35, borderWidth: 2.5 },
        { label: 'Total Contributed', data: contributed, borderColor: '#F59E0B', borderDash: [5, 5], fill: false, tension: 0.35, borderWidth: 2 }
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
        x: { grid: { display: false } },
        y: { grid: { color: '#F1F5F9' }, ticks: { callback: v => formatMoney(v, true) } }
      }
    }
  });
}

function renderGoalsTable() {
  const wrap = document.getElementById('goals-table-wrapper');
  if (!wrap) return;
  const q = tableState.goals.search.toLowerCase();
  const rows = state.goals.filter(g => !q || g.title.toLowerCase().includes(q) || g.category.toLowerCase().includes(q));

  wrap.innerHTML = `
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse min-w-[680px] text-xs">
        <thead>
          <tr class="border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase">
            <th class="py-3 px-3">Goal / Bill</th>
            <th class="py-3 px-3">Progress</th>
            <th class="py-3 px-3 text-right">Saved / Target</th>
            <th class="py-3 px-3">Due Date</th>
            <th class="py-3 px-3">Status</th>
            <th class="py-3 px-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          ${rows.map(g => {
            const pct = Math.min(100, Math.round((g.saved / (g.target || 1)) * 100));
            return `
              <tr class="hover:bg-slate-50/80">
                <td class="py-3 px-3">
                  <div class="flex items-center gap-3">
                    <img src="${g.image}" alt="${escapeHtml(g.title)}" onerror="${imgFallback(g.title[0])}" class="w-10 h-10 rounded-xl object-cover border border-slate-200" />
                    <div>
                      <p class="font-semibold text-slate-900">${escapeHtml(g.title)}</p>
                      <p class="text-[11px] text-slate-400">${escapeHtml(g.category)}</p>
                    </div>
                  </div>
                </td>
                <td class="py-3 px-3 w-44">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div class="h-full bg-[#4F46E5] rounded-full" style="width:${pct}%"></div>
                    </div>
                    <span class="font-bold text-slate-700 tabular-nums">${pct}%</span>
                  </div>
                </td>
                <td class="py-3 px-3 text-right tabular-nums font-semibold">${formatMoney(g.saved)} <span class="text-slate-400 font-normal">/ ${formatMoney(g.target)}</span></td>
                <td class="py-3 px-3 text-slate-500 tabular-nums">${g.dueDate}</td>
                <td class="py-3 px-3"><span class="px-2.5 py-1 rounded-full text-[11px] font-semibold ${g.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : g.status === 'Pending' ? 'bg-amber-50 text-amber-700' : 'bg-indigo-50 text-indigo-700'}">${g.status}</span></td>
                <td class="py-3 px-3 text-right">
                  <button onclick="openGoalModal('${g.id}')" class="p-1.5 text-slate-400 hover:text-amber-600"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                  <button onclick="confirmDeleteItem('goals', '${g.id}', '${escapeHtml(g.title)}')" class="p-1.5 text-slate-400 hover:text-rose-600"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
  lucide.createIcons({ nodes: [wrap] });
}
