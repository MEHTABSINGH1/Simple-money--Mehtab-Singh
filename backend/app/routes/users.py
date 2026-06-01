from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.models.user import User, Portfolio
from app.models.transaction import Transaction
from app.models.conversation import IntentLog
from app.services.llm_service import get_recommendations
from app.utils.dependencies import get_current_user

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/portfolio")
def get_portfolio(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    pf = db.query(Portfolio).filter(Portfolio.user_id == current_user.id).first()
    if not pf:
        pf = Portfolio(user_id=current_user.id)
        db.add(pf); db.commit(); db.refresh(pf)

    gold_price = float(__import__("os").getenv("GOLD_PRICE_PER_GRAM", 9500))
    current_value  = round(pf.total_gold * gold_price, 2)
    returns_pct    = round((current_value - pf.total_investment) / pf.total_investment * 100, 2) if pf.total_investment > 0 else 0.0

    txns = (db.query(Transaction).filter(Transaction.user_id == current_user.id)
            .order_by(Transaction.created_at.desc()).limit(10).all())

    # Recent intent topics
    recent_intents = [l.intent for l in
                      db.query(IntentLog).filter(IntentLog.user_id == current_user.id)
                      .order_by(IntentLog.created_at.desc()).limit(5).all()]

    profile = {"full_name": current_user.full_name, "risk_profile": current_user.risk_profile,
               "financial_goal": current_user.financial_goal}
    pf_dict = {"total_gold": pf.total_gold, "total_investment": pf.total_investment}
    recs = get_recommendations(profile, pf_dict, recent_intents)

    # Monthly chart data
    monthly: dict = {}
    for t in txns:
        key = t.created_at.strftime("%b")
        monthly[key] = monthly.get(key, 0) + t.amount
    chart = [{"month": k, "amount": v} for k, v in list(monthly.items())[-6:]]

    return {
        "user": {"full_name": current_user.full_name, "mobile": current_user.mobile_number,
                 "risk_profile": current_user.risk_profile, "goal": current_user.financial_goal,
                 "age": current_user.age},
        "portfolio": {"total_gold": pf.total_gold, "total_investment": pf.total_investment,
                      "current_value": current_value, "returns_percent": returns_pct},
        "transactions": [{"transaction_id": t.transaction_id, "amount": t.amount,
                           "gold_quantity": t.gold_quantity, "status": t.status,
                           "date": t.created_at.isoformat()} for t in txns],
        "recommendations": recs,
        "chart_data": chart,
    }


@router.get("/sip-calculator")
def sip_calc(monthly_budget: float = 5000, current_user: User = Depends(get_current_user)):
    gold_price = float(__import__("os").getenv("GOLD_PRICE_PER_GRAM", 9500))
    sip = min(monthly_budget * 0.15, 3000)
    return {
        "recommended_monthly_sip": round(sip),
        "tenures": [
            {"years": y, "grams": round(sip * y * 12 / gold_price, 4),
             "value": round(sip * y * 12)}
            for y in [3, 5, 10]
        ],
        "rationale": f"15% of ₹{int(monthly_budget):,}/month allocated to gold as inflation hedge.",
    }
