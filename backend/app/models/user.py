from sqlalchemy import Column, Integer, String, DateTime, Float, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.db import Base


class User(Base):
    __tablename__ = "users"

    id           = Column(Integer, primary_key=True, index=True)
    mobile_number= Column(String, unique=True, index=True, nullable=False)
    full_name    = Column(String, nullable=False)
    gender       = Column(String)
    age          = Column(Integer)
    risk_profile = Column(String, default="moderate")   # conservative / moderate / aggressive
    financial_goal = Column(String, default="wealth creation")
    created_at   = Column(DateTime, default=datetime.utcnow)

    conversations = relationship("Conversation", back_populates="user", cascade="all, delete")
    intent_logs   = relationship("IntentLog",    back_populates="user", cascade="all, delete")
    transactions  = relationship("Transaction",  back_populates="user", cascade="all, delete")
    portfolio     = relationship("Portfolio",    back_populates="user", uselist=False, cascade="all, delete")


class Portfolio(Base):
    __tablename__ = "portfolio"

    id               = Column(Integer, primary_key=True, index=True)
    user_id          = Column(Integer, ForeignKey("users.id"), nullable=False, unique=True)
    total_investment = Column(Float, default=0.0)
    total_gold       = Column(Float, default=0.0)
    updated_at       = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="portfolio")
