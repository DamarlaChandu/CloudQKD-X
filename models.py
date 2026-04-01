from sqlalchemy import Column, Integer, Float, String, Boolean
from database import Base

class Exchange(Base):
    __tablename__ = "exchanges"

    id = Column(Integer, primary_key=True)
    sender = Column(String)
    receiver = Column(String)
    qber = Column(Float)
    secure = Column(Boolean)
    attack_detected = Column(Boolean)
