function renderOverviewPage(container) {
  const activeBalance = getActiveBalanceUSD();
  const spendingCats = getSpendingByMonth(state.spendingMonth);
  const totalSpending = Object.entries(spendingCats)
    .filter(([k]) => !hiddenSpendingCats.has(k))
    .reduce((a, [, v]) => a + v, 0);

  const earningCats = getEarningByCategory();
  const totalEarning = Object.values(earningCats).reduce((a, b) => a + b, 0);
  const targetPct = Math.min(100, Math.round((totalEarning / (state.earningTarget || 1)) * 100));
  const salaryPct = totalEarning > 0 ? Math.round((earningCats.Salary / totalEarning) * 100) : 0;

  const recentTxs = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  container.innerHTML = `
    <!-- ROW 1: 2 ASYMMETRIC BENTO CARDS (7 / 5 SPLIT) -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- LEFT: ACTIVE BALANCE CARD -->
      <div class="lg:col-span-7 bento-card p-6 sm:p-7 flex flex-col justify-between relative animate-stagger delay-1">
        <!-- Top Row: Currency Switcher + Account Number -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="bg-slate-100/90 rounded-full p-1 inline-flex items-center gap-1">
            ${['USD', 'IDR', 'MYR'].map(code => {
              const active = state.currency === code;
              return `
                <button onclick="setCurrency('${code}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}">
                  ${getFlagSVG(code)}
                  <span>${code}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="text-right">
            <p class="text-[11px] font-medium text-slate-400">Demo Account</p>
            <div class="flex items-center justify-end gap-1.5 mt-0.5">
              <span class="text-sm font-semibold text-slate-800 tabular-nums tracking-tight">${DEMO_ACCOUNT_NUMBER}</span>
              <button onclick="copyText('${DEMO_ACCOUNT_NUMBER}', 'Account number copied!')" class="text-slate-400 hover:text-indigo-600 transition-colors p-0.5" title="Copy account number">
                <i data-lucide="copy" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Middle: Active Balance Figure -->
        <div class="my-7 sm:my-8">
          <p class="text-xs font-medium text-slate-400 mb-1.5">Active Balance</p>
          <div class="flex items-center gap-3 flex-wrap">
            <h2 id="overview-balance-val" class="text-3xl sm:text-[42px] font-bold text-slate-900 tracking-tight tabular-nums leading-none">
              ${state.privacy.balance ? '•••••••' : formatMoney(activeBalance)}
            </h2>
            <button onclick="togglePrivacy('balance')" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 flex items-center justify-center transition-colors" title="Toggle balance visibility">
              <i data-lucide="${state.privacy.balance ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>
            </button>
          </div>
        </div>

        <!-- Bottom Row: Transfer, Request, More & Floating Action Button -->
        <div class="flex items-center justify-between gap-3 flex-wrap">
          <div class="flex items-center gap-2.5 flex-wrap">
            <button onclick="openQuickTransferModal('expense')" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E1B4B] hover:bg-indigo-900 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all active:scale-[0.98]">
              <i data-lucide="arrow-up-circle" class="w-4 h-4 text-amber-400"></i>
              <span>Transfer Balance</span>
            </button>
            <button onclick="openQuickTransferModal('income')" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 text-slate-800 text-xs sm:text-sm font-semibold transition-all active:scale-[0.98]">
              <i data-lucide="arrow-down-circle" class="w-4 h-4 text-indigo-600"></i>
              <span>Request Balance</span>
            </button>
            <!-- More Dropdown -->
            <div class="relative">
              <button onclick="toggleEl('balance-more-menu')" class="w-10 h-10 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center transition-colors" title="More actions">
                <i data-lucide="more-horizontal" class="w-5 h-5"></i>
              </button>
              <div id="balance-more-menu" class="hidden absolute left-0 bottom-12 w-48 bg-white rounded-2xl border border-slate-200 shadow-xl py-1.5 z-30">
                <button onclick="toggleEl('balance-more-menu'); openTransactionModal();" class="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2">
                  <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i> Quick Add Transaction
                </button>
                <button onclick="toggleEl('balance-more-menu'); exportData('csv');" class="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2">
                  <i data-lucide="download" class="w-3.5 h-3.5"></i> Export Ledger (CSV)
                </button>
                <button onclick="toggleEl('balance-more-menu'); exportData('json');" class="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2">
                  <i data-lucide="file-json" class="w-3.5 h-3.5"></i> Export Backup (JSON)
                </button>
                <div class="my-1 border-t border-slate-100"></div>
                <button onclick="toggleEl('balance-more-menu'); confirmResetDefault();" class="w-full px-4 py-2 text-left text-xs font-medium text-amber-600 hover:bg-amber-50 flex items-center gap-2">
                  <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Reset Default Data
                </button>
              </div>
            </div>
          </div>

          <!-- Right Corner Royal Indigo Circular FAB -->
          <button onclick="openTransactionModal()" class="w-14 h-14 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-fab flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:scale-95 shrink-0" title="New Transaction">
            <i data-lucide="arrow-up-right" class="w-6 h-6"></i>
          </button>
        </div>
      </div>

      <!-- RIGHT: YOUR REWARDS CARD (ROYAL INDIGO GRADIENT) -->
      <div class="lg:col-span-5 rounded-[24px] p-6 sm:p-7 bg-gradient-to-br from-[#4F46E5] via-[#554CEB] to-[#6366F1] text-white relative overflow-hidden shadow-card flex flex-col justify-between animate-stagger delay-2">
        <!-- Translucent 4-Point Star Watermark -->
        <svg class="absolute -right-8 top-4 w-56 h-56 text-white/10 pointer-events-none select-none" viewBox="0 0 200 200" fill="currentColor">
          <path d="M100 0C105 58 142 95 200 100C142 105 105 142 100 200C95 142 58 105 0 100C58 95 95 58 100 0Z"/>
        </svg>

        <!-- Top Row: PRIORITY Badge + More Button -->
        <div class="flex items-center justify-between relative z-10">
          <button onclick="openPriorityModal()" class="inline-flex items-center gap-2 pl-4 pr-1.5 py-1.5 rounded-full bg-[#1E1B4B] hover:bg-[#2A2566] text-white text-xs font-bold tracking-wider transition-all shadow-sm">
            <span>PRIORITY</span>
            <span class="w-6 h-6 rounded-full bg-[#F59E0B] text-[#1E1B4B] flex items-center justify-center">
              <i data-lucide="plus" class="w-3.5 h-3.5 stroke-[3]"></i>
            </span>
          </button>

          <div class="relative">
            <button onclick="toggleEl('rewards-more-menu')" class="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm flex items-center justify-center text-white transition-colors" title="Rewards Menu">
              <i data-lucide="more-horizontal" class="w-5 h-5"></i>
            </button>
            <div id="rewards-more-menu" class="hidden absolute right-0 mt-2 w-48 bg-white text-slate-700 rounded-2xl border border-slate-200 shadow-xl py-1.5 z-30">
              <button onclick="toggleEl('rewards-more-menu'); openRedeemModal();" class="w-full px-4 py-2 text-left text-xs font-medium hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2">
                <i data-lucide="gift" class="w-3.5 h-3.5"></i> Redeem Points
              </button>
              <button onclick="toggleEl('rewards-more-menu'); openPriorityModal();" class="w-full px-4 py-2 text-left text-xs font-medium hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2">
                <i data-lucide="crown" class="w-3.5 h-3.5 text-amber-500"></i> Priority Benefits
              </button>
              <button onclick="toggleEl('rewards-more-menu'); showToast('All 124 vouchers are active & ready to use', 'info');" class="w-full px-4 py-2 text-left text-xs font-medium hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2">
                <i data-lucide="ticket" class="w-3.5 h-3.5"></i> Manage Vouchers
              </button>
            </div>
          </div>
        </div>

        <!-- Middle: Your Rewards Amount & Badge -->
        <div class="my-6 relative z-10">
          <p class="text-xs font-medium text-indigo-100/90 mb-1.5">Your Rewards</p>
          <div class="flex items-center gap-3 flex-wrap">
            <h2 id="overview-rewards-val" class="text-3xl sm:text-[38px] font-bold tracking-tight tabular-nums leading-none">
              ${formatMoney(state.rewardsAmount)}
            </h2>
            <span class="px-3 py-1 rounded-full bg-white text-[#4F46E5] text-[11px] font-bold shadow-xs">
              +40% this month
            </span>
          </div>
        </div>

        <!-- Bottom: 2 Glassmorphic Sub-Cards (Heroes Points & Voucher) -->
        <div class="grid grid-cols-2 gap-3 relative z-10">
          <div class="rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 p-3.5 hover:bg-white/20 transition-colors">
            <div class="flex items-center justify-between text-[11px] text-indigo-100 mb-2">
              <span class="font-medium truncate">Heroes Points</span>
              <button onclick="togglePrivacy('points')" class="text-white/80 hover:text-white transition-colors" title="Toggle visibility">
                <i data-lucide="${state.privacy.points ? 'eye-off' : 'eye'}" class="w-3.5 h-3.5"></i>
              </button>
            </div>
            <div class="flex items-center gap-2">
              <i data-lucide="star" class="w-4 h-4 text-[#F59E0B] fill-[#F59E0B] shrink-0"></i>
              <span class="text-lg font-bold tabular-nums">${state.privacy.points ? '••••' : state.heroesPoints.toLocaleString()}</span>
            </div>
          </div>

          <div class="rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 p-3.5 hover:bg-white/20 transition-colors">
            <div class="flex items-center justify-between text-[11px] text-indigo-100 mb-2">
              <span class="font-medium truncate">Voucher</span>
              <button onclick="togglePrivacy('vouchers')" class="text-white/80 hover:text-white transition-colors" title="Toggle visibility">
                <i data-lucide="${state.privacy.vouchers ? 'eye-off' : 'eye'}" class="w-3.5 h-3.5"></i>
              </button>
            </div>
            <div class="flex items-center gap-2">
              <i data-lucide="ticket" class="w-4 h-4 text-[#F59E0B] shrink-0"></i>
              <span class="text-lg font-bold tabular-nums">${state.privacy.vouchers ? '•••' : state.vouchers.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ROW 2: 3 EQUAL BENTO CARDS (SPENDING / EARNING / TRANSACTIONS) -->
    <section class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <!-- CARD 1: SPENDING -->
      <div class="bento-card p-6 flex flex-col justify-between animate-stagger delay-2">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-700">
              <i data-lucide="shopping-bag" class="w-4 h-4"></i>
            </div>
            <h3 class="text-base font-semibold text-slate-900">Spending</h3>
          </div>

          <select onchange="changeSpendingMonth(this.value)" class="text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-full px-3.5 py-1.5 focus:outline-none focus:border-indigo-400 cursor-pointer">
            ${['April', 'March', 'February', 'All Months'].map(m => `<option value="${m}" ${state.spendingMonth === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>

        <!-- Chart.js Donut with Center Metric -->
        <div class="relative h-44 w-full flex items-center justify-center my-1">
          <canvas id="spendingDonutChart"></canvas>
          <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span class="text-xl font-bold text-slate-900 tabular-nums">${formatMoney(totalSpending)}</span>
            <span class="text-xs font-semibold text-rose-500 mt-0.5">+12%</span>
          </div>
        </div>

        <!-- Insight Pill -->
        <div class="my-3.5 px-3.5 py-2 rounded-full bg-slate-50 border border-slate-100 text-center text-xs text-slate-600 flex items-center justify-center gap-1.5">
          <i data-lucide="sparkles" class="w-3.5 h-3.5 text-indigo-500"></i>
          <span>Rent spending is up <strong class="text-rose-500 font-semibold">8.4%</strong></span>
        </div>

        <!-- 2x2 Interactive Legend Grid -->
        <div class="grid grid-cols-2 gap-x-3 gap-y-2.5 pt-1">
          ${[
            { key: 'Rent', icon: 'home', color: '#4F46E5' },
            { key: 'Transport', icon: 'car', color: '#F59E0B' },
            { key: 'Food', icon: 'utensils', color: '#0EA5E9' },
            { key: 'Entertainment', icon: 'gamepad-2', color: '#8B5CF6' },
          ].map(item => {
            const isHidden = hiddenSpendingCats.has(item.key);
            return `
              <button onclick="toggleSpendingCategory('${item.key}')" class="flex items-center gap-1.5 text-left text-xs transition-opacity ${isHidden ? 'opacity-35 line-through' : 'hover:opacity-80'}" title="Click to toggle ${item.key} in chart">
                <span class="w-2 h-2 rounded-full shrink-0" style="background:${item.color}"></span>
                <span class="font-medium text-slate-700 truncate">${item.key}</span>
                <span class="text-slate-400 tabular-nums ml-auto font-medium">${formatMoney(spendingCats[item.key] || 0)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- CARD 2: EARNING -->
      <div class="bento-card p-6 flex flex-col justify-between animate-stagger delay-3">
        <div>
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-700">
                <i data-lucide="wallet" class="w-4 h-4"></i>
              </div>
              <h3 class="text-base font-semibold text-slate-900">Earning</h3>
            </div>

            <!-- Editable Target Indicator -->
            <button onclick="openEditTargetModal()" class="text-right group" title="Click to edit monthly earning target">
              <div class="flex items-center justify-end gap-1 text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors tabular-nums">
                <i data-lucide="target" class="w-3.5 h-3.5 text-amber-500"></i>
                <span>${formatMoney(state.earningTarget)}</span>
              </div>
              <div class="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1.5 ml-auto">
                <div class="h-full bg-[#F59E0B] rounded-full transition-all duration-500" style="width: ${targetPct}%"></div>
              </div>
            </button>
          </div>

          <div class="mb-5">
            <p id="overview-earning-val" class="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">${formatMoney(totalEarning)}</p>
            <p class="text-xs font-medium text-emerald-600 mt-1">+18% <span class="text-slate-400 font-normal">vs last month</span></p>
          </div>
        </div>

        <!-- 4 Interactive Earning Category Bars -->
        <div class="space-y-3.5">
          ${['Investment', 'Salary', 'Freelance', 'Others'].map(cat => {
            const val = earningCats[cat] || 0;
            const pct = totalEarning > 0 ? Math.round((val / totalEarning) * 100) : 0;
            const isSalary = cat === 'Salary';
            return `
              <div onclick="crossFilterTransactions('${cat}', 'income')" class="group cursor-pointer" title="Click to filter transactions by ${cat} (${pct}% of total)">
                <div class="flex items-center justify-between text-xs mb-1.5">
                  <span class="${isSalary ? 'font-semibold text-slate-900' : 'text-slate-500 group-hover:text-slate-800'} transition-colors">${cat}</span>
                  <span class="tabular-nums ${isSalary ? 'font-bold text-slate-900' : 'font-medium text-slate-500'}">${formatMoney(val)}</span>
                </div>
                <div class="relative h-2 bg-slate-100 rounded-full overflow-visible">
                  <div class="h-full rounded-full transition-all duration-500 ${isSalary ? 'bg-[#4F46E5]' : 'bg-slate-300 group-hover:bg-indigo-300'}" style="width: ${Math.max(4, pct)}%"></div>
                  ${isSalary ? `
                    <span class="absolute top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full bg-[#1E1B4B] text-white text-[10px] font-bold tabular-nums shadow-sm transition-all" style="left: clamp(12%, ${pct}%, 82%); transform: translate(-50%, -50%);">
                      ${salaryPct}%
                    </span>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- CARD 3: TRANSACTIONS -->
      <div class="bento-card p-6 flex flex-col justify-between animate-stagger delay-4">
        <div>
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-700">
                <i data-lucide="receipt" class="w-4 h-4"></i>
              </div>
              <h3 class="text-base font-semibold text-slate-900">Transactions</h3>
            </div>
            <div class="relative">
              <button onclick="toggleEl('tx-card-more-menu')" class="w-9 h-9 rounded-full border border-slate-200/80 hover:border-indigo-300 text-slate-500 hover:text-indigo-600 flex items-center justify-center transition-colors" title="Transactions Menu">
                <i data-lucide="more-horizontal" class="w-4 h-4"></i>
              </button>
              <div id="tx-card-more-menu" class="hidden absolute right-0 mt-2 w-44 bg-white rounded-2xl border border-slate-200 shadow-xl py-1.5 z-30">
                <button onclick="toggleEl('tx-card-more-menu'); openTransactionModal();" class="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2">
                  <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Transaction
                </button>
                <button onclick="toggleEl('tx-card-more-menu'); document.getElementById('full-ledger-section').scrollIntoView({behavior:'smooth'});" class="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2">
                  <i data-lucide="list" class="w-3.5 h-3.5"></i> View Full Ledger
                </button>
                <button onclick="toggleEl('tx-card-more-menu'); exportData('csv');" class="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2">
                  <i data-lucide="download" class="w-3.5 h-3.5"></i> Export CSV
                </button>
              </div>
            </div>
          </div>

          <!-- Pending Payment Confirmation Banner -->
          ${!state.pendingConfirmation.dismissed ? `
            <div class="mb-4 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2.5">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-9 h-9 rounded-full bg-white border border-slate-200/70 flex items-center justify-center shrink-0 shadow-xs">
                  <svg class="w-4 h-4 text-slate-900" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L3 20h18L12 3zm0 5.5L16.5 17h-9L12 8.5z"/></svg>
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-semibold text-slate-900 truncate">${escapeHtml(state.pendingConfirmation.title)} ${formatMoney(state.pendingConfirmation.amount)}</p>
                  <p class="text-[11px] font-medium text-amber-600 truncate">${escapeHtml(state.pendingConfirmation.subtitle)}</p>
                </div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button onclick="handlePendingConfirmation(true)" class="w-8 h-8 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white flex items-center justify-center shadow-xs transition-all active:scale-95" title="Approve Payment">
                  <i data-lucide="check" class="w-4 h-4"></i>
                </button>
                <button onclick="handlePendingConfirmation(false)" class="w-8 h-8 rounded-full bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-500 text-slate-500 flex items-center justify-center transition-all active:scale-95" title="Decline Payment">
                  <i data-lucide="x" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
          ` : ''}

          <!-- Recent Transactions Compact List -->
          <div class="space-y-3">
            ${recentTxs.map(tx => `
              <div onclick="openTransactionDetailDrawer('${tx.id}')" class="flex items-center justify-between gap-3 p-2 -mx-2 rounded-2xl hover:bg-slate-50 cursor-pointer transition-colors group">
                <div class="flex items-center gap-3 min-w-0">
                  ${renderBrandAvatar(tx)}
                  <div class="min-w-0">
                    <p class="text-xs font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">${escapeHtml(tx.title)}</p>
                    <p class="text-[11px] text-slate-400 truncate">${tx.date === '2026-04-12' ? 'Today, ' + tx.time : tx.date === '2026-04-11' ? 'Yesterday, ' + tx.time : tx.date}</p>
                  </div>
                </div>
                <span class="text-xs font-bold tabular-nums shrink-0 ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-500'}">
                  ${tx.type === 'income' ? '+' : '-'}${formatMoney(tx.amount)}
                </span>
              </div>
            `).join('')}
          </div>
        </div>

        <button onclick="document.getElementById('full-ledger-section').scrollIntoView({behavior:'smooth'})" class="mt-4 w-full py-2 rounded-full bg-slate-50 hover:bg-indigo-50 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors">
          View All ${state.transactions.length} Transactions
        </button>
      </div>
    </section>

    <!-- ROW 3: CASHFLOW & NET INCOME INTERACTIVE CHART -->
    <section class="bento-card p-6 animate-stagger delay-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 class="text-base font-bold text-slate-900">Cashflow & Net Income Analytics</h3>
          <p class="text-xs text-slate-400 mt-0.5">Interactive income vs expense trends — click legend items to toggle series</p>
        </div>
        <div class="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-full self-start sm:self-auto">
          ${['7D', '30D', '1Y'].map(r => `
            <button onclick="changeCashflowRange('${r}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${state.cashflowRange === r ? 'bg-[#4F46E5] text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}">${r}</button>
          `).join('')}
        </div>
      </div>
      <div class="h-64 w-full">
        <canvas id="cashflowChart"></canvas>
      </div>
    </section>

    <!-- ROW 4: FULL INTERACTIVE TRANSACTIONS LEDGER (CRUD TABLE) -->
    <section id="full-ledger-section" class="bento-card p-6 animate-stagger delay-5">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
        <div>
          <h3 class="text-base font-bold text-slate-900">Transactions Ledger</h3>
          <p class="text-xs text-slate-400 mt-0.5">Full real-time CRUD synced with Active Balance, Spending, Earning & Charts</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative flex-1 sm:flex-none">
            <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input type="text" value="${escapeHtml(tableState.tx.search)}" oninput="updateTableFilter('tx', 'search', this.value)" placeholder="Search transactions..." class="w-full sm:w-48 pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500" />
          </div>
          <select onchange="updateTableFilter('tx', 'category', this.value)" class="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white focus:outline-none focus:border-indigo-500">
            <option value="all" ${tableState.tx.category === 'all' ? 'selected' : ''}>All Categories</option>
            ${['Salary', 'Investment', 'Freelance', 'Rent', 'Transport', 'Food', 'Entertainment', 'Others'].map(c => `<option value="${c}" ${tableState.tx.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <select onchange="updateTableFilter('tx', 'status', this.value)" class="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white focus:outline-none focus:border-indigo-500">
            <option value="all" ${tableState.tx.status === 'all' ? 'selected' : ''}>All Status</option>
            ${['Completed', 'Pending', 'Flagged'].map(s => `<option value="${s}" ${tableState.tx.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
          <button onclick="openTransactionModal()" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-xs transition-all">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Transaction
          </button>
        </div>
      </div>

      <div id="tx-table-wrapper"></div>
    </section>
  `;

  // Animate hero numbers on render
  if (!state.privacy.balance) animateCountUp(document.getElementById('overview-balance-val'), activeBalance);
  animateCountUp(document.getElementById('overview-rewards-val'), state.rewardsAmount);
  animateCountUp(document.getElementById('overview-earning-val'), totalEarning);

  renderSpendingDonutChart(spendingCats);
  renderCashflowChart();
  renderTxTable();
}

function renderBrandAvatar(tx) {
  if (tx.icon === 'meta') {
    return `<div class="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0"><i data-lucide="infinity" class="w-4 h-4"></i></div>`;
  }
  if (tx.icon === 'apple') {
    return `<div class="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900 shrink-0"><i data-lucide="laptop" class="w-4 h-4"></i></div>`;
  }
  if (tx.icon === 'google') {
    return `<div class="w-10 h-10 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 font-bold text-sm shrink-0">G</div>`;
  }
  return `<img src="${tx.image || ''}" alt="${escapeHtml(tx.title)}" onerror="${imgFallback(tx.title ? tx.title[0] : 'H')}" class="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0" />`;
}

function renderSpendingDonutChart(spendingCats) {
  const ctx = document.getElementById('spendingDonutChart');
  if (!ctx) return;
  const items = [
    { key: 'Rent', color: '#4F46E5' },
    { key: 'Transport', color: '#F59E0B' },
    { key: 'Food', color: '#0EA5E9' },
    { key: 'Entertainment', color: '#8B5CF6' },
  ];
  const activeItems = items.filter(i => !hiddenSpendingCats.has(i.key));
  const dataVals = activeItems.map(i => spendingCats[i.key] || 0);
  const total = dataVals.reduce((a, b) => a + b, 0);

  chartInstances.spendingDonut = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: activeItems.map(i => i.key),
      datasets: [{
        data: total > 0 ? dataVals : [1],
        backgroundColor: total > 0 ? activeItems.map(i => i.color) : ['#E2E8F0'],
        borderWidth: 3,
        borderColor: '#FFFFFF',
        borderRadius: 10,
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '76%',
      onClick: (_, elements) => {
        if (elements.length > 0 && total > 0) {
          const cat = activeItems[elements[0].index].key;
          crossFilterTransactions(cat, 'expense');
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: total > 0,
          backgroundColor: '#1E1B4B',
          cornerRadius: 10,
          padding: 10,
          callbacks: {
            label: c => {
              const pct = total > 0 ? ((c.raw / total) * 100).toFixed(1) : 0;
              return ` ${c.label}: ${formatMoney(c.raw)} (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

function renderCashflowChart() {
  const ctx = document.getElementById('cashflowChart');
  if (!ctx) return;

  const totalInc = state.transactions.filter(t => t.type === 'income').reduce((a, b) => a + Number(b.amount), 0);
  const totalExp = state.transactions.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount), 0);

  const datasetsByRange = {
    '7D': {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      income: [620, 1200, 480, 1450, 900, 520, Math.round(totalInc * 0.25)],
      expense: [310, 440, 290, 520, 610, 380, Math.round(totalExp * 0.18)]
    },
    '30D': {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      income: [2450, 3100, 1980, Math.round(totalInc * 0.45)],
      expense: [1320, 1850, 1120, Math.round(totalExp * 0.35)]
    },
    '1Y': {
      labels: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
      income: [6400, 7900, 6800, 7250, 7800, Math.round(totalInc)],
      expense: [4100, 5200, 3900, 4250, 4600, Math.round(totalExp)]
    }
  };

  const d = datasetsByRange[state.cashflowRange] || datasetsByRange['30D'];
  const gCtx = ctx.getContext('2d');
  const gradIndigo = gCtx.createLinearGradient(0, 0, 0, 240);
  gradIndigo.addColorStop(0, 'rgba(79, 70, 229, 0.22)');
  gradIndigo.addColorStop(1, 'rgba(79, 70, 229, 0.01)');

  const gradAmber = gCtx.createLinearGradient(0, 0, 0, 240);
  gradAmber.addColorStop(0, 'rgba(245, 158, 11, 0.18)');
  gradAmber.addColorStop(1, 'rgba(245, 158, 11, 0.01)');

  chartInstances.cashflow = new Chart(ctx, {
    type: 'line',
    data: {
      labels: d.labels,
      datasets: [
        {
          label: 'Income',
          data: d.income,
          borderColor: '#4F46E5',
          backgroundColor: gradIndigo,
          fill: true,
          tension: 0.4,
          borderWidth: 2.5,
          pointRadius: 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: '#4F46E5'
        },
        {
          label: 'Expenses',
          data: d.expense,
          borderColor: '#F59E0B',
          backgroundColor: gradAmber,
          fill: true,
          tension: 0.4,
          borderWidth: 2.5,
          pointRadius: 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: '#F59E0B'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 8, font: { size: 12, weight: '600' } } },
        tooltip: {
          backgroundColor: '#1E1B4B',
          cornerRadius: 12,
          padding: 12,
          callbacks: { label: c => ` ${c.dataset.label}: ${formatMoney(c.raw)}` }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#64748B', font: { size: 11 } } },
        y: { grid: { color: '#F1F5F9', borderDash: [4, 4] }, ticks: { color: '#64748B', font: { size: 11 }, callback: v => formatMoney(v, true) } }
      }
    }
  });
}

function renderTxTable() {
  const wrap = document.getElementById('tx-table-wrapper');
  if (!wrap) return;
  const st = tableState.tx;
  const q = st.search.trim().toLowerCase();

  let rows = state.transactions.filter(t => {
    if (q && !t.title.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q) && !(t.note || '').toLowerCase().includes(q)) return false;
    if (st.type !== 'all' && t.type !== st.type) return false;
    if (st.category !== 'all' && t.category !== st.category) return false;
    if (st.status !== 'all' && t.status !== st.status) return false;
    return true;
  });

  rows.sort((a, b) => {
    const dir = st.sortDir === 'asc' ? 1 : -1;
    if (st.sortBy === 'amount') return (a.amount - b.amount) * dir;
    if (st.sortBy === 'title') return a.title.localeCompare(b.title) * dir;
    if (st.sortBy === 'category') return a.category.localeCompare(b.category) * dir;
    if (st.sortBy === 'status') return a.status.localeCompare(b.status) * dir;
    return a.date.localeCompare(b.date) * dir;
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / st.perPage));
  st.page = Math.min(st.page, totalPages);
  const start = (st.page - 1) * st.perPage;
  const pageRows = rows.slice(start, start + st.perPage);
  const pageIds = pageRows.map(r => r.id);
  const allPageSelected = pageRows.length > 0 && pageIds.every(id => st.selected.has(id));

  if (total === 0) {
    wrap.innerHTML = `
      <div class="py-12 text-center">
        <div class="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3"><i data-lucide="search-x" class="w-6 h-6"></i></div>
        <p class="text-sm font-semibold text-slate-800">No matching transactions found</p>
        <p class="text-xs text-slate-400 mt-1 mb-4">Try clearing your search or category filter.</p>
        <button onclick="resetTableFilter('tx')" class="px-4 py-2 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold hover:bg-indigo-100">Reset Filter</button>
      </div>
    `;
    lucide.createIcons({ nodes: [wrap] });
    return;
  }

  wrap.innerHTML = `
    ${st.selected.size > 0 ? `
      <div class="mb-3 px-4 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-between gap-3 text-xs">
        <span class="font-semibold text-indigo-900">${st.selected.size} transaction(s) selected</span>
        <div class="flex items-center gap-2">
          <button onclick="bulkMarkTxCompleted()" class="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">Mark Completed</button>
          <button onclick="bulkDeleteItems('transactions', 'tx')" class="px-3 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold">Delete Selected</button>
        </div>
      </div>
    ` : ''}

    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse min-w-[740px] text-xs">
        <thead>
          <tr class="border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase">
            <th class="py-3 px-3 w-8"><input type="checkbox" ${allPageSelected ? 'checked' : ''} onchange="toggleSelectAll('tx', ${JSON.stringify(pageIds).replace(/"/g, '&quot;')}, this.checked)" class="rounded border-slate-300 accent-indigo-600 cursor-pointer" /></th>
            <th onclick="sortTable('tx', 'title')" class="py-3 px-3 cursor-pointer hover:text-indigo-600">Transaction ${sortIcon('tx', 'title')}</th>
            <th onclick="sortTable('tx', 'category')" class="py-3 px-3 cursor-pointer hover:text-indigo-600">Category ${sortIcon('tx', 'category')}</th>
            <th onclick="sortTable('tx', 'date')" class="py-3 px-3 cursor-pointer hover:text-indigo-600">Date ${sortIcon('tx', 'date')}</th>
            <th onclick="sortTable('tx', 'status')" class="py-3 px-3 cursor-pointer hover:text-indigo-600">Status ${sortIcon('tx', 'status')}</th>
            <th onclick="sortTable('tx', 'amount')" class="py-3 px-3 text-right cursor-pointer hover:text-indigo-600">Amount ${sortIcon('tx', 'amount')}</th>
            <th class="py-3 px-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          ${pageRows.map(tx => `
            <tr class="hover:bg-slate-50/80 transition-colors">
              <td class="py-3 px-3"><input type="checkbox" ${st.selected.has(tx.id) ? 'checked' : ''} onchange="toggleSelectRow('tx', '${tx.id}', this.checked)" class="rounded border-slate-300 accent-indigo-600 cursor-pointer" /></td>
              <td onclick="openTransactionDetailDrawer('${tx.id}')" class="py-3 px-3 cursor-pointer">
                <div class="flex items-center gap-3">
                  ${renderBrandAvatar(tx)}
                  <div>
                    <p class="font-semibold text-slate-900 hover:text-indigo-600">${escapeHtml(tx.title)}</p>
                    <p class="text-[11px] text-slate-400 truncate max-w-[200px]">${escapeHtml(tx.note || '')}</p>
                  </div>
                </div>
              </td>
              <td class="py-3 px-3"><span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-medium">${escapeHtml(tx.category)}</span></td>
              <td class="py-3 px-3 text-slate-500 tabular-nums">${tx.date}</td>
              <td class="py-3 px-3">
                <button onclick="cycleTxStatus('${tx.id}')" class="px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${statusBadgeClass(tx.status)}" title="Click to toggle status">${tx.status}</button>
              </td>
              <td class="py-3 px-3 text-right font-bold tabular-nums ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-500'}">
                ${tx.type === 'income' ? '+' : '-'}${formatMoney(tx.amount)}
              </td>
              <td class="py-3 px-3 text-right whitespace-nowrap">
                <button onclick="openTransactionDetailDrawer('${tx.id}')" class="p-1.5 text-slate-400 hover:text-indigo-600" title="View details"><i data-lucide="eye" class="w-3.5 h-3.5"></i></button>
                <button onclick="openTransactionModal('${tx.id}')" class="p-1.5 text-slate-400 hover:text-amber-600" title="Edit"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                <button onclick="confirmDeleteItem('transactions', '${tx.id}', '${escapeHtml(tx.title)}')" class="p-1.5 text-slate-400 hover:text-rose-600" title="Delete"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    ${renderPagination('tx', start, pageRows.length, total, st.page, totalPages, st.perPage)}
  `;
  lucide.createIcons({ nodes: [wrap] });
}
