import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import './AliceBobEve.css';

export default function AliceBobEve({ attack, isExchanging, sender = "Alice", receiver = "Bob", explainMode }) {
  const [packets, setPackets] = useState([]);

  // Generate a stream of packets passing through the bridge
  useEffect(() => {
    if (!isExchanging) return;
    const list = Array.from({ length: 4 }).map((_, i) => ({
      id: i,
      delay: i * 0.6 // Stagger their starting times inside the pipe
    }));
    setPackets(list);
  }, [attack, isExchanging]);

  return (
    <div className="energy-system-container">
      {/* Sender Node */}
      <div className="energy-node alice" style={{ position: 'relative' }}>
        <AnimatePresence>
          {explainMode && <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0}} className="explain-tooltip">💡 Sender encodes quantum bits</motion.div>}
        </AnimatePresence>
        <div className="node-icon">{sender ? sender.charAt(0).toUpperCase() : 'O'}</div>
        <span className="node-label">{sender || 'Origin'}</span>
        {explainMode && <span style={{fontSize:'10px', color:'var(--accent-cyan)', marginTop:'4px', fontWeight:'bold'}}>Alice → Sender</span>}
      </div>

      {/* Middle Quantum Pipe */}
      <div className="quantum-pipe-wrapper" style={{ position: 'relative' }}>
        <AnimatePresence>
          {explainMode && !attack && <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0}} className="explain-tooltip" style={{top: '-20px', left: '50%', transform: 'translateX(-50%)'}}>💡 Photons travel through fiber</motion.div>}
        </AnimatePresence>
        <span className="pipe-title">Quantum Key Pipeline</span>
        
        <div className={`quantum-pipe ${attack ? 'pipe-compromised' : 'pipe-secure'}`}>
          {/* Glass glare effect for 3D realism */}
          <div className="pipe-glare"></div>

          {/* Traveling Encrypted Keys */}
          {isExchanging && packets.map((p) => (
            <div 
              key={p.id} 
              className={`data-packet ${attack ? 'packet-attacked' : 'packet-secure'}`}
              style={{ animationDelay: `${p.delay}s` }}
            >
              <div className="packet-icon"></div>
            </div>
          ))}

          {/* Eve Interceptor Clamp */}
          <AnimatePresence>
            {attack && (
              <motion.div
                className="eve-clamp"
                initial={{ opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -40 }}
                transition={{ type: 'spring', bounce: 0.6 }}
              >
                <div className="eve-box" style={{ position: 'relative' }}>
                  {explainMode && <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0}} className="explain-tooltip" style={{top: '-45px', borderColor: 'var(--accent-red)', color: 'var(--accent-red)'}}>💡 Eavesdropper measuring Qubits</motion.div>}
                  <span className="eve-box-title">EVE</span>
                  <span className="eve-box-sub">Eavesdropping</span>
                  {explainMode && <span style={{fontSize:'10px', color:'var(--accent-red)', marginTop:'4px', fontWeight:'bold'}}>Eve → Attacker</span>}
                </div>
                <div className="eve-laser"></div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Receiver Node */}
      <div className="energy-node bob" style={{ position: 'relative' }}>
        <AnimatePresence>
          {explainMode && <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0}} className="explain-tooltip" style={{borderColor: 'var(--accent-purple)'}}>💡 Receiver decoding basis</motion.div>}
        </AnimatePresence>
        <div className="node-icon">{receiver ? receiver.charAt(0).toUpperCase() : 'D'}</div>
        <span className="node-label">{receiver || 'Dest'}</span>
        {explainMode && <span style={{fontSize:'10px', color:'var(--accent-purple)', marginTop:'4px', fontWeight:'bold'}}>Bob → Receiver</span>}
      </div>

      {/* Visual Legend */}
      <div className="legend-panel">
        <div className="legend-item"><span className="legend-dot secure"></span> Secure</div>
        <div className="legend-item"><span className="legend-dot attack"></span> Attacked</div>
        <div className="legend-item"><span className="legend-icon">⚡</span> Pulse Flow</div>
        <div className="legend-item"><span className="legend-icon">👤</span> Eve (Hacker)</div>
      </div>
    </div>
  );
}
