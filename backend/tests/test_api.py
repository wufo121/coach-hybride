"""Tests du backend sur une base SQLite en mémoire."""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, SQLModel, create_engine

from app.db import get_session
from app.main import app


@pytest.fixture()
def client():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    SQLModel.metadata.create_all(engine)

    def session_test():
        with Session(engine) as session:
            yield session

    app.dependency_overrides[get_session] = session_test
    yield TestClient(app)
    app.dependency_overrides.clear()


def compte(client, email="antoine@exemple.fr"):
    r = client.post("/auth/inscription", json={"email": email, "mot_de_passe": "motdepasse123"})
    assert r.status_code == 201
    return {"Authorization": f"Bearer {r.json()['jeton']}"}


def test_inscription_puis_connexion(client):
    compte(client)
    assert client.post("/auth/inscription", json={"email": "antoine@exemple.fr", "mot_de_passe": "motdepasse123"}).status_code == 409
    assert client.post("/auth/connexion", json={"email": "Antoine@exemple.fr", "mot_de_passe": "motdepasse123"}).status_code == 200
    assert client.post("/auth/connexion", json={"email": "antoine@exemple.fr", "mot_de_passe": "mauvais-mot"}).status_code == 401


def test_sans_jeton_tout_est_refuse(client):
    for chemin in ("/moi", "/objectifs", "/seances", "/progression", "/risque"):
        assert client.get(chemin).status_code == 401


def test_profil(client):
    h = compte(client)
    r = client.patch("/moi", headers=h, json={"prenom": "Antoine", "poids_kg": 75, "seances_par_semaine": 6,
                                              "materiel_maison": ["Haltères"], "consentement_sante": True})
    assert r.status_code == 200
    profil = client.get("/moi", headers=h).json()
    assert profil["prenom"] == "Antoine" and profil["materiel_maison"] == ["Haltères"]
    assert profil["consentement_sante_le"] is not None


def test_objectif_place_sur_la_carte(client):
    h = compte(client)
    client.patch("/moi", headers=h, json={"seances_par_semaine": 6})
    r = client.post("/objectifs", headers=h, json={"libelle": "10 km en 40 min", "jours": 28})
    assert r.status_code == 201 and r.json()["case_cible"] == 24
    client.patch("/moi", headers=h, json={"seances_par_semaine": 3})
    assert client.post("/objectifs", headers=h, json={"libelle": "Squat à 120 kg", "type": "force", "jours": 28}).json()["case_cible"] == 12
    assert len(client.get("/objectifs", headers=h).json()) == 2


def test_un_seul_checkin_par_jour(client):
    h = compte(client)
    base = {"jour": "2026-11-12", "sommeil": 1, "courbatures": 1, "douleur": 0, "stress": 2, "feu": "orange", "raison": "Stress élevé"}
    assert client.put("/checkins", headers=h, json=base).status_code == 200
    assert client.put("/checkins", headers=h, json={**base, "feu": "vert", "raison": "Bien dormi"}).status_code == 200
    lignes = client.get("/checkins", headers=h).json()
    assert len(lignes) == 1 and lignes[0]["feu"] == "vert"


def test_une_seance_donne_des_points_et_avance_d_une_case(client):
    h = compte(client)
    r = client.post("/seances", headers=h, json={"seance_faite": "bas", "type": "force", "duree_min": 60, "difficulte": 8,
                                                 "series": [{"exercice": "Squat barre", "reps": 5, "charge_kg": 100}]})
    assert r.status_code == 201 and r.json()["points_effort"] == 480
    progression = client.get("/progression", headers=h).json()
    assert progression["case_actuelle"] == 1 and progression["points_7_jours"] == 480
    assert client.get("/risque", headers=h).json()["niveau"] == "faible"


def test_les_donnees_sont_cloisonnees(client):
    a, b = compte(client, "a@exemple.fr"), compte(client, "b@exemple.fr")
    objectif = client.post("/objectifs", headers=a, json={"libelle": "Semi en 1 h 30", "jours": 60}).json()
    assert client.get("/objectifs", headers=b).json() == []
    assert client.delete(f"/objectifs/{objectif['id']}", headers=b).status_code == 404


def test_export_et_suppression_du_compte(client):
    h = compte(client)
    client.post("/seances", headers=h, json={"seance_faite": "easy", "type": "course", "duree_min": 40, "difficulte": 4, "km": 7.2})
    export = client.get("/moi/export", headers=h).json()
    assert export["email"] == "antoine@exemple.fr" and len(export["seances"]) == 1
    assert client.delete("/moi", headers=h).status_code == 204
    assert client.get("/moi", headers=h).status_code == 401


def test_dev_peupler_puis_reinitialiser(client):
    r = client.post("/dev/peupler")
    assert r.status_code == 200
    h = {"Authorization": f"Bearer {r.json()['jeton']}"}
    assert len(client.get("/seances", headers=h).json()) > 0
    assert client.post("/dev/peupler").status_code == 200  # rejouable sans doublon
    assert client.post("/dev/reinitialiser").json() == {"etat": "base vide"}
    assert client.post("/auth/connexion", json={"email": "demo@coach.dev", "mot_de_passe": "motdepasse123"}).status_code == 401


def test_sante_indique_l_environnement(client):
    assert client.get("/sante").json() == {"etat": "ok", "env": "dev"}
