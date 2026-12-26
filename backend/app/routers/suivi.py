"""Carte, objectifs, check-ins, séances, progression."""
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlmodel import Session, select

from ..db import get_session
from ..models import Carte, CheckIn, DouleurHebdo, Objectif, Profil, Seance, Utilisateur
from ..schemas import CarteMaj, CheckInCreation, DouleurCreation, ObjectifCreation, SeanceCreation
from ..security import utilisateur_courant
from ..services import effort

router = APIRouter(tags=["Suivi"])


def cases_pour(jours: int, seances_par_semaine: int) -> int:
    """Une case = une séance. Un objectif dans N jours tombe N × séances par semaine / 7 cases plus loin."""
    return max(1, round(jours * seances_par_semaine / 7))


@router.get("/carte", response_model=Carte | None)
def lire_carte(user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)):
    """`null` tant que l'app n'a rien enregistré (compte créé avant cette route)."""
    return session.get(Carte, user.id)


@router.put("/carte", response_model=Carte)
def enregistrer_carte(donnees: CarteMaj, user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)):
    """L'app connaît les règles : c'est elle qui dit où on en est. `case_actuelle` est l'étape du plan ; la route (bornes, villes-étapes) est dans `suivi.route`."""
    carte = session.get(Carte, user.id) or Carte(user_id=user.id, jour=donnees.jour)
    for cle, valeur in donnees.model_dump().items():
        setattr(carte, cle, valeur)
    profil = session.get(Profil, user.id)
    profil.case_actuelle = donnees.case_actuelle
    session.add(carte)
    session.add(profil)
    session.commit()
    session.refresh(carte)
    return carte


@router.get("/objectifs", response_model=list[Objectif])
def objectifs(user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)):
    return session.exec(select(Objectif).where(Objectif.user_id == user.id).order_by(Objectif.case_cible)).all()


@router.post("/objectifs", response_model=Objectif, status_code=status.HTTP_201_CREATED)
def creer_objectif(donnees: ObjectifCreation, user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)):
    profil = session.get(Profil, user.id)
    objectif = Objectif(
        user_id=user.id, libelle=donnees.libelle, type=donnees.type, jours=donnees.jours,
        case_depart=profil.case_actuelle,
        case_cible=profil.case_actuelle + cases_pour(donnees.jours, profil.seances_par_semaine),
    )
    session.add(objectif)
    session.commit()
    session.refresh(objectif)
    return objectif


@router.delete("/objectifs/{objectif_id}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer_objectif(objectif_id: int, user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)):
    objectif = session.get(Objectif, objectif_id)
    if objectif is None or objectif.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Objectif introuvable")
    session.delete(objectif)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.put("/checkins", response_model=CheckIn)
def enregistrer_checkin(donnees: CheckInCreation, user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)):
    """Un seul check-in par jour : le refaire remplace le précédent."""
    jour = donnees.jour or date.today()
    checkin = session.exec(select(CheckIn).where(CheckIn.user_id == user.id, CheckIn.jour == jour)).first()
    champs = donnees.model_dump(exclude={"jour"})
    if checkin is None:
        checkin = CheckIn(user_id=user.id, jour=jour, **champs)
    else:
        for cle, valeur in champs.items():
            setattr(checkin, cle, valeur)
    session.add(checkin)
    session.commit()
    session.refresh(checkin)
    return checkin


@router.get("/checkins", response_model=list[CheckIn])
def checkins(user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)):
    return session.exec(select(CheckIn).where(CheckIn.user_id == user.id).order_by(CheckIn.jour.desc()).limit(60)).all()


@router.post("/seances", response_model=Seance, status_code=status.HTTP_201_CREATED)
def enregistrer_seance(donnees: SeanceCreation, user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)):
    """Enregistre la séance, calcule ses points d'effort et avance d'une case sur la carte.

    Si l'app enregistre elle-même sa position (PUT /carte), on n'y touche pas ici.
    """
    champs = donnees.model_dump(exclude={"jour"})
    seance = Seance(
        user_id=user.id, jour=donnees.jour or date.today(),
        points_effort=effort.points_effort(donnees.duree_min, donnees.difficulte), **champs,
    )
    if session.get(Carte, user.id) is None:
        profil = session.get(Profil, user.id)
        profil.case_actuelle += 1
        session.add(profil)
    session.add(seance)
    session.commit()
    session.refresh(seance)
    return seance


@router.get("/seances", response_model=list[Seance])
def seances(user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)):
    return session.exec(select(Seance).where(Seance.user_id == user.id).order_by(Seance.jour.desc(), Seance.id.desc()).limit(100)).all()


@router.get("/progression")
def progression(user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)) -> dict:
    profil = session.get(Profil, user.id)
    return {"case_actuelle": profil.case_actuelle, **effort.resume(session, user.id, date.today())}


@router.put("/douleurs", response_model=DouleurHebdo)
def douleur_hebdo(donnees: DouleurCreation, user: Utilisateur = Depends(utilisateur_courant), session: Session = Depends(get_session)):
    ligne = session.exec(select(DouleurHebdo).where(DouleurHebdo.user_id == user.id, DouleurHebdo.semaine == donnees.semaine)).first()
    if ligne is None:
        ligne = DouleurHebdo(user_id=user.id, **donnees.model_dump())
    else:
        ligne.blessure, ligne.zone, ligne.jours_arret = donnees.blessure, donnees.zone, donnees.jours_arret
    session.add(ligne)
    session.commit()
    session.refresh(ligne)
    return ligne
