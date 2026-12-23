import { AVATAR_FALLBACK, PRODUCT_FALLBACK } from '../data/demo.js';
import { escapeHtml, formatCurrency } from '../lib/format.js';

export const ENTITY_META = {
  orders: { title: 'Orders Management', singular: 'Order', statuses: ['All', 'Paid', 'Pending', 'Cancelled'] },
  products: { title: 'Products Catalog', singular: 'Product', statuses: ['All', 'Active', 'Low Stock'] },
  invoices: { title: 'Invoices & Billing', singular: 'Invoice', statuses: ['All', 'Paid', 'Pending', 'Overdue'] },
  transactions: { title: 'Payment Transactions', singular: 'Transaction', statuses: ['All', 'Completed', 'Pending'] },
  customers: { title: 'Customers Directory', singular: 'Customer', statuses: ['All', 'Active', 'Inactive'] },
};

export const FORM_SCHEMAS = {
  orders: [
    { name: 'product', label: 'Product Name', type: 'text', required: true },
    { name: 'sku', label: 'SKU Code', type: 'text', required: true },
    { name: 'email', label: 'Customer Email', type: 'email', required: true },
    { name: 'address', label: 'Shipping Address', type: 'text', required: true },
    { name: 'paymentMode', label: 'Payment Mode', type: 'select', options: ['Credit Card', 'E-Wallet', 'Bank Transfer'] },
    { name: 'channel', label: 'Sales Channel', type: 'select', options: ['E-commerce', 'Website', 'Online Store', 'Retail'] },
    { name: 'status', label: 'Status', type: 'select', options: ['Paid', 'Pending', 'Cancelled'] },
    { name: 'amount', label: 'Amount', type: 'number', required: true },
    { name: 'image', label: 'Product Image URL', type: 'text', placeholder: 'https://...' },
  ],
  products: [
    { name: 'name', label: 'Product Name', type: 'text', required: true },
    { name: 'sku', label: 'SKU', type: 'text', required: true },
    { name: 'category', label: 'Category', type: 'select', options: ['Audio', 'Wearables', 'Accessories', 'Camera'] },
    { name: 'price', label: 'Price', type: 'number', required: true },
    { name: 'stock', label: 'Stock Quantity', type: 'number', required: true },
    { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Low Stock'] },
    { name: 'image', label: 'Image URL', type: 'text' },
  ],
  invoices: [
    { name: 'customer', label: 'Customer Name', type: 'text', required: true },
    { name: 'date', label: 'Issued Date', type: 'text', required: true },
    { name: 'dueDate', label: 'Due Date', type: 'text', required: true },
    { name: 'amount', label: 'Amount', type: 'number', required: true },
    { name: 'status', label: 'Status', type: 'select', options: ['Paid', 'Pending', 'Overdue'] },
  ],
  transactions: [
    { name: 'reference', label: 'Reference ID', type: 'text', required: true },
    { name: 'method', label: 'Payment Method', type: 'select', options: ['Credit Card', 'E-Wallet', 'Bank Transfer'] },
    { name: 'date', label: 'Date', type: 'text', required: true },
    { name: 'type', label: 'Type', type: 'select', options: ['Credit', 'Debit'] },
    { name: 'amount', label: 'Amount', type: 'number', required: true },
    { name: 'status', label: 'Status', type: 'select', options: ['Completed', 'Pending'] },
  ],
  customers: [
    { name: 'name', label: 'Full Name', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'location', label: 'Location', type: 'text', required: true },
    { name: 'ordersCount', label: 'Total Orders', type: 'number', required: true },
    { name: 'totalSpent', label: 'Total Spent', type: 'number', required: true },
    { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
    { name: 'avatar', label: 'Avatar URL', type: 'text' },
  ],
};

export function getStatusBadge(status) {
  const map = {
    Paid: 'bg-emerald-100/90 text-emerald-700',
    Completed: 'bg-emerald-100/90 text-emerald-700',
    Active: 'bg-emerald-100/90 text-emerald-700',
    Pending: 'bg-amber-100/90 text-amber-700',
    'Low Stock': 'bg-amber-100/90 text-amber-700',
    Cancelled: 'bg-rose-100/90 text-rose-700',
    Overdue: 'bg-rose-100/90 text-rose-700',
    Inactive: 'bg-slate-100 text-slate-600',
  };
  const cls = map[status] || 'bg-slate-100 text-slate-600';
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold ${cls}">${escapeHtml(status)}</span>`;
}

export function renderRecordTable(container, entity, records, st, { statusOverride, channelOverride, currency }) {
  let rows = records;

  // Filter by status
  const activeStatus = statusOverride || st.status;
  if (activeStatus && activeStatus !== 'All') {
    rows = rows.filter((r) => r.status === activeStatus);
  }

  // Filter by channel (cross-filter from chart)
  if (channelOverride) {
    rows = rows.filter((r) => r.channel === channelOverride);
  }

  // Filter by search
  const q = (st.search || '').toLowerCase();
  if (q) {
    rows = rows.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(q)));
  }

  // Sort
  if (st.sortKey) {
    if (rows === records) rows = [...rows];
    rows.sort((a, b) => {
      const av = a[st.sortKey];
      const bv = b[st.sortKey];
      if (typeof av === 'number' && typeof bv === 'number') {
        return st.sortDir === 'asc' ? av - bv : bv - av;
      }
      return st.sortDir === 'asc'
        ? String(av ?? '').localeCompare(String(bv ?? ''))
        : String(bv ?? '').localeCompare(String(av ?? ''));
    });
  }

  // Pagination
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / st.pageSize));
  if (st.page > totalPages) st.page = totalPages;
  const start = (st.page - 1) * st.pageSize;
  const pageRows = rows.slice(start, start + st.pageSize);

  // Clean up stale selections
  st.selected = st.selected.filter((id) => rows.some((r) => r.id === id));
  const allPageSelected = pageRows.length > 0 && pageRows.every((r) => st.selected.includes(r.id));

  // Bulk Action Bar
  const bulkBar = st.selected.length > 0 ? `
    <div class="px-5 py-2.5 bg-primary-50 border-b border-primary-100 flex items-center justify-between text-xs">
      <span class="font-semibold text-primary-800">${st.selected.length} item(s) selected</span>
      <div class="flex items-center gap-2">
        <button data-action="bulk-delete" data-entity="${entity}" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700">Delete Selected</button>
        <button data-action="clear-selection" data-entity="${entity}" class="px-2.5 py-1.5 rounded-lg text-slate-600 hover:bg-white">Cancel</button>
      </div>
    </div>
  ` : '';

  if (pageRows.length === 0) {
    container.innerHTML = `
      ${bulkBar}
      <div class="py-14 px-6 text-center">
        <div class="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <i data-lucide="inbox" class="w-6 h-6"></i>
        </div>
        <p class="text-sm font-semibold text-slate-700">No matching ${entity} found</p>
        <p class="text-xs text-slate-400 mt-1">Try adjusting your search or filter criteria.</p>
        <button data-action="reset-filter" data-entity="${entity}" class="mt-4 px-4 py-2 text-xs font-semibold text-primary-600 bg-primary-50 hover:bg-primary-100 rounded-xl">Reset Filter</button>
      </div>
    `;
    return;
  }

  const headers = getEntityColumns(entity);

  container.innerHTML = `
    ${bulkBar}
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse min-w-[780px]">
        <thead>
          <tr class="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <th class="py-3.5 pl-5 pr-2 w-10">
              <input type="checkbox" ${allPageSelected ? 'checked' : ''} data-change="page-selection" data-entity="${entity}" aria-label="Select records on this page" class="rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer" />
            </th>
            ${headers.map((h) => `
              <th scope="col" class="py-3.5 px-3" aria-sort="${st.sortKey !== h.key ? 'none' : st.sortDir === 'asc' ? 'ascending' : 'descending'}">
                <button type="button" data-action="sort" data-entity="${entity}" data-value="${h.key}" class="flex items-center gap-1 uppercase hover:text-primary-600">
                  <span>${h.label}</span>
                  ${st.sortKey === h.key ? `<i data-lucide="${st.sortDir === 'asc' ? 'chevron-up' : 'chevron-down'}" class="w-3.5 h-3.5 text-primary-600"></i>` : ''}
                </button>
              </th>
            `).join('')}
            <th class="py-3.5 pl-3 pr-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 text-[13px]">
          ${pageRows.map((row) => renderTableRow(entity, row, st.selected.includes(row.id), currency)).join('')}
        </tbody>
      </table>
    </div>

    <!-- Pagination Footer -->
    <div class="px-5 py-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
      <span>Showing <strong class="text-slate-800">${start + 1}–${Math.min(start + st.pageSize, total)}</strong> of <strong class="text-slate-800">${total}</strong> entries</span>
      <div class="flex items-center gap-1.5">
        <button data-action="page" data-entity="${entity}" data-value="${st.page - 1}" ${st.page <= 1 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">Prev</button>
        <span class="px-2.5 py-1.5 font-semibold text-slate-700">Page ${st.page} / ${totalPages}</span>
        <button data-action="page" data-entity="${entity}" data-value="${st.page + 1}" ${st.page >= totalPages ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
      </div>
    </div>
  `;
}

function getEntityColumns(entity) {
  const map = {
    orders: [
      { key: 'product', label: 'Product' },
      { key: 'id', label: 'Order ID' },
      { key: 'date', label: 'Date' },
      { key: 'email', label: 'Email' },
      { key: 'address', label: 'Shipping Address' },
      { key: 'paymentMode', label: 'Payment Mode' },
      { key: 'status', label: 'Status' },
      { key: 'channel', label: 'Channel' },
      { key: 'amount', label: 'Amount' },
    ],
    products: [
      { key: 'name', label: 'Product' },
      { key: 'sku', label: 'SKU' },
      { key: 'category', label: 'Category' },
      { key: 'price', label: 'Price' },
      { key: 'stock', label: 'Stock' },
      { key: 'status', label: 'Status' },
    ],
    invoices: [
      { key: 'id', label: 'Invoice ID' },
      { key: 'customer', label: 'Customer' },
      { key: 'date', label: 'Issued Date' },
      { key: 'dueDate', label: 'Due Date' },
      { key: 'amount', label: 'Amount' },
      { key: 'status', label: 'Status' },
    ],
    transactions: [
      { key: 'id', label: 'Transaction ID' },
      { key: 'reference', label: 'Reference' },
      { key: 'method', label: 'Method' },
      { key: 'date', label: 'Date' },
      { key: 'type', label: 'Type' },
      { key: 'amount', label: 'Amount' },
      { key: 'status', label: 'Status' },
    ],
    customers: [
      { key: 'name', label: 'Customer' },
      { key: 'email', label: 'Email' },
      { key: 'location', label: 'Location' },
      { key: 'ordersCount', label: 'Orders' },
      { key: 'totalSpent', label: 'Total Spent' },
      { key: 'status', label: 'Status' },
    ],
  };
  return map[entity] || [];
}

function renderTableRow(entity, r, checked, currency) {
  let cells = '';
  if (entity === 'orders') {
    cells = `
      <td class="py-3.5 px-3">
        <div class="flex items-center gap-3">
          <img src="${escapeHtml(r.image || PRODUCT_FALLBACK)}" loading="lazy" data-image-fallback="product" alt="${escapeHtml(r.product)}" class="w-10 h-10 rounded-xl object-cover border border-slate-100 shrink-0" />
          <div class="min-w-0">
            <p class="font-semibold text-slate-800 truncate max-w-[160px]">${escapeHtml(r.product)}</p>
            <p class="text-[11px] text-slate-400">${escapeHtml(r.sku)}</p>
          </div>
        </div>
      </td>
      <td class="py-3.5 px-3 font-medium text-slate-700">${escapeHtml(r.id)}</td>
      <td class="py-3.5 px-3">
        <p class="text-slate-700">${escapeHtml(r.date)}</p>
        <p class="text-[11px] text-slate-400">${escapeHtml(r.time || '10:00 AM')}</p>
      </td>
      <td class="py-3.5 px-3 text-slate-600">${escapeHtml(r.email)}</td>
      <td class="py-3.5 px-3 text-slate-600 max-w-[180px] truncate" title="${escapeHtml(r.address)}">${escapeHtml(r.address)}</td>
      <td class="py-3.5 px-3 text-slate-600">${escapeHtml(r.paymentMode)}</td>
      <td class="py-3.5 px-3"><button type="button" data-action="cycle-status" data-value="${escapeHtml(r.id)}" title="Change order status">${getStatusBadge(r.status)}</button></td>
      <td class="py-3.5 px-3 text-slate-600">${escapeHtml(r.channel)}</td>
      <td class="py-3.5 px-3 font-semibold text-slate-900">${escapeHtml(formatCurrency(r.amount, currency))}</td>
    `;
  } else if (entity === 'products') {
    cells = `
      <td class="py-3.5 px-3">
        <div class="flex items-center gap-3">
          <img src="${escapeHtml(r.image || PRODUCT_FALLBACK)}" loading="lazy" data-image-fallback="product" alt="" class="w-10 h-10 rounded-xl object-cover border border-slate-100" />
          <span class="font-semibold text-slate-800">${escapeHtml(r.name)}</span>
        </div>
      </td>
      <td class="py-3.5 px-3 text-slate-500">${escapeHtml(r.sku)}</td>
      <td class="py-3.5 px-3 text-slate-600">${escapeHtml(r.category)}</td>
      <td class="py-3.5 px-3 font-semibold text-slate-900">${escapeHtml(formatCurrency(r.price, currency))}</td>
      <td class="py-3.5 px-3 text-slate-700">${r.stock} units</td>
      <td class="py-3.5 px-3">${getStatusBadge(r.status)}</td>
    `;
  } else if (entity === 'invoices') {
    cells = `
      <td class="py-3.5 px-3 font-semibold text-primary-600">${escapeHtml(r.id)}</td>
      <td class="py-3.5 px-3 font-medium text-slate-800">${escapeHtml(r.customer)}</td>
      <td class="py-3.5 px-3 text-slate-600">${escapeHtml(r.date)}</td>
      <td class="py-3.5 px-3 text-slate-600">${escapeHtml(r.dueDate)}</td>
      <td class="py-3.5 px-3 font-semibold text-slate-900">${escapeHtml(formatCurrency(r.amount, currency))}</td>
      <td class="py-3.5 px-3">${getStatusBadge(r.status)}</td>
    `;
  } else if (entity === 'transactions') {
    cells = `
      <td class="py-3.5 px-3 font-semibold text-slate-800">${escapeHtml(r.id)}</td>
      <td class="py-3.5 px-3 text-primary-600 font-medium">${escapeHtml(r.reference)}</td>
      <td class="py-3.5 px-3 text-slate-600">${escapeHtml(r.method)}</td>
      <td class="py-3.5 px-3 text-slate-600">${escapeHtml(r.date)}</td>
      <td class="py-3.5 px-3 font-medium ${r.type === 'Credit' ? 'text-emerald-600' : 'text-rose-600'}">${escapeHtml(r.type)}</td>
      <td class="py-3.5 px-3 font-semibold text-slate-900">${escapeHtml(formatCurrency(r.amount, currency))}</td>
      <td class="py-3.5 px-3">${getStatusBadge(r.status)}</td>
    `;
  } else if (entity === 'customers') {
    cells = `
      <td class="py-3.5 px-3">
        <div class="flex items-center gap-3">
          <img src="${escapeHtml(r.avatar || AVATAR_FALLBACK)}" loading="lazy" alt="" data-image-fallback="avatar" class="w-9 h-9 rounded-full object-cover border border-slate-200" />
          <span class="font-semibold text-slate-800">${escapeHtml(r.name)}</span>
        </div>
      </td>
      <td class="py-3.5 px-3 text-slate-600">${escapeHtml(r.email)}</td>
      <td class="py-3.5 px-3 text-slate-600">${escapeHtml(r.location)}</td>
      <td class="py-3.5 px-3 text-slate-700">${r.ordersCount}</td>
      <td class="py-3.5 px-3 font-semibold text-slate-900">${escapeHtml(formatCurrency(r.totalSpent, currency))}</td>
      <td class="py-3.5 px-3">${getStatusBadge(r.status)}</td>
    `;
  }

  return `
    <tr class="hover:bg-slate-50/80 transition-colors">
      <td class="py-3.5 pl-5 pr-2">
        <input type="checkbox" ${checked ? 'checked' : ''} data-change="row-selection" data-entity="${entity}" data-value="${escapeHtml(r.id)}" aria-label="Select ${escapeHtml(r.id)}" class="rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer" />
      </td>
      ${cells}
      <td class="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
        <div class="inline-flex items-center gap-1">
          <button data-action="view-record" data-entity="${entity}" data-value="${escapeHtml(r.id)}" title="View Detail" class="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50">
            <i data-lucide="eye" class="w-4 h-4"></i>
          </button>
          <button data-action="edit-record" data-entity="${entity}" data-value="${escapeHtml(r.id)}" title="Edit" class="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50">
            <i data-lucide="pencil" class="w-4 h-4"></i>
          </button>
          <button data-action="delete-record" data-entity="${entity}" data-value="${escapeHtml(r.id)}" title="Delete" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </div>
      </td>
    </tr>
  `;
}
