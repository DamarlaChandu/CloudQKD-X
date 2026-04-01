import os
from dotenv import load_dotenv
load_dotenv()

from qiskit_ibm_runtime import QiskitRuntimeService
from qiskit_ibm_runtime import SamplerV2 as Sampler
from qiskit import QuantumCircuit
from qiskit.transpiler.preset_passmanagers import generate_preset_pass_manager

ibm_token = os.environ.get("IBM_QUANTUM_TOKEN")
ibm_crn = os.environ.get("IBM_CLOUD_CRN")

try:
    print("Auth...")
    service = QiskitRuntimeService(channel="ibm_cloud", token=ibm_token, instance=ibm_crn)
    
    print("Backend...")
    backend = service.least_busy(operational=True, simulator=False)
    
    print("Building Circuit...")
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    qc.measure_all()
    
    print("Compiling...")
    pm = generate_preset_pass_manager(backend=backend, optimization_level=1)
    isa_circuit = pm.run(qc)
    
    print("Running...")
    sampler = Sampler(mode=backend)
    job = sampler.run([isa_circuit])
    
    print("Job Submitted!", job.job_id())
except Exception as e:
    import traceback
    traceback.print_exc()
