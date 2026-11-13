from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from ..db import get_session
from ..models import Profil, Utilisateur
from ..schemas import Identifiants, Jeton
from ..security import creer_jeton, hacher, verifier

router = APIRouter(prefix="/auth", tags=["Comptes"])


@router.post("/inscription", response_model=Jeton, status_code=status.HTTP_201_CREATED)
def inscription(donnees: Identifiants, session: Session = Depends(get_session)) -> Jeton:
    email = donnees.email.strip().lower()
    if "@" not in email:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Adresse e-mail invalide")
    if session.exec(select(Utilisateur).where(Utilisateur.email == email)).first():
        raise HTTPException(status.HTTP_409_CONFLICT, "Un compte existe déjà avec cette adresse")
    user = Utilisateur(email=email, mot_de_passe_hache=hacher(donnees.mot_de_passe))
    session.add(user)
    session.commit()
    session.refresh(user)
    session.add(Profil(user_id=user.id))
    session.commit()
    return Jeton(jeton=creer_jeton(user.id))


@router.post("/connexion", response_model=Jeton)
def connexion(donnees: Identifiants, session: Session = Depends(get_session)) -> Jeton:
    user = session.exec(select(Utilisateur).where(Utilisateur.email == donnees.email.strip().lower())).first()
    if user is None or not verifier(donnees.mot_de_passe, user.mot_de_passe_hache):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "E-mail ou mot de passe incorrect")
    return Jeton(jeton=creer_jeton(user.id))
