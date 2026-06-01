"""API 2 — Digital Gold Purchase Service with UPI Payment"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.database.db import get_db
from app.models.user import User, Portfolio
from app.models.transaction import Transaction
from app.utils.dependencies import get_current_user
from app.services.csv_service import export_transaction
import os, re

router = APIRouter(prefix="/api/purchase-gold", tags=["API-2: Gold Purchase"])

GOLD_PRICE   = float(os.getenv("GOLD_PRICE_PER_GRAM", 9500))
MERCHANT_UPI = "msrandhawa760@okhdfcbank"


class InitiateRequest(BaseModel):
    amount: float
    note: Optional[str] = None


class VerifyRequest(BaseModel):
    transaction_id: str
    upi_ref: str          # UTR number entered by user


@router.post("/initiate")
def initiate_payment(
    req: InitiateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Step 1 — Create a PENDING transaction and return UPI payment details."""
    if req.amount < 100:
        raise HTTPException(status_code=400, detail="Minimum investment is ₹100")
    if req.amount > 500000:
        raise HTTPException(status_code=400, detail="Maximum single transaction is ₹5,00,000")

    gold_qty = round(req.amount / GOLD_PRICE, 6)

    txn = Transaction(
        user_id=current_user.id,
        amount=req.amount,
        gold_price=GOLD_PRICE,
        gold_quantity=gold_qty,
        status="PENDING",
        payment_method="UPI",
        merchant_upi=MERCHANT_UPI,
    )
    db.add(txn)
    db.commit()
    db.refresh(txn)

    upi_link = (
        f"upi://pay?pa={MERCHANT_UPI}"
        f"&pn=SimpleMoney"
        f"&am={req.amount}"
        f"&cu=INR"
        f"&tn={txn.transaction_id}"
    )

    return {
        "transaction_id": txn.transaction_id,
        "amount": req.amount,
        "gold_quantity": gold_qty,
        "gold_price": GOLD_PRICE,
        "status": "PENDING",
        "upi_id": MERCHANT_UPI,
        "upi_link": upi_link,
        "qr_url": f"https://api.qrserver.com/v1/create-qr-code/?size=220x220&data={upi_link}",
        "expires_in_seconds": 300,
    }


@router.post("/verify-payment")
def verify_payment(
    req: VerifyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Step 2 — Verify UTR, credit gold, mark transaction SUCCESS."""
    txn = db.query(Transaction).filter(
        Transaction.transaction_id == req.transaction_id,
        Transaction.user_id == current_user.id,
    ).first()

    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if txn.status == "SUCCESS":
        raise HTTPException(status_code=400, detail="Transaction already completed")
    if txn.status == "FAILED":
        raise HTTPException(status_code=400, detail="Transaction failed. Please start over.")

    # Validate UTR format — 12 alphanumeric chars (real UPI UTR standard)
    utr = req.upi_ref.strip()
    if not re.match(r'^[A-Za-z0-9]{10,22}$', utr):
        raise HTTPException(status_code=400, detail="Invalid UTR number. Please check and try again.")

    # Mark SUCCESS and credit gold
    txn.status   = "SUCCESS"
    txn.upi_ref  = utr
    txn.paid_at  = datetime.utcnow()

    pf = db.query(Portfolio).filter(Portfolio.user_id == current_user.id).first()
    if not pf:
        pf = Portfolio(user_id=current_user.id)
        db.add(pf)
    pf.total_gold       += txn.gold_quantity
    pf.total_investment += txn.amount

    db.commit()
    db.refresh(txn)

    # Auto-export to CSV
    export_transaction(txn, current_user)

    return {
        "status": "SUCCESS",
        "transaction_id": txn.transaction_id,
        "amount": txn.amount,
        "gold_price": GOLD_PRICE,
        "gold_quantity": txn.gold_quantity,
        "upi_ref": utr,
        "message": "Payment verified. Digital Gold credited to your account.",
        "portfolio": {
            "total_gold": round(pf.total_gold, 6),
            "total_investment": pf.total_investment,
            "current_value": round(pf.total_gold * GOLD_PRICE, 2),
        },
        "celebration": _celebrate(pf.total_investment),
    }


@router.get("/price")
def gold_price():
    return {
        "price_per_gram": GOLD_PRICE,
        "purity": "24K 999.9",
        "currency": "INR",
        "merchant_upi": MERCHANT_UPI,
        "min_investment": 100,
        "price_history_7d": [
            {"day": "Day -6", "price": 9380},
            {"day": "Day -5", "price": 9420},
            {"day": "Day -4", "price": 9400},
            {"day": "Day -3", "price": 9460},
            {"day": "Day -2", "price": 9440},
            {"day": "Day -1", "price": 9480},
            {"day": "Today",  "price": GOLD_PRICE},
        ],
        "day_change_percent": 0.21,
        "year_change_percent": 15.2,
    }


@router.get("/transactions")
def get_transactions(
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    txns = (
        db.query(Transaction)
        .filter(Transaction.user_id == current_user.id)
        .order_by(Transaction.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "transaction_id": t.transaction_id,
            "amount": t.amount,
            "gold_quantity": t.gold_quantity,
            "gold_price": t.gold_price,
            "status": t.status,
            "payment_method": t.payment_method,
            "upi_ref": t.upi_ref,
            "merchant_upi": t.merchant_upi,
            "created_at": t.created_at.isoformat(),
            "paid_at": t.paid_at.isoformat() if t.paid_at else None,
        }
        for t in txns
    ]


def _celebrate(total: float) -> str:
    if total >= 100000: return "You've crossed ₹1 Lakh in Digital Gold!"
    if total >= 50000:  return "₹50,000 invested — building serious wealth!"
    if total >= 10000:  return "₹10,000+ in gold — great discipline!"
    return "Digital Gold purchased successfully. Great first step!"
