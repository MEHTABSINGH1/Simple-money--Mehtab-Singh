from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database.db import init_db
from app.routes import auth, chat, gold, users


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Simple Money AI",
    description="AI-powered Digital Gold Investment Assistant — Two API Architecture",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(gold.router)
app.include_router(users.router)


@app.get("/")
def root():
    return {
        "app": "Simple Money AI v2.0",
        "architecture": "Two-API: AI Assistant + Gold Purchase Service",
        "api_1": "POST /api/chat — AI Financial Assistant",
        "api_2": "POST /api/purchase-gold — Digital Gold Purchase",
        "docs": "/docs",
    }
