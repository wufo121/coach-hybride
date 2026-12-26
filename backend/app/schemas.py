"""Formes des données échangées avec l'app (ce que l'API reçoit et renvoie)."""
from datetime import date

from pydantic import BaseModel, Field


class Identifiants(BaseModel):
    email: str = Field(min_length=5, max_length=200)
    mot_de_passe: str = Field(min_length=8, max_length=200)


class Jeton(BaseModel):
    jeton: str


class ProfilMaj(BaseModel):
    prenom: str | None = None
    age: int | None = Field(default=None, ge=14, le=90)
    sexe: str | None = None
    taille_cm: int | None = Field(default=None, ge=120, le=230)
    poids_kg: float | None = Field(default=None, ge=35, le=200)
    poids_cible_kg: float | None = Field(default=None, ge=35, le=200)
    niveau: str | None = None
    seances_par_semaine: int | None = Field(default=None, ge=1, le=7)
    duree_max_min: int | None = Field(default=None, ge=15, le=300)
    lieu: str | None = None
    materiel_maison: list[str] | None = None
    zones_sensibles: list[str] | None = None
    en_parallele: list[str] | None = None
    gouts: dict | None = None
    consentement_sante: bool | None = None


class CarteMaj(BaseModel):
    jour: date
    case_actuelle: int = Field(ge=0)
    efforts_case: list[str] = []
    cases_sautees: list[int] = []
    points: int = Field(default=0, ge=0)
    bilan_vu: int | None = None
    course: dict | None = None
    objectif_course: dict | None = None
    suivi: dict = {}
    records: dict = {}


class ObjectifCreation(BaseModel):
    libelle: str = Field(min_length=2, max_length=80)
    type: str = "course"
    jours: int = Field(ge=1, le=730)


class CheckInCreation(BaseModel):
    jour: date | None = None
    sommeil: int = Field(ge=0, le=2)
    courbatures: int = Field(ge=0, le=3)
    douleur: int = Field(ge=0, le=2)
    stress: int = Field(ge=0, le=2)
    zone_douleur: str | None = None
    feu: str = Field(pattern="^(vert|orange|rouge)$")
    raison: str = Field(max_length=120)


class SeanceCreation(BaseModel):
    jour: date | None = None
    seance_prevue: str | None = None
    seance_faite: str
    type: str = Field(pattern="^(course|force)$")
    duree_min: int = Field(ge=1, le=600)
    difficulte: int = Field(ge=1, le=10)
    km: float | None = Field(default=None, ge=0)
    denivele_m: int | None = Field(default=None, ge=0)
    source: str = "manuel"
    series: list[dict] = []


class DouleurCreation(BaseModel):
    semaine: date
    blessure: bool
    zone: str | None = None
    jours_arret: int = Field(default=0, ge=0, le=7)
