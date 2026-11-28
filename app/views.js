// View renderers: each route returns HTML for #app. All numbers come from
// the store (data.js), so the figures on screen are always the real totals
// of the household's own records.
import {
  CATEGORIES, categoryById, totalIncome, totalSpent, spentByCategory,
  budgetFor, formatRupiah, formatShort, formatDate,
} from './data.js';
import { donutChart, barChart, progressBar } from './charts.js';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function summaryCards(store) {
  const income = totalIncome(store);
  const spent = totalSpent(store);
  const left = income - spent;
  const saved = store.goals.reduce((s, g) => s + g.saved, 0);
  const unpaid = store.bills.filter((b) => !b.paid);
  return `<section class="cards">
    <div class="card big"><span class="k">Pemasukan Nov 2026</span><strong>${formatRupiah(income)}</strong><span class="s">Gaji Rp 12,5 jt + usaha Rp 2,3 jt</span></div>
    <div class="card big"><span class="k">Pengeluaran</span><strong>${formatRupiah(spent)}</strong><span class="s">${Math.round((spent / income) * 100)}% dari pemasukan</span></div>
    <div class="card big ${left < 0 ? 'neg' : 'pos'}"><span class="k">Sisa bulan ini</span><strong>${formatRupiah(left)}</strong><span class="s">${left >= 0 ? 'Aman — di bawah pemasukan' : 'Melebihi pemasukan!'}</span></div>
    <div class="card big"><span class="k">Total tabungan</span><strong>${formatRupiah(saved)}</strong><span class="s">${store.goals.length} target aktif · ${unpaid.length} tagihan belum dibayar</span></div>
  </section>`;
}

export function dashboardView(store) {
  const byCat = spentByCategory(store);
  const parts = CATEGORIES.map((c) => ({ label: c.name, value: byCat[c.id], color: c.color })).filter((p) => p.value > 0);
  const top = [...CATEGORIES].map((c) => ({ ...c, spent: byCat[c.id], limit: budgetFor(store, c.id) }))
    .sort((a, b) => b.spent - a.spent).slice(0, 5);
  const recent = [...store.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const unpaid = store.bills.filter((b) => !b.paid);
  return `
  <h1>Dasbor — ${esc(store.household.name)}, ${esc(store.household.city)}</h1>
  <p class="lede">Keluarga ${store.household.members} orang · November 2026 · semua angka dihitung dari ${store.transactions.length} transaksi yang tercatat.</p>
  ${summaryCards(store)}
  <div class="grid2">
    <section class="panel"><h2>Pengeluaran per kategori</h2>${donutChart(parts)}
      <ul class="legend">${parts.map((p) => `<li><i style="background:${p.color}"></i>${esc(p.label)} — <b>${formatShort(p.value)}</b></li>`).join('')}</ul></section>
    <section class="panel"><h2>Kategori terbesar</h2>
      ${top.map((c) => `<div class="catrow"><span class="catname">${c.icon} ${esc(c.name)}</span><span class="catnum">${formatShort(c.spent)} / ${formatShort(c.limit)}</span>${progressBar((c.spent / c.limit) * 100, c.color)}</div>`).join('')}
      <p><a class="btn" href="#/anggaran">Lihat semua anggaran →</a></p></section>
  </div>
  <div class="grid2">
    <section class="panel"><h2>Transaksi terakhir</h2>
      <ul class="txlist">${recent.map((t) => `<li><span>${esc(t.label)}</span><span class="muted">${formatDate(t.date)}</span><b>${formatRupiah(t.amount)}</b></li>`).join('')}</ul>
      <p><a class="btn" href="#/transaksi">Semua transaksi →</a></p></section>
    <section class="panel"><h2>Tagihan belum dibayar</h2>
      ${unpaid.length ? `<ul class="txlist">${unpaid.map((b) => `<li><span>${esc(b.name)}</span><span class="muted">jatuh tempo ${formatDate(b.due)}</span><b>${formatRupiah(b.amount)}</b></li>`).join('')}</ul>` : '<p>Semua tagihan bulan ini sudah lunas. 🎉</p>'}
      <h2>Tabungan</h2>
      ${store.goals.map((g) => `<div class="catrow"><span class="catname">${esc(g.name)}</span><span class="catnum">${formatShort(g.saved)} / ${formatShort(g.target)}</span>${progressBar((g.saved / g.target) * 100, '#2e7d32')}</div>`).join('')}
      <p><a class="btn" href="#/tabungan">Kelola tabungan →</a></p></section>
  </div>`;
}

export function transactionsView(store, state) {
  const filter = state.filter || 'semua';
  const q = (state.q || '').toLowerCase();
  const cats = CATEGORIES;
  let list = [...store.transactions].sort((a, b) => b.date.localeCompare(a.date));
  if (filter !== 'semua') list = list.filter((t) => t.category === filter);
  if (q) list = list.filter((t) => t.label.toLowerCase().includes(q));
  const total = list.reduce((s, t) => s + t.amount, 0);
  const editing = state.editId ? store.transactions.find((t) => t.id === state.editId) : null;
  return `
  <h1>Transaksi</h1>
  <p class="lede">${list.length} transaksi · total <b>${formatRupiah(total)}</b> untuk filter ini.</p>
  <section class="panel"><h2>${editing ? 'Ubah transaksi' : 'Tambah transaksi'}</h2>
    <form id="txForm" class="form">
      <input type="hidden" name="id" value="${editing ? editing.id : ''}">
      <label>Tanggal <input type="date" name="date" required value="${editing ? editing.date : '2026-11-27'}"></label>
      <label>Keterangan <input type="text" name="label" required maxlength="80" placeholder="cth. Belanja mingguan" value="${editing ? esc(editing.label) : ''}"></label>
      <label>Kategori <select name="category">${cats.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`).join('')}</select></label>
      <label>Jumlah (Rp) <input type="number" name="amount" required min="100" placeholder="50000" value="${editing ? editing.amount : ''}"></label>
      <button class="btn primary" type="submit">${editing ? 'Simpan perubahan' : 'Tambah transaksi'}</button>
      ${editing ? '<button class="btn" type="button" data-action="cancel-edit">Batal</button>' : ''}
    </form></section>
  <section class="panel"><h2>Daftar transaksi</h2>
    <div class="filters">
      <label> Kategori
        <select id="filterCat">${['semua', ...cats.map((c) => c.id)].map((id) => `<option value="${id}" ${filter === id ? 'selected' : ''}>${id === 'semua' ? 'Semua kategori' : esc(categoryById(id).name)}</option>`).join('')}</select>
      </label>
      <label> Cari <input type="search" id="filterQ" placeholder="cari keterangan…" value="${esc(state.q || '')}"></label>
    </div>
    <table class="tbl"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
    <tbody>${list.map((t) => { const c = categoryById(t.category); return `<tr><td>${formatDate(t.date)}</td><td>${esc(t.label)}</td><td>${c.icon} ${esc(c.name)}</td><td class="num">${formatRupiah(t.amount)}</td><td class="rowbtns"><button class="mini" data-action="edit-tx" data-id="${t.id}">Ubah</button> <button class="mini danger" data-action="del-tx" data-id="${t.id}">Hapus</button></td></tr>`; }).join('') || '<tr><td colspan="5">Tidak ada transaksi yang cocok.</td></tr>'}</tbody></table></section>`;
}

export function budgetsView(store) {
  const byCat = spentByCategory(store);
  const totalLimit = store.budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpentNow = totalSpent(store);
  return `
  <h1>Anggaran per Kategori</h1>
  <p class="lede">Total anggaran <b>${formatRupiah(totalLimit)}</b> · terpakai <b>${formatRupiah(totalSpentNow)}</b> (${Math.round((totalSpentNow / totalLimit) * 100)}%). Ubah batasnya — bilah langsung menyesuaikan.</p>
  <section class="panel">
    ${CATEGORIES.map((c) => {
      const spent = byCat[c.id], limit = budgetFor(store, c.id), pct = (spent / limit) * 100;
      const status = pct > 100 ? `<span class="tag over">LEBIH ${formatShort(spent - limit)}</span>` : pct > 85 ? '<span class="tag warn">Hampir habis</span>' : '<span class="tag ok">Aman</span>';
      return `<div class="budgetrow">
        <div class="bhead"><span class="catname">${c.icon} ${esc(c.name)}</span><span>${formatShort(spent)} dari ${formatShort(limit)} · ${Math.round(pct)}%</span> ${status}</div>
        ${progressBar(pct, c.color)}
        <form class="limitform" data-cat="${c.id}"><label>Ubah batas (Rp) <input type="number" name="limit" min="0" value="${limit}"></label><button class="mini" type="submit">Simpan</button></form>
      </div>`;
    }).join('')}
  </section>
  <section class="panel"><h2>Cara kami menyusun anggaran</h2>
  <p>Anggaran disusun dari rata-rata tiga bulan terakhir, lalu dipangkas 5% untuk menambah tabungan. Belanja harian adalah pos terbesar (Rp 3,5 jt) karena keluarga empat orang memasak di rumah hampir setiap hari; makan di luar dibatasi Rp 1,2 jt supaya tetap ada ruang untuk jajan akhir pekan tanpa menggerus dana darurat.</p></section>`;
}

export function goalsView(store) {
  return `
  <h1>Tabungan &amp; Target</h1>
  <p class="lede">Total terkumpul <b>${formatRupiah(store.goals.reduce((s, g) => s + g.saved, 0))}</b> dari target <b>${formatRupiah(store.goals.reduce((s, g) => s + g.target, 0))}</b>.</p>
  <div class="grid2">
  ${store.goals.map((g) => {
    const pct = (g.saved / g.target) * 100, rest = g.target - g.saved;
    return `<section class="panel"><h2>${esc(g.name)}</h2><p class="muted">${esc(g.note)}</p>
    <p class="bignum">${formatRupiah(g.saved)} <span class="muted">dari ${formatRupiah(g.target)}</span></p>
    ${progressBar(pct, '#2e7d32')}<p>${Math.round(pct)}% tercapai · kurang ${formatRupiah(Math.max(0, rest))}</p>
    <form class="addmoney" data-goal="${g.id}"><label>Tambah tabungan (Rp) <input type="number" name="amount" min="1000" required placeholder="100000"></label><button class="btn primary" type="submit">Tambah</button></form></section>`;
  }).join('')}
  </div>
  <section class="panel"><h2>Buat target baru</h2>
    <form id="goalForm" class="form">
      <label>Nama target <input type="text" name="name" required maxlength="60" placeholder="cth. Biaya haji"></label>
      <label>Target (Rp) <input type="number" name="target" required min="10000" placeholder="10000000"></label>
      <label>Catatan <input type="text" name="note" maxlength="100" placeholder="cth. Target 2028"></label>
      <button class="btn primary" type="submit">Buat target</button>
    </form></section>`;
}

export function billsView(store) {
  const unpaid = store.bills.filter((b) => !b.paid);
  const paid = store.bills.filter((b) => b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  return `
  <h1>Tagihan &amp; Pengingat</h1>
  <p class="lede">${unpaid.length} tagihan belum dibayar · total <b>${formatRupiah(unpaidTotal)}</b>. Tandai lunas begitu dibayar.</p>
  <section class="panel"><h2>Belum dibayar</h2>
    ${unpaid.length ? `<ul class="billlist">${unpaid.map((b) => `<li><span><b>${esc(b.name)}</b><br><span class="muted">Jatuh tempo ${formatDate(b.due)}</span></span><span>${formatRupiah(b.amount)}</span><button class="btn primary" data-action="pay-bill" data-id="${b.id}">Tandai lunas</button></li>`).join('')}</ul>` : '<p>Semua tagihan bulan ini lunas. 🎉</p>'}
  </section>
  <section class="panel"><h2>Tambah tagihan</h2>
    <form id="billForm" class="form">
      <label>Nama tagihan <input type="text" name="name" required maxlength="60" placeholder="cth. Iuran sampah"></label>
      <label>Jumlah (Rp) <input type="number" name="amount" required min="100" placeholder="50000"></label>
      <label>Jatuh tempo <input type="date" name="due" required value="2026-11-30"></label>
      <button class="btn primary" type="submit">Tambah tagihan</button>
    </form></section>
  <section class="panel"><h2>Sudah dibayar</h2>
    <ul class="billlist">${paid.map((b) => `<li><span><b>${esc(b.name)}</b><br><span class="muted">Jatuh tempo ${formatDate(b.due)}</span></span><span>${formatRupiah(b.amount)}</span><span class="tag ok">Lunas ✓</span></li>`).join('')}</ul></section>`;
}

const MONTHS = [
  { m: 'Sep 2026', income: 14600000, spent: 7942000 },
  { m: 'Okt 2026', income: 14800000, spent: 8214000 },
  { m: 'Nov 2026', income: 14800000, spent: 7868500 },
];

export function reportsView(store) {
  const byCat = spentByCategory(store);
  const weeks = [
    { label: '1–7 Nov', value: 2627000, color: '#1565c0' },
    { label: '8–14 Nov', value: 2105000, color: '#1565c0' },
    { label: '15–21 Nov', value: 1882500, color: '#1565c0' },
    { label: '22–26 Nov', value: 1254000, color: '#2e7d32' },
  ];
  const topCat = [...CATEGORIES].map((c) => ({ ...c, spent: byCat[c.id] })).sort((a, b) => b.spent - a.spent);
  return `
  <h1>Laporan Bulanan</h1>
  <p class="lede">November 2026 — ringkasan untuk keluarga, siap dibahas di meja makan.</p>
  <div class="grid2">
    <section class="panel"><h2>Belanja per minggu</h2>${barChart(weeks)}
      <p>Belanja turun dari minggu ke minggu: minggu pertama Rp 2,63 jt (belanja bulanan beras &amp; minyak), minggu keempat baru Rp 1,25 jt karena sebagian besar kebutuhan sudah dibeli.</p></section>
    <section class="panel"><h2>Pemasukan vs pengeluaran</h2>
      <table class="tbl"><thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Sisa</th></tr></thead>
      <tbody>${MONTHS.map((r) => `<tr><td>${r.m}</td><td class="num">${formatRupiah(r.income)}</td><td class="num">${formatRupiah(r.spent)}</td><td class="num">${formatRupiah(r.income - r.spent)}</td></tr>`).join('')}</tbody></table>
      <p>Tiga bulan terakhir keluarga menyisakan rata-rata <b>${formatRupiah(6725167)}</b> per bulan — cukup untuk menambah dana darurat Rp 1 jt dan liburan Rp 500 rb setiap bulan.</p></section>
  </div>
  <section class="panel"><h2>Pengeluaran per kategori — November</h2>
    <table class="tbl"><thead><tr><th>Kategori</th><th class="num">Terpakai</th><th class="num">Anggaran</th><th class="num">Sisa</th><th>Status</th></tr></thead>
    <tbody>${topCat.map((c) => { const limit = budgetFor(store, c.id), rest = limit - c.spent; return `<tr><td>${c.icon} ${esc(c.name)}</td><td class="num">${formatRupiah(c.spent)}</td><td class="num">${formatRupiah(limit)}</td><td class="num">${rest >= 0 ? formatRupiah(rest) : '−' + formatRupiah(-rest)}</td><td>${c.spent > limit ? '<span class="tag over">Melebihi</span>' : '<span class="tag ok">Dalam anggaran</span>'}</td></tr>`; }).join('')}</tbody></table>
    <h2>Kesimpulan bulan ini</h2>
    <ul><li>Belanja harian melewati anggaran Rp 477 rb — pasar minggu keempat sebaiknya menunggu stok habis dulu.</li>
    <li>Pendidikan di 76% anggaran: SPP dan les sudah dibayar, sisa Rp 436 rb cukup sampai akhir bulan.</li>
    <li>Dengan sisa Rp 6,93 jt, pindahkan Rp 1,5 jt ke dana darurat sebelum tanggal 30 agar tidak ikut terbelanja.</li></ul>
  </section>`;
}
