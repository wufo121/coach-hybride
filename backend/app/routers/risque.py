"""Risque de blessure. Règle du ratio de charge pour l'instant.

Le mémoire propose un modèle de gradient boosting (AUC 0,69 sur données simulées, contre 0,61
pour le ratio seul). Il remplacera `estimer` quand la table `douleurhebdo` contiendra assez de
vraies réponses pour l'entraîner. L'app n'aura rien à changer.
"""
from datetime import date

from fastapi import APIRouter, Depends
from sqlmodel import Session

from ..db import get_session
from ..models import Utilisateur
from ..security import utilisateur_courant
from ..services import effort

router = APIRouter(prefix="/risque", tags=["Risque"])


def estimer(ratio: float) -> str:
    return "eleve" if ratio > 1.5 else "modere" if ratio > 1.3 else "faible"


@router.get("")
def risque(user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)) -> dict:
    resume = effort.resume(session, user.id, date.today())
    return {"ratio": resume["ratio"], "niveau": estimer(resume["ratio"]), "methode": "regle-ratio-de-charge"}
