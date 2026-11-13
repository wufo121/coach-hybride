"""Point d'entrée du backend.

Lancer en local :
    cd backend
    pip install -r requirements.txt
    uvicorn app.main:app --reload --host 0.0.0.0

Documentation interactive : http://localhost:8000/docs
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import EN_DEV, ENV
from .db import creer_tables
from .routers import auth, dev, profil, risque, suivi


@asynccontextmanager
async def demarrage(app: FastAPI):
    creer_tables()
    yield


app = FastAPI(title="Coach Hybride", version="0.1.0", lifespan=demarrage)

# L'app mobile n'a pas besoin de CORS ; c'est utile pour la version web d'Expo en développement.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

app.include_router(auth.router)
app.include_router(profil.router)
app.include_router(suivi.router)
app.include_router(risque.router)
if EN_DEV:
    app.include_router(dev.router)


@app.get("/sante", tags=["Technique"])
def sante() -> dict[str, str]:
    return {"etat": "ok", "env": ENV}
