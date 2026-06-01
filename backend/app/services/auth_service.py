import os, random
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY     = os.getenv("JWT_SECRET_KEY", "supersecretjwtkey_change_in_production_2026")
ALGORITHM      = os.getenv("JWT_ALGORITHM", "HS256")
EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", 1440))
DEV_OTP        = os.getenv("DEV_OTP", "123456")

_otp_store: dict = {}


def generate_otp(mobile: str) -> str:
    _otp_store[mobile] = {
        "otp": DEV_OTP,
        "expires": datetime.utcnow() + timedelta(minutes=10),
    }
    return DEV_OTP


def verify_otp(mobile: str, otp: str) -> bool:
    record = _otp_store.get(mobile)
    if not record:
        return False
    if datetime.utcnow() > record["expires"]:
        del _otp_store[mobile]
        return False
    if record["otp"] != otp:
        return False
    del _otp_store[mobile]
    return True


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None
