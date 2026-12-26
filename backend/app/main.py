from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth, contacts

from app.config import FRONTEND_ORIGIN

app = FastAPI()

app.include_router(auth.router)
app.include_router(contacts.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/check")
def check():
    return {"message": "API is working!"}