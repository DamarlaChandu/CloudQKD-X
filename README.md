<div align="center">
  <h1>🚀 CloudQKD-X INSANE</h1>
  <p><strong>A Next-Generation, AI-Driven Quantum Key Distribution Platform</strong></p>
</div>

## 📖 Overview
CloudQKD-X is a full-stack, quantum-secure communication platform prototype. It demonstrates the implementation of the **BB84 Quantum Key Distribution** protocol, utilizing genuine quantum circuits alongside a real-time **AI Threat Detection** layer to monitor for eavesdropping attacks. 

## ✨ Features
* ⚛️ **BB84 Quantum Simulation:** Implements the BB84 protocol using Qiskit for robust quantum key generation.
* 🤖 **AI Attack Detection:** Utilizes a Scikit-learn prediction engine to detect eavesdropping anomalies in real-time.
* ⚡ **Real-Time Alerts (WebSocket):** Instantly pushes security alerts and systemic status changes to the dashboard.
* 📊 **Graph Data API:** Comprehensive REST endpoints feeding live data and historical metrics for visualization.
* 🔮 **Prediction Engine:** Intelligent machine learning system analyzing error rates (QBER) to ensure key integrity.
* 🖥️ **Premium Dashboard:** A high-fidelity React frontend visualizing active transmissions, metrics, and session logs.

## 🛠️ Technology Stack
* **Backend:** Python, FastAPI, WebSockets, SQLite
* **Quantum:** Qiskit, IBM Quantum API
* **AI/ML:** Scikit-learn, Pandas, NumPy
* **Frontend:** React, Vite, CSS, Dashboards

## 🚀 Getting Started

### Prerequisites
Make sure you have the following installed on your machine:
- [Python 3.9+](https://www.python.org/downloads/)
- [Node.js (LTS)](https://nodejs.org/en/) & npm
- An [IBM Quantum](https://quantum-computing.ibm.com/) Account (for the API token)

### 1. Clone the Repository
```bash
git clone https://github.com/DamarlaChandu/CloudQKD-X.git
cd CloudQKD-X
```

### 2. Backend Setup
Set up your Python virtual environment and install the dependencies.
```bash
# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
# On Windows:
.venv\Scripts\activate
# On Mac/Linux:
source .venv/bin/activate

# Install requirements
pip install -r requirements.txt
```

### 3. Environment Variables
Create a `.env` file in the root environment and add your credentials.
```env
IBM_QUANTUM_TOKEN=your_ibm_api_token_here
```

### 4. Database Setup
Seed the initial database for historical metrics and system logs.
```bash
python seed_db.py
```

### 5. Frontend Setup
Navigate to the frontend directory and install Node modules.
```bash
cd frontend
npm install
```

## 🎮 Running locally

To view the platform, you'll need to run both the backend server and the frontend application simultaneously.

### Start the Backend Server (Terminal 1)
Make sure your virtual environment is activated before running.
```bash
# Returns to the root directory if you were in frontend
cd .. 

python main.py
```
* **API Documentation (Swagger UI):** Available at `http://127.0.0.1:8000/docs`

### Start the Frontend Server (Terminal 2)
```bash
# Ensure you are inside the "frontend" directory
cd frontend

npm run dev
```
* **Application Dashboard:** Typically available at `http://localhost:5173/`

## 🔒 Architecture & Workflow
1. **Alice & Bob Nodes:** Communicate over quantum channels using photons polarized in distinct bases.
2. **Eve (Simulation):** An adversarial node that attempts intercept-resend attacks, artificially inflating the Quantum Bit Error Rate (QBER).
3. **Detection Engine:** The AI models assess QBER fluctuations and phase variance, immediately flagging eavesdropping anomalies and triggering defense protocols.
