"""Réglages lus dans l'environnement, puis dans backend/.env.<APP_ENV>, puis dans backend/.env.

APP_ENV vaut "dev" (par défaut, sur ton PC) ou "prod" (sur l'hébergeur).
Les variables déjà définies (par exemple sur l'hébergeur) gagnent toujours sur les fichiers.
"""
import os
from pathlib import Path

_dossier = Path(__file__).resolve().parent.parent
ENV = os.environ.get("APP_ENV", "dev")
if ENV not in ("dev", "prod"):
    raise RuntimeError(f"APP_ENV doit valoir 'dev' ou 'prod', pas '{ENV}'")

for _fichier in (_dossier / f".env.{ENV}", _dossier / ".env"):
    if _fichier.exists():
        for ligne in _fichier.read_text(encoding="utf-8").splitlines():
            if "=" in ligne and not ligne.strip().startswith("#"):
                cle, valeur = ligne.split("=", 1)
                os.environ.setdefault(cle.strip(), valeur.strip())

EN_DEV = ENV == "dev"
_CLE_DEV = "dev-uniquement-change-moi-0123456789abcdef"

DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///./coach-dev.db" if EN_DEV else "")
SECRET_KEY = os.environ.get("SECRET_KEY", _CLE_DEV if EN_DEV else "")
JETON_VALIDE_JOURS = 30

# En prod, on refuse de démarrer avec une base locale ou une clé faible : mieux vaut planter que fuiter.
if not EN_DEV:
    if not DATABASE_URL.startswith("postgresql"):
        raise RuntimeError("En prod, DATABASE_URL doit pointer vers PostgreSQL")
    if len(SECRET_KEY) < 32 or SECRET_KEY == _CLE_DEV:
        raise RuntimeError("En prod, SECRET_KEY doit être une chaîne aléatoire d'au moins 32 caractères")
