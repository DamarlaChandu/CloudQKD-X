import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import InsightBanner from './components/InsightBanner';
import ResultCards from './components/ResultCards';
import QberChart from './components/QberChart';
import AlertsPanel from './components/AlertsPanel';
import PredictionPanel from './components/PredictionPanel';
import ParticleField from './components/ParticleField';
import TiltCard from './components/TiltCard';
import AliceBobEve from './components/AliceBobEve';
import HistoryPanel from './components/HistoryPanel';
import { useSound } from './hooks/useSound';
import { auth, db } from './firebase';
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot, addDoc } from 'firebase/firestore';
import './App.css';

// In production, configure endpoints via Vercel Environment Variables
const API = import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '');
const WS_URL = import.meta.env.VITE_WS_URL || (import.meta.env.DEV
  ? 'ws://127.0.0.1:8000/ws/alerts'
  : `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws/alerts`);

export default function App() {
  const [data, setData] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [systemStatus, setSystemStatus] = useState('idle');
  const [exchangeCount, setExchangeCount] = useState(0);
  
  // Quantum Hardware Source State
  const [quantumSource, setQuantumSource] = useState('sim'); // 'sim' or 'ibm'

  // Custom Node Name State
  const [sender, setSender] = useState('Alice');
  const [receiver, setReceiver] = useState('Bob');
  
  // Real-time Mode State
  const [isLive, setIsLive] = useState(false);
  const [isAttackRunning, setIsAttackRunning] = useState(false);
  
  // Hackathon Presentation State
  const [explainMode, setExplainMode] = useState(false);
  
  // Demo Mode State
  const [demoMode, setDemoMode] = useState(false);
  const demoTimers = useRef([]);
  
  // Live Status Text
  const [statusText, setStatusText] = useState('✅ System ready — awaiting quantum exchange');
  
  // Key Visualization State
  const [keyVis, setKeyVis] = useState(null);
  
  // Buffer Anomaly Detection
  const [bufferDelay, setBufferDelay] = useState(0);
  
  // Defense Mode
  const [defenseMode, setDefenseMode] = useState(false);
  const [showDefensePrompt, setShowDefensePrompt] = useState(false);
  const defenseTimerRef = useRef(null);

  // Message Transmission State
  const [messageInput, setMessageInput] = useState('');
  const [transmissionState, setTransmissionState] = useState('idle'); // idle, encrypting, sending, decrypting, finished
  const [cipherText, setCipherText] = useState('');
  const [messageOutput, setMessageOutput] = useState('');
  
  // Firebase Auth & History State
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);

  const wsRef = useRef(null);
  const playSound = useSound();

  // Authentication Effect
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      // We intentionally do NOT wipe setHistory here, so unauthenticated local users 
      // can still see and replay their current session's exchanges seamlessly!
    });

    return () => unsubscribeAuth();
  }, []);

  // History Fetching Effect
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'users', user.uid, 'history'),
      orderBy('timestamp', 'desc')
    );
    const unsubscribeDB = onSnapshot(q, (snapshot) => {
      const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setHistory(logs);
    }, (error) => {
      console.warn("Firestore history error (check API keys or rules):", error.message);
    });

    return () => unsubscribeDB();
  }, [user]);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      playSound('success');
    } catch (err) {
      console.error("Login failed:", err);
      alert("System Auth Failed. Ensure Firebase API Keys are set in Vercel.");
    }
  };

  const handleLogout = () => {
    signOut(auth);
  };

  const fetchGraphData = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/graph-data`, { params: { _t: Date.now() } });
      setGraphData(res.data);
    } catch (err) {
      console.warn('Could not fetch graph data:', err.message);
    }
  }, []);

  const fetchPrediction = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/predict`, { params: { _t: Date.now() } });
      setPrediction(res.data);
    } catch (err) {
      console.warn('Could not fetch prediction:', err.message);
    }
  }, []);

  // Connect WebSocket
  useEffect(() => {
    const connectWs = () => {
      try {
        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;

        ws.onmessage = (event) => {
          const now = new Date();
          const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
          const isMsgAttack = event.data.includes('ALERT');
          const newAlert = {
            id: Date.now() + Math.random(),
            message: event.data,
            time: timeStr,
            severity: isMsgAttack ? 'high' : 'medium',
          };
          setAlerts((prev) => [...prev, newAlert]);
          if (isMsgAttack) {
            playSound('alert');
          }
        };

        ws.onclose = () => {
          setTimeout(connectWs, 3000);
        };

        ws.onerror = () => {};
      } catch (err) {
        console.warn('WebSocket connection failed:', err.message);
      }
    };

    connectWs();
    fetchGraphData();
    fetchPrediction();

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, [fetchGraphData, fetchPrediction, playSound]);

  const [narrative, setNarrative] = useState("System Idle. Waiting for quantum pulse...");

  // Dynamic Status Text
  useEffect(() => {
    if (demoMode) return; // demo controls its own status
    if (defenseMode) return; // defense controls its own status
    if (data?.attack || isAttackRunning) {
      setStatusText('⚠️ Eve is intercepting quantum communication!');
    } else if (data?.qber > 10) {
      setStatusText('⚠️ Suspicious activity detected — QBER elevated');
    } else if (data?.qber > 5) {
      setStatusText('⚡ Minor noise detected — channel under monitoring');
    } else if (data) {
      setStatusText('✅ Secure quantum communication established');
    } else {
      setStatusText('✅ System ready — awaiting quantum exchange');
    }
  }, [data, isAttackRunning, demoMode, defenseMode]);

  // Buffer Anomaly Detection — simulates network jitter during attacks
  useEffect(() => {
    if (data?.attack || isAttackRunning) {
      setBufferDelay(Math.random() * 200 + 100); // 100-300ms simulated lag
    } else {
      setBufferDelay(0);
    }
  }, [data?.attack, isAttackRunning]);

  const ignoreAttacksRef = useRef(0);

  // Defense Mode — show permission prompt when attack + buffer anomaly detected
  useEffect(() => {
    if ((data?.attack || isAttackRunning) && bufferDelay > 100 && !defenseMode && !showDefensePrompt && !demoMode && Date.now() > ignoreAttacksRef.current) {
      const promptTimer = setTimeout(() => {
        setShowDefensePrompt(true);
        playSound('alert');
      }, 300);
      return () => clearTimeout(promptTimer);
    }
  }, [data?.attack, isAttackRunning, bufferDelay, defenseMode, showDefensePrompt, demoMode]);

  // User approves defense
  const approveDefense = () => {
    setShowDefensePrompt(false);
    setDefenseMode(true);
  };

  // User dismisses defense
  const dismissDefense = () => {
    setShowDefensePrompt(false);
  };

  // Defense Action — neutralize attack, restore channel
  useEffect(() => {
    if (!defenseMode) return;
    
    playSound('click');
    setStatusText('🛡️ Defense Protocol Engaged — Neutralizing attack...');
    setNarrative('🛡️ DEFENSE MODE: Isolating Eve from quantum channel. Re-establishing secure handshake...');
    setSystemStatus('defending');
    
    // Notify backend
    axios.post(`${API}/defense`).catch(() => {});

    defenseTimerRef.current = setTimeout(() => {
      // Phase 2: Stabilizing
      setStatusText('🔵 Stabilizing quantum channel...');
      setNarrative('🛡️ DEFENSE MODE: Channel re-calibrated. Running integrity verification...');
      setBufferDelay(0);
      setIsAttackRunning(false);

      defenseTimerRef.current = setTimeout(() => {
        // Phase 3: Restored
        ignoreAttacksRef.current = Date.now() + 5000; // 5-SECOND IMMUNITY TO STALE IBM QUEUE DELAYS
        setData(prev => ({
          ...prev,
          qber: 2,
          attack: false,
          secure: true,
          insight: '🛡️ Defense Protocol: Attack neutralized, channel re-secured'
        }));
        generateKeys(false);
        setSystemStatus('secure');
        setDefenseMode(false);
        setStatusText('✅ System restored to secure state — Defense successful');
        setNarrative('✅ Defense complete. Eve has been blocked. Secure key exchange resumed.');
        playSound('success');
        
        // Sync backend
        axios.post(`${API}/secure`).catch(() => {});

        const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false });
        setAlerts(prev => [...prev, {
          id: Date.now(),
          message: '🛡️ DEFENSE PROTOCOL SUCCESS — Attack neutralized, channel restored',
          time: timeStr,
          severity: 'medium',
        }]);
      }, 1500);
    }, 1000);

    return () => {
      if (defenseTimerRef.current) clearTimeout(defenseTimerRef.current);
    };
  }, [defenseMode]);

  // Generate random binary key visualization
  const generateKeys = (isAttacked) => {
    const aliceKey = Array.from({length: 8}, () => Math.round(Math.random())).join('');
    const bobKey = isAttacked 
      ? aliceKey.split('').map((b, i) => i % 3 === 0 ? (b === '1' ? '0' : '1') : b).join('')
      : aliceKey;
    // Sifted key = matching bits
    const finalKey = aliceKey.split('').filter((b, i) => b === bobKey[i]).join('');
    setKeyVis({ alice: aliceKey, bob: bobKey, finalKey, match: !isAttacked });
    setTransmissionState('idle'); // Reset message transmission on new key
    setMessageOutput('');
    setCipherText('');
  };

  // Demo Mode Runner — Full storytelling: Secure → Attack → Buffer → Defense → Stabilize → Restore
  const runDemo = () => {
    if (demoMode) return;
    setDemoMode(true);
    playSound('click');
    setIsLive(false);
    setIsAttackRunning(false);
    setDefenseMode(false);
    setBufferDelay(0);
    
    // Clear any previous demo timers
    demoTimers.current.forEach(t => clearTimeout(t));
    demoTimers.current = [];

    // Step 1: 🟢 Normal secure exchange
    setStatusText('🎬 Demo: Initiating secure quantum key exchange...');
    setNarrative('🎬 Demo — Step 1/6: Normal BB84 key exchange begins.');
    setSystemStatus('secure');
    setData({ qber: 2, attack: false, secure: true, insight: 'Clean exchange - no interference', confidence: 0.97 });
    generateKeys(false);
    
    demoTimers.current.push(setTimeout(() => {
      // Step 2: ⚡ Rising QBER
      setStatusText('⚡ Demo: QBER rising — possible interference...');
      setNarrative('🎬 Demo — Step 2/6: QBER increasing, suspicious activity.');
      setSystemStatus('warning');
      setData({ qber: 8, attack: false, secure: true, insight: 'Elevated error rate detected', confidence: 0.82 });
      generateKeys(false);
    }, 1500));
    
    demoTimers.current.push(setTimeout(() => {
      // Step 3: 🔴 Eve attacks! + Buffer anomaly
      setStatusText('🚨 Demo: Eve detected! Channel compromised!');
      setNarrative('🎬 Demo — Step 3/6: Eve intercepting photons! Buffer anomaly detected.');
      setSystemStatus('danger');
      setData({ qber: 25, attack: true, secure: false, insight: 'Eavesdropper detected via QBER spike!', confidence: 0.99 });
      setBufferDelay(237);
      generateKeys(true);
      playSound('alert');
    }, 3000));
    
    demoTimers.current.push(setTimeout(() => {
      // Step 4: 🛡️ Defense activates
      setStatusText('🛡️ Demo: Defense Protocol Engaged — Neutralizing...');
      setNarrative('🎬 Demo — Step 4/6: Defense protocol activated! Blocking Eve from channel.');
      setSystemStatus('defending');
      // Keep attack data visible but show shield glow
    }, 4500));
    
    demoTimers.current.push(setTimeout(() => {
      // Step 5: 🔵 Stabilizing
      setStatusText('🔵 Demo: Stabilizing quantum channel...');
      setNarrative('🎬 Demo — Step 5/6: Channel re-calibrated. Running integrity check...');
      setBufferDelay(0);
      setData({ qber: 5, attack: false, secure: true, insight: 'Channel stabilizing...', confidence: 0.92 });
      generateKeys(false);
    }, 6000));
    
    demoTimers.current.push(setTimeout(() => {
      // Step 6: 🟢 Fully restored
      setStatusText('✅ Demo: System fully restored — Defense successful!');
      setNarrative('🎬 Demo — Step 6/6: Secure key established. Full system integrity confirmed.');
      setSystemStatus('secure');
      setData({ qber: 1.5, attack: false, secure: true, insight: 'System fully recovered and re-secured', confidence: 0.98 });
      generateKeys(false);
      playSound('success');
    }, 7500));
    
    demoTimers.current.push(setTimeout(() => {
      setDemoMode(false);
      setStatusText('✅ Demo complete — system operational');
      setNarrative('🎬 Demo complete. Full flow: 🟢 Secure → 🔴 Attack → ⚠️ Buffer → 🛡️ Defense → 🔵 Stabilize → 🟢 Restored.');
    }, 9000));
  };

  // Cleanup demo timers
  useEffect(() => {
    return () => demoTimers.current.forEach(t => clearTimeout(t));
  }, []);

  const isExecutingRef = useRef(false);

  // Run exchange logic modularized so it can be called by live timer
  const executeExchange = async (sender, receiver, attack, saveToHistory = true, showDelay = true) => {
    if (isExecutingRef.current) return;
    
    if (showDelay) setIsLoading(true);
    isExecutingRef.current = true;
    
    // NARRATIVE - Step 1
    if (quantumSource === 'ibm' && showDelay) {
      setStatusText('📡 Submitting Job to IBM Quantum Cloud...');
      setNarrative(`Connecting to physical QPU. Fetching true quantum bit properties...`);
    } else if (!isLive && showDelay) {
      setNarrative(`Step 1: ${sender} encoding and sending qubits over Quantum Channel...`);
    } else if (isLive) {
      setNarrative(`Live Stream Active: Bypassing manual narrative for continuous physics simulation.`);
    }

    try {
      const promises = [axios.get(`${API}/exchange`, { params: { sender, receiver, attack, source: quantumSource, _t: Date.now() } })];
      
      if (showDelay && quantumSource === 'ibm') {
        promises.push(new Promise(resolve => {
          setTimeout(() => {
            setStatusText('⏳ IBM Job Executing... Physical circuit running on Superconducting Qubits');
            setNarrative('Physical execution taking place on QPU. Awaiting read-out measurements...');
          }, 800);
          setTimeout(resolve, 2000); // 2s total delay for IBM simulation/hybrid cache
        }));
      } else if (showDelay) {
        promises.push(new Promise(resolve => {
          setTimeout(() => {
            // NARRATIVE - Step 2
            if (!isLive) setNarrative(`Step 2: Photons traveling securely to ${receiver}...`);
            setTimeout(resolve, 800);
          }, 600);
        }));
      }
      
      const [res] = await Promise.all(promises);
      let exchangeData = res.data;
      
      // If we are immune to attacks right now (clearing out old queue backlog), force secure data
      if (Date.now() < ignoreAttacksRef.current) {
         exchangeData = { ...exchangeData, attack: false, secure: true, insight: "Clear", qber: 2.0 };
      }
      
      setData(exchangeData);
      setExchangeCount((c) => c + 1);
      generateKeys(exchangeData.attack);

      if (exchangeData.attack) {
        setSystemStatus('danger');
        if (showDelay && !isLive) playSound('alert');
        else if (isLive && !defenseMode) playSound('alert');
      } else if (exchangeData.qber > 5) {
        setSystemStatus('warning');
        if (showDelay) playSound('success');
      } else {
        setSystemStatus('secure');
        if (showDelay) playSound('success');
      }

      // NARRATIVE - Step 3 & 4
      if (!isLive && showDelay) {
        if (exchangeData.attack) {
          setNarrative(`Step 3: WARNING! Eve detected interference measuring the channel!`);
          setTimeout(() => {
            setNarrative(`Step 4: ❌ Channel compromised. Quantum Wavefunction collapsed!`);
          }, 1500);
        } else {
          setNarrative(`Step 3: ✅ No interference detected by ${sender} and ${receiver}.`);
          setTimeout(() => {
            setNarrative(`Step 4: 🔒 Secure key successfully established.`);
          }, 1500);
        }
      }

      if (exchangeData.attack && !isLive) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
        setAlerts((prev) => [...prev, {
          id: Date.now(),
          message: `Attack detected! QBER=${exchangeData.qber}% — Channel compromised`,
          time: timeStr,
          severity: 'high',
        }]);
      }

      // Always update local UI history (stores up to 50 records temporarily)
      if (saveToHistory) {
        const localRecord = {
          id: Date.now().toString() + Math.random(),
          qber: exchangeData.qber,
          attack: exchangeData.attack,
          secure: exchangeData.secure,
          insight: exchangeData.insight,
          timestamp: Date.now()
        };
        setHistory((prev) => [localRecord, ...prev].slice(0, 50));
      }

      // Save to Firebase History only on manual action or significant state changes to save quota
      if (user && saveToHistory) {
        try {
          await addDoc(collection(db, 'users', user.uid, 'history'), {
            qber: exchangeData.qber,
            attack: exchangeData.attack,
            secure: exchangeData.secure,
            insight: exchangeData.insight,
            timestamp: Date.now()
          });
        } catch (e) {
          console.warn("Failed to write to DB", e);
        }
      }

      await Promise.all([fetchGraphData(), fetchPrediction()]);
    } catch (err) {
      console.error('Exchange error:', err);
      setSystemStatus('danger');
      if (showDelay) playSound('alert');
      setNarrative('Connection failed. Start the backend server to enable quantum functions.');
    } finally {
      setIsLoading(false);
      isExecutingRef.current = false;
    }
  };

  const handleRunExchange = (sender, receiver, attack) => {
    playSound('click');
    executeExchange(sender, receiver, attack, true, true);
  };

  // Strict Control: Explicit 1-time Hacker Attack Launcher
  const handleRunAttack = async () => {
    if (isAttackRunning || isLoading) return;
    
    setIsAttackRunning(true);
    // NOTICE: We do NOT turn off setIsLive(false) here, so your Sync stays green!
    playSound('click');
    
    try {
      // Register attack on backend
      await axios.post(`${API}/attack`).catch(() => {});
      // Execute precisely ONE execution
      await executeExchange(sender, receiver, true, true, true);
    } catch (err) {
      console.error(err);
      setIsAttackRunning(false); // Fallback lock release if the physical transaction literally crashes
    }
  };

  const handleSendMessage = () => {
    if (!messageInput) return;
    playSound('click');
    setTransmissionState('encrypting');
    setMessageOutput('');

    // Simulate encryption
    const textToBinary = (text) => text.split('').map(char => char.charCodeAt(0).toString(2).padStart(8, '0')).join('');
    const binaryMessage = textToBinary(messageInput);
    
    // Simulate ciphertext (XOR with key visually -> random hex/special char stream)
    const charset = '0123456789ABCDEF!@#$%^&*';
    let encrypted = binaryMessage.split('').map(() => charset[Math.floor(Math.random() * charset.length)]).join('');
    // Group by 4 chars for readability
    encrypted = encrypted.match(/.{1,4}/g)?.join(' ') || encrypted;
    setCipherText(`[CIPHERTEXT] ${encrypted}`);

    setTimeout(() => {
      setTransmissionState('sending');
      
      setTimeout(() => {
        setTransmissionState('decrypting');
        
        setTimeout(() => {
          setTransmissionState('finished');
          if (keyVis?.match) {
            // Successful decryption (no attack)
            setMessageOutput(messageInput);
            playSound('success');
          } else {
            // Failed decryption (Eve attacked, keys mismatched)
            const scrambled = messageInput.split('').map(c => {
              if (c === ' ') return ' ';
              const chars = '!@#$%^&*()_+~`|}{[]:;?><,./-0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
              return chars.charAt(Math.floor(Math.random() * chars.length));
            }).join('');
            setMessageOutput(scrambled);
            playSound('alert');
          }
        }, 1500);
      }, 2000);
    }, 1000);
  };

  // Live Stream Logic (1s Interval)
  useEffect(() => {
    let intervalId;
    if (isLive && !isAttackRunning) {
      playSound('click');
      intervalId = setInterval(() => {
        executeExchange(sender, receiver, false, false, false);
      }, 1000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isLive, isAttackRunning, sender, receiver]);

  const handleReplay = (session) => {
    playSound('click');
    setIsLive(false);
    setIsAttackRunning(false);
    setDefenseMode(false);
    setBufferDelay(0);
    
    const replayData = {
      qber: session.qber,
      attack: session.attack,
      secure: session.secure,
      insight: session.insight || (session.attack ? 'Eavesdropper detected via QBER spike!' : 'Channel operating normally'),
      confidence: session.confidence || (session.attack ? 0.95 : 0.03),
    };
    setData(replayData);
    
    generateKeys(session.attack);
    
    if (session.attack) {
      setSystemStatus('danger');
      setNarrative(`🔁 Replaying session: Eve intercepted at QBER ${session.qber}%`);
      playSound('alert');
    } else {
      setSystemStatus('secure');
      setNarrative(`🔁 Replaying session: Secure exchange confirmed at QBER ${session.qber}%`);
      playSound('success');
    }
    
    // Smooth scroll back to the top so the user visually sees the replayed state
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecovery = () => {
    playSound('click');
    setIsLive(false);
    setIsAttackRunning(false);
    setIsLoading(true);
    setDefenseMode(false);
    setBufferDelay(0);
    
    // Notify backend
    axios.post(`${API}/secure`).catch(() => {});
    
    // Simulate realigning the quantum channel
    setTimeout(async () => {
      setSystemStatus('secure');
      const recoveredData = {
        qber: 0.1,
        attack: false,
        secure: true,
        insight: 'System fully recovered and realigned.'
      };
      setData(recoveredData);
      
      const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false });
      setAlerts((prev) => [
        ...prev,
        {
          id: Date.now(),
          message: 'QUANTUM CHANNEL RECOVERY SUCCESSFUL — Nodes realigned',
          time: timeStr,
          severity: 'medium',
        },
      ]);
      
      const recRecord = {
        id: Date.now().toString(),
        qber: 0.1,
        attack: false,
        secure: true,
        insight: 'System Override: Forced Protocol Recovery',
        timestamp: Date.now()
      };
      setHistory(prev => [recRecord, ...prev].slice(0, 50));
      
      // Save recovery event to Firebase History
      if (user) {
        try {
          await addDoc(collection(db, 'users', user.uid, 'history'), recRecord);
        } catch (e) {}
      }
      
      setIsLoading(false);
      playSound('success');
    }, 1500);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, filter: 'blur(10px)' },
    show: { 
      opacity: 1, 
      y: 0, 
      filter: 'blur(0px)', 
      transition: { type: 'spring', bounce: 0.3, duration: 0.8 } 
    }
  };

  const isAttackMode = systemStatus === 'danger';
  const isDefending = systemStatus === 'defending' || defenseMode;

  return (
    <div className={`app ${isAttackMode ? 'system-attack-glitch' : ''} ${isDefending ? 'system-defense-mode' : ''}`}>
      <ParticleField isAttack={isAttackMode} />
      <div className="grid-overlay" />
      <div className="crt-overlay" />
      
      <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, ease: "easeOut" }}>
        <Header 
          systemStatus={systemStatus} 
          user={user}
          onLogin={handleLogin}
          onLogout={handleLogout}
        />
      </motion.div>

      {/* ═══ LIVE STATUS BAR ═══ */}
      <motion.div 
        className={`status-bar ${isDefending ? 'status-defense' : isAttackMode ? 'status-danger' : data?.qber > 5 ? 'status-warning' : 'status-secure'}`}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="status-bar-inner">
          <span className="status-pulse" />
          <span className="status-text">{statusText}</span>
          {demoMode && <span className="demo-badge">🎬 DEMO</span>}
          {isDefending && <span className="defense-badge">🛡️ DEFENSE</span>}
        </div>
      </motion.div>

      {/* ═══ BUFFER ANOMALY WARNING ═══ */}
      <AnimatePresence>
        {bufferDelay > 0 && (
          <motion.div 
            key="buffer"
            className="buffer-warning-wrap"
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{ duration: 0.4 }}
          >
            <div className="buffer-warning">
              <span className="buffer-icon">⚠️</span>
              <span className="buffer-text">Data Buffer Anomaly Detected</span>
              <span className="buffer-value">{bufferDelay.toFixed(0)} ms delay</span>
              <div className="buffer-bar">
                <motion.div 
                  className="buffer-bar-fill"
                  animate={{ width: `${Math.min(bufferDelay / 3, 100)}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ DEFENSE PERMISSION PROMPT ═══ */}
      <AnimatePresence>
        {showDefensePrompt && !defenseMode && (
          <motion.div 
            key="prompt"
            className="defense-overlay defense-prompt-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.4 }}
          >
            <motion.div 
              className="defense-prompt"
              initial={{ opacity: 0, scale: 0.8, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5, y: -20, transition: { duration: 0.1 } }}
              transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}
            >
              <div className="prompt-icon">🛡️</div>
              <h3 className="prompt-title">Defense Protocol Available</h3>
              <p className="prompt-desc">
                Attack detected with buffer anomaly ({bufferDelay.toFixed(0)} ms delay).<br />
                Activate defense to neutralize Eve and restore secure channel?
              </p>
              <div className="prompt-actions">
                <button className="prompt-btn prompt-btn-activate" onClick={approveDefense}>
                  🛡️ Activate Defense
                </button>
                <button className="prompt-btn prompt-btn-dismiss" onClick={dismissDefense}>
                  ✕ Dismiss
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ DEFENSE MODE SHIELD OVERLAY (after approval) ═══ */}
      <AnimatePresence>
        {isDefending && (
          <motion.div 
            key="shield"
            className="defense-overlay"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
          >
            <div className="defense-shield">
              <div className="shield-ring ring-1" />
              <div className="shield-ring ring-2" />
              <div className="shield-ring ring-3" />
              <div className="shield-icon">🛡️</div>
              <div className="shield-text">DEFENSE PROTOCOL ACTIVE</div>
              <div className="shield-sub">Neutralizing eavesdropper...</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.main 
        className="main-content"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.section variants={itemVariants} className="section-controls">
          <TiltCard>
            <ControlPanel 
              onRunExchange={handleRunExchange} 
              onRunAttack={handleRunAttack}
              isAttackRunning={isAttackRunning}
              setIsAttackRunning={setIsAttackRunning}
              isLoading={isLoading || isAttackRunning} 
              isLive={isLive}
              setIsLive={setIsLive}
              onRecovery={handleRecovery}
              sender={sender}
              setSender={setSender}
              receiver={receiver}
              setReceiver={setReceiver}
              explainMode={explainMode}
              setExplainMode={setExplainMode}
              onRunDemo={runDemo}
              demoMode={demoMode}
              quantumSource={quantumSource}
              setQuantumSource={setQuantumSource}
            />
          </TiltCard>
          
          <TiltCard>
            <AliceBobEve 
              attack={data?.attack || isAttackRunning} 
              isExchanging={isLoading || data != null || isLive} 
              sender={sender}
              receiver={receiver}
              explainMode={explainMode}
            />
          </TiltCard>

          {/* ═══ KEY VISUALIZATION ═══ */}
          {keyVis && (
            <motion.div
              key="key-visualization"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', bounce: 0.3 }}
            >
              <TiltCard>
                <div className={`key-visualization ${!keyVis.match ? 'key-mismatch' : ''}`}>
                  <div className="key-vis-header">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
                    </svg>
                    <h3>Quantum Key Exchange Result</h3>
                    {explainMode && (
                      <motion.span 
                        initial={{opacity:0}} animate={{opacity:1}} 
                        className="explain-tooltip" 
                        style={{position:'relative', top:'auto', whiteSpace:'normal', fontSize:'10px', padding:'4px 8px'}}
                      >
                        💡 Alice & Bob compare bases. Matching bits form the final secret key.
                      </motion.span>
                    )}
                  </div>
                  <div className="key-vis-grid">
                    <div className="key-row">
                      <span className="key-label">🔵 {sender}'s Key</span>
                      <div className="key-bits">
                        {keyVis.alice.split('').map((bit, i) => (
                          <span key={i} className={`key-bit ${bit === keyVis.bob[i] ? 'bit-match' : 'bit-mismatch'}`}>{bit}</span>
                        ))}
                      </div>
                    </div>
                    <div className="key-row">
                      <span className="key-label">🟣 {receiver}'s Key</span>
                      <div className="key-bits">
                        {keyVis.bob.split('').map((bit, i) => (
                          <span key={i} className={`key-bit ${bit === keyVis.alice[i] ? 'bit-match' : 'bit-mismatch'}`}>{bit}</span>
                        ))}
                      </div>
                    </div>
                    <div className="key-row key-final">
                      <span className="key-label">🔑 Sifted Key</span>
                      <div className="key-bits">
                        {keyVis.finalKey.split('').map((bit, i) => (
                          <span key={i} className="key-bit bit-final">{bit}</span>
                        ))}
                      </div>
                      <span className="key-length">{keyVis.finalKey.length} bits</span>
                    </div>
                  </div>
                  <div className={`key-status ${keyVis.match ? 'key-ok' : 'key-fail'}`}>
                    {keyVis.match ? '🔒 Keys match — Secure channel confirmed' : '🚨 Key mismatch — Eavesdropper detected!'}
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          )}

          {/* ═══ ENCRYPTED MESSAGE TRANSMISSION ═══ */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <TiltCard>
              <div className="message-transmission-panel">
                <div className="message-header">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  <h3>Encrypted Data Transmission</h3>
                  {explainMode && (
                    <motion.span 
                      initial={{opacity:0}} animate={{opacity:1}} 
                      className="explain-tooltip" 
                      style={{position:'relative', top:'auto', whiteSpace:'normal', fontSize:'10px', padding:'4px 8px'}}
                    >
                      💡 Plaintxt is encrypted using the negotiated Quantum Key. If Eve intercepted, the keys mismatch and decryption fails.
                    </motion.span>
                  )}
                </div>
                
                <div className="message-grid">
                  {/* Sender Box */}
                  <div className="message-col">
                    <div className="msg-label">🔵 Sender ({sender})</div>
                    <textarea 
                      className="message-input" 
                      placeholder={keyVis ? "Enter secret message..." : "Generate a Quantum Key first..."} 
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      disabled={!keyVis || (transmissionState !== 'idle' && transmissionState !== 'finished')}
                    />
                    <button 
                      className={`msg-send-btn ${transmissionState !== 'idle' && transmissionState !== 'finished' ? 'sending' : ''}`}
                      onClick={handleSendMessage}
                      disabled={!keyVis || !messageInput || (transmissionState !== 'idle' && transmissionState !== 'finished')}
                    >
                      {transmissionState === 'idle' || transmissionState === 'finished' ? 'Encrypt & Transmit ➔' : 'Processing...'}
                    </button>
                  </div>

                  {/* Quantum Channel */}
                  <div className="message-col channel-col">
                    <div className="msg-label">🌐 Quantum Channel (Ciphertext)</div>
                    <div className="cipher-display">
                      {!keyVis && <span className="text-muted">Awaiting Quantum Key...</span>}
                      {keyVis && transmissionState === 'idle' && <span className="text-muted">Waiting for data...</span>}
                      {transmissionState === 'encrypting' && <span className="text-cyan animate-pulse">Encoding ciphertext...</span>}
                      {transmissionState === 'sending' && (
                        <div className="cipher-scroll">
                          <span className="cipher-text">{cipherText}</span>
                        </div>
                      )}
                      {transmissionState === 'decrypting' && <span className="text-purple animate-pulse">Decrypting packet...</span>}
                      {transmissionState === 'finished' && <span className="text-muted">Transmission complete.</span>}
                    </div>
                  </div>

                  {/* Receiver Box */}
                  <div className="message-col">
                    <div className="msg-label">🟣 Receiver ({receiver})</div>
                    <div className={`message-output ${transmissionState === 'finished' ? (keyVis?.match ? 'output-success' : 'output-corrupted') : ''}`}>
                      {transmissionState === 'finished' ? (
                        <>
                          <div className="output-status">
                            {keyVis?.match ? '✅ Decryption Successful' : '❌ Decryption Failed (Key Mismatch)'}
                          </div>
                          <div className="output-text">{messageOutput}</div>
                        </>
                      ) : (
                        <span className="text-muted">Awaiting decryption...</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard>
          </motion.div>

          {/* ═══ ATTACK PROGRESS BAR ═══ */}
          {data && (
            <motion.div
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.4 }}
              style={{ transformOrigin: 'left' }}
            >
              <div className={`attack-progress-panel ${data.qber > 11 ? 'progress-critical' : data.qber > 5 ? 'progress-warning' : 'progress-safe'}`}>
                <div className="progress-header">
                  <span className="progress-label">Channel Threat Level</span>
                  <span className="progress-value">{data.qber}%</span>
                </div>
                <div className="progress-track">
                  <motion.div 
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(data.qber * 3, 100)}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                  <div className="progress-threshold" style={{ left: '33%' }}>
                    <span>Safe</span>
                  </div>
                  <div className="progress-threshold" style={{ left: '66%' }}>
                    <span>Warning</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          <TiltCard>
            <InsightBanner insight={narrative} attack={data?.attack || isAttackRunning} />
          </TiltCard>
        </motion.section>

        <motion.section variants={itemVariants} className="section-results">
          <TiltCard>
            <ResultCards data={data} />
          </TiltCard>
        </motion.section>

        <motion.section variants={itemVariants} className="section-analytics">
          <TiltCard className="analytics-main glow-border interactive-card" style={{ display: 'block', height: '100%', position: 'relative' }}>
            {explainMode && (
              <motion.div 
                initial={{opacity:0, y:-10}} 
                animate={{opacity:1, y:0}} 
                className="explain-tooltip qber-tooltip"
              >
                💡 QBER (Quantum Bit Error Rate) — Error rate caused by Eve's interference!
              </motion.div>
            )}
            <QberChart graphData={graphData} />
          </TiltCard>
          
          <div className="analytics-sidebar">
            <TiltCard className="glow-border interactive-card" style={{'--card-accent': 'var(--accent-purple)'}}>
              <PredictionPanel prediction={prediction} />
            </TiltCard>

            <TiltCard className="interactive-card">
              <HistoryPanel history={history} onReplay={handleReplay} />
            </TiltCard>

            <TiltCard className="interactive-card" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <AlertsPanel alerts={alerts} />
            </TiltCard>
          </div>
        </motion.section>
      </motion.main>

      <motion.footer 
        className="app-footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
      >
        <span>CloudQKD-X v2.0</span>
        <span className="footer-divider">•</span>
        <span>BB84 Quantum Protocol</span>
        <span className="footer-divider">•</span>
        <span>ANTIGRAVITY QUANTUM INTERFACE</span>
        {exchangeCount > 0 && (
          <>
            <span className="footer-divider">•</span>
            <span className="footer-exchanges">{exchangeCount} exchanges this session</span>
          </>
        )}
      </motion.footer>
    </div>
  );
}