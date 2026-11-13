"""Points d'effort et ratio de charge. Mêmes règles que src/core/effort.ts côté app."""
from datetime import date, timedelta

from sqlmodel import Session, select

from ..models import Seance


def points_effort(duree_min: int, difficulte: int) -> int:
    return round(duree_min * difficulte)


def ratio_charge(charge_7_jours: float, charges_4_semaines: list[float]) -> float:
    if not charges_4_semaines:
        return 1.0
    chronique = sum(charges_4_semaines) / len(charges_4_semaines)
    return charge_7_jours / chronique if chronique > 0 else 1.0


def rythme(ratio: float) -> str:
    if ratio > 1.3:
        return "Trop vite"
    if ratio < 0.8:
        return "Trop peu"
    return "Bien dosé"


def resume(session: Session, user_id: int, aujourdhui: date) -> dict:
    """Charge des 7 derniers jours, des 4 semaines précédentes et rythme de progression."""
    debut = aujourdhui - timedelta(days=34)
    seances = session.exec(select(Seance).where(Seance.user_id == user_id, Seance.jour > debut)).all()

    def charge(jour_min: int, jour_max: int) -> int:
        return sum(s.points_effort for s in seances if jour_min <= (aujourdhui - s.jour).days <= jour_max)

    aigue = charge(0, 6)
    semaines = [charge(7 + 7 * i, 13 + 7 * i) for i in range(4)]
    connues = [c for c in semaines if c > 0]
    ratio = ratio_charge(aigue, connues)
    return {
        "points_7_jours": aigue,
        "points_4_semaines": semaines,
        "ratio": round(ratio, 2),
        "rythme": rythme(ratio),
        "seances_7_jours": sum(1 for s in seances if (aujourdhui - s.jour).days <= 6),
    }
