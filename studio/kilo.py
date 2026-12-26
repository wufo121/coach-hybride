"""Kilo : un kettlebell en chaussures de running. La force et la course dans un seul personnage."""
import math

import bpy
from mathutils import Euler, Matrix, Vector

from kit import *

CHAIR = lambda: mat(COBALT, 0.28, vernis=1.0)


def chaussure(p, tangage=0.0, lacet=0.0, couleur=TARTAN):
    """Une grosse chaussure de course, pointe vers -Y. `p` : la cheville posée au sol."""
    with Suivi() as s:
        contour = []
        for i in range(48):
            a = 2 * math.pi * i / 48
            y = -math.cos(a) * 0.62 - 0.17
            l = 0.31 - 0.05 * math.cos(a * 2) + (0.03 if y < -0.3 else 0)
            contour.append((math.copysign(abs(math.sin(a)) ** 0.8, math.sin(a)) * l, y))
        dalle(contour, 0.0, 0.17, mat(BLANC, 0.55), biseau=0.07)
        dalle([(x * 0.97, y * 0.97 - 0.005) for x, y in contour], 0.13, 0.22, mat(FLUO, 0.5), biseau=0.04)
        fondu([sphere((0, -0.46, 0.27), 0.27, None, (1.0, 1.15, 0.72)), sphere((0, -0.14, 0.33), 0.27, None, (0.92, 1.2, 0.95)),
               sphere((0, 0.17, 0.36), 0.25, None, (0.98, 1.0, 1.15))], mat(couleur, 0.5), voxel=0.03)
        for i in range(3):
            y, z = -0.37 + i * 0.12, 0.515 + i * 0.045
            tube([(-0.13, y, z - 0.035), (0, y - 0.01, z + 0.02), (0.13, y, z - 0.035)], 0.026, mat(BLANC, 0.6))
        for c in (-1, 1):  # la bande sur le côté
            tube([(c * 0.262, -0.28, 0.27), (c * 0.275, -0.1, 0.33), (c * 0.262, 0.12, 0.47)], 0.032, mat(BLANC, 0.5))
        tore((0, 0.12, 0.6), 0.155, 0.06, mat(BLANC, 0.9, grain=1.0))
    return groupe(s.objets, p, (tangage, 0, lacet))


def main(p, m, r=0.2):
    sphere(p, r, m, (1, 0.95, 1.05))
    return p


def haltere(p, disques=(), roulis=0.0, demi=2.1, manchon=0.72):
    """Une barre chargée. `disques` : (rayon, épaisseur, couleur) de l'intérieur vers l'extérieur."""
    acier = mat('#C9CEDA', 0.22, metal=1.0)
    with Suivi() as s:
        cylindre((0, 0, 0), 0.055, demi * 2, acier, axe='x', biseau=0.02)
        for c in (-1, 1):
            cylindre((c * (demi - manchon / 2), 0, 0), 0.085, manchon, acier, axe='x', biseau=0.02)
            cylindre((c * (demi - manchon - 0.02), 0, 0), 0.13, 0.07, acier, axe='x', biseau=0.02)
            x = demi - manchon + 0.02
            for r, e, couleur in disques:
                disque((c * (x + e / 2), 0, 0), r, e, couleur, axe='x')
                x += e + 0.015
    return groupe(s.objets, p, (0, roulis, 0))


def disque(p, r, e, couleur, axe='z', moyeu=True):
    """Un disque de musculation en gomme, avec son moyeu en acier."""
    with Suivi() as s:
        cylindre((0, 0, 0), r, e, mat(couleur, 0.42), biseau=min(0.07, e * 0.35))
        for c in (-1, 1):
            tore((0, 0, c * e * 0.49), r * 0.72, r * 0.045, mat(couleur, 0.35), echelle=(1, 1, 0.5))
            if moyeu:
                cylindre((0, 0, c * e * 0.48), r * 0.27, e * 0.14, mat('#C9CEDA', 0.25, metal=1.0), biseau=0.015)
    return groupe(s.objets, p, {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0)}[axe])


def kilo(p=(0, 0, 0), hauteur=1.62, tilt=(0, 0, 0), dx=0.0, piedG=(-0.42, 0, 0), piedD=(0.42, 0, 0), tangG=0.0, tangD=0.0,
         mainG=(-1.5, -0.35, 1.35), mainD=(1.5, -0.35, 1.35), coudeG=(-0.3, 0, -0.25), coudeD=(0.3, 0, -0.25), genou=0.1,
         yeux='ouverts', bouche='sourire', ecrase=1.0, tourne=0.0):
    """Kilo, face à la caméra (-Y), pieds au sol. Toute la pose tient dans les paramètres."""
    peau = CHAIR()
    sombre = mat('#1C28C9', 0.35, vernis=0.6)
    with Suivi() as tout:
        with Suivi() as s:
            # Le corps : une boule de fonte émaillée, un peu plus large en bas.
            fondu([sphere((0, 0, -0.06), 1.0, None, (1.04, 0.98, 0.94)), sphere((0, 0, 0.35), 0.72, None)], peau, voxel=0.045, tours=16)
            # L'anse, avec la magnésie laissée par les mains.
            tube([(-0.58, 0, 0.62), (-0.72, 0, 1.12), (-0.42, 0, 1.47), (0.42, 0, 1.47), (0.72, 0, 1.12), (0.58, 0, 0.62)], 0.165, peau, rayons=[1.25, 1.02, 1, 1, 1.02, 1.25])
            tube([(-0.36, 0, 1.485), (0, 0, 1.5), (0.36, 0, 1.485)], 0.178, mat(CRAIE, 0.95, grain=0.6))
            # Le bandeau éponge.
            tore((0, 0, 0.42), 0.868, 0.05, mat(BLANC, 0.95, grain=1.0), (-0.14, 0, 0), (1.03, 1.0, 3.3))
            tore((0, 0, 0.42), 0.902, 0.026, mat(TARTAN, 0.9), (-0.14, 0, 0), (1.03, 1.0, 1.7))

            def surface(x, z, r=1.0):
                q = Vector((x, 0, z + 0.06))
                y = -math.sqrt(max(0.0, 1 - (x / 1.04) ** 2 - ((z + 0.06) / 0.94) ** 2)) * 0.98 * r
                return Vector((x, y, z))

            noir, blanc = mat('#0B0B1E', 0.12, vernis=1.0), mat(BLANC, 0.3, lumiere=0.4)
            for c in (-1, 1):
                o = surface(c * 0.33, 0.1)
                if yeux == 'fermes':
                    tube([o + Vector((-0.15, -0.0, 0.0)), o + Vector((0, -0.035, -0.09)), o + Vector((0.15, 0.0 if c < 0 else 0.0, 0.0))], 0.034, noir)
                elif yeux == 'joie':
                    tube([o + Vector((-0.15, 0.0, -0.06)), o + Vector((0, -0.035, 0.08)), o + Vector((0.15, 0.0, -0.06))], 0.052, noir)
                else:
                    h = 0.8 if yeux == 'effort' else 1.0
                    sphere(o, 0.185, noir, (0.8, 0.35, 1.36 * h), (0.0, 0, c * 0.33))
                    sphere(o + Vector((-0.045, -0.062, 0.1 * h)), 0.05, blanc, (1, 0.5, 1.15))
                    if yeux == 'effort':
                        tube([surface(c * 0.14, 0.25, 1.03), surface(c * 0.33, 0.32, 1.05), surface(c * 0.5, 0.42, 1.06)], 0.045, noir)
            if bouche == 'sourire':
                tube([surface(-0.13, -0.3, 1.01), surface(0.02, -0.34, 1.015), surface(0.17, -0.29, 1.01), surface(0.25, -0.2, 1.01)], 0.036, noir)
            elif bouche == 'rire':
                sphere(surface(0, -0.27, 0.985), 0.23, mat('#3A0A2A', 0.5), (1.25, 0.3, 0.8))
                boite(surface(0, -0.165, 1.0) + Vector((0, -0.03, 0)), (0.34, 0.06, 0.07), mat(BLANC, 0.3), biseau=0.03)
                sphere(surface(0, -0.36, 0.995), 0.13, mat('#FF6B86', 0.45), (1.1, 0.4, 0.55))
            elif bouche == 'effort':
                b = boite(surface(0, -0.26, 1.0), (0.36, 0.08, 0.17), mat(BLANC, 0.3), biseau=0.07)
                for i in (-1, 0, 1):
                    boite(surface(i * 0.09, -0.26, 1.0) + Vector((0, -0.036, 0)), (0.014, 0.02, 0.16), noir, biseau=0.004)
                tore(surface(0, -0.26, 1.02), 0.15, 0.024, noir, (math.pi / 2, 0, 0), (1.3, 0.72, 1))
            elif bouche == 'souffle':
                sphere(surface(0, -0.25, 0.99), 0.1, mat('#3A0A2A', 0.5), (0.9, 0.35, 1.1))
        corps = groupe(s.objets, (dx, 0, hauteur), tilt)
        corps.scale = (1 / math.sqrt(ecrase), 1 / math.sqrt(ecrase), ecrase)
        M = Matrix.Translation((dx, 0, hauteur)) @ Euler(tilt).to_matrix().to_4x4()
        for c, m, coude in ((-1, mainG, coudeG), (1, mainD, coudeD)):
            a = M @ Vector((c * 0.93, -0.05, -0.02))
            b = Vector(m)
            tube([a, (a + b) / 2 + Vector(coude), b], 0.105, sombre)
            sphere(b, 0.2, mat(CRAIE, 0.9, grain=0.5), (1, 0.95, 1.05))
        for c, q, t in ((-1, piedG, tangG), (1, piedD, tangD)):
            a = M @ Vector((c * 0.42, 0, -0.82))
            cheville = Vector(q) + Euler((t, 0, 0)).to_matrix() @ Vector((0, 0.12, 0.62))
            tube([a, (a + cheville) / 2 + Vector((c * 0.04, -genou, 0)), cheville], 0.12, sombre)
            chaussure(q, t, c * 0.16)
    return groupe([o for o in tout.objets], p, (0, 0, tourne))


# --- Les poses -------------------------------------------------------------------------------------------------
def pose_course(i, n=8):
    """Une foulée découpée en n images, vue de trois quarts."""
    a = 2 * math.pi * i / n
    def pied(phase):
        s = math.sin(a + phase)
        c = math.cos(a + phase)
        return (0, -0.95 * s, max(0.0, 0.75 * c)), (-0.9 if c > 0 else 0.0) * max(0.0, c) - 0.25 * s
    (xg, yg, zg), tg = pied(0)
    (xd, yd, zd), td = pied(math.pi)
    saut = 0.14 * abs(math.sin(a + math.pi / 4))
    return dict(hauteur=1.72 + saut, tilt=(0.16, 0, 0.1 * math.sin(a)), piedG=(-0.36, yg, zg + saut * 0.4), piedD=(0.36, yd, zd + saut * 0.4), tangG=-tg, tangD=-td,
                mainG=(-1.22, -0.35 + 0.75 * math.sin(a), 1.75 + 0.2 * math.sin(a)), mainD=(1.22, -0.35 - 0.75 * math.sin(a), 1.75 - 0.2 * math.sin(a)),
                coudeG=(-0.28, 0.35, -0.3), coudeD=(0.28, 0.35, -0.3), genou=0.32, bouche='sourire')


def pose_leve(i, n=6):
    """Développé debout : i = 0 barre aux épaules, i = n - 1 bras tendus. Renvoie la pose et la hauteur de la barre."""
    t = i / (n - 1)
    t = t * t * (3 - 2 * t)
    creux = 0.26 * math.sin(math.pi * min(1, t * 1.6)) if t < 0.6 else 0
    z = 1.72 + 2.0 * t
    return dict(hauteur=1.6 - creux * 0.9 + 0.05 * t, mainG=(-1.22, -0.72 + 0.62 * t, z), mainD=(1.22, -0.72 + 0.62 * t, z), coudeG=(-0.3, -0.1, -0.3 * (1 - t)), coudeD=(0.3, -0.1, -0.3 * (1 - t)),
                genou=0.12 + creux, yeux='effort' if 0 < i < n - 1 else ('joie' if i else 'effort'), bouche='effort' if i < n - 1 else 'rire', ecrase=1 - creux * 0.25), z


POSES = {
    'calme': dict(),
    'calme-clin': dict(yeux='fermes'),
    'content': dict(hauteur=2.02, piedG=(-0.55, 0.1, 0.42), piedD=(0.55, -0.1, 0.42), tangG=0.35, tangD=0.35, mainG=(-1.45, -0.2, 3.05), mainD=(1.45, -0.2, 3.05),
                    coudeG=(-0.3, 0, -0.1), coudeD=(0.3, 0, -0.1), yeux='joie', bouche='rire', tilt=(-0.08, 0.05, 0)),
    'dort': dict(hauteur=0.98, tilt=(-0.1, 0.16, 0), piedG=(-0.62, -1.0, 0.12), piedD=(0.62, -1.0, 0.12), tangG=-1.0, tangD=-1.0, mainG=(-1.15, -0.55, 0.35), mainD=(1.15, -0.55, 0.35),
                 coudeG=(-0.25, 0, 0), coudeD=(0.25, 0, 0), yeux='fermes', bouche='souffle', genou=0.0, ecrase=0.96),
}
