import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import './QberChart.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function QberChart({ graphData }) {
  if (!graphData || !graphData.qber || graphData.qber.length === 0) {
    return (
      <motion.div
        className="chart-panel chart-empty"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <div className="chart-panel-header">
          <div className="chart-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2" strokeLinecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          </div>
          <h2 className="chart-title">Error Rate (QBER) Trend</h2>
        </div>
        <div className="chart-placeholder">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1" strokeLinecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          <p>Run an exchange to see chart data</p>
        </div>
      </motion.div>
    );
  }

  const qberCapped = graphData.qber.map(v => Math.min(v, 30));
  const labels = qberCapped.map((_, i) => `#${i + 1}`);
  const threshold = Array(qberCapped.length).fill(11);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Error Rate (QBER) %',
        data: qberCapped,
        segment: {
          borderColor: ctx => ctx.p0.parsed.y > 11 || ctx.p1.parsed.y > 11 ? '#ff3b5c' : '#00e5ff',
        },
        backgroundColor: (context) => {
          const chart = context.chart;
          const {ctx, chartArea} = chart;
          if (!chartArea) return null;
          const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
          // Safe zone (bottom)
          gradient.addColorStop(0, 'rgba(0, 229, 255, 0.05)');
          gradient.addColorStop(0.3, 'rgba(0, 229, 255, 0.4)');
          // Danger zone (top)
          gradient.addColorStop(0.6, 'rgba(255, 59, 92, 0.4)');
          gradient.addColorStop(1, 'rgba(255, 59, 92, 0.8)');
          return gradient;
        },
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: qberCapped.map(v => v > 11 ? '#ff3b5c' : (v > 5 ? '#ffb800' : '#00e5ff')),
        pointBorderColor: 'transparent',
        pointHoverRadius: 7,
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: qberCapped.map(v => v > 11 ? '#ff3b5c' : '#00e5ff'),
        pointHoverBorderWidth: 2,
      },
      {
        label: 'Eve Interception Limit (11%)',
        data: threshold,
        borderColor: 'rgba(255, 59, 92, 0.7)',
        borderWidth: 2,
        borderDash: [6, 4],
        pointRadius: 0,
        fill: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index',
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: {
          color: '#8b8fa8',
          font: { family: "'Inter', sans-serif", size: 11, weight: 500 },
          padding: 16,
          usePointStyle: true,
          pointStyleWidth: 10,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(12, 12, 29, 0.95)',
        titleColor: '#e8eaf6',
        bodyColor: '#8b8fa8',
        borderColor: 'rgba(0, 229, 255, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        titleFont: { family: "'Inter', sans-serif", size: 13, weight: 600 },
        bodyFont: { family: "'JetBrains Mono', monospace", size: 12 },
        displayColors: true,
        callbacks: {
          label: (ctx) => {
            if (ctx.dataset.label.includes('Limit')) return null;
            
            const qber = ctx.raw;
            if (qber > 11) {
              return [`QBER: ${qber}%`, `⚠️ STATUS: COMPROMISED (Eve Intercepting)`];
            } else if (qber > 5) {
              return [`QBER: ${qber}%`, `⚠️ STATUS: WARNING (Suspicious Noise)`];
            } else {
              return [`QBER: ${qber}%`, `✅ STATUS: SECURE (Normal Noise)`];
            }
          },
          labelColor: (ctx) => {
            const qber = ctx.raw;
            if (ctx.dataset.label.includes('Limit')) return { backgroundColor: 'transparent', borderColor: 'transparent' };
            if (qber > 11) return { backgroundColor: '#ff3b5c', borderColor: '#ff3b5c' };
            if (qber > 5) return { backgroundColor: '#ffb800', borderColor: '#ffb800' };
            return { backgroundColor: '#00e5ff', borderColor: '#00e5ff' };
          }
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255,255,255,0.03)',
          drawTicks: false,
        },
        ticks: {
          color: '#505470',
          font: { family: "'JetBrains Mono', monospace", size: 10 },
          padding: 8,
        },
        border: { color: 'rgba(255,255,255,0.06)' },
      },
      y: {
        grid: {
          color: 'rgba(255,255,255,0.03)',
          drawTicks: false,
        },
        ticks: {
          color: '#505470',
          font: { family: "'JetBrains Mono', monospace", size: 10 },
          padding: 8,
          callback: (val) => `${val}%`,
        },
        border: { color: 'rgba(255,255,255,0.06)' },
        min: 0,
      },
    },
  };

  return (
    <motion.div
      className="chart-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      <div className="chart-panel-header">
        <div className="chart-header-left">
          <div className="chart-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2" strokeLinecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          </div>
          <h2 className="chart-title">Error Rate (QBER) Trend</h2>
        </div>
        
        <div className="chart-legend-explainer">
          <div className="explainer-item"><span className="explainer-dot safe"></span> &lt; 5% Safe</div>
          <div className="explainer-item"><span className="explainer-dot warn"></span> 5-11% Warn</div>
          <div className="explainer-item"><span className="explainer-dot danger"></span> &gt; 11% Danger (Eve)</div>
        </div>

        <span className="chart-badge">{graphData.qber.length} snapshots</span>
      </div>
      <div className="chart-container">
        <Line data={chartData} options={options} />
      </div>
    </motion.div>
  );
}
