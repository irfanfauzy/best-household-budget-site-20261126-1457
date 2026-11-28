// Router + event wiring for Rumah Tangga. Hash routes: #/ (dasbor),
// #/transaksi, #/anggaran, #/tabungan, #/tagihan, #/laporan.
import { loadStore, saveStore, uid, monthName } from './data.js';
import { dashboardView, transactionsView, budgetsView, goalsView, billsView, reportsView } from './views.js';

let store = loadStore();
const state = { filter: 'semua', q: '', editId: null };
const app = document.getElementById('app');

const ROUTES = {
  '/': dashboardView,
  '/transaksi': (s) => transactionsView(s, state),
  '/anggaran': budgetsView,
  '/tabungan': goalsView,
  '/tagihan': billsView,
  '/laporan': reportsView,
};

function route() {
  const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];
  const view = ROUTES[path] || dashboardView;
  app.innerHTML = view(store);
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const key = a.getAttribute('data-nav');
    const map = { dashboard: '/', transactions: '/transaksi', budgets: '/anggaran', goals: '/tabungan', bills: '/tagihan', reports: '/laporan' };
    a.classList.toggle('active', map[key] === path);
  });
  document.getElementById('monthLabel').textContent = monthName(store.month);
  window.scrollTo(0, 0);
}

function rerender() {
  saveStore(store);
  route();
}

// All form/button actions go through one delegated listener.
app.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  if (form.getAttribute('id') === 'txForm') {
    const id = data.get('id');
    const tx = {
      id: id || uid('t'),
      date: data.get('date'),
      label: data.get('label').trim(),
      category: data.get('category'),
      amount: Math.round(Number(data.get('amount'))),
    };
    if (!tx.label || !(tx.amount > 0)) return;
    if (id) {
      const i = store.transactions.findIndex((t) => t.id === id);
      if (i >= 0) store.transactions[i] = tx;
    } else {
      store.transactions.push(tx);
    }
    state.editId = null;
    rerender();
  } else if (form.getAttribute('id') === 'goalForm') {
    const target = Math.round(Number(data.get('target')));
    const name = data.get('name').trim();
    if (!name || !(target > 0)) return;
    store.goals.push({ id: uid('g'), name, target, saved: 0, note: data.get('note').trim() || 'Target baru' });
    rerender();
  } else if (form.getAttribute('id') === 'billForm') {
    const amount = Math.round(Number(data.get('amount')));
    const name = data.get('name').trim();
    if (!name || !(amount > 0)) return;
    store.bills.push({ id: uid('b'), name, amount, due: data.get('due'), paid: false });
    rerender();
  } else if (form.classList.contains('limitform')) {
    const limit = Math.round(Number(data.get('limit')));
    if (limit >= 0) {
      const b = store.budgets.find((x) => x.category === form.dataset.cat);
      if (b) b.limit = limit;
    }
    rerender();
  } else if (form.classList.contains('addmoney')) {
    const amount = Math.round(Number(data.get('amount')));
    if (amount > 0) {
      const g = store.goals.find((x) => x.id === form.dataset.goal);
      if (g) g.saved += amount;
    }
    rerender();
  }
});

app.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (action === 'del-tx') {
    if (confirm('Hapus transaksi ini?')) {
      store.transactions = store.transactions.filter((t) => t.id !== id);
      rerender();
    }
  } else if (action === 'edit-tx') {
    state.editId = id;
    route();
    document.getElementById('txForm')?.scrollIntoView({ behavior: 'smooth' });
  } else if (action === 'cancel-edit') {
    state.editId = null;
    route();
  } else if (action === 'pay-bill') {
    const b = store.bills.find((x) => x.id === id);
    if (b) b.paid = true;
    rerender();
  }
});

app.addEventListener('change', (e) => {
  if (e.target.id === 'filterCat') {
    state.filter = e.target.value;
    route();
  }
});

app.addEventListener('input', (e) => {
  if (e.target.id === 'filterQ') {
    state.q = e.target.value;
    const panel = e.target.closest('.panel');
    // Re-render only the table body to keep focus in the search box.
    const keep = state.q;
    route();
    const box = document.getElementById('filterQ');
    if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
    state.q = keep;
  }
});

document.getElementById('prevMonth').addEventListener('click', () => {
  alert('Arsip bulan sebelumnya (Oktober 2026) tersedia di Laporan — bulan aktif November 2026.');
});
document.getElementById('nextMonth').addEventListener('click', () => {
  alert('Desember 2026 belum dibuka — bulan aktif November 2026.');
});

window.addEventListener('hashchange', route);
route();
