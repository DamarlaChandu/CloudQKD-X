import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './ControlPanel.css';

export default function ControlPanel({ 
  onRunExchange, 
  onRunAttack,
  isAttackRunning,
  setIsAttackRunning,
  isLoading, 
  isLive, 
  setIsLive, 
  onRecovery,
  sender,
  setSender,
  receiver,
  setReceiver,
  explainMode,
  setExplainMode,
  onRunDemo,
  demoMode,
  quantumSource,
  setQuantumSource
}) {
  return (
    <motion.div
      className="control-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <div className="panel-header">
        <div className="panel-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2" strokeLinecap="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
        </div>
        <h2 className="panel-title">Quantum Exchange Control</h2>
      </div>

      <div className="control-fields">
        <datalist id="node-options">
          <option value="Alice" />
          <option value="Bob" />
          <option value="Hackathon_Judge" />
          <option value="Quantum_Node_X" />
        </datalist>

        <div className="field-group">
          <label htmlFor="sender-field">Sender (Origin)</label>
          <div className="field-input">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input
              id="sender-field"
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="Sender node"
              disabled={isLive}
              list="node-options"
            />
          </div>
        </div>
        <div className="field-connector">
          <div className="connector-line" />
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-purple)" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          <div className="connector-line" />
        </div>
        <div className="field-group">
          <label htmlFor="receiver-field">Receiver (Dest)</label>
          <div className="field-input">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input
              id="receiver-field"
              type="text"
              value={receiver}
              onChange={(e) => setReceiver(e.target.value)}
              placeholder="Receiver node"
              disabled={isLive}
              list="node-options"
            />
          </div>
        </div>
      </div>

      {/* ═══ QUANTUM HARDWARE SELECTION ═══ */}
      <div className="hardware-selector" style={{ marginBottom: '20px', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
        <h4 style={{ margin: '0 0 10px 0', fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Hardware Source</h4>
        <div style={{ display: 'flex', gap: '10px' }}>
          <label style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px', borderRadius: '6px', cursor: 'pointer', border: quantumSource === 'sim' ? '1px solid var(--accent-cyan)' : '1px solid transparent', background: quantumSource === 'sim' ? 'rgba(0, 229, 255, 0.08)' : 'rgba(255, 255, 255, 0.05)', transition: 'all 0.3s ease' }}>
            <input type="radio" value="sim" checked={quantumSource === 'sim'} onChange={() => setQuantumSource('sim')} disabled={isLive} style={{ display: 'none' }} />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>
            <span style={{ fontSize: '13px', fontWeight: quantumSource === 'sim' ? 'bold' : 'normal', color: quantumSource === 'sim' ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>Edge Simulator</span>
          </label>
          <label style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px', borderRadius: '6px', cursor: 'pointer', border: quantumSource === 'ibm' ? '1px solid var(--accent-purple)' : '1px solid transparent', background: quantumSource === 'ibm' ? 'rgba(168, 85, 247, 0.08)' : 'rgba(255, 255, 255, 0.05)', transition: 'all 0.3s ease' }}>
            <input type="radio" value="ibm" checked={quantumSource === 'ibm'} onChange={() => setQuantumSource('ibm')} disabled={isLive} style={{ display: 'none' }} />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            <span style={{ fontSize: '13px', fontWeight: quantumSource === 'ibm' ? 'bold' : 'normal', color: quantumSource === 'ibm' ? 'var(--accent-purple)' : 'var(--text-muted)' }}>IBM Quantum</span>
          </label>
        </div>

        <AnimatePresence>
          {quantumSource === 'ibm' && (
            <motion.div 
              key="ibm"
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ padding: '12px', borderRadius: '6px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--accent-purple)', lineHeight: 1.5, fontWeight: 500 }}>
                  <span className="animate-pulse">📡 Authenticating with IBM Quantum Cloud...</span><br/>
                  Next transmission will dynamically pull your assigned QPU geometry (e.g. ibm_kingston).
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="control-actions">
        <motion.button
          id="btn-secure-exchange"
          className="btn btn-primary"
          onClick={() => onRunExchange(sender, receiver, false)}
          disabled={isLoading || isLive}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="btn-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </span>
          <span className="btn-text">{isLoading && !isLive ? '...' : 'Start Secure Transmission'}</span>
        </motion.button>

        <motion.button
          id="btn-simulate-attack"
          className="btn btn-danger"
          onClick={onRunAttack}
          disabled={isLoading || isLive}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="btn-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </span>
          <div style={{display:'flex', flexDirection:'column', alignItems:'flex-start'}}>
            <span className="btn-text">Simulate Hacker Attack</span>
            <span style={{fontSize:'10px', opacity:0.8, marginTop:'2px'}}>(Eve intercepts communication)</span>
          </div>
        </motion.button>

        <motion.button
          id="btn-system-recovery"
          className="btn btn-recovery"
          onClick={onRecovery}
          disabled={isLoading || isLive}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="btn-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
          </span>
          <span className="btn-text">Recover</span>
        </motion.button>

        <motion.button
          id="btn-run-demo"
          className="btn btn-demo"
          onClick={onRunDemo}
          disabled={isLoading || isLive || demoMode}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="btn-icon">
            🎬
          </span>
          <span className="btn-text">{demoMode ? 'Demo Running...' : 'Run Demo'}</span>
        </motion.button>
      </div>

      {/* WHY THIS MATTERS */}
      <div style={{ marginTop: '20px', padding: '16px', borderRadius: '8px', background: 'rgba(0, 229, 255, 0.05)', border: '1px solid rgba(0, 229, 255, 0.15)' }}>
        <h4 style={{ margin: '0 0 6px 0', fontSize: '13px', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          💡 Why this matters
        </h4>
        <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          Quantum communication can detect hacking instantly because any interception changes the data.
        </p>
      </div>

      <div className="live-stream-controls">
        <label className="stream-toggle">
          <input 
            type="checkbox" 
            checked={isLive} 
            onChange={(e) => setIsLive(e.target.checked)} 
          />
          <span className="toggle-slider"></span>
          <span className="toggle-label">
            {isLive ? '🔴 LIVE STREAM ACTIVE' : 'Start 1s Continuous Sync'}
          </span>
        </label>
        
        {isLive && (
          <label className="stream-toggle attack-toggle">
            <input 
              type="checkbox" 
              checked={isAttackRunning} 
              onChange={(e) => {
                if (e.target.checked) onRunAttack();
                else setIsAttackRunning(false);
              }} 
            />
            <span className="toggle-slider danger-slider"></span>
            <span className="toggle-label text-danger">Simulate Hacker Attack</span>
          </label>
        )}

        <label className="stream-toggle" style={{ marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
          <input 
            type="checkbox" 
            checked={explainMode} 
            onChange={(e) => setExplainMode(e.target.checked)} 
          />
          <span className="toggle-slider" style={{ boxShadow: explainMode ? '0 0 10px var(--accent-purple)' : 'none', background: explainMode ? 'var(--accent-purple)' : 'rgba(255, 255, 255, 0.1)' }}></span>
          <span className="toggle-label" style={{ color: explainMode ? 'var(--accent-cyan)' : 'var(--text-muted)', fontWeight: explainMode ? 'bold' : 'normal' }}>
            💡 Explain Mode (Judge View)
          </span>
        </label>
      </div>
    </motion.div>
  );
}
