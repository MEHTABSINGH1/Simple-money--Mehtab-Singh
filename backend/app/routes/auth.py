from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.database.db import get_db
from app.models.user import User, Portfolio
from app.services.auth_service import generate_otp, verify_otp, create_access_token
from app.services.csv_service import export_user


router = APIRouter(prefix="/api/auth", tags=["auth"])


class SendOTPRequest(BaseModel):
    mobile_number: str


class VerifyOTPRequest(BaseModel):
    mobile_number: str
    otp: str
    full_name: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = None
    risk_profile: Optional[str] = "moderate"
    financial_goal: Optional[str] = "wealth creation"


class OnboardRequest(BaseModel):
    full_name: str
    gender: Optional[str] = None
    age: Optional[int] = None
    risk_profile: str = "moderate"
    financial_goal: str = "wealth creation"


@router.post("/send-otp")
def send_otp(req: SendOTPRequest, db: Session = Depends(get_db)):
    mobile = req.mobile_number.strip()
    if len(mobile) < 10:
        raise HTTPException(status_code=400, detail="Invalid mobile number")

    otp = generate_otp(mobile)

    existing = db.query(User).filter(User.mobile_number == mobile).first()
    is_new = existing is None

    return {
        "success": True,
        "message": f"OTP sent to {mobile}",
        "dev_otp": otp,
        "is_new_user": is_new,
    }


@router.post("/verify-otp")
def verify_otp_route(req: VerifyOTPRequest, db: Session = Depends(get_db)):
    mobile = req.mobile_number.strip()

    if not verify_otp(mobile, req.otp):
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")

    user = db.query(User).filter(User.mobile_number == mobile).first()

    if not user:
        # New user — create with provided info
        user = User(
            mobile_number=mobile,
            full_name=req.full_name or "User",
            gender=req.gender,
            age=req.age,
            risk_profile=req.risk_profile or "moderate",
            financial_goal=req.financial_goal or "wealth creation",
        )
        db.add(user)
        db.flush()
        db.add(Portfolio(user_id=user.id))
        db.commit()
        db.refresh(user)
        export_user(user)
        is_new = True
    else:
        is_new = False

    token = create_access_token({"sub": str(user.id), "mobile": mobile})

    return {
        "access_token": token,
        "token_type": "bearer",
        "is_new_user": is_new,
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "mobile_number": user.mobile_number,
            "risk_profile": user.risk_profile,
            "financial_goal": user.financial_goal,
            "gender": user.gender,
            "age": user.age,
        },
    }


@router.post("/onboard")
def onboard(
    req: OnboardRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(__import__("app.utils.dependencies", fromlist=["get_current_user"]).get_current_user),
):
    current_user.full_name    = req.full_name
    current_user.gender       = req.gender
    current_user.age          = req.age
    current_user.risk_profile = req.risk_profile
    current_user.financial_goal = req.financial_goal
    db.commit()
    return {"success": True, "message": "Profile updated"}


@router.get("/me")
def get_me(
    current_user: User = Depends(__import__("app.utils.dependencies", fromlist=["get_current_user"]).get_current_user),
):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "mobile_number": current_user.mobile_number,
        "risk_profile": current_user.risk_profile,
        "financial_goal": current_user.financial_goal,
        "gender": current_user.gender,
        "age": current_user.age,
    }
