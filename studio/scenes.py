"""Tout le reste : cases, ravito, arche, poses de Kilo, décors de séance, disques des rangs, icône."""
import math
import os
import random
import sys

from mondes import *
from kilo import *

POLICE = os.path.join(os.path.dirname(__file__), '../node_modules/@expo-google-fonts/sofia-sans-extra-condensed/900Black/SofiaSansExtraCondensed_900Black.ttf')
JOUR_NEUTRE = dict(soleil='#FFF1DF', force=3.4, direction=(-0.6, 0.4, -0.75), ciel='#D5DAFF', ambiance=0.95)


def texte(t, p, taille, m, rot=(math.pi / 2, 0, 0), epais=0.06):
    c = bpy.data.curves.new('x', 'FONT')
    c.body, c.size, c.extrude, c.align_x, c.align_y, c.bevel_depth = t, taille, epais, 'CENTER', 'CENTER', 0.012
    c.font = bpy.data.fonts.load(os.path.abspath(POLICE))
    o = bpy.data.objects.new('x', c)
    o.location, o.rotation_euler = p, rot
    bpy.context.collection.objects.link(o)
    c.materials.append(m)
    return o


# --- Le parcours ---------------------------------------------------------------------------------------------------
def cases():
    for nom, c, r in (('avenir', '#FFFFFF', 0.92), ('faite', NUIT, 0.92), ('sautee', '#9A9DB5', 0.92), ('encours', COBALT, 1.15), ('objectif', FLUO, 1.15)):
        vider()
        lumiere(**JOUR_NEUTRE)
        cylindre((0, 0, 0.21), r, 0.42, mat(c, 0.38, vernis=0.25), biseau=0.09)
        tore((0, 0, 0.42), r * 0.77, 0.045, mat(c, 0.3, vernis=0.3), echelle=(1, 1, 0.8))
        for k in range(3):  # les encoches de prise
            a = k * 2 * math.pi / 3 + math.pi / 2
            sphere((math.cos(a) * r * 0.9, math.sin(a) * r * 0.9, 0.42), 0.07, mat('#C9CEDA', 0.25, metal=1.0), (1, 1, 0.5))
        rendre(f'case-{nom}', (0, 0, 0.21), 2.6, (330, 280), ELEVATION)


def ravito(allume):
    vider()
    lumiere(**JOUR_NEUTRE)
    for c in (-1, 1):
        cylindre((c * 1.95, 0, 1.25), 0.11, 2.5, mat(BLANC, 0.4))
        cylindre((c * 1.95, 0, 0.1), 0.3, 0.2, mat(NUIT, 0.5))
    n = 9
    for i in range(n):  # l'auvent rayé
        x = -2.16 + 4.32 * (i + 0.5) / n
        m = mat(COBALT if i % 2 else BLANC, 0.6)
        boite((x, -0.15, 2.72), (4.32 / n, 1.5, 0.1), m, rot=(0.32, 0, 0), biseau=0.02)
        cylindre((x, -0.87, 2.42), 4.32 / n / 2, 0.08, m, axe='y', biseau=0.02)
    boite((0, 0.1, 3.42), (2.9, 0.2, 0.95), mat(NUIT, 0.45), biseau=0.09)
    texte('RAVITO', (0, -0.05, 3.4), 0.95, mat(FLUO if allume else '#7C80A6', 0.4, lumiere=1.2 if allume else 0))
    pts = [(-1.9 + 3.8 * i / 10, -0.95, 2.12 - 0.35 * math.sin(math.pi * i / 10)) for i in range(11)]
    tube(pts, 0.022, mat(NUIT, 0.6))
    for p in pts[1:-1]:
        sphere((p[0], p[1], p[2] - 0.12), 0.115, mat('#FFD977', 0.3, lumiere=9.0) if allume else mat('#6E7192', 0.3, vernis=0.5))
    # Les tables, sur les côtés pour laisser passer la piste
    for c in (-1, 1):
        boite((c * 1.95, -0.55, 0.62), (0.95, 0.8, 0.1), mat(BLANC, 0.5), biseau=0.04)
        boite((c * 1.95, -0.55, 0.3), (0.8, 0.65, 0.6), mat(TARTAN, 0.6), biseau=0.05)
        for i in range(4):
            cylindre((c * 1.95 - 0.25 + (i % 2) * 0.4, -0.75 + (i // 2) * 0.32, 0.78), 0.075, 0.22, mat(FLUO if i % 2 else '#7FE3FF', 0.4), r2=0.1, biseau=0.01)
    if allume:
        lampe((0, -0.6, 1.7), '#FFC46B', 90, 0.6)
    rendre(f"ravito-{'allume' if allume else 'eteint'}", (0, 0, 1.9), 5.2, (640, 580), 32)


def arche():
    vider()
    lumiere(**JOUR_NEUTRE)
    m = mat(COBALT, 0.35, vernis=0.5)
    tube([(-2.35, 0, 0.1), (-2.35, 0, 1.4), (-1.85, 0, 3.05), (0, 0, 3.6), (1.85, 0, 3.05), (2.35, 0, 1.4), (2.35, 0, 0.1)], 0.42, m)
    for c in (-1, 1):
        cylindre((c * 2.35, 0, 0.35), 0.44, 0.3, mat(BLANC, 0.4), biseau=0.04)
        cylindre((c * 2.35, 0, 0.95), 0.44, 0.16, mat(FLUO, 0.4), biseau=0.03)
        cylindre((c * 2.35, 0, 0.07), 0.62, 0.14, mat(NUIT, 0.5))
    boite((0, -0.36, 3.3), (3.3, 0.2, 0.95), mat(BLANC, 0.45), biseau=0.09)
    texte('ARRIVÉE', (0, -0.5, 3.27), 0.95, mat(NUIT, 0.5))
    for i in range(12):
        for j in range(2):
            boite((-1.51 + i * 0.275, -0.36, 2.72 - j * 0.14), (0.27, 0.12, 0.135), mat(NUIT if (i + j) % 2 else BLANC, 0.5), biseau=0.005)
    rendre('arche', (0, 0, 1.95), 6.0, (760, 640), 28)


# --- Kilo ----------------------------------------------------------------------------------------------------------
LUM_KILO = dict(JOUR_NEUTRE, contre=('#FF9FD0', 1.4))


def poses():
    for nom, p in POSES.items():
        vider()
        lumiere(**LUM_KILO)
        kilo(**p)
        rendre(f'kilo-{nom}', (0, 0, 1.78), 4.2, (560, 560), 18)
    vider()
    lumiere(**LUM_KILO)
    kilo(yeux='effort', bouche='effort', hauteur=1.5, mainG=(-1.5, -0.5, 1.9), mainD=(1.5, -0.5, 1.9), coudeG=(-0.3, 0, -0.35), coudeD=(0.3, 0, -0.35))
    rendre('kilo-effort', (0, 0, 1.78), 4.2, (560, 560), 18)


def course(images=range(8)):
    for i in images:
        vider()
        lumiere(**LUM_KILO)
        kilo(tourne=0.8, **pose_course(i))
        rendre(f'course-{i}', (0.1, 0, 1.75), 4.4, (480, 480), 14)


def leve(images=range(6)):
    for i in images:
        vider()
        lumiere(**LUM_KILO)
        p, z = pose_leve(i)
        kilo(**p)
        haltere((0, p['mainG'][1], z), [], 0, 3.15, 1.28)
        rendre(f'leve-{i}', (0, 0, 2.05), 6.6, (800, 560), 10)
        print('BARRE', i, z, p['mainG'][1])


def barre():
    vider()
    lumiere(**LUM_KILO)
    haltere((0, 0, 0), [], 0, 3.15, 1.28)
    rendre('barre', (0, 0, 0), 6.6, (800, 60), 10)


def nuages():
    vider()
    lumiere('#FFF6EE', 2.2, (-0.45, 0.75, -0.6), '#E4E6FF', 1.5)
    a = random.Random(6)
    m = mat('#FFFFFF', 0.95)
    for rang in range(4):  # du fond vers l'avant, les boules descendent et rapetissent
        n = 9 + rang * 3
        for i in range(n):
            r = a.uniform(0.75, 1.15) * (1 - rang * 0.17)
            x = -5.8 + 11.6 * (i + a.uniform(-0.3, 0.3)) / (n - 1)
            sphere((x, -rang * 0.7, 1.9 - rang * 0.62 + 0.35 * math.sin(x * 1.1 + rang)), r, m)
    boite((0, 1.2, 4.4), (14, 1.5, 5), m, biseau=0.3)
    rendre('nuages', (0, 0, 1.0), 10.4, (1080, 500), 12)
    vider()
    lumiere('#FFF3E6', 2.6, (-0.5, 0.5, -0.75), '#DCE2FF', 1.15)
    for x, z, r in ((-1.1, 0, 0.62), (-0.3, 0.35, 0.85), (0.65, 0.2, 0.72), (1.35, -0.05, 0.5), (0.1, -0.1, 0.7)):
        sphere((x, 0, z), r, mat('#FFFFFF', 0.95), (1.1, 0.9, 0.85))
    rendre('nuage', (0.1, 0, 0.25), 4.2, (300, 170), 12)


def disques_barre():
    """Un disque vu par la tranche, à enfiler sur la barre dans l'app."""
    for nom, r, c in (('tartan', 0.82, TARTAN), ('cobalt', 0.82, '#5B6BFF'), ('fluo', 0.82, FLUO), ('blanc', 0.82, BLANC), ('rose', 0.82, '#FF8FB4')):
        vider()
        lumiere(**LUM_KILO)
        disque((0, 0, 0), r, 0.235, c, axe='x')
        rendre(f'disque-{nom}', (0, 0, 0), 0.4, (48, 208), 10)


# --- Les décors ------------------------------------------------------------------------------------------------------
def salle_de_force():
    vider()
    lumiere('#FFEEDD', 3.0, (-0.6, 0.55, -0.6), '#D9CFFF', 0.95)
    boite((0, 12, 4), (40, 1, 40), mat('#B9A8FF', 0.9))
    boite((0, 0, -1), (40, 24, 2), mat('#A390F7', 0.75))
    # Le soleil peint au mur, et la bande qui court
    cylindre((1.4, 11.4, 6.4), 3.5, 0.1, mat('#FF8FB4', 0.8), axe='y')
    cylindre((1.4, 11.3, 6.4), 2.3, 0.1, mat(FLUO, 0.8), axe='y')
    boite((0, 11.4, 1.6), (40, 0.2, 0.9), mat(COBALT, 0.7))
    boite((0, 11.4, 0.75), (40, 0.2, 0.3), mat(BLANC, 0.7))
    # Le plateau
    boite((0, 0.3, 0.06), (8.6, 5.4, 0.24), mat(NUIT, 0.6), biseau=0.08)
    boite((0, 0.3, 0.12), (3.6, 5.2, 0.2), mat('#F2B07B', 0.45, vernis=0.4), biseau=0.04)
    for i in range(1, 6):
        boite((-1.8 + i * 0.6, 0.3, 0.222), (0.02, 5.1, 0.006), mat('#D68F58', 0.6), biseau=0)
    # Le rangement : des disques debout, des kettlebells
    for i, (r, c) in enumerate(((1.0, TARTAN), (1.0, COBALT), (0.85, FLUO), (0.85, BLANC), (0.7, '#FF8FB4'))):
        disque((-4.25 + i * 0.42, 5.0, r + 0.55), r, 0.32, c, axe='x')
    boite((-3.4, 5.0, 0.3), (2.9, 1.6, 0.5), mat(NUIT, 0.5))
    kettlebell((3.9, 4.6, 0), 0.95, TARTAN, -0.3)
    kettlebell((5.6, 5.6, 0), 1.25, NUIT, 0.1)
    kettlebell((2.0, 6.4, 0), 0.6, FLUO, 0.2)
    rendre('fond-force', (0, 0, 4.6), 9.2, (1080, 1290), 10, transparent=False)


def bande_course():
    """Le décor qui défile : 20 unités de large, le bord droit se raccorde au bord gauche."""
    vider()
    lumiere('#FFE9C9', 3.5, (-0.6, 0.5, -0.65), '#CFE9FF', 0.95)
    boite((0, 0, -0.5), (60, 3.4, 1.0), mat(TARTAN, 0.85, grain=0.8), biseau=0)
    for y in (-1.6, -0.55, 0.55, 1.6):
        boite((0, y, 0.005), (60, 0.09, 0.02), mat(BLANC, 0.7), biseau=0)
    boite((0, 6.7, -0.45), (60, 10, 1.0), mat('#93D9BF', 0.8), biseau=0)
    boite((0, -1.9, -0.62), (60, 0.5, 1.4), mat(BLANC, 0.6), biseau=0)
    boite((0, -2.2, -1.6), (60, 0.2, 3), mat('#F2D7CF', 0.6), biseau=0)
    haie((-7.2, 3.6), 0.0, 2.8, 1.9, BLANC, COBALT)
    haie((-3.9, 3.6), 0.0, 2.8, 1.9, BLANC, '#FF8FB4')
    g = chaussure((0, 0, 0), 0, 0, COBALT)
    g.location, g.scale, g.rotation_euler = (0.6, 5.3, 0.05), (4.6,) * 3, (0, 0, 1.25)
    gourde((4.4, 3.9, 0), '#FFF2E6', '#FF8FB4', 1.15)
    for x in (5.9, 6.8, 7.7):
        cone((x, 3.0), 1.0, FLUO)
    kettlebell((7.6, 6.6, 0), 1.35, NUIT, -0.3)
    rendre('bande-course', (0, 0, 1.5), 20, (2400, 960), 14)


def podium():
    vider()
    lumiere('#FFD9B0', 3.3, (-0.6, 0.5, -0.62), '#F3C6FF', 0.95, contre=('#7A5CFF', 0.8))
    boite((0, 12, 4), (40, 1, 40), mat('#FF9FC0', 0.9))
    boite((0, 0, -1), (40, 24, 2), mat('#FF86AE', 0.75))
    a = random.Random(2)
    for k in range(5):
        boite((0, 5.6 + k * 1.1, 0.35 + k * 0.45), (30, 1.15, 0.7 + k * 0.9), mat(BLANC if k % 2 else '#FFD3E2', 0.6), biseau=0.05)
        for j in range(17):
            if a.random() < 0.85:
                x, z, h = -7.2 + j * 0.9 + (k % 2) * 0.4, 0.7 + k * 0.9, a.uniform(0.6, 0.85)
                cylindre((x, 5.6 + k * 1.1, z + h / 2), 0.3, h, mat(a.choice([COBALT, FLUO, TARTAN, '#7B3FE4', '#19B9E8']), 0.5), r2=0.18, biseau=0.05)
                sphere((x, 5.6 + k * 1.1, z + h + 0.17), 0.24, mat(a.choice(['#FFE0C2', '#8A5A3C', '#F2B98C', '#4A2E22']), 0.5))
    for x, h, c, n in ((0, 1.5, COBALT, '1'), (-2.5, 1.0, '#7B3FE4', '2'), (2.5, 0.7, '#7B3FE4', '3')):
        boite((x, 0.4, h / 2), (2.45, 2.2, h), mat(c, 0.4), biseau=0.1)
        boite((x, 0.4, h), (2.48, 2.24, 0.14), mat(BLANC, 0.4), biseau=0.06)
        texte(n, (x, -0.74, h * 0.46), 0.95 * min(1, h), mat(BLANC, 0.5))
    rendre('fond-podium', (0, 0, 4.6), 9.2, (1080, 1290), 10, transparent=False)


# --- Les rangs -------------------------------------------------------------------------------------------------------
def rangs():
    acier = mat
    matieres = [
        ('gomme', lambda: mat('#2A2A3E', 0.75, grain=0.4), lambda: mat('#4B4D6B', 0.6)),
        ('fonte', lambda: mat('#6B7088', 0.55, metal=0.6, grain=0.5), lambda: mat('#8F95AF', 0.4, metal=0.8)),
        ('acier', lambda: mat('#AFC0DD', 0.2, metal=1.0), lambda: mat(COBALT, 0.3, vernis=0.8)),
        ('bronze', lambda: mat('#C9713A', 0.25, metal=1.0), lambda: mat('#7A2F1C', 0.35, vernis=0.6)),
        ('argent', lambda: mat('#E6EAF5', 0.12, metal=1.0), lambda: mat('#7B3FE4', 0.3, vernis=0.8)),
        ('or', lambda: mat('#FFBE2E', 0.16, metal=1.0), lambda: mat(TARTAN, 0.3, vernis=0.8)),
        ('legende', lambda: mat('#FF6FC4', 0.1, metal=0.9), lambda: mat('#4DE3FF', 0.1, metal=0.7)),
    ]
    for i, (nom, corps, second) in enumerate(matieres):
        vider()
        lumiere('#FFF4E4', 3.0, (-0.5, 0.7, -0.5), '#CFC8FF', 1.0, contre=('#FF7FC0', 2.0))
        panneau_lumineux((-4, -6, 5), (0, 0, 0), '#FFFFFF', 500, 3)
        panneau_lumineux((5, -5, -1), (0, 0, 0), '#6F7BFF', 300, 3)
        with Suivi() as s:
            cylindre((0, 0, 0), 1.6, 0.5, corps(), biseau=0.12)
            tore((0, 0, 0.25), 1.38, 0.09, corps())
            cylindre((0, 0, 0.2), 1.18, 0.16, second(), biseau=0.03)
            for k in range(12 if i > 2 else 6):
                a = 2 * math.pi * k / (12 if i > 2 else 6)
                sphere((math.cos(a) * 1.38, math.sin(a) * 1.38, 0.32), 0.075, corps())
            # Au centre : une étoile qui gagne des branches à chaque rang
            b = 5 + i
            pts = [((0.86 if k % 2 == 0 else 0.86 * (0.48 + 0.03 * i)) * math.sin(math.pi * k / b), (0.86 if k % 2 == 0 else 0.86 * (0.48 + 0.03 * i)) * math.cos(math.pi * k / b)) for k in range(2 * b)]
            dalle(pts, 0.24, 0.42, corps(), biseau=0.05)
            cylindre((0, 0, 0.42), 0.27, 0.12, mat('#C9CEDA', 0.2, metal=1.0), biseau=0.03)
            cylindre((0, 0, 0.47), 0.17, 0.08, mat(NUIT, 0.5), biseau=0.01)
        groupe(s.objets, (0, 0, 0), (math.pi / 2, 0, 0))
        rendre(f'rang-{i}', (0, 0, 0), 3.7, (520, 520), 12, azimut=-24)


def icone():
    vider()
    lumiere('#FFF1DF', 3.2, (-0.55, 0.6, -0.6), '#FFD0C2', 0.95, contre=('#FFD27A', 1.5))
    boite((0, 14, 0), (60, 1, 60), mat('#FFB199', 0.9))
    cylindre((0, 11, 1.7), 3.0, 0.2, mat('#FF8E7C', 0.8), axe='y')
    kilo(mainG=(-1.45, -0.6, 2.4), mainD=(1.45, -0.6, 2.4), coudeG=(-0.35, 0, -0.35), coudeD=(0.35, 0, -0.35))
    rendre('icone', (0, 0, 1.9), 4.1, (1024, 1024), 8, transparent=False)


TOUT = dict(cases=cases, ravitoA=lambda: ravito(True), ravitoE=lambda: ravito(False), arche=arche, poses=poses, course=course, leve=leve, barre=barre, nuages=nuages, disques=disques_barre,
            force=salle_de_force, bande=bande_course, podium=podium, rangs=rangs, icone=icone)

if __name__ == '__main__':
    for nom in sys.argv[1:] or TOUT:
        TOUT[nom]()
