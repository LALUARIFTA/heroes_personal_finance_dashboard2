function togglePrivacy(key) {
  state.privacy[key] = !state.privacy[key];
  saveState();
  renderCurrentPage();
}

function changeSpendingMonth(m) {
  state.spendingMonth = m;
  saveState();
  renderCurrentPage();
}

function toggleSpendingCategory(cat) {
  if (hiddenSpendingCats.has(cat)) hiddenSpendingCats.delete(cat);
  else hiddenSpendingCats.add(cat);
  renderCurrentPage();
}

function changeCashflowRange(r) {
  state.cashflowRange = r;
  saveState();
  renderCurrentPage();
}

function crossFilterTransactions(category, type = 'all') {
  tableState.tx.category = tableState.tx.category === category ? 'all' : category;
  tableState.tx.type = tableState.tx.category === 'all' ? 'all' : type;
  tableState.tx.page = 1;
  renderTxTable();
  document.getElementById('full-ledger-section')?.scrollIntoView({ behavior: 'smooth' });
  showToast(tableState.tx.category === 'all' ? 'Filter cleared' : `Filtered ledger by ${category}`, 'info');
}

function handlePendingConfirmation(approve) {
  if (approve) {
    const p = state.pendingConfirmation;
    state.transactions.unshift({
      id: 'tx-' + Date.now(),
      title: p.title,
      type: 'expense',
      category: p.category,
      amount: p.amount,
      date: '2026-04-13',
      time: 'Just now',
      month: 'April',
      status: 'Completed',
      note: 'Approved subscription payment',
      image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=120&q=80'
    });
    showToast(`Approved ${p.title} (${formatMoney(p.amount)})`, 'success');
  } else {
    showToast('Payment confirmation rejected', 'warning');
  }
  state.pendingConfirmation.dismissed = true;
  saveState();
  renderCurrentPage();
}

function cycleTxStatus(id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;
  const order = ['Completed', 'Pending', 'Flagged'];
  tx.status = order[(order.indexOf(tx.status) + 1) % order.length];
  saveState();
  renderCurrentPage();
  showToast(`Status updated to ${tx.status}`, 'info');
}

function bulkMarkTxCompleted() {
  state.transactions.forEach(t => {
    if (tableState.tx.selected.has(t.id)) t.status = 'Completed';
  });
  tableState.tx.selected.clear();
  saveState();
  renderCurrentPage();
  showToast('Selected transactions marked Completed', 'success');
}

function bulkDeleteItems(collection, tableKey) {
  const ids = tableState[tableKey].selected;
  state[collection] = state[collection].filter(item => !ids.has(item.id));
  ids.clear();
  saveState();
  renderCurrentPage();
  showToast('Selected items deleted', 'danger');
}

function toggleCardDetails(id) {
  const c = state.cards.find(x => x.id === id);
  if (c) { c.showDetails = !c.showDetails; renderCurrentPage(); }
}

function toggleCardFreeze(id) {
  const c = state.cards.find(x => x.id === id);
  if (c) {
    c.status = c.status === 'Active' ? 'Frozen' : 'Active';
    saveState();
    renderCurrentPage();
    showToast(`${c.name} is now ${c.status}`, c.status === 'Active' ? 'success' : 'warning');
  }
}

// =========================================================================
// 11. MODALS & SLIDE-OVER DRAWERS
// =========================================================================
function openModal(html) {
  const root = document.getElementById('modal-root');
  const box = document.getElementById('modal-box');
  box.innerHTML = html;
  root.classList.remove('hidden');
  root.classList.add('flex');
  lucide.createIcons({ nodes: [box] });
}

function closeModal() {
  const root = document.getElementById('modal-root');
  root.classList.add('hidden');
  root.classList.remove('flex');
}

function openDrawer(html) {
  const root = document.getElementById('drawer-root');
  const box = document.getElementById('drawer-box');
  box.innerHTML = html;
  root.classList.remove('hidden');
  lucide.createIcons({ nodes: [box] });
}

function closeDrawer() {
  document.getElementById('drawer-root').classList.add('hidden');
}

function openQuickTransferModal(type) {
  const isExpense = type === 'expense';
  openModal(`
    <div class="p-6 border-b border-slate-100 flex items-center justify-between">
      <h3 class="text-base font-bold text-slate-900">${isExpense ? 'Transfer Balance' : 'Request / Deposit Balance'}</h3>
      <button onclick="closeModal()" class="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <form onsubmit="submitQuickTransfer(event, '${type}')" class="p-6 space-y-4 text-xs">
      <div>
        <label class="font-semibold text-slate-700">${isExpense ? 'Recipient Name' : 'Sender / Source'}</label>
        <input name="title" required placeholder="${isExpense ? 'e.g. Alex Morgan' : 'e.g. Client Invoice #42'}" class="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500" />
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="font-semibold text-slate-700">Amount (USD)</label>
          <input name="amount" type="number" step="0.01" min="1" required placeholder="250.00" class="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label class="font-semibold text-slate-700">Category</label>
          <select name="category" class="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200">
            ${(isExpense ? ['Rent', 'Transport', 'Food', 'Entertainment', 'Others'] : ['Salary', 'Investment', 'Freelance', 'Others']).map(c => `<option value="${c}">${c}</option>`).join('')}
          </select>
        </div>
      </div>
      <div>
        <label class="font-semibold text-slate-700">Note</label>
        <input name="note" placeholder="Optional reference note" class="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500" />
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-full border border-slate-200 font-semibold text-slate-600">Cancel</button>
        <button type="submit" class="px-5 py-2.5 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold">${isExpense ? 'Send Transfer' : 'Confirm Deposit'}</button>
      </div>
    </form>
  `);
}

function submitQuickTransfer(e, type) {
  e.preventDefault();
  const fd = new FormData(e.target);
  state.transactions.unshift({
    id: 'tx-' + Date.now(),
    title: fd.get('title'),
    type,
    category: fd.get('category'),
    amount: parseFloat(fd.get('amount')),
    date: '2026-04-13',
    time: 'Just now',
    month: 'April',
    status: 'Completed',
    note: fd.get('note') || (type === 'expense' ? 'Instant Heroes transfer' : 'Instant deposit'),
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=120&q=80'
  });
  saveState();
  closeModal();
  renderCurrentPage();
  showToast(type === 'expense' ? 'Transfer completed!' : 'Balance deposited!', 'success');
}

function openTransactionModal(editId = null) {
  const tx = editId ? state.transactions.find(t => t.id === editId) : null;
  openModal(`
    <div class="p-6 border-b border-slate-100 flex items-center justify-between">
      <h3 class="text-base font-bold text-slate-900">${tx ? 'Edit Transaction' : 'New Transaction'}</h3>
      <button onclick="closeModal()" class="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <form onsubmit="saveTransaction(event, '${editId || ''}')" class="p-6 space-y-4 text-xs overflow-y-auto">
      <div>
        <label class="font-semibold text-slate-700">Title</label>
        <input name="title" required value="${escapeHtml(tx?.title || '')}" placeholder="e.g. Cloud Hosting" class="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500" />
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="font-semibold text-slate-700">Type</label>
          <select name="type" class="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200">
            <option value="expense" ${tx?.type === 'expense' ? 'selected' : ''}>Expense</option>
            <option value="income" ${tx?.type === 'income' ? 'selected' : ''}>Income</option>
          </select>
        </div>
        <div>
          <label class="font-semibold text-slate-700">Amount (USD)</label>
          <input name="amount" type="number" step="0.01" min="0.01" required value="${tx?.amount || ''}" class="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500" />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="font-semibold text-slate-700">Category</label>
          <select name="category" class="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200">
            ${['Salary', 'Investment', 'Freelance', 'Rent', 'Transport', 'Food', 'Entertainment', 'Others'].map(c => `<option value="${c}" ${tx?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="font-semibold text-slate-700">Status</label>
          <select name="status" class="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200">
            ${['Completed', 'Pending', 'Flagged'].map(s => `<option value="${s}" ${tx?.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="font-semibold text-slate-700">Date</label>
          <input name="date" type="date" value="${tx?.date || '2026-04-13'}" class="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label class="font-semibold text-slate-700">Thumbnail URL</label>
          <input name="image" value="${escapeHtml(tx?.image || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=120&q=80')}" class="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200" />
        </div>
      </div>
      <div>
        <label class="font-semibold text-slate-700">Note</label>
        <input name="note" value="${escapeHtml(tx?.note || '')}" placeholder="Transaction description" class="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200" />
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-full border border-slate-200 font-semibold text-slate-600">Cancel</button>
        <button type="submit" class="px-5 py-2.5 rounded-full bg-[#4F46E5] text-white font-semibold">${tx ? 'Save Changes' : 'Create Transaction'}</button>
      </div>
    </form>
  `);
}

function saveTransaction(e, editId) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = {
    id: editId || ('tx-' + Date.now()),
    title: fd.get('title'),
    type: fd.get('type'),
    category: fd.get('category'),
    amount: parseFloat(fd.get('amount')),
    date: fd.get('date') || '2026-04-13',
    time: '12:00 PM',
    month: 'April',
    status: fd.get('status'),
    note: fd.get('note'),
    image: fd.get('image') || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=120&q=80'
  };
  if (editId) {
    const idx = state.transactions.findIndex(t => t.id === editId);
    if (idx !== -1) state.transactions[idx] = { ...state.transactions[idx], ...data };
    showToast('Transaction updated', 'success');
  } else {
    state.transactions.unshift(data);
    showToast('Transaction added', 'success');
  }
  saveState();
  closeModal();
  renderCurrentPage();
}

function openTransactionDetailDrawer(id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;
  openDrawer(`
    <div class="p-6 border-b border-slate-100 flex items-center justify-between">
      <h3 class="text-base font-bold text-slate-900">Transaction Details</h3>
      <button onclick="closeDrawer()" class="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <div class="p-6 flex-1 overflow-y-auto space-y-5">
      <div class="flex items-center gap-4">
        <img src="${tx.image}" onerror="${imgFallback(tx.title[0])}" class="w-14 h-14 rounded-2xl object-cover border border-slate-200" />
        <div>
          <h4 class="font-bold text-slate-900">${escapeHtml(tx.title)}</h4>
          <span class="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusBadgeClass(tx.status)}">${tx.status}</span>
        </div>
      </div>
      <div class="p-5 rounded-2xl bg-slate-50 border border-slate-100 text-center">
        <p class="text-xs text-slate-400 uppercase font-semibold">${tx.type}</p>
        <p class="text-3xl font-bold tabular-nums mt-1 ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-500'}">${tx.type === 'income' ? '+' : '-'}${formatMoney(tx.amount)}</p>
      </div>
      <div class="space-y-3 text-xs">
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-400">Category</span><span class="font-semibold text-slate-800">${escapeHtml(tx.category)}</span></div>
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-400">Date & Time</span><span class="font-semibold text-slate-800">${tx.date} &bull; ${tx.time || '10:00 AM'}</span></div>
        <div class="flex justify-between py-2 border-b border-slate-100"><span class="text-slate-400">Reference ID</span><span class="font-mono text-slate-600">${tx.id}</span></div>
        <div class="py-2"><span class="text-slate-400 block mb-1">Note</span><p class="text-slate-700">${escapeHtml(tx.note || 'No additional notes.')}</p></div>
      </div>
    </div>
    <div class="p-5 border-t border-slate-100 flex gap-2">
      <button onclick="closeDrawer(); openTransactionModal('${tx.id}');" class="flex-1 py-2.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100">Edit</button>
      <button onclick="closeDrawer(); confirmDeleteItem('transactions', '${tx.id}', '${escapeHtml(tx.title)}');" class="flex-1 py-2.5 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100">Delete</button>
    </div>
  `);
}

function openHoldingModal(editId = null) {
  const h = editId ? state.holdings.find(x => x.id === editId) : null;
  openModal(`
    <div class="p-6 border-b border-slate-100 flex items-center justify-between">
      <h3 class="text-base font-bold text-slate-900">${h ? 'Edit Holding' : 'Add Portfolio Holding'}</h3>
      <button onclick="closeModal()" class="p-1.5 rounded-full hover:bg-slate-100"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <form onsubmit="saveHolding(event, '${editId || ''}')" class="p-6 space-y-4 text-xs">
      <div class="grid grid-cols-2 gap-3">
        <div><label class="font-semibold text-slate-700">Asset Name</label><input name="name" required value="${escapeHtml(h?.name || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
        <div><label class="font-semibold text-slate-700">Ticker</label><input name="ticker" required value="${escapeHtml(h?.ticker || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 uppercase" /></div>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div><label class="font-semibold text-slate-700">Class</label><select name="category" class="w-full mt-1 px-2.5 py-2 rounded-xl border border-slate-200">${['Stocks', 'ETF', 'Crypto', 'Real Estate', 'Bonds'].map(c => `<option value="${c}" ${h?.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div><label class="font-semibold text-slate-700">Units</label><input name="units" type="number" step="0.01" required value="${h?.units || 10}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
        <div><label class="font-semibold text-slate-700">Price (USD)</label><input name="currentPrice" type="number" step="0.01" required value="${h?.currentPrice || 100}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-full border border-slate-200 font-semibold">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded-full bg-[#4F46E5] text-white font-semibold">Save Holding</button>
      </div>
    </form>
  `);
}

function saveHolding(e, editId) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const price = parseFloat(fd.get('currentPrice'));
  const data = {
    id: editId || ('w-' + Date.now()),
    name: fd.get('name'),
    ticker: fd.get('ticker').toUpperCase(),
    category: fd.get('category'),
    units: parseFloat(fd.get('units')),
    avgPrice: price * 0.9,
    currentPrice: price,
    change24h: 1.85,
    status: 'Active',
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=120&q=80'
  };
  if (editId) {
    const idx = state.holdings.findIndex(x => x.id === editId);
    if (idx !== -1) state.holdings[idx] = { ...state.holdings[idx], ...data };
  } else state.holdings.unshift(data);
  saveState(); closeModal(); renderCurrentPage(); showToast('Portfolio updated', 'success');
}

function openCardModal(editId = null) {
  const c = editId ? state.cards.find(x => x.id === editId) : null;
  openModal(`
    <div class="p-6 border-b border-slate-100 flex items-center justify-between">
      <h3 class="text-base font-bold text-slate-900">${c ? 'Edit Card' : 'Issue New Card'}</h3>
      <button onclick="closeModal()" class="p-1.5 rounded-full hover:bg-slate-100"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <form onsubmit="saveCard(event, '${editId || ''}')" class="p-6 space-y-4 text-xs">
      <div><label class="font-semibold text-slate-700">Card Name</label><input name="name" required value="${escapeHtml(c?.name || '')}" placeholder="e.g. Heroes Business Virtual" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="font-semibold text-slate-700">Monthly Limit (USD)</label><input name="limit" type="number" required value="${c?.limit || 10000}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
        <div><label class="font-semibold text-slate-700">Network</label><select name="network" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"><option>Visa Infinite</option><option>Mastercard World</option><option>Visa Virtual</option></select></div>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-full border border-slate-200 font-semibold">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded-full bg-[#4F46E5] text-white font-semibold">Save Card</button>
      </div>
    </form>
  `);
}

function saveCard(e, editId) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const last4 = String(Math.floor(1000 + Math.random() * 9000));
  const data = {
    id: editId || ('c-' + Date.now()),
    name: fd.get('name'),
    holder: 'Siburian',
    last4,
    fullNumber: `0000 0000 0000 ${last4}`,
    cvv: '000',
    expiry: '12/29',
    network: fd.get('network'),
    limit: parseFloat(fd.get('limit')),
    used: 0,
    status: 'Active',
    theme: 'indigo',
    showDetails: false
  };
  if (editId) {
    const idx = state.cards.findIndex(x => x.id === editId);
    if (idx !== -1) state.cards[idx] = { ...state.cards[idx], name: data.name, limit: data.limit, network: data.network };
  } else state.cards.push(data);
  saveState(); closeModal(); renderCurrentPage(); showToast('Card saved', 'success');
}

function openGoalModal(editId = null) {
  const g = editId ? state.goals.find(x => x.id === editId) : null;
  openModal(`
    <div class="p-6 border-b border-slate-100 flex items-center justify-between">
      <h3 class="text-base font-bold text-slate-900">${g ? 'Edit Savings Goal' : 'New Savings Goal'}</h3>
      <button onclick="closeModal()" class="p-1.5 rounded-full hover:bg-slate-100"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <form onsubmit="saveGoal(event, '${editId || ''}')" class="p-6 space-y-4 text-xs">
      <div><label class="font-semibold text-slate-700">Goal Title</label><input name="title" required value="${escapeHtml(g?.title || '')}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="font-semibold text-slate-700">Saved (USD)</label><input name="saved" type="number" required value="${g?.saved || 0}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
        <div><label class="font-semibold text-slate-700">Target (USD)</label><input name="target" type="number" required value="${g?.target || 5000}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="font-semibold text-slate-700">Due Date</label><input name="dueDate" type="date" value="${g?.dueDate || '2026-12-31'}" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
        <div><label class="font-semibold text-slate-700">Status</label><select name="status" class="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"><option>On Track</option><option>Pending</option><option>Completed</option></select></div>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-full border border-slate-200 font-semibold">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded-full bg-[#4F46E5] text-white font-semibold">Save Goal</button>
      </div>
    </form>
  `);
}

function saveGoal(e, editId) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = {
    id: editId || ('g-' + Date.now()),
    title: fd.get('title'),
    category: 'Savings',
    saved: parseFloat(fd.get('saved')),
    target: parseFloat(fd.get('target')),
    dueDate: fd.get('dueDate'),
    status: fd.get('status'),
    image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=160&q=80'
  };
  if (editId) {
    const idx = state.goals.findIndex(x => x.id === editId);
    if (idx !== -1) state.goals[idx] = { ...state.goals[idx], ...data };
  } else state.goals.unshift(data);
  saveState(); closeModal(); renderCurrentPage(); showToast('Goal saved', 'success');
}

function openEditTargetModal() {
  openModal(`
    <div class="p-6 border-b border-slate-100 flex items-center justify-between">
      <h3 class="text-base font-bold text-slate-900">Edit Monthly Earning Target</h3>
      <button onclick="closeModal()" class="p-1.5 rounded-full hover:bg-slate-100"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <form onsubmit="event.preventDefault(); state.earningTarget=Number(this.target.value)||8400; saveState(); closeModal(); renderCurrentPage(); showToast('Earning target updated', 'success');" class="p-6 space-y-4 text-xs">
      <div>
        <label class="font-semibold text-slate-700">Target Amount (USD)</label>
        <input name="target" type="number" min="100" required value="${state.earningTarget}" class="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-200 font-bold" />
      </div>
      <div class="flex justify-end gap-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-full border border-slate-200 font-semibold">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded-full bg-[#4F46E5] text-white font-semibold">Update Target</button>
      </div>
    </form>
  `);
}

function openPriorityModal() {
  openModal(`
    <div class="p-6 bg-gradient-to-br from-[#1E1B4B] to-[#4F46E5] text-white">
      <div class="flex items-center justify-between mb-3">
        <span class="px-3 py-1 rounded-full bg-amber-400 text-[#1E1B4B] text-[11px] font-bold">HEROES PRIORITY</span>
        <button onclick="closeModal()" class="p-1.5 rounded-full bg-white/10 hover:bg-white/20"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <h3 class="text-xl font-bold">Priority Tier Benefits</h3>
      <p class="text-xs text-indigo-100 mt-1">Active for Siburian &bull; Member since 2024</p>
    </div>
    <div class="p-6 space-y-3 text-xs">
      <div class="flex items-center gap-3 p-3 rounded-xl bg-slate-50"><i data-lucide="zap" class="w-4 h-4 text-amber-500"></i><span>Zero fees on international USD, IDR, MYR transfers</span></div>
      <div class="flex items-center gap-3 p-3 rounded-xl bg-slate-50"><i data-lucide="star" class="w-4 h-4 text-indigo-600"></i><span>2.5x Heroes Points on all Metal Card purchases</span></div>
      <div class="flex items-center gap-3 p-3 rounded-xl bg-slate-50"><i data-lucide="shield-check" class="w-4 h-4 text-emerald-600"></i><span>Dedicated 24/7 Priority Wealth Concierge</span></div>
      <button onclick="closeModal()" class="w-full mt-2 py-2.5 rounded-full bg-[#1E1B4B] text-white font-semibold">Got It</button>
    </div>
  `);
}

function openRedeemModal() {
  openModal(`
    <div class="p-6 border-b border-slate-100 flex items-center justify-between">
      <h3 class="text-base font-bold text-slate-900">Redeem Heroes Points</h3>
      <button onclick="closeModal()" class="p-1.5 rounded-full hover:bg-slate-100"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <div class="p-6 space-y-4 text-xs">
      <p class="text-slate-500">Available Balance: <strong class="text-indigo-600">${state.heroesPoints.toLocaleString()} pts</strong></p>
      <div class="p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
        <div><p class="font-bold text-slate-900">$50 Cashback Voucher</p><p class="text-slate-400">Cost: 500 Heroes Points</p></div>
        <button onclick="redeemPoints(500, 50)" class="px-4 py-2 rounded-full bg-[#4F46E5] text-white font-semibold">Redeem</button>
      </div>
    </div>
  `);
}

function redeemPoints(pts, rewardUsd) {
  if (state.heroesPoints < pts) return showToast('Not enough Heroes Points', 'warning');
  state.heroesPoints -= pts;
  state.vouchers += 1;
  state.rewardsAmount += rewardUsd;
  saveState();
  closeModal();
  renderCurrentPage();
  showToast(`Redeemed ${pts} pts for +${formatMoney(rewardUsd)} reward!`, 'success');
}

function openSearchModal() {
  openModal(`
    <div class="p-4 border-b border-slate-100 flex items-center gap-3">
      <i data-lucide="search" class="w-5 h-5 text-indigo-600"></i>
      <input id="global-search-input" oninput="runGlobalSearch(this.value)" placeholder="Search transactions, holdings, cards, goals..." class="flex-1 text-sm focus:outline-none" autofocus />
      <button onclick="closeModal()" class="text-xs px-2 py-1 rounded-lg bg-slate-100 text-slate-500 font-semibold">ESC</button>
    </div>
    <div id="global-search-results" class="p-4 max-h-80 overflow-y-auto space-y-2 text-xs">
      <p class="text-slate-400 text-center py-6">Start typing to search across Heroes Finance...</p>
    </div>
  `);
  setTimeout(() => document.getElementById('global-search-input')?.focus(), 50);
}

function runGlobalSearch(q) {
  const res = document.getElementById('global-search-results');
  if (!res) return;
  const term = q.trim().toLowerCase();
  if (!term) { res.innerHTML = '<p class="text-slate-400 text-center py-6">Start typing to search across Heroes Finance...</p>'; return; }

  const items = [
    ...state.transactions.filter(t => t.title.toLowerCase().includes(term)).map(t => ({ label: t.title, sub: `Transaction • ${formatMoney(t.amount)}`, action: `closeModal(); navigateTo('overview'); openTransactionDetailDrawer('${t.id}');` })),
    ...state.holdings.filter(h => h.name.toLowerCase().includes(term) || h.ticker.toLowerCase().includes(term)).map(h => ({ label: `${h.name} (${h.ticker})`, sub: `Wealth • ${h.category}`, action: `closeModal(); navigateTo('wealth');` })),
    ...state.cards.filter(c => c.name.toLowerCase().includes(term)).map(c => ({ label: c.name, sub: `Card • •••• ${c.last4}`, action: `closeModal(); navigateTo('cards');` })),
    ...state.goals.filter(g => g.title.toLowerCase().includes(term)).map(g => ({ label: g.title, sub: `Goal • ${formatMoney(g.saved)} / ${formatMoney(g.target)}`, action: `closeModal(); navigateTo('tools');` })),
  ];

  res.innerHTML = items.length === 0
    ? '<p class="text-slate-400 text-center py-6">No matching records found.</p>'
    : items.slice(0, 8).map(i => `
      <button onclick="${i.action}" class="w-full text-left p-3 rounded-xl hover:bg-indigo-50 flex items-center justify-between transition-colors">
        <div><p class="font-semibold text-slate-900">${escapeHtml(i.label)}</p><p class="text-[11px] text-slate-400">${escapeHtml(i.sub)}</p></div>
        <i data-lucide="arrow-right" class="w-4 h-4 text-indigo-500"></i>
      </button>
    `).join('');
  lucide.createIcons({ nodes: [res] });
}

function confirmDeleteItem(collection, id, label) {
  openModal(`
    <div class="p-6 text-center">
      <div class="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3"><i data-lucide="trash-2" class="w-6 h-6"></i></div>
      <h3 class="text-base font-bold text-slate-900">Delete "${escapeHtml(label)}"?</h3>
      <p class="text-xs text-slate-500 mt-1 mb-5">This action will immediately update your balances and charts.</p>
      <div class="flex justify-center gap-2">
        <button onclick="closeModal()" class="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-600">Cancel</button>
        <button onclick="executeDelete('${collection}', '${id}')" class="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold">Yes, Delete</button>
      </div>
    </div>
  `);
}

function executeDelete(collection, id) {
  state[collection] = state[collection].filter(x => x.id !== id);
  saveState();
  closeModal();
  renderCurrentPage();
  showToast('Item deleted successfully', 'danger');
}

function confirmResetDefault() {
  openModal(`
    <div class="p-6 text-center">
      <div class="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-3"><i data-lucide="rotate-ccw" class="w-6 h-6"></i></div>
      <h3 class="text-base font-bold text-slate-900">Reset to Default Data?</h3>
      <p class="text-xs text-slate-500 mt-1 mb-5">All custom edits, transactions, holdings, and settings will be restored to initial Heroes demo data.</p>
      <div class="flex justify-center gap-2">
        <button onclick="closeModal()" class="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-600">Cancel</button>
        <button onclick="localStorage.removeItem('${STORAGE_KEY}'); state=structuredClone(DEFAULT_STATE); hiddenSpendingCats.clear(); saveState(); closeModal(); updateNavPills(); renderCurrentPage(); showToast('Demo data restored to default', 'info');" class="px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold">Reset Default</button>
      </div>
    </div>
  `);
}
