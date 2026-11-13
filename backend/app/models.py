"""Tables de la base. Une classe = une table."""
from datetime import date, datetime, timezone

from sqlalchemy import JSON, Column, UniqueConstraint
from sqlmodel import Field, SQLModel


def maintenant() -> datetime:
    return datetime.now(timezone.utc)


class Utilisateur(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True)
    mot_de_passe_hache: str
    cree_le: datetime = Field(default_factory=maintenant)


class Profil(SQLModel, table=True):
    user_id: int = Field(primary_key=True, foreign_key="utilisateur.id")
    prenom: str = ""
    age: int = 25
    sexe: str = "Homme"
    taille_cm: int = 175
    poids_kg: float = 70
    poids_cible_kg: float = 70
    niveau: str = "Intermédiaire"
    seances_par_semaine: int = 4
    duree_max_min: int = 60
    lieu: str = "Salle complète"
    materiel_maison: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    zones_sensibles: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    en_parallele: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    gouts: dict = Field(default_factory=dict, sa_column=Column(JSON))
    case_actuelle: int = 0  # position sur la carte
    consentement_sante_le: datetime | None = None


class Objectif(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(index=True, foreign_key="utilisateur.id")
    libelle: str
    type: str = "course"  # course, poids, force
    jours: int = 28  # délai choisi à la création
    case_depart: int = 0
    case_cible: int = 0  # case de la carte où il est placé
    atteint: bool | None = None
    cree_le: datetime = Field(default_factory=maintenant)


class CheckIn(SQLModel, table=True):
    __table_args__ = (UniqueConstraint("user_id", "jour"),)
    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(index=True, foreign_key="utilisateur.id")
    jour: date
    sommeil: int = Field(ge=0, le=2)
    courbatures: int = Field(ge=0, le=3)
    douleur: int = Field(ge=0, le=2)
    stress: int = Field(ge=0, le=2)
    zone_douleur: str | None = None
    feu: str
    raison: str


class Seance(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(index=True, foreign_key="utilisateur.id")
    jour: date
    seance_prevue: str | None = None
    seance_faite: str
    type: str  # course ou force
    duree_min: int
    difficulte: int = Field(ge=1, le=10)
    points_effort: int = 0
    km: float | None = None
    denivele_m: int | None = None
    source: str = "manuel"  # manuel, montre, sante
    series: list[dict] = Field(default_factory=list, sa_column=Column(JSON))


class DouleurHebdo(SQLModel, table=True):
    """Question hebdomadaire sur les blessures : les étiquettes du futur modèle de risque."""
    __table_args__ = (UniqueConstraint("user_id", "semaine"),)
    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(index=True, foreign_key="utilisateur.id")
    semaine: date
    blessure: bool
    zone: str | None = None
    jours_arret: int = 0
