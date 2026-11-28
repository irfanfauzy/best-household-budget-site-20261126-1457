[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/irfanfauzy/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/irfanfauzy/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# Rumah Tangga — Anggaran Keluarga

Entry for the make.fun competition `best-household-budget-site-20261126-1457`:
a household budget site for one Indonesian family, in Indonesian, that
actually works — every figure on screen is computed from the household's
own records, and every control does what it says.

## What it is

A static site (`app/`, no build step, no network requests) for Keluarga
Rahma, a family of four in Bandung, November 2026. All data lives in the
browser's localStorage; nothing is sent anywhere.

- **Dasbor** — income Rp 14.800.000 vs spending Rp 7.868.500, balance
  Rp 6.931.500, a donut of spending by category, the biggest categories,
  recent transactions, unpaid bills and savings progress.
- **Transaksi** — 25 seeded transactions; add, edit and delete them, filter
  by category, search by description. Totals update immediately.
- **Anggaran** — a budget limit per category with a progress bar (Belanja
  Harian is over budget by Rp 477.000, the rest are inside); edit any limit
  and the bars follow.
- **Tabungan** — three goals (dana darurat Rp 12,4 jt / Rp 20 jt, liburan,
  DP motor) with add-money forms, plus create-a-goal.
- **Tagihan** — 7 monthly bills with due dates; mark them paid, add new ones.
- **Laporan** — weekly spending chart, income vs spending for Sep–Nov 2026,
  a per-category table and three concrete conclusions for the month.

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`.
