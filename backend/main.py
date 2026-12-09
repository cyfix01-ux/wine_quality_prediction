# import fastapi
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import router


app = FastAPI(
    title="FastApi model API",
    description="Predicts whether a red wine is good (quality 6+) from its "
    "physicochemical properties, using a Random Forest classifier.",
    version="1.0.0",
)
_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


app.include_router(
    router=router,
    prefix="/models"
)

@app.get("/")
def home():
    return {"message": "Welcome to the Wine Quality model API!", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}
