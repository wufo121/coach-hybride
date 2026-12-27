from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Response, status
from sqlmodel import Session, delete, select

from ..db import get_session
from ..models import Carte, CheckIn, DouleurHebdo, Objectif, Profil, Seance, Utilisateur
from ..schemas import ProfilMaj
from ..security import utilisateur_courant

router = APIRouter(prefix="/moi", tags=["Profil"])


@router.get("", response_model=Profil)
def lire(user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)) -> Profil:
    return session.get(Profil, user.id)


@router.patch("", response_model=Profil)
def modifier(maj: ProfilMaj, user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)) -> Profil:
    profil = session.get(Profil, user.id)
    champs = maj.model_dump(exclude_unset=True)
    consentement = champs.pop("consentement_sante", None)
    if consentement is not None:
        profil.consentement_sante_le = datetime.now(timezone.utc) if consentement else None
    for cle, valeur in champs.items():
        setattr(profil, cle, valeur)
    session.add(profil)
    session.commit()
    session.refresh(profil)
    return profil


@router.get("/export")
def exporter(user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)) -> dict:
    """RGPD : toutes les données de l'utilisateur, dans un format lisible."""
    def tout(table):
        return [ligne.model_dump(mode="json") for ligne in session.exec(select(table).where(table.user_id == user.id)).all()]
    return {
        "email": user.email,
        "profil": session.get(Profil, user.id).model_dump(mode="json"),
        "carte": tout(Carte), "objectifs": tout(Objectif), "checkins": tout(CheckIn), "seances": tout(Seance), "douleurs": tout(DouleurHebdo),
    }


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def supprimer(user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)) -> Response:
    """RGPD : supprime le compte et toutes ses données."""
    for table in (Carte, Objectif, CheckIn, Seance, DouleurHebdo):
        session.exec(delete(table).where(table.user_id == user.id))
    session.exec(delete(Profil).where(Profil.user_id == user.id))
    session.delete(user)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
