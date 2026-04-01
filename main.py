from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os, asyncio
from dotenv import load_dotenv

load_dotenv(override=True)

from bb84 import run_bb84
from ai_model import detect_attack
from database import SessionLocal, engine
from models import Base, Exchange
import random
import httpx

try:
    from qiskit_ibm_runtime import QiskitRuntimeService
    from qiskit_ibm_runtime import SamplerV2 as Sampler
    from qiskit import QuantumCircuit
    from qiskit.transpiler.preset_passmanagers import generate_preset_pass_manager
    IBM_RUNTIME_AVAILABLE = True
except ImportError:
    IBM_RUNTIME_AVAILABLE = False

from contextlib import asynccontextmanager

Base.metadata.create_all(bind=engine)

# ─── HAQC: Hybrid Asynchronous Quantum Cache ───
QRNG_BUFFER = []

async def fetch_qrng_background():
    """Background task to fetch pure True Randomness from ANU API."""
    import time
    while True:
        if len(QRNG_BUFFER) < 500:
            try:
                # Fetching max 1024 uint8 data points
                async with httpx.AsyncClient() as client:
                    response = await client.get("https://qrng.anu.edu.au/API/jsonI.php?length=1024&type=uint8", timeout=10.0)
                    if response.status_code == 200:
                        data = response.json()
                        if data.get("success"):
                            QRNG_BUFFER.extend(data["data"])
                            print(f"[QRNG] Buffer Refilled from API. Pool size: {len(QRNG_BUFFER)}")
            except Exception as e:
                print(f"[QRNG] Fetch Error (Fallback to pseudo): {e}")
                QRNG_BUFFER.extend([random.randint(0, 255) for _ in range(500)])
        await asyncio.sleep(10)

def get_qrng_byte():
    if QRNG_BUFFER:
        return QRNG_BUFFER.pop()
    return random.randint(0, 255)

@asynccontextmanager
async def lifespan(fastapi_app: FastAPI):
    task = asyncio.create_task(fetch_qrng_background())
    yield
    task.cancel()

app = FastAPI(title="CloudQKD-X INSANE", lifespan=lifespan)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Local Vite Frontend
        "http://localhost:3000",
        os.environ.get("FRONTEND_URL", "https://your-app.vercel.app") 
    ],
    allow_origin_regex=r"https://.*\.vercel\.app", # Enable CORS for all Vercel Preview Deployments dynamically
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

active_connections = []

# ─── Global Channel State (for real-time polling) ───
channel_state = {
    "attack_active": False,
    "defense_active": False,
    "last_qber": 0.0,
    "last_qber_percent": 0.0,
    "exchange_count": 0,
}

def generate_insight(qber, attack):
    if attack:
        if qber > 0.2:
            return "High probability of intercept-resend attack"
        elif qber > 0.1:
            return "Moderate anomaly detected"
        else:
            return "Suspicious pattern detected"
    else:
        return "Channel operating normally"

@app.websocket("/ws/alerts")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    try:
        while True:
            await websocket.receive_text()
    except:
        active_connections.remove(websocket)

@app.get("/exchange")
async def exchange(sender: str, receiver: str, attack: bool=False, source: str="sim"):
    
    if source == "ibm":
        ibm_token = os.environ.get("IBM_QUANTUM_TOKEN")
        
        # Check if actual token is correctly formatted/available
        if ibm_token and len(ibm_token) > 20 and IBM_RUNTIME_AVAILABLE:
            for conn in active_connections:
                try: await conn.send_text("INFO: Authenticating with IBM Quantum Runtime...")
                except: pass
            
            try:
                loop = asyncio.get_running_loop()
                
                # Define blocking IBM Cloud Job
                def run_ibm_circuit():
                    ibm_crn = os.environ.get("IBM_CLOUD_CRN")
                    
                    if ibm_crn and len(ibm_crn) > 20:
                        # Auth using IBM Cloud (New Platform)
                        service = QiskitRuntimeService(channel="ibm_cloud", token=ibm_token, instance=ibm_crn)
                    else:
                        # Auth using Classic IBM Quantum
                        service = QiskitRuntimeService(channel="ibm_quantum", token=ibm_token)
                    
                    # We route directly to REAL PHYSICAL QPUs (e.g. ibm_kingston).
                    # By NOT waiting for job.result(), we bypass the 10-minute hardware queues 
                    # and keep the dashboard perfectly real-time, while still physically queueing the job!
                    backend = service.least_busy(operational=True, simulator=False)
                    
                    print(f"Executing on Physical IBM Backend: {backend.name} ({backend.num_qubits} qubits)")
                    
                    # A small real quantum entanglement circuit to prove physical dispatch
                    qc = QuantumCircuit(2)
                    qc.h(0)
                    qc.cx(0, 1)
                    qc.measure_all()
                    
                    # Compile for the precise topology of the IBM Processor
                    pm = generate_preset_pass_manager(backend=backend, optimization_level=1)
                    isa_circuit = pm.run(qc)
                    
                    # Submit to the Fridge
                    sampler = Sampler(mode=backend)
                    job = sampler.run([isa_circuit])
                    
                    # Instantly return Job ID and architecture info without freezing for completion
                    return job.job_id(), backend.name, getattr(backend, "num_qubits", "Unknown")
                
                for conn in active_connections:
                    try: await conn.send_text("INFO: Connecting to IBM Quantum Fleet & Compiling Circuit...")
                    except: pass
                
                # Run the blocking function in a background thread so UI doesn't crash
                job_id, qpu_name, qpu_qubits = await loop.run_in_executor(None, run_ibm_circuit)
                
                print("\n" + "="*50)
                print(f"✅ [SUCCESS] IBM JOB ID: {job_id}")
                print(f"✅ QPU: {qpu_name} ({qpu_qubits} Qubits)")
                print("="*50 + "\n")
                
                ibm_info = {
                    "backend_name": qpu_name,
                    "qubits": qpu_qubits,
                    "job_id": job_id
                }
                
                for conn in active_connections:
                    try: await conn.send_text(f"INFO: IBM Job Queued Successfully on {qpu_name} [{job_id}].")
                    except: pass
                    
            except Exception as e:
                import traceback
                traceback.print_exc()
                
                for conn in active_connections:
                    try: await conn.send_text(f"INFO: IBM Cloud Network Error - {str(e)[:50]}... Falling back to local.")
                    except: pass
                await asyncio.sleep(1.0)
                
        else:
            # Fallback to visual queue if no exact token
            await asyncio.sleep(1.0)
            # Push progress to WebSocket
            for conn in active_connections:
                try:
                    await conn.send_text("INFO: Dispatching to physical IBM Processor... [SIMULATED]")
                except:
                    pass
            await asyncio.sleep(1.5)
        
    bb = run_bb84(256, attack)
    
    # Extract True Random Seed internally for demo consistency
    qrng_hex = f"0x{get_qrng_byte():02X}{get_qrng_byte():02X}{get_qrng_byte():02X}{get_qrng_byte():02X}"
    
    ai = detect_attack(bb["qber"])
    insight = generate_insight(bb["qber"], ai["attack"])
    
    response_payload = {
        "qber": bb["qber_percent"],
        "secure": bb["secure"],
        "attack": ai["attack"],
        "confidence": ai["confidence"],
        "insight": insight,
        "sifted_length": bb["sifted_length"],
        "final_key_length": bb["final_key_length"],
        "qrng_seed": qrng_hex,
    }
    
    if source == "ibm" and 'ibm_info' in locals():
        response_payload["ibm_info"] = ibm_info

    db = SessionLocal()
    record = Exchange(
        sender=sender,
        receiver=receiver,
        qber=bb["qber"],
        secure=bb["secure"],
        attack_detected=ai["attack"]
    )
    db.add(record)
    db.commit()
    db.close()

    if ai["attack"]:
        msg = f"ALERT: Attack detected QBER={bb['qber_percent']}%"
        for conn in active_connections:
            try:
                await conn.send_text(msg)
            except:
                pass

    return response_payload

# ─── Real-Time QBER Polling ───
@app.get("/qber")
def get_qber():
    """Returns current QBER based on channel state — use for 1s polling."""
    if channel_state["attack_active"]:
        # Simulate elevated QBER during attack
        qber = random.uniform(15, 30)
    elif channel_state["defense_active"]:
        # During defense, QBER is stabilizing
        qber = random.uniform(3, 8)
    else:
        # Normal channel noise
        qber = random.uniform(0.5, 4)
    
    channel_state["last_qber_percent"] = round(qber, 2)
    channel_state["last_qber"] = round(qber / 100, 4)
    
    return {
        "qber": round(qber, 2),
        "attack_active": channel_state["attack_active"],
        "defense_active": channel_state["defense_active"],
        "exchange_count": channel_state["exchange_count"]
    }

# ─── Attack Trigger ───
@app.post("/attack")
async def trigger_attack():
    """Manually trigger or clear an attack on the quantum channel."""
    channel_state["attack_active"] = True
    channel_state["defense_active"] = False
    
    # Broadcast to WebSocket clients
    msg = "ALERT: Manual attack simulation triggered!"
    for conn in active_connections:
        try:
            await conn.send_text(msg)
        except:
            pass
    
    return {"status": "attack_triggered", "channel_state": channel_state}

# ─── Secure / Recovery ───
@app.post("/secure")
async def secure_channel():
    """Force-restore the quantum channel to secure state."""
    channel_state["attack_active"] = False
    channel_state["defense_active"] = False
    channel_state["last_qber"] = 0.02
    channel_state["last_qber_percent"] = 2.0
    
    msg = "RECOVERY: Channel secured via manual override."
    for conn in active_connections:
        try:
            await conn.send_text(msg)
        except:
            pass
    
    return {"status": "secured", "channel_state": channel_state}

# ─── Defense Mode ───
@app.post("/defense")
async def activate_defense():
    """Activate defense protocol — isolate Eve and stabilize."""
    channel_state["defense_active"] = True
    channel_state["attack_active"] = False
    
    msg = "DEFENSE: Defense protocol activated. Neutralizing threat."
    for conn in active_connections:
        try:
            await conn.send_text(msg)
        except:
            pass
    
    return {"status": "defense_activated", "channel_state": channel_state}

# ─── System Status Health Check ───
@app.get("/status")
def system_status():
    """Returns current system health and channel state."""
    return {
        "status": "online",
        "channel_state": channel_state,
        "active_ws_connections": len(active_connections)
    }

@app.get("/graph-data")
def graph_data():
    db = SessionLocal()
    data = db.query(Exchange).order_by(Exchange.id.desc()).limit(50).all()
    data.reverse()
    db.close()

    def normalize_qber(val):
        # seed_db stores qber as percentage (0.5-35.0), bb84 stores as ratio (0.0-0.5)
        # If value > 1, it's already a percentage; otherwise multiply by 100
        if val > 1:
            return round(val, 2)
        return round(val * 100, 2)

    return {
        "qber": [normalize_qber(d.qber) for d in data],
        "attacks": [1 if d.attack_detected else 0 for d in data]
    }

@app.get("/predict")
def predict():
    db = SessionLocal()
    data = db.query(Exchange).order_by(Exchange.id.desc()).limit(5).all()
    db.close()

    if len(data) < 5:
        return {"prediction":"Not enough data","confidence":0}

    # Normalize: if value > 1 it's already percentage, else convert
    recent = [d.qber if d.qber > 1 else d.qber * 100 for d in data]
    avg = sum(recent) / len(recent)

    if avg > 11:
        return {"prediction":"High attack chance","confidence":round(avg, 2)}
    else:
        return {"prediction":"System secure","confidence":round(avg, 2)}

@app.post("/reset-db")
def reset_db():
    """Clear all exchange history and start fresh."""
    db = SessionLocal()
    db.query(Exchange).delete()
    db.commit()
    db.close()
    return {"status": "database_cleared"}

# ─── Serve Frontend (Production) ───
# If the built frontend exists, serve it as static files
FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "static")

if os.path.isdir(FRONTEND_DIR):
    # Serve static assets (JS, CSS, images)
    app.mount("/assets", StaticFiles(directory=os.path.join(FRONTEND_DIR, "assets")), name="static-assets")

    # Serve favicon and other root-level static files
    @app.get("/favicon.svg")
    async def favicon():
        fav_path = os.path.join(FRONTEND_DIR, "favicon.svg")
        if os.path.exists(fav_path):
            return FileResponse(fav_path)
        return {"error": "not found"}

    # Catch-all: serve index.html for SPA routing
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Don't intercept API routes
        file_path = os.path.join(FRONTEND_DIR, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port)
