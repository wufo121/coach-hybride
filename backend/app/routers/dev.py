"""Outils de test, branchés seulement quand APP_ENV=dev (voir main.py). Ils n'existent pas en prod."""
from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlmodel import Session, SQLModel, select

from ..db import get_session
from ..models import Carte, CheckIn, Objectif, Profil, Seance, Utilisateur
from ..security import creer_jeton, hacher
from ..services import effort

router = APIRouter(prefix="/dev", tags=["Dev (absent en prod)"])

EMAIL_DEMO = "demo@coach.dev"
MOT_DE_PASSE_DEMO = "motdepasse123"


@router.post("/reinitialiser")
def reinitialiser(session: Session = Depends(get_session)) -> dict[str, str]:
    """Vide toute la base de dev : supprime les tables puis les recrée."""
    base = session.get_bind()  # la base de la requête (celle des tests pendant pytest)
    session.close()
    SQLModel.metadata.drop_all(base)
    SQLModel.metadata.create_all(base)
    return {"etat": "base vide"}


@router.post("/peupler")
def peupler(session: Session = Depends(get_session)) -> dict:
    """Crée (ou recrée) un compte de démo avec 4 semaines de séances et de check-ins."""
    ancien = session.exec(select(Utilisateur).where(Utilisateur.email == EMAIL_DEMO)).first()
    if ancien:
        for table in (Carte, CheckIn, Seance, Objectif):
            for ligne in session.exec(select(table).where(table.user_id == ancien.id)).all():
                session.delete(ligne)
        profil = session.get(Profil, ancien.id)
        if profil:
            session.delete(profil)
        session.delete(ancien)
        session.commit()

    user = Utilisateur(email=EMAIL_DEMO, mot_de_passe_hache=hacher(MOT_DE_PASSE_DEMO))
    session.add(user)
    session.commit()
    session.refresh(user)
    session.add(Profil(user_id=user.id, prenom="Démo", seances_par_semaine=4, case_actuelle=12))

    aujourdhui = date.today()
    for i in range(28):
        jour = aujourdhui - timedelta(days=i)
        session.add(CheckIn(user_id=user.id, jour=jour, sommeil=i % 3, courbatures=i % 4, douleur=0, stress=1,
                            feu="vert" if i % 5 else "orange", raison="Données de démo"))
        if i % 2 == 0:
            course = i % 4 == 0
            duree, difficulte = (45, 6) if course else (60, 7)
            session.add(Seance(user_id=user.id, jour=jour, seance_faite="Footing" if course else "Force haut du corps",
                               type="course" if course else "force", duree_min=duree, difficulte=difficulte,
                               points_effort=effort.points_effort(duree, difficulte), km=8.0 if course else None))
    session.add(Objectif(user_id=user.id, libelle="10 km en 50 min", jours=42, case_depart=12, case_cible=36))
    session.commit()
    return {"email": EMAIL_DEMO, "mot_de_passe": MOT_DE_PASSE_DEMO, "jeton": creer_jeton(user.id)}
