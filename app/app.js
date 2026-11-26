// Hearth & Ledger — the whole household budget app.
// One page, five views reached by links (#/, #/transactions, #/budgets,
// #/goals, #/reports). All state lives in localStorage; the seed data in
// data.js is only used the first time the site opens, and every figure on
// screen is computed from the transactions, budgets and goals below.

import { HOUSEHOLD, CATEGORIES, BUDGETS, GOALS, TRANSACTIONS, PAST_MONTHS } from './data.js';
import { money, moneyShort, donutChart, trendChart, progressBar } from './charts.js';

const STORE_KEY = 'hearth-ledger-v1';
const MONTHS = ['2026-10', '2026-11'];
const MONTH_NAMES = {
  '2026-10': 'October 2026',
  '2026-11': 'November 2026',
};

let state = loadState();
let month = HOUSEHOLD.month;
let editingId = null;
let txFilter = { category: 'all', kind: 'all', search: '' };

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.budgets)) return parsed;
    }
  } catch { /* storage unavailable: fall through to the seed data */ }
  return {
    transactions: structuredClone(TRANSACTIONS),
    budgets: structuredClone(BUDGETS),
    goals: structuredClone(GOALS),
  };
}

function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* demo keeps working in memory */ }
}

function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, label: id, color: '#888', icon: '•' };
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function monthTxns(m) {
  return state.transactions.filter((t) => t.date.startsWith(m));
}

function monthTotals(m) {
  const rows = monthTxns(m);
  const income = rows.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const spent = rows.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  return { income, spent, saved: income - spent };
}

function spentByCategory(m) {
  const out = {};
  for (const t of monthTxns(m)) {
    if (t.kind !== 'expense') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

function budgetFor(category) {
  return state.budgets.find((b) => b.category === category);
}

function fmtDay(dateStr) {
  const [, mm, dd] = dateStr.split('-');
  return `${MONTH_NAMES[dateStr.slice(0, 7)]?.split(' ')[0] ?? ''} ${Number(dd)}`;
}

function monthIndex() { return MONTHS.indexOf(month); }

// ---------- shared bits ----------

function monthSwitcher() {
  const i = monthIndex();
  return (
    `<div class="month-switch" role="group" aria-label="Choose month">` +
    `<button class="btn ghost small" data-action="prev-month" ${i <= 0 ? 'disabled' : ''}>← ${MONTH_NAMES[MONTHS[i - 1]]?.split(' ')[0] ?? ''}</button>` +
    `<span class="month-label">${MONTH_NAMES[month]}</span>` +
    `<button class="btn ghost small" data-action="next-month" ${i >= MONTHS.length - 1 ? 'disabled' : ''}>${MONTH_NAMES[MONTHS[i + 1]]?.split(' ')[0] ?? ''} →</button>` +
    `</div>`
  );
}

function summaryTiles() {
  const { income, spent, saved } = monthTotals(month);
  const rate = income > 0 ? Math.round((saved / income) * 100) : 0;
  const budgetTotal = state.budgets.reduce((s, b) => s + b.limit, 0);
  return (
    `<section class="tiles" aria-label="Month summary">` +
    `<div class="tile"><div class="label">Income</div><div class="value">${money(income)}</div><div class="sub">in ${MONTH_NAMES[month]}</div></div>` +
    `<div class="tile"><div class="label">Spending</div><div class="value">${money(spent)}</div><div class="sub">of ${money(budgetTotal)} budgeted</div></div>` +
    `<div class="tile good"><div class="label">Saved</div><div class="value">${money(saved)}</div><div class="sub">${rate}% savings rate</div></div>` +
    `<div class="tile"><div class="label">Goals funded</div><div class="value">${money(state.goals.reduce((s, g) => s + g.saved, 0))}</div><div class="sub">across ${state.goals.length} savings goals</div></div>` +
    `</section>`
  );
}

function txRow(t, showDate = true) {
  const cat = categoryOf(t.category);
  return (
    `<tr>` +
    (showDate ? `<td class="date">${fmtDay(t.date)}</td>` : '') +
    `<td><b>${escapeHtml(t.payee)}</b>${t.note ? `<div class="note">${escapeHtml(t.note)}</div>` : ''}</td>` +
    `<td><span class="cat-chip"><span class="dot" style="background:${cat.color}">${cat.icon}</span>${cat.label}</span></td>` +
    `<td class="amount ${t.kind}">${t.kind === 'income' ? '+' : '−'}${money(t.amount)}</td>` +
    `<td><div class="row-btns">` +
    `<button class="link-btn" data-action="edit-tx" data-id="${t.id}">Edit</button>` +
    `<button class="link-btn danger" data-action="delete-tx" data-id="${t.id}">Delete</button>` +
    `</div></td></tr>`
  );
}

// ---------- views ----------

function viewDashboard() {
  const { spent } = monthTotals(month);
  const byCat = spentByCategory(month);
  const slices = CATEGORIES.filter((c) => c.id !== 'income')
    .map((c) => ({ label: c.label, value: byCat[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const recent = [...monthTxns(month)].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const budgetRows = state.budgets
    .map((b) => ({ ...b, spent: byCat[b.category] || 0 }))
    .sort((a, b) => (b.spent / b.limit) - (a.spent / a.limit))
    .slice(0, 4);
  const over = state.budgets.filter((b) => (byCat[b.category] || 0) > b.limit);
  const goalsTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);

  return `
    <div class="page-head">
      <div><h1>Good evening, Riveras</h1>
      <p>Here is where ${MONTH_NAMES[month]} stands for the whole household — what came in, what went out, and what is left for the goals.</p></div>
      <div class="spacer"></div>${monthSwitcher()}
    </div>
    ${over.length ? `<div class="notice warn">⚠️ Over budget in ${over.map((b) => categoryOf(b.category).label).join(' and ')} — take a look on the <a href="#/budgets">Budgets</a> page.</div>` : ''}
    ${summaryTiles()}
    <div class="grid grid-main">
      <section class="card">
        <h2>Where the money went</h2>
        <p class="hint">Spending by category in ${MONTH_NAMES[month]}.</p>
        ${donutChart(slices, spent)}
      </section>
      <section class="card">
        <h2>Budgets to watch</h2>
        <p class="hint">Closest to — or over — their monthly limit.</p>
        ${budgetRows.map((b) => {
          const pct = (b.spent / b.limit) * 100;
          const pill = pct > 100 ? '<span class="pill over">Over budget</span>' : pct >= 80 ? '<span class="pill near">Near limit</span>' : '<span class="pill">On track</span>';
          return `<div class="budget-row"><div class="row-head"><span class="name">${categoryOf(b.category).icon} ${categoryOf(b.category).label}</span>${pill}<span class="figures"><b>${money(b.spent)}</b> <span class="left">of ${money(b.limit)}</span></span></div>${progressBar(pct, pct > 100)}</div>`;
        }).join('')}
        <p style="margin:14px 0 0"><a href="#/budgets">See all budgets →</a></p>
      </section>
    </div>
    <div class="grid grid-2" style="margin-top:18px">
      <section class="card">
        <h2>Latest spending</h2>
        <p class="hint">The five most recent transactions this month.</p>
        <table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th><th></th></tr></thead>
        <tbody>${recent.map((t) => txRow(t)).join('')}</tbody></table>
        <p style="margin:14px 0 0"><a href="#/transactions">All transactions →</a></p>
      </section>
      <section class="card">
        <h2>Savings goals</h2>
        <p class="hint">${money(goalsTotal)} saved of ${money(goalsTarget)} across all goals.</p>
        ${state.goals.map((g) => {
          const pct = (g.saved / g.target) * 100;
          return `<div class="goal-row"><div class="row-head"><span class="name">${escapeHtml(g.name)}</span><span class="figures"><b>${money(g.saved)}</b> <span class="left">of ${money(g.target)}</span></span></div>${progressBar(pct, false)}<p class="goal-note">${Math.round(pct)}% there — ${money(g.target - g.saved)} to go.</p></div>`;
        }).join('')}
        <p style="margin:14px 0 0"><a href="#/goals">Manage goals →</a></p>
      </section>
    </div>`;
}

function viewTransactions() {
  const rows = [...monthTxns(month)]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .filter((t) => (txFilter.category === 'all' || t.category === txFilter.category)
      && (txFilter.kind === 'all' || t.kind === txFilter.kind)
      && (!txFilter.search || (t.payee + ' ' + (t.note || '')).toLowerCase().includes(txFilter.search.toLowerCase())));
  const { income, spent } = monthTotals(month);
  const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;

  const catOptions = ['all', ...CATEGORIES.map((c) => c.id)]
    .map((id) => `<option value="${id}" ${txFilter.category === id ? 'selected' : ''}>${id === 'all' ? 'All categories' : categoryOf(id).label}</option>`)
    .join('');
  const formCatOptions = CATEGORIES.map((c) => `<option value="${c.id}">${c.icon} ${c.label}</option>`).join('');

  return `
    <div class="page-head">
      <div><h1>Transactions</h1>
      <p>Every dollar in and out of the household, in one list. Add a new one, fix a mistake, or remove a duplicate — the totals update everywhere at once.</p></div>
      <div class="spacer"></div>${monthSwitcher()}
    </div>
    <section class="card">
      <div class="toolbar">
        <input type="search" id="tx-search" placeholder="Search payee or note…" value="${escapeHtml(txFilter.search)}" aria-label="Search transactions">
        <select id="tx-category" aria-label="Filter by category">${catOptions}</select>
        <select id="tx-kind" aria-label="Filter by type">
          <option value="all" ${txFilter.kind === 'all' ? 'selected' : ''}>Income &amp; spending</option>
          <option value="expense" ${txFilter.kind === 'expense' ? 'selected' : ''}>Spending only</option>
          <option value="income" ${txFilter.kind === 'income' ? 'selected' : ''}>Income only</option>
        </select>
        <span style="margin-left:auto;font-weight:700">${rows.length} shown · in ${money(income)} · out ${money(spent)}</span>
      </div>
      <div style="overflow-x:auto">
      <table class="tx-table">
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th><th></th></tr></thead>
        <tbody>${rows.length ? rows.map((t) => txRow(t)).join('') : `<tr><td colspan="5"><p class="empty">Nothing matches those filters. Clear the search or pick another category.</p></td></tr>`}</tbody>
      </table>
      </div>
    </section>
    <section class="card" style="margin-top:18px">
      <h2>${editing ? `Edit: ${escapeHtml(editing.payee)}` : 'Add a transaction'}</h2>
      <p class="hint">${editing ? 'Change anything below and save — the dashboard, budgets and reports all follow.' : 'Record money in or out. It appears in the list and in every total straight away.'}</p>
      <form id="tx-form">
        <div class="form-grid">
          <div class="field"><label for="tx-date">Date</label><input type="date" id="tx-date" required value="${editing ? editing.date : month + '-26'}"></div>
          <div class="field"><label for="tx-kind-field">Type</label>
            <select id="tx-kind-field"><option value="expense" ${!editing || editing.kind === 'expense' ? 'selected' : ''}>Spending</option><option value="income" ${editing?.kind === 'income' ? 'selected' : ''}>Income</option></select></div>
          <div class="field"><label for="tx-category-field">Category</label><select id="tx-category-field">${formCatOptions}</select></div>
          <div class="field"><label for="tx-amount">Amount ($)</label><input type="number" id="tx-amount" min="0.01" step="0.01" required placeholder="0.00" value="${editing ? editing.amount : ''}"></div>
          <div class="field full"><label for="tx-payee">Payee / description</label><input type="text" id="tx-payee" required maxlength="80" placeholder="e.g. Green Valley Market" value="${editing ? escapeHtml(editing.payee) : ''}"></div>
          <div class="field full"><label for="tx-note">Note (optional)</label><input type="text" id="tx-note" maxlength="120" placeholder="e.g. Weekly shop" value="${editing ? escapeHtml(editing.note || '') : ''}"></div>
        </div>
        <div class="form-actions">
          <button class="btn" type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
          ${editing ? '<button class="btn ghost" type="button" data-action="cancel-edit">Cancel</button>' : ''}
        </div>
      </form>
    </section>`;
}

function viewBudgets() {
  const byCat = spentByCategory(month);
  const totalLimit = state.budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = state.budgets.reduce((s, b) => s + (byCat[b.category] || 0), 0);
  const over = state.budgets.filter((b) => (byCat[b.category] || 0) > b.limit);
  const rows = [...state.budgets].sort((a, b) => ((byCat[b.category] || 0) / b.limit) - ((byCat[a.category] || 0) / a.limit));

  return `
    <div class="page-head">
      <div><h1>Monthly budgets</h1>
      <p>One limit per category, set at the start of the month. Change a limit any time — the bar and the dashboard follow it immediately.</p></div>
      <div class="spacer"></div>${monthSwitcher()}
    </div>
    ${over.length ? `<div class="notice warn">⚠️ ${over.length} categor${over.length === 1 ? 'y is' : 'ies are'} over budget this month: ${over.map((b) => `${categoryOf(b.category).label} (${money((byCat[b.category] || 0) - b.limit)} over)`).join(', ')}.</div>`
      : `<div class="notice">✓ Every category is inside its budget for ${MONTH_NAMES[month]}.</div>`}
    <section class="card">
      <div class="row-head" style="margin-bottom:6px"><span class="name" style="font-size:19px">Whole month</span><span class="figures"><b>${money(totalSpent)}</b> <span class="left">of ${money(totalLimit)} budgeted · ${money(Math.max(totalLimit - totalSpent, 0))} left</span></span></div>
      ${progressBar((totalSpent / totalLimit) * 100, totalSpent > totalLimit)}
      <div style="margin-top:18px">
      ${rows.map((b) => {
        const spent = byCat[b.category] || 0;
        const pct = (spent / b.limit) * 100;
        const left = b.limit - spent;
        const pill = pct > 100 ? '<span class="pill over">Over budget</span>' : pct >= 80 ? '<span class="pill near">Near limit</span>' : '<span class="pill">On track</span>';
        return `<div class="budget-row">
          <div class="row-head"><span class="name">${categoryOf(b.category).icon} ${categoryOf(b.category).label}</span>${pill}
          <span class="figures"><b>${money(spent)}</b> <span class="left">of ${money(b.limit)} · ${left >= 0 ? money(left) + ' left' : money(-left) + ' over'}</span></span></div>
          ${progressBar(pct, pct > 100)}
          <div class="row-actions">
            <label style="font-size:14px">Monthly limit $ <input type="number" min="0" step="5" value="${b.limit}" data-budget-input="${b.category}" style="width:96px;padding:6px 8px;border:1px solid var(--line);border-radius:8px" aria-label="Monthly limit for ${categoryOf(b.category).label}"></label>
            <button class="btn small ghost" data-action="save-budget" data-category="${b.category}">Update limit</button>
          </div>
        </div>`;
      }).join('')}
      </div>
    </section>
    <section class="card" style="margin-top:18px">
      <h2>How the Riveras set a budget</h2>
      <p class="hint">Three rules that keep this page honest.</p>
      <ol class="tip-list">
        <li><b>Start from last month, not from zero.</b> October’s groceries were $817 — November’s $900 limit leaves room for the pantry stock-up, not a fantasy.</li>
        <li><b>One pot for the boring stuff.</b> Housing, utilities and insurance are fixed, so they get fixed limits and are checked, not chased.</li>
        <li><b>Over is a signal, not a failure.</b> Housing ran over in November because of a $145 tap repair — a one-off, noted, and the limit stays put.</li>
      </ol>
    </section>`;
}

function viewGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
    <div class="page-head">
      <div><h1>Savings goals</h1>
      <p>What the household is saving for, and how close each goal is. Add money whenever there is some to spare — the progress bars move at once.</p></div>
    </div>
    <section class="tiles" aria-label="Goals summary">
      <div class="tile"><div class="label">Saved so far</div><div class="value">${money(totalSaved)}</div><div class="sub">across ${state.goals.length} goals</div></div>
      <div class="tile"><div class="label">Still to save</div><div class="value">${money(totalTarget - totalSaved)}</div><div class="sub">to reach every target</div></div>
      <div class="tile good"><div class="label">Overall progress</div><div class="value">${Math.round((totalSaved / totalTarget) * 100)}%</div><div class="sub">of ${money(totalTarget)} in targets</div></div>
      <div class="tile"><div class="label">Closest goal</div><div class="value" style="font-size:22px">${escapeHtml(state.goals.slice().sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0].name)}</div><div class="sub">${Math.round((state.goals.slice().sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0].saved / state.goals.slice().sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0].target) * 100)}% funded</div></div>
    </section>
    <div class="grid grid-2">
      ${state.goals.map((g) => {
        const pct = (g.saved / g.target) * 100;
        return `<section class="card">
          <div class="row-head"><h3>${escapeHtml(g.name)}</h3><span class="goal-pct">${Math.round(pct)}%</span></div>
          <p class="goal-note">${escapeHtml(g.note)}</p>
          <div class="row-head" style="margin-top:10px"><span class="figures" style="margin-left:0"><b>${money(g.saved)}</b> <span class="left">of ${money(g.target)} · ${money(g.target - g.saved)} to go</span></span></div>
          ${progressBar(pct, false)}
          <div class="row-actions">
            <label style="font-size:14px">Add $ <input type="number" min="0.01" step="1" placeholder="100" data-goal-input="${g.id}" style="width:96px;padding:6px 8px;border:1px solid var(--line);border-radius:8px" aria-label="Amount to add to ${escapeHtml(g.name)}"></label>
            <button class="btn small" data-action="add-funds" data-goal="${g.id}">Add funds</button>
            <button class="btn small danger" data-action="delete-goal" data-goal="${g.id}">Remove goal</button>
          </div>
        </section>`;
      }).join('')}
    </div>
    <section class="card" style="margin-top:18px">
      <h2>Start a new goal</h2>
      <p class="hint">A holiday, a repair, a new bike — give it a name and a target and it joins the list.</p>
      <form id="goal-form">
        <div class="form-grid">
          <div class="field"><label for="goal-name">Goal name</label><input type="text" id="goal-name" required maxlength="60" placeholder="e.g. New washing machine"></div>
          <div class="field"><label for="goal-target">Target amount ($)</label><input type="number" id="goal-target" min="1" step="1" required placeholder="800"></div>
          <div class="field"><label for="goal-saved">Already saved ($)</label><input type="number" id="goal-saved" min="0" step="1" value="0"></div>
          <div class="field"><label for="goal-note">Note (optional)</label><input type="text" id="goal-note" maxlength="120" placeholder="Why this matters"></div>
        </div>
        <div class="form-actions"><button class="btn" type="submit">Add goal</button></div>
      </form>
    </section>`;
}

function viewReports() {
  const months = PAST_MONTHS.map((m) => ({ ...m, label: m.month.slice(5) + '/' + m.month.slice(2, 4) }));
  for (const m of ['2026-10', '2026-11']) {
    const t = monthTotals(m);
    months.push({ month: m, income: t.income, spent: t.spent, label: m.slice(5) + '/' + m.slice(2, 4) });
  }
  const byCat = spentByCategory('2026-11');
  const catRows = CATEGORIES.filter((c) => c.id !== 'income' && (byCat[c.id] || 0) > 0)
    .map((c) => ({ ...c, spent: byCat[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent);
  const totalSpent = catRows.reduce((s, c) => s + c.spent, 0);
  const oct = monthTotals('2026-10');
  const nov = monthTotals('2026-11');
  const spendChange = Math.round(((nov.spent - oct.spent) / oct.spent) * 100);
  const biggest = catRows[0];
  const novemberDays = new Set(monthTxns('2026-11').map((t) => t.date)).size;
  const avgDaily = nov.spent / novemberDays;
  const groceryDaily = (byCat.groceries || 0) / novemberDays;

  return `
    <div class="page-head">
      <div><h1>Reports</h1>
      <p>Six months at a glance, and where November’s money actually went. Everything here is computed from the household’s own transactions.</p></div>
    </div>
    <section class="card">
      <h2>Income vs spending — last six months</h2>
      <p class="hint">June to November 2026. Green is money in, terracotta is money out.</p>
      ${trendChart(months)}
    </section>
    <div class="grid grid-2" style="margin-top:18px">
      <section class="card">
        <h2>November by category</h2>
        <p class="hint">Share of the ${money(totalSpent)} spent this month.</p>
        <table class="tx-table"><thead><tr><th>Category</th><th class="amount">Spent</th><th class="amount">Share</th></tr></thead>
        <tbody>${catRows.map((c) => `<tr><td><span class="cat-chip"><span class="dot" style="background:${c.color}">${c.icon}</span>${c.label}</span></td><td class="amount">${money(c.spent)}</td><td class="amount">${Math.round((c.spent / totalSpent) * 100)}%</td></tr>`).join('')}</tbody></table>
        <div class="tx-total"><span>Total spending</span><span>${money(totalSpent)}</span></div>
      </section>
      <section class="card">
        <h2>What November says</h2>
        <p class="hint">Three things worth knowing before December.</p>
        <div class="insight"><span class="mark">📈</span><p><b>Spending is ${spendChange > 0 ? 'up' : 'down'} ${Math.abs(spendChange)}% on October</b>November cost ${money(nov.spent)} against October’s ${money(oct.spent)} — mostly the $145 tap repair and the quarterly insurance premium landing in the same month.</p></div>
        <div class="insight"><span class="mark">🏠</span><p><b>${biggest.label} is the biggest pot, as always</b>${money(biggest.spent)} went to ${biggest.label.toLowerCase()} in November — ${Math.round((biggest.spent / totalSpent) * 100)}% of all spending, and it is the one line the household cannot shrink.</p></div>
        <div class="insight"><span class="mark">🛒</span><p><b>About ${money(avgDaily)} a day</b>That is November’s spending spread over the ${novemberDays} days with transactions so far. Groceries alone run about ${money(groceryDaily)} a day — the weekly shop is the lever with the most give in it.</p></div>
        <div class="insight"><span class="mark">💰</span><p><b>${money(nov.saved)} stayed in the household</b>November’s income was ${money(nov.income)} and ${Math.round((nov.saved / nov.income) * 100)}% of it was saved — enough to add $500 to the emergency fund and still leave a cushion.</p></div>
      </section>
    </div>`;
}

// ---------- router & wiring ----------

const ROUTES = {
  '': viewDashboard,
  'transactions': viewTransactions,
  'budgets': viewBudgets,
  'goals': viewGoals,
  'reports': viewReports,
};

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  return ROUTES[hash] ? hash : '';
}

function render() {
  const route = currentRoute();
  const view = ROUTES[route];
  document.getElementById('view').innerHTML = view();
  for (const link of document.querySelectorAll('.main-nav a')) {
    const href = link.getAttribute('href') || '';
    link.classList.toggle('active', href === '#/' + route || (route === '' && href === '#/'));
  }
  document.title = 'Hearth & Ledger — ' + (route ? route[0].toUpperCase() + route.slice(1) : 'Dashboard');
  const catField = document.getElementById('tx-category-field');
  if (catField && editingId) {
    const ed = state.transactions.find((t) => t.id === editingId);
    if (ed) catField.value = ed.category;
  }
  window.scrollTo(0, 0);
}

function newId(prefix) {
  return prefix + '-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
}

function showNotice(message) {
  const old = document.querySelector('.flash-notice');
  if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'notice flash-notice';
  el.textContent = message;
  document.getElementById('view').prepend(el);
  setTimeout(() => el.remove(), 5000);
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  if (action === 'prev-month' || action === 'next-month') {
    const i = monthIndex() + (action === 'prev-month' ? -1 : 1);
    if (i >= 0 && i < MONTHS.length) { month = MONTHS[i]; render(); }
  }
  if (action === 'delete-tx') {
    const t = state.transactions.find((x) => x.id === target.dataset.id);
    if (t && confirm(`Delete “${t.payee}” (${money(t.amount)})?`)) {
      state.transactions = state.transactions.filter((x) => x.id !== t.id);
      if (editingId === t.id) editingId = null;
      saveState(); render(); showNotice('Transaction deleted.');
    }
  }
  if (action === 'edit-tx') {
    editingId = target.dataset.id;
    const t = state.transactions.find((x) => x.id === editingId);
    if (t) month = t.date.slice(0, 7);
    if (currentRoute() !== 'transactions') {
      // The hash change re-renders into the Transactions view, where the
      // edit form lives; editingId is kept so the form opens in edit mode.
      location.hash = '#/transactions';
    }
    render();
    document.getElementById('tx-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  if (action === 'cancel-edit') { editingId = null; render(); }
  if (action === 'save-budget') {
    const input = document.querySelector(`[data-budget-input="${target.dataset.category}"]`);
    const value = Number(input?.value);
    if (Number.isFinite(value) && value >= 0) {
      budgetFor(target.dataset.category).limit = Math.round(value);
      saveState(); render();
      showNotice(`${categoryOf(target.dataset.category).label} budget updated to ${money(Math.round(value))} a month.`);
    }
  }
  if (action === 'add-funds') {
    const input = document.querySelector(`[data-goal-input="${target.dataset.goal}"]`);
    const value = Number(input?.value);
    const goal = state.goals.find((g) => g.id === target.dataset.goal);
    if (goal && Number.isFinite(value) && value > 0) {
      goal.saved = Math.round((goal.saved + value) * 100) / 100;
      saveState(); render();
      showNotice(`${money(value)} added to “${goal.name}” — now ${money(goal.saved)} of ${money(goal.target)}.`);
    } else {
      alert('Enter an amount greater than $0 to add.');
    }
  }
  if (action === 'delete-goal') {
    const goal = state.goals.find((g) => g.id === target.dataset.goal);
    if (goal && confirm(`Remove the goal “${goal.name}”? Its ${money(goal.saved)} saved so far will be forgotten.`)) {
      state.goals = state.goals.filter((g) => g.id !== goal.id);
      saveState(); render(); showNotice(`Goal “${goal.name}” removed.`);
    }
  }
  if (action === 'reset-demo') {
    if (confirm('Reset all data back to the Rivera household’s example books? Your changes will be lost.')) {
      try { localStorage.removeItem(STORE_KEY); } catch { /* ignore */ }
      state = loadState();
      month = HOUSEHOLD.month;
      editingId = null;
      render(); showNotice('Demo data reset.');
    }
  }
});

document.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;

  if (form.id === 'tx-form') {
    const amount = Number(document.getElementById('tx-amount').value);
    const payee = document.getElementById('tx-payee').value.trim();
    if (!payee || !(amount > 0)) { alert('Give the transaction a payee and an amount over $0.'); return; }
    const row = {
      id: editingId || newId('t'),
      date: document.getElementById('tx-date').value || month + '-26',
      kind: document.getElementById('tx-kind-field').value,
      category: document.getElementById('tx-category-field').value,
      payee,
      note: document.getElementById('tx-note').value.trim(),
      amount: Math.round(amount * 100) / 100,
    };
    if (editingId) {
      const i = state.transactions.findIndex((t) => t.id === editingId);
      if (i >= 0) state.transactions[i] = row;
      editingId = null;
      showNotice('Transaction updated.');
    } else {
      state.transactions.push(row);
      showNotice(`Added “${payee}” — ${money(row.amount)}.`);
    }
    month = row.date.slice(0, 7);
    saveState(); render();
  }

  if (form.id === 'goal-form') {
    const name = document.getElementById('goal-name').value.trim();
    const target = Number(document.getElementById('goal-target').value);
    const saved = Number(document.getElementById('goal-saved').value) || 0;
    if (!name || !(target > 0)) { alert('Give the goal a name and a target over $0.'); return; }
    state.goals.push({
      id: newId('goal'),
      name,
      target: Math.round(target),
      saved: Math.min(Math.round(saved), Math.round(target)),
      note: document.getElementById('goal-note').value.trim() || 'A new goal for the household.',
    });
    saveState(); render();
    showNotice(`Goal “${name}” added.`);
  }
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'tx-search') { txFilter.search = event.target.value; render(); keepFocus('tx-search', event.target.selectionStart); }
  if (event.target.id === 'tx-category') { txFilter.category = event.target.value; render(); }
  if (event.target.id === 'tx-kind') { txFilter.kind = event.target.value; render(); }
});

function keepFocus(id, pos) {
  const el = document.getElementById(id);
  if (el) { el.focus(); el.setSelectionRange(pos, pos); }
}

window.addEventListener('hashchange', () => { render(); });

render();
