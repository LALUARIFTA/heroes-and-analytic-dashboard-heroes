export const DEFAULT_DATA = {
  profile: {
    name: 'Raka Pratama',
    storeName: 'Heroes Commerce',
    email: 'raka@example.com',
    currency: '$',
    emailAlerts: true,
    autoSync: true,
  },
  notifications: [
    { id: 'n1', title: 'New Order #51V4786FW', desc: 'Debra Holt paid $1,349.00 via Credit Card', time: '5m ago', read: false },
    { id: 'n2', title: 'Channel Sales Milestone', desc: 'E-commerce reached 42% of total monthly sales', time: '1h ago', read: false },
    { id: 'n3', title: 'Low Stock Alert', desc: 'Heroes Studio Mic Pro has only 6 units left', time: '3h ago', read: true },
  ],
  orders: [
    {
      id: '#51V4786FW',
      product: 'Heroes Beat Headphones',
      sku: 'N35A484',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=120&q=80',
      date: '31 Aug 2026',
      time: '10:18 AM',
      email: 'debra.holt@example.com',
      address: '4517 Washington Avenue, Manchester',
      paymentMode: 'Credit Card',
      status: 'Paid',
      channel: 'E-commerce',
      amount: 1349.00,
      monthIndex: 7
    },
    {
      id: '#46BR14S43',
      product: 'Heroes DJ Pro Headset',
      sku: 'J5G3720',
      image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=120&q=80',
      date: '03 Jun 2026',
      time: '02:36 PM',
      email: 'michelle.rivera@example.com',
      address: '123 Green Meadows, Seattle, WA',
      paymentMode: 'E-Wallet',
      status: 'Paid',
      channel: 'Website',
      amount: 2479.00,
      monthIndex: 5
    },
    {
      id: '#89KL20P11',
      product: 'Aero Smart Watch S9',
      sku: 'W92X110',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=120&q=80',
      date: '14 Jul 2026',
      time: '09:12 AM',
      email: 'arjun.nair@example.com',
      address: '882 Sunset Blvd, Los Angeles, CA',
      paymentMode: 'Credit Card',
      status: 'Paid',
      channel: 'Online Store',
      amount: 1890.00,
      monthIndex: 6
    },
    {
      id: '#72MN84Q09',
      product: 'Mechanical Keychron K8',
      sku: 'K84M201',
      image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=120&q=80',
      date: '22 Oct 2026',
      time: '04:45 PM',
      email: 'clara.vance@example.com',
      address: '214 Pine Street, Austin, TX',
      paymentMode: 'Bank Transfer',
      status: 'Pending',
      channel: 'E-commerce',
      amount: 920.00,
      monthIndex: 9
    },
    {
      id: '#33ZX91B55',
      product: 'Sony Alpha Lens 35mm',
      sku: 'L35F140',
      image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=120&q=80',
      date: '11 Nov 2026',
      time: '11:05 AM',
      email: 'daniel.kim@example.com',
      address: '742 Evergreen Terrace, Chicago, IL',
      paymentMode: 'Credit Card',
      status: 'Paid',
      channel: 'Online Store',
      amount: 3150.00,
      monthIndex: 10
    },
    {
      id: '#19RT65C88',
      product: 'Minimalist Desk Lamp',
      sku: 'D12L009',
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=120&q=80',
      date: '04 Dec 2026',
      time: '03:20 PM',
      email: 'nadia.putri@example.com',
      address: '19 Orchard Road, Singapore',
      paymentMode: 'E-Wallet',
      status: 'Cancelled',
      channel: 'Retail',
      amount: 640.00,
      monthIndex: 11
    }
  ],
  products: [
    { id: 'PRD-001', name: 'Heroes Beat Headphones', sku: 'N35A484', category: 'Audio', price: 1349, stock: 42, status: 'Active', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=120&q=80' },
    { id: 'PRD-002', name: 'Heroes DJ Pro Headset', sku: 'J5G3720', category: 'Audio', price: 2479, stock: 18, status: 'Active', image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=120&q=80' },
    { id: 'PRD-003', name: 'Aero Smart Watch S9', sku: 'W92X110', category: 'Wearables', price: 1890, stock: 27, status: 'Active', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=120&q=80' },
    { id: 'PRD-004', name: 'Mechanical Keychron K8', sku: 'K84M201', category: 'Accessories', price: 920, stock: 6, status: 'Low Stock', image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=120&q=80' },
    { id: 'PRD-005', name: 'Sony Alpha Lens 35mm', sku: 'L35F140', category: 'Camera', price: 3150, stock: 11, status: 'Active', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=120&q=80' }
  ],
  invoices: [
    { id: 'INV-2026-081', customer: 'Debra Holt', date: '31 Aug 2026', dueDate: '15 Sep 2026', amount: 1349, status: 'Paid' },
    { id: 'INV-2026-082', customer: 'Michelle Rivera', date: '03 Jun 2026', dueDate: '18 Jun 2026', amount: 2479, status: 'Paid' },
    { id: 'INV-2026-083', customer: 'Clara Vance', date: '22 Oct 2026', dueDate: '06 Nov 2026', amount: 920, status: 'Pending' },
    { id: 'INV-2026-084', customer: 'Daniel Kim', date: '11 Nov 2026', dueDate: '26 Nov 2026', amount: 3150, status: 'Paid' },
    { id: 'INV-2026-085', customer: 'Nadia Putri', date: '04 Dec 2026', dueDate: '19 Dec 2026', amount: 640, status: 'Overdue' }
  ],
  transactions: [
    { id: 'TRX-9012', reference: '#51V4786FW', method: 'Credit Card', date: '31 Aug 2026', type: 'Credit', amount: 1349, status: 'Completed' },
    { id: 'TRX-9013', reference: '#46BR14S43', method: 'E-Wallet', date: '03 Jun 2026', type: 'Credit', amount: 2479, status: 'Completed' },
    { id: 'TRX-9014', reference: 'SUP-4410', method: 'Bank Transfer', date: '10 Jul 2026', type: 'Debit', amount: 850, status: 'Completed' },
    { id: 'TRX-9015', reference: '#72MN84Q09', method: 'Bank Transfer', date: '22 Oct 2026', type: 'Credit', amount: 920, status: 'Pending' }
  ],
  customers: [
    { id: 'CUS-101', name: 'Debra Holt', email: 'debra.holt@example.com', location: 'Manchester, UK', ordersCount: 12, totalSpent: 8420, status: 'Active', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80' },
    { id: 'CUS-102', name: 'Michelle Rivera', email: 'michelle.rivera@example.com', location: 'Seattle, USA', ordersCount: 9, totalSpent: 6190, status: 'Active', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80' },
    { id: 'CUS-103', name: 'Arjun Nair', email: 'arjun.nair@example.com', location: 'Los Angeles, USA', ordersCount: 7, totalSpent: 4850, status: 'Active', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80' },
    { id: 'CUS-104', name: 'Clara Vance', email: 'clara.vance@example.com', location: 'Austin, USA', ordersCount: 4, totalSpent: 2140, status: 'Inactive', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80' }
  ],
  monthlySeries: {
    'This Year': {
      sales: [12200, 6400, 16100, 14300, 21200, 11300, 14917, 9400, 2400, 14300, 21300, 9100],
      expenses: [5100, 1800, 6500, 9100, 24000, 9300, 10900, 6000, 3400, 6500, 13100, 11800]
    },
    'Last Year': {
      sales: [9800, 8200, 13400, 11900, 17500, 10400, 12800, 11200, 7600, 12900, 18400, 14200],
      expenses: [4800, 3900, 7200, 6800, 14200, 8100, 9200, 7100, 5400, 7800, 11200, 9800]
    },
    'Last 6 Months': {
      sales: [14917, 9400, 2400, 14300, 21300, 9100],
      expenses: [10900, 6000, 3400, 6500, 13100, 11800]
    }
  }
};

export const PROFILE_AVATAR = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80';

export const AVATAR_FALLBACK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23EEF2FF'/%3E%3Ccircle cx='50' cy='38' r='18' fill='%234F46E5'/%3E%3Cpath d='M20 88c0-17 13-28 30-28s30 11 30 28' fill='%234F46E5'/%3E%3C/svg%3E";
export const PRODUCT_FALLBACK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='12' fill='%23F1F5F9'/%3E%3Crect x='25' y='28' width='50' height='44' rx='8' fill='%23CBD5E1'/%3E%3Ccircle cx='42' cy='46' r='6' fill='%2394A3B8'/%3E%3C/svg%3E";
