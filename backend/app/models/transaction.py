from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from app.database.db import Base


def _gen_txn_id():
    return f"TXN-2026-{uuid.uuid4().hex[:8].upper()}"


class Transaction(Base):
    __tablename__ = "transactions"

    id             = Column(Integer, primary_key=True, index=True)
    user_id        = Column(Integer, ForeignKey("users.id"))
    transaction_id = Column(String, default=_gen_txn_id, unique=True)
    amount         = Column(Float)
    gold_price     = Column(Float)
    gold_quantity  = Column(Float)
    status         = Column(String, default="PENDING")   # PENDING | SUCCESS | FAILED
    payment_method = Column(String, default="UPI")
    upi_ref        = Column(String, nullable=True)        # UTR number from user
    merchant_upi   = Column(String, default="msrandhawa760@okhdfcbank")
    created_at     = Column(DateTime, default=datetime.utcnow)
    paid_at        = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="transactions")
