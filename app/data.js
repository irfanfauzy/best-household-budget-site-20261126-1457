// Data layer for Rumah Tangga: seed data for one household, persisted in
// localStorage. Every figure is the household's own November 2026 budget;
// nothing is fetched from the network.
const KEY = 'rumahtangga-v1';

export const CATEGORIES = [
  { id: 'belanja', name: 'Belanja Harian', icon: '🛒', color: '#2e7d32' },
  { id: 'makan', name: 'Makan di Luar', icon: '🍜', color: '#e65100' },
  { id: 'transport', name: 'Transport', icon: '🛵', color: '#1565c0' },
  { id: 'rumah', name: 'Rumah & Utilitas', icon: '💡', color: '#6a1b9a' },
  { id: 'pendidikan', name: 'Pendidikan', icon: '📚', color: '#00838f' },
  { id: 'kesehatan', name: 'Kesehatan', icon: '🩺', color: '#c62828' },
  { id: 'hiburan', name: 'Hiburan', icon: '🎬', color: '#ad1457' },
  { id: 'lainnya', name: 'Lainnya', icon: '🧺', color: '#5d4037' },
];

export const INCOME_SOURCES = [
  { id: 'gaji', name: 'Gaji bulanan' },
  { id: 'usaha', name: 'Usaha sampingan' },
  { id: 'lain', name: 'Pemasukan lain' },
];

function seed() {
  return {
    household: { name: 'Keluarga Rahma', members: 4, city: 'Bandung' },
    month: '2026-11',
    income: [
      { id: 'i1', source: 'gaji', label: 'Gaji — Ayah (Nov 2026)', amount: 12500000, date: '2026-11-01' },
      { id: 'i2', source: 'usaha', label: 'Jualan kue — Ibu (Nov 2026)', amount: 2300000, date: '2026-11-15' },
    ],
    budgets: [
      { category: 'belanja', limit: 3500000 },
      { category: 'makan', limit: 1200000 },
      { category: 'transport', limit: 900000 },
      { category: 'rumah', limit: 1500000 },
      { category: 'pendidikan', limit: 1800000 },
      { category: 'kesehatan', limit: 500000 },
      { category: 'hiburan', limit: 600000 },
      { category: 'lainnya', limit: 400000 },
    ],
    transactions: [
      { id: 't01', date: '2026-11-02', label: 'Belanja mingguan — pasar & supermarket', category: 'belanja', amount: 685000 },
      { id: 't02', date: '2026-11-03', label: 'Bensin motor', category: 'transport', amount: 52000 },
      { id: 't03', date: '2026-11-04', label: 'Makan malam keluarga', category: 'makan', amount: 186000 },
      { id: 't04', date: '2026-11-05', label: 'Token listrik 200 kWh', category: 'rumah', amount: 312000 },
      { id: 't05', date: '2026-11-06', label: 'SPP sekolah anak', category: 'pendidikan', amount: 850000 },
      { id: 't06', date: '2026-11-07', label: 'Belanja mingguan — pasar & supermarket', category: 'belanja', amount: 542000 },
      { id: 't07', date: '2026-11-08', label: 'Tiket bioskop keluarga', category: 'hiburan', amount: 240000 },
      { id: 't08', date: '2026-11-09', label: 'Obat & vitamin', category: 'kesehatan', amount: 128000 },
      { id: 't09', date: '2026-11-10', label: 'Ongkos ojek online', category: 'transport', amount: 64000 },
      { id: 't10', date: '2026-11-11', label: 'Belanja bulanan — beras & minyak', category: 'belanja', amount: 918000 },
      { id: 't11', date: '2026-11-12', label: 'Internet rumah', category: 'rumah', amount: 389000 },
      { id: 't12', date: '2026-11-13', label: 'Buku & alat tulis', category: 'pendidikan', amount: 214000 },
      { id: 't13', date: '2026-11-14', label: 'Makan siang akhir pekan', category: 'makan', amount: 152000 },
      { id: 't14', date: '2026-11-15', label: 'Belanja mingguan — pasar & supermarket', category: 'belanja', amount: 611000 },
      { id: 't15', date: '2026-11-16', label: 'Periksa gigi anak', category: 'kesehatan', amount: 175000 },
      { id: 't16', date: '2026-11-17', label: 'Bensin motor', category: 'transport', amount: 48000 },
      { id: 't17', date: '2026-11-18', label: 'Langganan streaming', category: 'hiburan', amount: 54000 },
      { id: 't18', date: '2026-11-19', label: 'Air PDAM', category: 'rumah', amount: 96500 },
      { id: 't19', date: '2026-11-20', label: 'Belanja mingguan — pasar & supermarket', category: 'belanja', amount: 598000 },
      { id: 't20', date: '2026-11-21', label: 'Les renang anak', category: 'pendidikan', amount: 300000 },
      { id: 't21', date: '2026-11-22', label: 'Makan malam keluarga', category: 'makan', amount: 214000 },
      { id: 't22', date: '2026-11-23', label: 'Servis motor', category: 'transport', amount: 185000 },
      { id: 't23', date: '2026-11-24', label: 'Deterjen & sabun', category: 'lainnya', amount: 87000 },
      { id: 't24', date: '2026-11-25', label: 'Belanja mingguan — pasar & supermarket', category: 'belanja', amount: 623000 },
      { id: 't25', date: '2026-11-26', label: 'Kue ulang tahun', category: 'lainnya', amount: 145000 },
    ],
    goals: [
      { id: 'g1', name: 'Dana darurat', target: 20000000, saved: 12400000, note: 'Target 6× pengeluaran bulanan' },
      { id: 'g2', name: 'Liburan keluarga', target: 8000000, saved: 3200000, note: 'Yogyakarta, Juni 2027' },
      { id: 'g3', name: 'DP motor baru', target: 15000000, saved: 6750000, note: 'Ganti motor lama, 2027' },
    ],
    bills: [
      { id: 'b1', name: 'Listrik (token)', amount: 312000, due: '2026-11-05', paid: true },
      { id: 'b2', name: 'Internet rumah', amount: 389000, due: '2026-11-12', paid: true },
      { id: 'b3', name: 'BPJS Kesehatan', amount: 140000, due: '2026-11-10', paid: true },
      { id: 'b4', name: 'SPP sekolah', amount: 850000, due: '2026-11-06', paid: true },
      { id: 'b5', name: 'Cicilan motor', amount: 925000, due: '2026-11-28', paid: false },
      { id: 'b6', name: 'Air PDAM', amount: 96500, due: '2026-11-19', paid: true },
      { id: 'b7', name: 'Iuran RT & keamanan', amount: 75000, due: '2026-11-30', paid: false },
    ],
  };
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* corrupted storage: reseed */ }
  const fresh = seed();
  saveStore(fresh);
  return fresh;
}

export function saveStore(store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch { /* storage unavailable (e.g. file:// in a locked-down host): keep in-memory state */ }
}

export function resetStore() {
  localStorage.removeItem(KEY);
  return loadStore();
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function totalIncome(store) {
  return store.income.reduce((s, i) => s + i.amount, 0);
}

export function totalSpent(store) {
  return store.transactions.reduce((s, t) => s + t.amount, 0);
}

export function spentByCategory(store) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of store.transactions) out[t.category] = (out[t.category] || 0) + t.amount;
  return out;
}

export function budgetFor(store, categoryId) {
  return store.budgets.find((b) => b.category === categoryId)?.limit || 0;
}

export function formatRupiah(n) {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(n));
}

export function formatShort(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return formatRupiah(n);
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function monthName(isoMonth) {
  const [y, m] = isoMonth.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

export function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}
