import { motion } from 'framer-motion';
import './Header.css';

export default function Header({ systemStatus, user, onLogin, onLogout }) {
  return (
    <header className="header">
      <div className="header-inner">
        <motion.div
          className="header-brand"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="brand-text">
            <h1 id="app-title">CloudQKD-X</h1>
            <span className="brand-subtitle">Quantum Security Dashboard</span>
          </div>
        </motion.div>

        <motion.div
          className="header-status"
          style={{ display: 'flex', alignItems: 'center', gap: '20px' }}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className={`status-indicator ${systemStatus}`}>
            <span className="status-dot" />
            <span className="status-label">
              {systemStatus === 'secure' ? 'System Secure' :
               systemStatus === 'warning' ? 'Anomaly Detected' :
               systemStatus === 'danger' ? 'Attack Detected' : 'Awaiting Scan'}
            </span>
          </div>

          <div className="header-auth" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* 🛑 AUTH BUTTON HIDDEN FOR HACKATHON DEMO PURPOSES 🛑 */}
            {/* If Auth is fully connected later, uncomment this section. */}
          </div>
        </motion.div>
      </div>
    </header>
  );
}
