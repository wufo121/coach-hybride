"""Mots de passe et jetons de connexion."""
import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlmodel import Session

from .config import JETON_VALIDE_JOURS, SECRET_KEY
from .db import get_session
from .models import Utilisateur

_ITERATIONS = 200_000


def hacher(mot_de_passe: str) -> str:
    sel = secrets.token_hex(16)
    empreinte = hashlib.pbkdf2_hmac("sha256", mot_de_passe.encode(), sel.encode(), _ITERATIONS).hex()
    return f"{sel}${empreinte}"


def verifier(mot_de_passe: str, stocke: str) -> bool:
    sel, empreinte = stocke.split("$", 1)
    essai = hashlib.pbkdf2_hmac("sha256", mot_de_passe.encode(), sel.encode(), _ITERATIONS).hex()
    return hmac.compare_digest(essai, empreinte)


def creer_jeton(user_id: int) -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=JETON_VALIDE_JOURS)
    return jwt.encode({"sub": str(user_id), "exp": expire}, SECRET_KEY, algorithm="HS256")


_bearer = HTTPBearer(auto_error=False)


def utilisateur_courant(
    identifiants: HTTPAuthorizationCredentials | None = Depends(_bearer),
    session: Session = Depends(get_session),
) -> Utilisateur:
    """Dépendance FastAPI : renvoie l'utilisateur connecté ou répond 401."""
    refus = HTTPException(status.HTTP_401_UNAUTHORIZED, "Connexion requise")
    if identifiants is None:
        raise refus
    try:
        contenu = jwt.decode(identifiants.credentials, SECRET_KEY, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise refus from None
    user = session.get(Utilisateur, int(contenu["sub"]))
    if user is None:
        raise refus
    return user
