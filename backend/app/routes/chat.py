"""API 1 — AI Financial Assistant"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.database.db import get_db
from app.models.user import User, Portfolio
from app.models.conversation import Conversation, IntentLog
from app.services.llm_service import classify_intent, generate_response
from app.utils.dependencies import get_current_user

router = APIRouter(prefix="/api/chat", tags=["API-1: AI Assistant"])

PURCHASE_MARKER = "[PURCHASE_INTENT_CONFIRMED]"


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    reply: str
    intent: str
    confidence_score: float = 0.0
    gold_interest: bool = False
    purchase_ready: bool = False
    amount_mentioned: Optional[int] = None
    action: Optional[str] = None          # "PURCHASE_GOLD" when purchase confirmed
    redirect_to_purchase_api: bool = False
    suggested_prompts: list[str] = []


@router.post("/", response_model=ChatResponse)
def chat(
    req: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Fetch history
    history_rows = (
        db.query(Conversation)
        .filter(Conversation.user_id == current_user.id)
        .order_by(Conversation.timestamp.asc())
        .all()
    )
    history = [{"role": r.role, "message": r.message} for r in history_rows]

    # Classify intent
    intent_data = classify_intent(req.message)

    # Portfolio context
    pf = db.query(Portfolio).filter(Portfolio.user_id == current_user.id).first()
    portfolio_dict = {"total_gold": pf.total_gold if pf else 0,
                      "total_investment": pf.total_investment if pf else 0}

    profile = {
        "full_name": current_user.full_name,
        "age": current_user.age,
        "risk_profile": current_user.risk_profile,
        "financial_goal": current_user.financial_goal,
    }

    # Generate AI response
    reply_raw = generate_response(req.message, history, profile, intent_data, portfolio_dict)

    # Detect purchase confirmation from AI response
    purchase_confirmed = PURCHASE_MARKER in reply_raw
    reply_clean = reply_raw.replace(PURCHASE_MARKER, "").strip()

    # Save conversation
    db.add(Conversation(user_id=current_user.id, role="user", message=req.message,
                        intent=intent_data.get("intent")))
    db.add(Conversation(user_id=current_user.id, role="assistant", message=reply_clean))

    # Log intent
    db.add(IntentLog(
        user_id=current_user.id,
        intent=intent_data.get("intent", "GENERAL_FINANCE"),
        confidence_score=intent_data.get("confidence_score", 0.0),
        message_snippet=req.message[:100],
    ))

    db.commit()

    # Build response
    action = "PURCHASE_GOLD" if purchase_confirmed else None
    redirect = purchase_confirmed

    return ChatResponse(
        reply=reply_clean,
        intent=intent_data.get("intent", "GENERAL_FINANCE"),
        confidence_score=intent_data.get("confidence_score", 0.7),
        gold_interest=intent_data.get("gold_interest", False),
        purchase_ready=purchase_confirmed or intent_data.get("purchase_ready", False),
        amount_mentioned=intent_data.get("amount_mentioned"),
        action=action,
        redirect_to_purchase_api=redirect,
        suggested_prompts=_suggestions(intent_data.get("intent", "GENERAL_FINANCE")),
    )


@router.get("/history")
def get_history(limit: int = 50, db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):
    rows = (
        db.query(Conversation)
        .filter(Conversation.user_id == current_user.id)
        .order_by(Conversation.timestamp.asc())
        .limit(limit)
        .all()
    )
    return [{"role": r.role, "message": r.message, "intent": r.intent,
             "timestamp": r.timestamp.isoformat()} for r in rows]


@router.delete("/history")
def clear_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db.query(Conversation).filter(Conversation.user_id == current_user.id).delete()
    db.commit()
    return {"success": True}


@router.get("/intent-logs")
def get_intent_logs(limit: int = 20, db: Session = Depends(get_db),
                    current_user: User = Depends(get_current_user)):
    logs = (
        db.query(IntentLog)
        .filter(IntentLog.user_id == current_user.id)
        .order_by(IntentLog.created_at.desc())
        .limit(limit)
        .all()
    )
    return [{"intent": l.intent, "confidence": l.confidence_score,
             "snippet": l.message_snippet, "time": l.created_at.isoformat()} for l in logs]


def _suggestions(intent: str) -> list[str]:
    m = {
        "GOLD_INVESTMENT":  ["Invest ₹1000 in gold", "How much gold should I buy?", "Gold SIP plan"],
        "PURCHASE_INTENT":  ["Buy ₹500 of gold", "Buy ₹2000 of gold", "Buy ₹5000 of gold"],
        "RISK_ANALYSIS":    ["Show safe investments", "How gold reduces risk", "Best allocation for me"],
        "SAVINGS_ADVICE":   ["How much to save monthly?", "Emergency fund strategy", "Gold vs FD"],
        "PORTFOLIO_ADVICE": ["Review my portfolio", "Rebalance suggestions", "Add gold to portfolio"],
        "GOAL_PLANNING":    ["Plan retirement fund", "5-year wealth goal", "SIP calculator"],
        "GENERAL_FINANCE":  ["Where to invest ₹10,000?", "Is gold safe now?", "Beginner portfolio"],
    }
    return m.get(intent, m["GENERAL_FINANCE"])
