import { motion, AnimatePresence } from 'framer-motion';
import './AlertsPanel.css';

export default function AlertsPanel({ alerts }) {
  return (
    <motion.div
      className="alerts-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
    >
      <div className="alerts-header">
        <div className="alerts-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-pink)" strokeWidth="2" strokeLinecap="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </div>
        <h2 className="alerts-title">Live Alerts</h2>
        {alerts.length > 0 && (
          <span className="alerts-count">{alerts.length}</span>
        )}
      </div>

      <div className="alerts-list">
        {alerts.length === 0 ? (
          <div className="alerts-empty">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1" strokeLinecap="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
            <p>No alerts — system nominal</p>
          </div>
        ) : (
          <AnimatePresence>
            {alerts.slice(-8).reverse().map((alert, i) => (
              <motion.div
                key={alert.id}
                className={`alert-item ${alert.severity}`}
                initial={{ opacity: 0, x: -20, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="alert-indicator" />
                <div className="alert-content">
                  <span className="alert-message">{alert.message}</span>
                  <span className="alert-time">{alert.time}</span>
                </div>
                <span className={`alert-severity-badge ${alert.severity}`}>
                  {alert.severity.toUpperCase()}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
}
