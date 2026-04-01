from database import SessionLocal
from models import Exchange
import random

def seed_multiple_users():
    db = SessionLocal()
    users = [
        ("Alice", "Bob"), 
        ("Charlie", "Diana"), 
        ("QuantumNode_Alpha", "QuantumNode_Beta"),
        ("GlobalBank_HQ", "Branch_094"),
        ("Gov_Secure_1", "Defense_Net")
    ]
    
    print("Seeding database with multiple user quantum exchanges...")
    for _ in range(50):
        u = random.choice(users)
        is_attack = random.random() > 0.85
        qber_val = random.uniform(25.0, 35.0) if is_attack else random.uniform(0.5, 4.5)
        
        ex = Exchange(
            sender=u[0], 
            receiver=u[1], 
            qber=qber_val, 
            secure=not is_attack, 
            attack_detected=is_attack
        )
        db.add(ex)
        
    db.commit()
    db.close()
    print("Database seeded with 50 new multi-user exchanges!")

if __name__ == "__main__":
    seed_multiple_users()
