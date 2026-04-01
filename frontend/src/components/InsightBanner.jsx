import { motion } from 'framer-motion';
import './InsightBanner.css';

export default function InsightBanner({ insight, attack }) {
  if (!insight) return null;

  return (
    <motion.div
      className={`insight-banner ${attack ? 'attack' : 'normal'}`}
      initial={{ opacity: 0, y: -10, height: 0 }}
      animate={{ opacity: 1, y: 0, height: 'auto' }}
      transition={{ duration: 0.4, delay: 0.15 }}
      key={insight}
    >
      <div className="insight-icon">
        {attack ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M9 12l2 2 4-4"/>
          </svg>
        )}
      </div>
      <div className="insight-content">
        <span className="insight-label">Status Journey</span>
        <span className="insight-text">{insight}</span>
      </div>
      <div className="insight-pulse" />
    </motion.div>
  );
}
