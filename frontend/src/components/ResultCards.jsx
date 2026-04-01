import { motion, AnimatePresence } from 'framer-motion';
import './ResultCards.css';

function MetricCard({ label, value, unit, icon, accentColor, delay = 0 }) {
  return (
    <motion.div
      className="metric-card glow-border"
      style={{ '--card-accent': accentColor }}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay }}
    >
      <div className="metric-icon-wrap">
        {icon}
      </div>
      <div className="metric-body">
        <span className="metric-label">{label}</span>
        <div className="metric-value-row">
          <span className="metric-value">{value}</span>
          {unit && <span className="metric-unit">{unit}</span>}
        </div>
      </div>
      <div className="metric-glow" />
    </motion.div>
  );
}

export default function ResultCards({ data }) {
  if (!data) return null;

  const qberColor = data.qber > 11 ? 'var(--accent-red)' :
                    data.qber > 5 ? 'var(--accent-amber)' : 'var(--accent-green)';

  return (
    <AnimatePresence mode="wait">
      <motion.div
        className="result-cards"
        key={JSON.stringify(data)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <MetricCard
          label="Error Rate (QBER)"
          value={data.qber}
          unit="%"
          accentColor={qberColor}
          delay={0}
          icon={
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          }
        />

        <MetricCard
          label="Channel Security"
          value={data.secure ? 'SECURE' : 'COMPROMISED'}
          accentColor={data.secure ? 'var(--accent-green)' : 'var(--accent-red)'}
          delay={0.1}
          icon={
            data.secure ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <line x1="9" y1="9" x2="15" y2="15" />
                <line x1="15" y1="9" x2="9" y2="15" />
              </svg>
            )
          }
        />

        <MetricCard
          label="Attack Detection"
          value={data.attack ? '🚨 DETECTED' : 'NONE'}
          accentColor={data.attack ? 'var(--accent-red)' : 'var(--accent-cyan)'}
          delay={0.2}
          icon={
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v.01" />
              <path d="M12 8v4" />
            </svg>
          }
        />

        <MetricCard
          label="AI Confidence"
          value={((data.confidence || 0) * 100).toFixed(1)}
          unit="%"
          accentColor="var(--accent-purple)"
          delay={0.3}
          icon={
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 2a4 4 0 0 1 4 4c0 1.95-2 4-4 6-2-2-4-4.05-4-6a4 4 0 0 1 4-4z" />
              <path d="M8 14s-4 2-4 6h16c0-4-4-6-4-6" />
            </svg>
          }
        />

        {data.qrng_seed && (
          <MetricCard
            label="QRNG Source Seed (True Randomness)"
            value={data.qrng_seed}
            accentColor="var(--accent-cyan)"
            delay={0.4}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242M12 12v9"/>
                <path d="m8 17 4 4 4-4"/>
              </svg>
            }
          />
        )}

        {data.ibm_info && (
          <MetricCard
            label={`Job ID: ${data.ibm_info.job_id}`}
            value={data.ibm_info.backend_name}
            unit={`(${data.ibm_info.qubits}Q)`}
            accentColor="#a855f7"
            delay={0.5}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <rect x="4" y="4" width="16" height="16" rx="2" ry="2"/>
                <path d="M9 9h6v6H9z"/>
                <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>
              </svg>
            }
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
