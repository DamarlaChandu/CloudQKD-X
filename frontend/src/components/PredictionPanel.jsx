import { motion } from 'framer-motion';
import './PredictionPanel.css';

export default function PredictionPanel({ prediction }) {
  if (!prediction) return null;

  const isNotEnough = prediction.prediction === 'Not enough data';
  const isDanger = prediction.prediction === 'High attack chance';
  const confidence = prediction.confidence ?? 0;
  const confidencePercent = (confidence * 100).toFixed(1);
  const circumference = 2 * Math.PI * 42;
  const dashOffset = circumference - (circumference * Math.min(confidence, 1));

  return (
    <motion.div
      className={`prediction-panel ${isDanger ? 'danger' : 'safe'}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.6 }}
    >
      <div className="prediction-header">
        <div className={`prediction-icon ${isDanger ? 'danger' : 'safe'}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <h2 className="prediction-title">Threat Prediction</h2>
      </div>

      {isNotEnough ? (
        <div className="prediction-insufficient">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          <p>Need at least 5 exchanges for prediction</p>
        </div>
      ) : (
        <div className="prediction-content">
          <div className="prediction-gauge">
            <svg viewBox="0 0 100 100" className="gauge-svg">
              <circle
                cx="50" cy="50" r="42"
                fill="none"
                stroke="rgba(255,255,255,0.04)"
                strokeWidth="6"
              />
              <circle
                cx="50" cy="50" r="42"
                fill="none"
                stroke={isDanger ? 'var(--accent-red)' : 'var(--accent-green)'}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dashoffset 1s ease-out' }}
              />
            </svg>
            <div className="gauge-center">
              <span className="gauge-value">{confidencePercent}</span>
              <span className="gauge-unit">%</span>
            </div>
          </div>
          <div className="prediction-info">
            <span className={`prediction-status ${isDanger ? 'danger' : 'safe'}`}>
              {prediction.prediction}
            </span>
            <span className="prediction-detail">
              Based on last 5 exchanges
            </span>
          </div>
        </div>
      )}
    </motion.div>
  );
}
