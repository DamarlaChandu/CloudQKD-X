import math

CHANNEL_NOISE_MEAN = 0.02
CHANNEL_NOISE_STD = 0.015
EVE_QBER_MEAN = 0.25
QBER_ABORT_THRESHOLD = 0.11

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

def detect_attack(qber):
    ll_clean = -0.5 * ((qber - CHANNEL_NOISE_MEAN) / CHANNEL_NOISE_STD) ** 2
    ll_attack = -0.5 * ((qber - EVE_QBER_MEAN) / 0.08) ** 2

    prob = sigmoid((ll_attack - ll_clean) * 2.5)
    attack = prob > 0.55 or qber > QBER_ABORT_THRESHOLD

    return {
        "attack": attack,
        "confidence": round(prob, 3),
        "risk_level": "HIGH" if attack else "LOW"
    }
