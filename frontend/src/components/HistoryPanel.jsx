import { motion } from 'framer-motion';
import './HistoryPanel.css';

export default function HistoryPanel({ history, onReplay }) {
  if (!history || history.length === 0) {
    return (
      <div className="history-panel empty">
        <div className="history-icon empty-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        </div>
        <p>No quantum exchange history recorded yet.</p>
        <p className="history-hint">Login and initiate an exchange to see your ledger.</p>
      </div>
    );
  }

  return (
    <div className="history-panel">
      <div className="history-header">
        <h3>Encrypted Ledger</h3>
        <span className="history-count">{history.length} Sessions</span>
      </div>
      
      <div className="history-list">
        {history.map((session) => (
          <motion.div 
            key={session.id} 
            className={`history-item ${session.attack ? 'attack-logged' : 'secure-logged'}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="history-info">
              <span className="history-time">{new Date(session.timestamp).toLocaleTimeString()}</span>
              <div className="history-stats">
                <span className="stat-label">QBER: {session.qber.toFixed(1)}%</span>
                <span className={session.attack ? "stat-danger" : "stat-secure"}>
                  {session.attack ? "Intercepted" : "Verified"}
                </span>
              </div>
            </div>
            
            <button 
              className="replay-btn"
              onClick={() => onReplay(session)}
              title="Replay Session Simulation"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
