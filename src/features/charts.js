import {
  ArcElement, BarController, BarElement, CategoryScale, Chart, DoughnutController,
  Filler, LineController, LineElement, LinearScale, PointElement, Tooltip,
} from 'chart.js';

Chart.register(
  ArcElement, BarController, BarElement, CategoryScale, DoughnutController,
  Filler, LineController, LineElement, LinearScale, PointElement, Tooltip,
);

if (matchMedia('(prefers-reduced-motion: reduce)').matches) Chart.defaults.animation = false;

export const CHANNEL_COLORS = {
  'E-commerce': '#3730A3',
  Website: '#4F46E5',
  'Online Store': '#0EA5E9',
  Retail: '#F59E0B',
};

const channels = Object.keys(CHANNEL_COLORS);
const channelColors = Object.values(CHANNEL_COLORS);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const charts = {};

export function destroyAllCharts() {
  for (const [key, chart] of Object.entries(charts)) {
    chart.destroy();
    delete charts[key];
  }
}

export function initDashboardCharts(series, salesPeriod, channelPct, formatCurrency, onChannelSelect) {
  // 1. Grouped Bar Chart (Sales Statistics)
  const barCtx = document.getElementById('salesBarChart');
  if (barCtx) {
    const labels = salesPeriod === 'Last 6 Months' ? months.slice(6) : months;

    charts.salesBar = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Sales',
            data: series.sales,
            backgroundColor: '#4F46E5',
            hoverBackgroundColor: '#4338CA',
            borderRadius: { topLeft: 4, topRight: 4 },
            barPercentage: 0.72,
            categoryPercentage: 0.56,
          },
          {
            label: 'Expenses',
            data: series.expenses,
            backgroundColor: '#F59E0B',
            hoverBackgroundColor: '#D97706',
            borderRadius: { topLeft: 4, topRight: 4 },
            barPercentage: 0.72,
            categoryPercentage: 0.56,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#FFFFFF',
            titleColor: '#64748B',
            bodyColor: '#0F172A',
            borderColor: '#E2E8F0',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 12,
            titleFont: { size: 11, weight: '600' },
            bodyFont: { size: 13, weight: '700' },
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: { color: '#94A3B8', font: { size: 11 } }
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: '#F1F5F9', tickLength: 0 },
            ticks: {
              color: '#94A3B8',
              font: { size: 11 },
              stepSize: 5000,
              callback: (v) => (v === 0 ? '0' : `${v / 1000}K`)
            }
          }
        }
      }
    });
  }

  // 2. Semi-Circle Arc Gauge (Channel Sales)
  const gaugeCtx = document.getElementById('channelGaugeChart');
  if (gaugeCtx) {
    const values = channels.map((c) => channelPct[c]);
    charts.channelGauge = new Chart(gaugeCtx, {
      type: 'doughnut',
      data: {
        labels: channels,
        datasets: [{
          data: values,
          backgroundColor: channelColors,
          borderWidth: 0,
          hoverOffset: 4,
          borderRadius: 12,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        rotation: -100,
        circumference: 200,
        cutout: '82%',
        onClick: (_, elements) => {
          if (elements.length > 0) {
            const idx = elements[0].index;
            onChannelSelect(channels[idx]);
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 10,
            cornerRadius: 10,
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%`
            }
          }
        }
      }
    });
  }
}

export function initAnalyticsCharts(sales, channelPct) {
  const lineCtx = document.getElementById('analyticsLineChart');
  if (lineCtx) {
    charts.analyticsLine = new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: months,
        datasets: [{
          label: 'Net Revenue',
          data: sales,
          borderColor: '#4F46E5',
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          fill: true,
          tension: 0.38,
          pointRadius: 3,
          pointBackgroundColor: '#4F46E5'
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
  }

  const barCtx = document.getElementById('analyticsBarChart');
  if (barCtx) {
    charts.analyticsBar = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: channels,
        datasets: [{
          label: 'Share %',
          data: channels.map((channel) => channelPct[channel]),
          backgroundColor: channelColors,
          borderRadius: 8
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
  }
}

export function toggleSalesSeries(index) {
  if (!charts.salesBar) return;
  const visible = charts.salesBar.isDatasetVisible(index);
  charts.salesBar.setDatasetVisibility(index, !visible);
  charts.salesBar.update();
  const btnId = index === 0 ? 'legendSales' : 'legendExpenses';
  const el = document.getElementById(btnId);
  el.classList.toggle('opacity-40', visible);
  el.setAttribute('aria-pressed', String(!visible));
}
