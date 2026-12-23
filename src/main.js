import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import './styles/dashboard.css';
import {
  ArrowDown, ArrowUp, Bell, ChartNoAxesColumnIncreasing, ChartNoAxesCombined,
  ChevronDown, ChevronUp, CircleAlert, CircleCheck, EllipsisVertical, Eye, FileText,
  Inbox, Info, LayoutGrid, Menu, Package, Pencil, Plus, RotateCcw, Search, Settings,
  ShoppingBag, Trash2, TrendingUp, User, Users, Wallet, X, createIcons,
} from 'lucide';
import { AVATAR_FALLBACK, DEFAULT_DATA, PRODUCT_FALLBACK, PROFILE_AVATAR } from './data/demo.js';
import { loadState, persistState } from './data/store.js';
import {
  CHANNEL_COLORS, destroyAllCharts, initAnalyticsCharts, initDashboardCharts, toggleSalesSeries,
} from './features/charts.js';
import { ENTITY_META, FORM_SCHEMAS, getStatusBadge, renderRecordTable } from './features/records.js';
import { escapeHtml, formatCurrency } from './lib/format.js';

const icons = {
  ArrowDown, ArrowUp, Bell, ChartNoAxesColumnIncreasing, ChartNoAxesCombined,
  ChevronDown, ChevronUp, CircleAlert, CircleCheck, EllipsisVertical, Eye, FileText,
  Inbox, Info, LayoutGrid, Menu, Package, Pencil, Plus, RotateCcw, Search, Settings,
  ShoppingBag, Trash2, TrendingUp, User, Users, Wallet, X,
};

function renderIcons() {
  createIcons({ icons });
}

function formatMoney(amount) {
  return escapeHtml(formatCurrency(amount, appState.profile.currency));
}

function renderTable(container, entity, filters) {
  renderRecordTable(container, entity, appState[entity], tableState[entity], {
    ...filters,
    currency: appState.profile.currency,
  });
  renderIcons();
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'layout-grid' },
  { id: 'products', label: 'Products', icon: 'package' },
  { id: 'analytics', label: 'Analytics', icon: 'chart-no-axes-combined' },
  { id: 'orders', label: 'Orders', icon: 'shopping-bag' },
  { id: 'invoices', label: 'Invoices', icon: 'file-text' },
  { id: 'transactions', label: 'Transactions', icon: 'wallet' },
  { id: 'customers', label: 'Customers', icon: 'users' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

let appState = loadState();
let currentRoute = 'dashboard';
let salesPeriod = 'This Year';
let dashboardOrderFilter = 'All';
let activeChannelFilter = null;

// Table state per entity
const tableState = {
  orders: { search: '', status: 'All', sortKey: 'amount', sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
  products: { search: '', status: 'All', sortKey: 'price', sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
  invoices: { search: '', status: 'All', sortKey: 'amount', sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
  transactions: { search: '', status: 'All', sortKey: 'amount', sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
  customers: { search: '', status: 'All', sortKey: 'totalSpent', sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
};

// Modal state
let crudContext = { entity: null, mode: 'create', editId: null };
let confirmCallback = null;

function saveState() {
  try {
    persistState(appState);
  } catch {
    showToast('Storage warning: unable to persist data.', 'error');
  }
}

function resetDefaultData() {
  appState = structuredClone(DEFAULT_DATA);
  saveState();
  activeChannelFilter = null;
  renderHeader();
  renderNotifications();
  renderPage();
  showToast('Demo data restored to default.', 'success');
}

function openSettingsReset() {
  openConfirmModal('Reset All Demo Data?', 'All custom edits will be replaced with the original default dataset.', () => {
    resetDefaultData();
  });
}

function formatCompactCurrency(val) {
  const sym = appState.profile?.currency || '$';
  const num = Number(val) || 0;
  if (num >= 1000000) return `${sym}${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${sym}${(num / 1000).toFixed(1)}K`;
  return `${sym}${num.toFixed(0)}`;
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const colors = {
    success: 'bg-slate-900 text-white border-emerald-500/40',
    error: 'bg-rose-600 text-white border-rose-400',
    info: 'bg-primary-600 text-white border-primary-400'
  };
  const iconName = type === 'error' ? 'circle-alert' : type === 'info' ? 'info' : 'circle-check';
  const el = document.createElement('div');
  el.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-tooltip border text-sm font-medium animate-enter ${colors[type] || colors.success}`;
  el.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4 shrink-0"></i><span>${escapeHtml(message)}</span>`;
  container.appendChild(el);
  renderIcons();
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3000);
}

function renderSidebar() {
  const nav = document.getElementById('sidebarNav');
  if (!nav) return;
  nav.innerHTML = NAV_ITEMS.map((item) => {
    const active = item.id === currentRoute;
    return `
      <button
        data-action="navigate" data-value="${item.id}" aria-current="${active ? 'page' : 'false'}"
        class="nav-btn w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
          active
            ? 'bg-primary-600 text-white shadow-md shadow-primary-600/25'
            : 'text-slate-500 hover:bg-primary-50 hover:text-primary-600'
        }"
        aria-label="${item.label}" title="${item.label}"
      >
        <i data-lucide="${item.icon}" class="w-[19px] h-[19px]"></i>
      </button>
    `;
  }).join('');
  renderIcons();
}

function navigateTo(route) {
  currentRoute = route;
  toggleMobileSidebar(false);
  renderSidebar();
  renderHeader();
  renderPage();
}

function renderHeader() {
  const { name, storeName } = appState.profile;
  document.getElementById('profileName').textContent = name;
  document.getElementById('profileStore').textContent = storeName;
  const subtitle = document.getElementById('topbarSubtitle');
  const title = document.getElementById('topbarTitle');
  if (currentRoute === 'dashboard') {
    subtitle.textContent = 'Welcome,';
    title.textContent = name;
  } else {
    const navObj = NAV_ITEMS.find((n) => n.id === currentRoute);
    subtitle.textContent = `${storeName} /`;
    title.textContent = navObj ? navObj.label : 'Dashboard';
  }
}

function toggleMobileSidebar(open) {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('mobileSidebarBackdrop');
  if (!sidebar || !backdrop) return;
  sidebar.classList.toggle('-translate-x-full', !open);
  sidebar.classList.toggle('invisible', !open);
  backdrop.classList.toggle('hidden', !open);
  document.getElementById('sidebarToggle').setAttribute('aria-expanded', String(open));
}

function toggleDropdown(panelId) {
  const target = document.getElementById(panelId);
  if (!target) return;
  const isHidden = target.classList.contains('hidden');
  closeAllDropdowns();
  if (isHidden) {
    target.classList.remove('hidden');
    document.querySelector(`[aria-controls="${panelId}"]`).setAttribute('aria-expanded', 'true');
  }
}

function closeAllDropdowns() {
  ['notifPanel', 'profilePanel'].forEach((id) => {
    const el = document.getElementById(id);
    el.classList.add('hidden');
    document.querySelector(`[aria-controls="${id}"]`).setAttribute('aria-expanded', 'false');
  });
}

function renderNotifications() {
  const list = document.getElementById('notifList');
  const dot = document.getElementById('notifDot');
  if (!list) return;
  const unreadCount = appState.notifications.filter((n) => !n.read).length;
  if (dot) dot.classList.toggle('hidden', unreadCount === 0);

  list.innerHTML = appState.notifications.map((n) => `
    <div data-action="read-notification" data-value="${escapeHtml(n.id)}" class="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-start gap-3 transition-colors ${n.read ? 'opacity-65' : 'bg-primary-50/30'}">
      <span class="mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.read ? 'bg-slate-300' : 'bg-primary-600'}"></span>
      <div class="min-w-0 flex-1">
        <p class="text-xs font-semibold text-slate-800">${escapeHtml(n.title)}</p>
        <p class="text-xs text-slate-500 mt-0.5 line-clamp-2">${escapeHtml(n.desc)}</p>
        <p class="text-[11px] text-slate-400 mt-1">${escapeHtml(n.time)}</p>
      </div>
    </div>
  `).join('');
}

function markNotificationRead(id) {
  const item = appState.notifications.find((n) => n.id === id);
  if (item) {
    item.read = true;
    saveState();
    renderNotifications();
  }
}

function markAllNotificationsRead() {
  appState.notifications.forEach((n) => (n.read = true));
  saveState();
  renderNotifications();
  showToast('All notifications marked as read.', 'info');
}

function handleGlobalSearch(val) {
  const query = val.trim();
  if (currentRoute === 'dashboard') {
    tableState.orders.search = query;
    tableState.orders.page = 1;
    renderDashboardOrdersTable();
  } else if (tableState[currentRoute]) {
    tableState[currentRoute].search = query;
    tableState[currentRoute].page = 1;
    renderPage();
  }
}

function computeMetrics() {
  const baseSales = 631929; // Base historical revenue so total aligns with ~642.3K
  const orderSum = appState.orders.reduce((acc, o) => acc + (o.status !== 'Cancelled' ? Number(o.amount) || 0 : 0), 0);
  const totalSales = baseSales + orderSum;
  const totalOrders = 757 + appState.orders.length;
  const totalProfit = Math.round(totalSales * 0.576);
  const totalVisitors = 5900 + appState.customers.length * 12;

  // Channel breakdown dynamically influenced by orders
  const channelCounts = { 'E-commerce': 42, Website: 13, 'Online Store': 34, Retail: 11 };
  appState.orders.forEach((o) => {
    if (channelCounts[o.channel] !== undefined) {
      channelCounts[o.channel] += 1;
    }
  });
  const totalWeight = Object.values(channelCounts).reduce((a, b) => a + b, 0);
  const channelPct = {
    'E-commerce': Math.round((channelCounts['E-commerce'] / totalWeight) * 100),
    Website: Math.round((channelCounts['Website'] / totalWeight) * 100),
    'Online Store': Math.round((channelCounts['Online Store'] / totalWeight) * 100),
    Retail: 0
  };
  channelPct.Retail = Math.max(1, 100 - channelPct['E-commerce'] - channelPct.Website - channelPct['Online Store']);

  return { totalSales, totalOrders, totalProfit, totalVisitors, channelPct };
}

function renderPage() {
  destroyAllCharts();
  const main = document.getElementById('mainContent');
  if (!main) return;

  switch (currentRoute) {
    case 'dashboard': renderDashboard(main); break;
    case 'products': renderEntityPage(main, 'products'); break;
    case 'analytics': renderAnalyticsPage(main); break;
    case 'orders': renderEntityPage(main, 'orders'); break;
    case 'invoices': renderEntityPage(main, 'invoices'); break;
    case 'transactions': renderEntityPage(main, 'transactions'); break;
    case 'customers': renderEntityPage(main, 'customers'); break;
    case 'settings': renderSettingsPage(main); break;
    default: renderDashboard(main);
  }
  renderIcons();
}

/* --- 6A. DASHBOARD (1:1 VISUAL CLONE) --- */
function renderDashboard(main) {
  const m = computeMetrics();
  main.innerHTML = `
    <!-- Row 1: 4 KPI Cards (1:1 Proportion) -->
    <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      ${renderKpiCard('Total Sales', formatCompactCurrency(m.totalSales), '+15.64%', 'More than last month', true, 'wallet', 'stagger-1')}
      ${renderKpiCard('Total Order', m.totalOrders.toLocaleString(), '-4.19%', 'Less than last month', false, 'shopping-bag', 'stagger-2')}
      ${renderKpiCard('Total Profit', formatCompactCurrency(m.totalProfit), '+5.71%', 'More than last month', true, 'trending-up', 'stagger-3')}
      ${renderKpiCard('Total Visitor', (m.totalVisitors / 1000).toFixed(1) + 'K', '+8.13%', 'More than last month', true, 'user', 'stagger-4')}
    </section>

    <!-- Row 2: Sales Statistics (8 cols) + Channel Sales (4 cols) -->
    <section class="grid grid-cols-1 xl:grid-cols-12 gap-5">
      <!-- Sales Statistics Card -->
      <div class="xl:col-span-8 bg-white rounded-2xl border border-slate-200/75 shadow-card p-5 sm:p-6 flex flex-col animate-enter">
        <div class="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <p class="text-xs font-medium text-slate-500">Sales Statistics</p>
            <h2 class="text-2xl font-display font-bold text-slate-900 mt-1">${escapeHtml(appState.profile.currency)}${m.totalSales.toLocaleString('en-US')}</h2>
          </div>

          <!-- Interactive Custom Legend -->
          <div class="flex items-center gap-5 self-center">
            <button data-action="toggle-series" data-value="0" aria-pressed="true" id="legendSales" class="flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-opacity">
              <span class="w-2.5 h-2.5 rounded-full bg-primary-600"></span> Sales
            </button>
            <button data-action="toggle-series" data-value="1" aria-pressed="true" id="legendExpenses" class="flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-opacity">
              <span class="w-2.5 h-2.5 rounded-full bg-accent-500"></span> Expenses
            </button>
          </div>

          <!-- Period Filter -->
          <select data-change="sales-period" aria-label="Sales period" class="h-9 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:border-primary-500 cursor-pointer">
            <option value="This Year" ${salesPeriod === 'This Year' ? 'selected' : ''}>This Year</option>
            <option value="Last Year" ${salesPeriod === 'Last Year' ? 'selected' : ''}>Last Year</option>
            <option value="Last 6 Months" ${salesPeriod === 'Last 6 Months' ? 'selected' : ''}>Last 6 Months</option>
          </select>
        </div>

        <div class="relative h-[265px] w-full">
          <canvas id="salesBarChart" role="img" aria-label="Monthly sales and expenses"></canvas>
        </div>
      </div>

      <!-- Channel Sales Card -->
      <div class="xl:col-span-4 bg-white rounded-2xl border border-slate-200/75 shadow-card p-5 sm:p-6 flex flex-col justify-between animate-enter">
        <div class="flex items-start justify-between">
          <div>
            <h2 class="text-base font-display font-bold text-slate-900">Channel Sales</h2>
            <p class="text-xs text-slate-400 mt-0.5">December 2026</p>
          </div>
          ${activeChannelFilter ? `<button data-action="filter-channel" class="text-xs font-semibold text-primary-600 bg-primary-50 px-2.5 py-1 rounded-lg hover:bg-primary-100">Clear: ${escapeHtml(activeChannelFilter)}</button>` : `
          <button data-action="navigate" data-value="analytics" title="View Analytics" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <i data-lucide="ellipsis-vertical" class="w-4 h-4"></i>
          </button>`}
        </div>

        <!-- Semi-Circle Arc Gauge -->
        <div class="relative h-[165px] w-full flex items-center justify-center my-2">
          <canvas id="channelGaugeChart" role="img" aria-label="Sales by channel"></canvas>
          <div class="absolute inset-0 flex flex-col items-center justify-end pb-4 pointer-events-none">
            <span class="text-3xl font-display font-extrabold text-slate-900">${escapeHtml(formatCompactCurrency(m.totalSales))}</span>
            <span class="text-xs font-medium text-slate-400 mt-0.5">Total Sales</span>
          </div>
        </div>

        <!-- Channel Legend List (Clickable Cross-Filter) -->
        <div class="space-y-2.5 pt-2">
          ${Object.entries(CHANNEL_COLORS).map(([channel, color]) => renderChannelRow(channel, m.channelPct[channel], color)).join('')}
        </div>
      </div>
    </section>

    <!-- Row 3: Recent Orders Table Card -->
    <section class="bg-white rounded-2xl border border-slate-200/75 shadow-card overflow-hidden animate-enter">
      <div class="p-5 sm:px-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100">
        <div class="flex items-center gap-3">
          <h2 class="text-base font-display font-bold text-slate-900">Recent Orders</h2>
          ${activeChannelFilter ? `<span class="text-xs font-medium bg-primary-50 text-primary-700 px-2.5 py-0.5 rounded-full">Channel: ${escapeHtml(activeChannelFilter)}</span>` : ''}
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <select data-change="order-status" aria-label="Recent order status" class="h-9 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:border-primary-500">
            <option value="All" ${dashboardOrderFilter === 'All' ? 'selected' : ''}>All statuses</option>
            <option value="Paid" ${dashboardOrderFilter === 'Paid' ? 'selected' : ''}>Paid Only</option>
            <option value="Pending" ${dashboardOrderFilter === 'Pending' ? 'selected' : ''}>Pending Only</option>
            <option value="Cancelled" ${dashboardOrderFilter === 'Cancelled' ? 'selected' : ''}>Cancelled Only</option>
          </select>
          <button data-action="edit-record" data-entity="orders" class="h-9 px-3.5 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Order
          </button>
        </div>
      </div>

      <div id="dashboardOrdersContainer"></div>
    </section>
  `;

  initDashboardCharts(appState.monthlySeries[salesPeriod], salesPeriod, m.channelPct, formatMoney, toggleChannelFilter);
  renderDashboardOrdersTable();
}

function renderKpiCard(title, value, trend, subtitle, isUp, icon, stagger) {
  const trendColor = isUp ? 'text-emerald-600' : 'text-rose-500';
  const arrow = isUp ? 'arrow-up' : 'arrow-down';
  return `
    <div class="kpi-card bg-white rounded-2xl border border-slate-200/75 shadow-card p-5 animate-enter ${stagger}">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-xs font-medium text-slate-500">${escapeHtml(title)}</p>
          <h3 class="text-2xl font-display font-bold text-slate-900 mt-1.5 tracking-tight">${escapeHtml(value)}</h3>
        </div>
        <div class="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
          <i data-lucide="${icon}" class="w-[18px] h-[18px]"></i>
        </div>
      </div>
      <div class="mt-3.5 flex items-center gap-1.5 text-xs">
        <span class="inline-flex items-center gap-0.5 font-semibold ${trendColor}">
          <i data-lucide="${arrow}" class="w-3.5 h-3.5"></i>${escapeHtml(trend)}
        </span>
        <span class="text-slate-400 truncate">${escapeHtml(subtitle)}</span>
      </div>
    </div>
  `;
}

function renderChannelRow(name, pct, color) {
  const isSelected = activeChannelFilter === name;
  return `
    <button data-action="filter-channel" data-value="${escapeHtml(name)}" aria-pressed="${isSelected}" class="w-full flex items-center justify-between px-2 py-1 rounded-lg text-xs transition-colors ${isSelected ? 'bg-primary-50 font-semibold text-primary-700' : 'hover:bg-slate-50 text-slate-600'}">
      <span class="flex items-center gap-2.5">
        <span class="w-2.5 h-2.5 rounded-full" style="background:${color}"></span>
        <span>${escapeHtml(name)}</span>
      </span>
      <span class="font-bold text-slate-800">${pct}%</span>
    </button>
  `;
}

function toggleChannelFilter(channel) {
  activeChannelFilter = channel && activeChannelFilter !== channel ? channel : null;
  renderPage();
}


function changeSalesPeriod(period) {
  salesPeriod = period;
  renderPage();
}

function renderDashboardOrdersTable() {
  const container = document.getElementById('dashboardOrdersContainer');
  if (!container) return;
  renderTable(container, 'orders', {
    statusOverride: dashboardOrderFilter,
    channelOverride: activeChannelFilter,
  });
}

/* --- 6B. ANALYTICS PAGE --- */
function renderAnalyticsPage(main) {
  const m = computeMetrics();
  main.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-enter">
      <div class="bg-white rounded-2xl border border-slate-200/75 shadow-card p-6">
        <h2 class="text-base font-display font-bold text-slate-900">Revenue Growth Trend</h2>
        <p class="text-xs text-slate-400 mt-0.5">Monthly net revenue trajectory (2026)</p>
        <div class="h-64 mt-4"><canvas id="analyticsLineChart"></canvas></div>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200/75 shadow-card p-6">
        <h2 class="text-base font-display font-bold text-slate-900">Channel Contribution</h2>
        <p class="text-xs text-slate-400 mt-0.5">Distribution across sales channels</p>
        <div class="h-64 mt-4"><canvas id="analyticsBarChart"></canvas></div>
      </div>
    </div>
    <div class="bg-white rounded-2xl border border-slate-200/75 shadow-card p-6 animate-enter">
      <h3 class="text-base font-display font-bold text-slate-900 mb-4">Executive Performance Summary</h3>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <p class="text-xs text-slate-500">Average Order Value</p>
          <p class="text-xl font-bold text-slate-900 mt-1">${formatMoney(m.totalSales / Math.max(1, m.totalOrders))}</p>
        </div>
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <p class="text-xs text-slate-500">Net Profit Margin</p>
          <p class="text-xl font-bold text-emerald-600 mt-1">57.6%</p>
        </div>
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <p class="text-xs text-slate-500">Active Customers</p>
          <p class="text-xl font-bold text-primary-600 mt-1">${appState.customers.length} VIP Accounts</p>
        </div>
      </div>
    </div>
  `;
  initAnalyticsCharts(appState.monthlySeries['This Year'].sales, m.channelPct);
}

function renderEntityPage(main, entity) {
  const meta = ENTITY_META[entity];
  const st = tableState[entity];
  main.innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200/75 shadow-card overflow-hidden animate-enter">
      <div class="p-5 sm:px-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-base font-display font-bold text-slate-900">${meta.title}</h2>
          <p class="text-xs text-slate-400 mt-0.5">Search, sort, and edit ${entity} in this browser.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative">
            <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input
              type="text"
              value="${escapeHtml(st.search)}"
              placeholder="Filter ${entity}..."
              data-input="table-search" data-entity="${entity}" aria-label="Filter ${entity}"
              class="h-9 pl-8 pr-3 text-xs border border-slate-200 rounded-xl focus:border-primary-500 w-44 sm:w-52"
            />
          </div>
          <select data-change="table-status" data-entity="${entity}" aria-label="Filter by status" class="h-9 px-3 text-xs font-medium border border-slate-200 rounded-xl bg-white focus:border-primary-500">
            ${meta.statuses.map((s) => `<option value="${s}" ${st.status === s ? 'selected' : ''}>${s === 'All' ? 'All Status' : s}</option>`).join('')}
          </select>
          <button data-action="edit-record" data-entity="${entity}" class="h-9 px-3.5 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl flex items-center gap-1.5 shadow-sm">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add ${meta.singular}
          </button>
        </div>
      </div>
      <div id="entityTableContainer"></div>
    </div>
  `;
  renderTable(document.getElementById('entityTableContainer'), entity);
}

function updateTableSearch(entity, val) {
  tableState[entity].search = val;
  tableState[entity].page = 1;
  renderTable(document.getElementById('entityTableContainer'), entity);
}

function updateTableStatus(entity, val) {
  tableState[entity].status = val;
  tableState[entity].page = 1;
  renderTable(document.getElementById('entityTableContainer'), entity);
}

function toggleSort(entity, key) {
  const st = tableState[entity];
  if (st.sortKey === key) {
    st.sortDir = st.sortDir === 'asc' ? 'desc' : 'asc';
  } else {
    st.sortKey = key;
    st.sortDir = 'asc';
  }
  refreshCurrentTable(entity);
}

function changePage(entity, page) {
  tableState[entity].page = Math.max(1, page);
  refreshCurrentTable(entity);
}

function toggleRowSelect(entity, id, isChecked) {
  const st = tableState[entity];
  if (isChecked && !st.selected.includes(id)) st.selected.push(id);
  if (!isChecked) st.selected = st.selected.filter((x) => x !== id);
  refreshCurrentTable(entity);
}

function toggleSelectAll(entity, control) {
  const st = tableState[entity];
  const visible = Array.from(control.closest('table').querySelectorAll('[data-change="row-selection"]'), (row) => row.dataset.value);
  st.selected = control.checked
    ? [...new Set([...st.selected, ...visible])]
    : st.selected.filter((id) => !visible.includes(id));
  refreshCurrentTable(entity);
}

function clearSelection(entity) {
  tableState[entity].selected = [];
  refreshCurrentTable(entity);
}

function resetEntityFilter(entity) {
  tableState[entity].search = '';
  tableState[entity].status = 'All';
  tableState[entity].page = 1;
  activeChannelFilter = null;
  dashboardOrderFilter = 'All';
  document.getElementById('globalSearchInput').value = '';
  renderPage();
}

function refreshCurrentTable(entity) {
  if (currentRoute === 'dashboard' && entity === 'orders') {
    renderDashboardOrdersTable();
  } else {
    renderTable(document.getElementById('entityTableContainer'), entity);
  }
}

function cycleOrderStatus(orderId) {
  const order = appState.orders.find((o) => o.id === orderId);
  if (!order) return;
  const cycle = ['Paid', 'Pending', 'Cancelled'];
  order.status = cycle[(cycle.indexOf(order.status) + 1) % cycle.length];
  saveState();
  renderPage();
  showToast(`Order ${order.id} status updated to ${order.status}.`, 'info');
}

/* --- 6E. SETTINGS PAGE --- */
function renderSettingsPage(main) {
  const p = appState.profile;
  main.innerHTML = `
    <div class="max-w-2xl bg-white rounded-2xl border border-slate-200/75 shadow-card p-6 animate-enter">
      <h2 class="text-base font-display font-bold text-slate-900">Workspace Settings</h2>
      <p class="text-xs text-slate-400 mt-0.5">Configure your Heroes Commerce profile and preferences.</p>

      <form data-submit="settings" class="mt-6 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1.5">Admin Name</label>
            <input name="name" value="${escapeHtml(p.name)}" required class="w-full h-10 px-3.5 text-sm border border-slate-200 rounded-xl focus:border-primary-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1.5">Brand Name</label>
            <input name="storeName" value="${escapeHtml(p.storeName)}" required class="w-full h-10 px-3.5 text-sm border border-slate-200 rounded-xl focus:border-primary-500" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1.5">Contact Email</label>
            <input name="email" type="email" value="${escapeHtml(p.email)}" required class="w-full h-10 px-3.5 text-sm border border-slate-200 rounded-xl focus:border-primary-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1.5">Currency Symbol</label>
            <select name="currency" class="w-full h-10 px-3.5 text-sm border border-slate-200 rounded-xl bg-white focus:border-primary-500">
              <option value="$" ${p.currency === '$' ? 'selected' : ''}>USD ($)</option>
              <option value="€" ${p.currency === '€' ? 'selected' : ''}>EUR (€)</option>
              <option value="₹" ${p.currency === '₹' ? 'selected' : ''}>INR (₹)</option>
              <option value="Rp " ${p.currency === 'Rp ' ? 'selected' : ''}>IDR (Rp)</option>
            </select>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button type="button" data-action="reset-demo" class="px-4 py-2 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl">Reset Default Data</button>
          <button type="submit" class="px-5 py-2.5 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl shadow-sm">Save Settings</button>
        </div>
      </form>
    </div>
  `;
}

function saveSettings(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  appState.profile.name = fd.get('name').trim();
  appState.profile.storeName = fd.get('storeName').trim();
  appState.profile.email = fd.get('email').trim();
  appState.profile.currency = fd.get('currency');
  saveState();
  showToast('Workspace settings saved.', 'success');
  navigateTo('dashboard');
}

function openCrudModal(entity, mode, editId = null) {
  crudContext = { entity, mode, editId };
  const modal = document.getElementById('crudModal');
  const title = document.getElementById('crudModalTitle');
  const fieldsEl = document.getElementById('crudFormFields');
  const item = mode === 'edit' ? appState[entity].find((x) => x.id === editId) : null;

  title.textContent = `${mode === 'edit' ? 'Edit' : 'Add New'} ${ENTITY_META[entity].singular}`;

  const schema = FORM_SCHEMAS[entity] || [];
  fieldsEl.innerHTML = schema.map((f) => {
    const val = item?.[f.name] ?? '';
    if (f.type === 'select') {
      return `
        <div>
          <label for="record-${f.name}" class="block text-xs font-semibold text-slate-700 mb-1">${f.label}</label>
          <select id="record-${f.name}" name="${f.name}" class="w-full h-10 px-3 text-sm border border-slate-200 rounded-xl bg-white focus:border-primary-500">
            ${f.options.map((opt) => `<option value="${opt}" ${val === opt ? 'selected' : ''}>${opt}</option>`).join('')}
          </select>
        </div>
      `;
    }
    return `
      <div>
        <label for="record-${f.name}" class="block text-xs font-semibold text-slate-700 mb-1">${f.label} ${f.required ? '<span class="text-rose-500">*</span>' : ''}</label>
        <input id="record-${f.name}" name="${f.name}" type="${f.type}" step="any" value="${escapeHtml(val)}" placeholder="${f.placeholder || ''}" ${f.required ? 'required' : ''} class="w-full h-10 px-3.5 text-sm border border-slate-200 rounded-xl focus:border-primary-500" />
      </div>
    `;
  }).join('');

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  renderIcons();
}

function closeCrudModal() {
  const modal = document.getElementById('crudModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function handleCrudSubmit(e) {
  e.preventDefault();
  const { entity, mode, editId } = crudContext;
  const fd = new FormData(e.target);
  const schema = FORM_SCHEMAS[entity];
  const payload = {};

  schema.forEach((f) => {
    const raw = fd.get(f.name);
    payload[f.name] = f.type === 'number' ? Number(raw) || 0 : String(raw || '').trim();
  });

  if (mode === 'create') {
    const prefix = { orders: '#HR', products: 'PRD-', invoices: 'INV-', transactions: 'TRX-', customers: 'CUS-' }[entity];
    payload.id = prefix + Math.floor(10000 + Math.random() * 90000);
    if (entity === 'orders') {
      payload.date = '11 Dec 2026';
      payload.time = '09:15 AM';
    }
    appState[entity].unshift(payload);
    showToast(`${ENTITY_META[entity].singular} created successfully.`, 'success');
  } else {
    const idx = appState[entity].findIndex((x) => x.id === editId);
    if (idx !== -1) {
      appState[entity][idx] = { ...appState[entity][idx], ...payload };
      showToast(`${ENTITY_META[entity].singular} updated successfully.`, 'success');
    }
  }

  saveState();
  closeCrudModal();
  renderPage();
}

function openDetailDrawer(entity, id) {
  const item = appState[entity].find((x) => x.id === id);
  if (!item) return;
  const drawer = document.getElementById('detailDrawer');
  const title = document.getElementById('detailDrawerTitle');
  const body = document.getElementById('detailDrawerBody');

  title.textContent = `${ENTITY_META[entity].singular} ${item.id}`;
  body.innerHTML = Object.entries(item)
    .filter(([k]) => !['image', 'avatar', 'monthIndex'].includes(k))
    .map(([k, v]) => `
      <div class="flex items-center justify-between py-2.5 border-b border-slate-100 text-sm">
        <span class="text-slate-400 capitalize">${escapeHtml(k)}</span>
        <span class="font-semibold text-slate-800 text-right">${k === 'amount' || k === 'price' || k === 'totalSpent' ? formatMoney(v) : k === 'status' ? getStatusBadge(v) : escapeHtml(v)}</span>
      </div>
    `).join('');

  drawer.classList.remove('hidden');
  drawer.classList.add('flex');
  renderIcons();
}

function closeDetailDrawer() {
  const drawer = document.getElementById('detailDrawer');
  drawer.classList.add('hidden');
  drawer.classList.remove('flex');
}

function openConfirmModal(title, message, onConfirm) {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMessage').textContent = message;
  confirmCallback = onConfirm;
  const modal = document.getElementById('confirmModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  renderIcons();
}

function closeConfirmModal() {
  const modal = document.getElementById('confirmModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  confirmCallback = null;
}

function confirmDeleteItem(entity, id) {
  openConfirmModal(`Delete ${ENTITY_META[entity].singular}?`, `Are you sure you want to permanently remove ${id}?`, () => {
    appState[entity] = appState[entity].filter((x) => x.id !== id);
    tableState[entity].selected = tableState[entity].selected.filter((x) => x !== id);
    saveState();
    renderPage();
    showToast(`${ENTITY_META[entity].singular} deleted.`, 'success');
  });
}

function bulkDelete(entity) {
  const count = tableState[entity].selected.length;
  if (count === 0) return;
  openConfirmModal(`Delete ${count} Selected Items?`, `This will permanently remove ${count} selected ${entity}.`, () => {
    const toRemove = new Set(tableState[entity].selected);
    appState[entity] = appState[entity].filter((x) => !toRemove.has(x.id));
    tableState[entity].selected = [];
    saveState();
    renderPage();
    showToast(`${count} items deleted.`, 'success');
  });
}

document.getElementById('confirmActionBtn').addEventListener('click', () => {
  confirmCallback?.();
  closeConfirmModal();
});

document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (control) {
    const { action, entity, value } = control.dataset;
    switch (action) {
      case 'navigate': navigateTo(value); closeAllDropdowns(); break;
      case 'open-sidebar': toggleMobileSidebar(true); break;
      case 'close-sidebar': toggleMobileSidebar(false); break;
      case 'toggle-panel': toggleDropdown(control.getAttribute('aria-controls')); break;
      case 'read-notification': markNotificationRead(value); break;
      case 'read-all': markAllNotificationsRead(); break;
      case 'reset-demo': closeAllDropdowns(); openSettingsReset(); break;
      case 'toggle-series': toggleSalesSeries(Number(value)); break;
      case 'filter-channel': toggleChannelFilter(value); break;
      case 'edit-record': openCrudModal(entity, value ? 'edit' : 'create', value); break;
      case 'view-record': openDetailDrawer(entity, value); break;
      case 'delete-record': confirmDeleteItem(entity, value); break;
      case 'close-record': closeCrudModal(); break;
      case 'close-detail': closeDetailDrawer(); break;
      case 'close-confirm': closeConfirmModal(); break;
      case 'sort': toggleSort(entity, value); break;
      case 'page': changePage(entity, Number(value)); break;
      case 'cycle-status': cycleOrderStatus(value); break;
      case 'bulk-delete': bulkDelete(entity); break;
      case 'clear-selection': clearSelection(entity); break;
      case 'reset-filter': resetEntityFilter(entity); break;
    }
  }
  if (!event.target.closest('#notifWrapper, #profileWrapper')) closeAllDropdowns();
});

document.addEventListener('input', ({ target }) => {
  if (target.dataset.input === 'global-search') handleGlobalSearch(target.value);
  if (target.dataset.input === 'table-search') updateTableSearch(target.dataset.entity, target.value);
});

document.addEventListener('change', ({ target }) => {
  const { change, entity, value } = target.dataset;
  switch (change) {
    case 'sales-period': changeSalesPeriod(target.value); break;
    case 'order-status': dashboardOrderFilter = target.value; tableState.orders.page = 1; renderDashboardOrdersTable(); break;
    case 'table-status': updateTableStatus(entity, target.value); break;
    case 'row-selection': toggleRowSelect(entity, value, target.checked); break;
    case 'page-selection': toggleSelectAll(entity, target); break;
  }
});

document.addEventListener('submit', (event) => {
  if (event.target.dataset.submit === 'record') handleCrudSubmit(event);
  if (event.target.dataset.submit === 'settings') saveSettings(event);
});

document.addEventListener('error', ({ target }) => {
  if (!(target instanceof HTMLImageElement) || !target.dataset.imageFallback) return;
  const kind = target.dataset.imageFallback;
  delete target.dataset.imageFallback;
  target.src = kind === 'avatar' ? AVATAR_FALLBACK : PRODUCT_FALLBACK;
}, true);

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  closeAllDropdowns();
  closeCrudModal();
  closeDetailDrawer();
  closeConfirmModal();
  toggleMobileSidebar(false);
});

document.getElementById('profileAvatar').src = PROFILE_AVATAR;
renderHeader();
renderSidebar();
renderNotifications();
renderPage();
