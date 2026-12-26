"""Les 6 mondes du parcours. Chacun est un module de circuit : une piste qui serpente, et des objets de sport géants.

Un module contient 4 cases. Il se raccorde au suivant : la piste entre et sort au même endroit (voir features/carte/geometrie.ts,
qui utilise les mêmes nombres : 10 unités de large, 2,9 unités à l'écran par case, piste en sinus d'amplitude 2,3).
"""
import math
import random

from kit import *
from kilo import disque, haltere, chaussure

ELEVATION = 50
LONG = 4 * 2.9 / math.sin(math.radians(ELEVATION))  # longueur d'un module au sol
AMPLITUDE, PHASE = 2.3, 0.35
JOUR = 0.42  # vide entre deux modules
PX = (1080, 1836)  # 10 unités de large ; en hauteur : 11,6 de module, 4 au-dessus (objets hauts), 1,4 en dessous (tranche)


def piste_x(y):
    return AMPLITUDE * math.sin(2 * math.pi * (y / LONG + 0.5) + PHASE)


def case(t):
    """Le centre de la case t (0 à 3) au sol."""
    y = -LONG / 2 + (t + 0.5) * LONG / 4
    return piste_x(y), y


def module(sol, bord, dessous, graine):
    """L'île du module, ses strates, et la piste."""
    a = random.Random(graine)
    ph = [a.uniform(0, 6.28) for _ in range(4)]
    haut, bas = LONG / 2 - JOUR / 2, -LONG / 2 + JOUR / 2
    def contour(marge):
        n = 40
        def r(y, c):
            return 4.75 + 0.32 * math.sin(y * 0.9 + ph[c]) + 0.2 * math.sin(y * 2.1 + ph[c + 2]) - marge
        ys = [bas + marge + (haut - bas - 2 * marge) * i / n for i in range(n + 1)]
        coin = lambda i: 1 - max(0, 1 - min(i, n - i) / 3) ** 2 * 0.13
        return [(r(y, 0) * coin(i), y) for i, y in enumerate(ys)] + [(-r(y, 1) * coin(n - i), y) for i, y in enumerate(reversed(ys))]
    dalle(contour(0), -0.4, 0, mat(sol, 0.75), biseau=0.12)
    dalle(contour(0.14), -0.8, -0.36, mat(bord, 0.7), biseau=0.08)
    dalle(contour(0.4), -1.5, -0.7, mat(dessous, 0.8), biseau=0.3)
    # La piste dépasse un peu de l'île, comme un rail de circuit.
    ys = [-LONG / 2 + 0.05 + (LONG - 0.1) * i / 160 for i in range(161)]
    axe = [(piste_x(y), y) for y in ys]
    ruban(axe, 2.5, 0, -0.1, 0.1, mat(BLANC, 0.6), biseau=0.03)
    ruban(axe, 2.26, 0, 0.0, 0.13, mat(TARTAN, 0.85, grain=0.8), biseau=0.02)
    for d in (-0.565, 0, 0.565):
        ruban(axe, 0.055, d, 0.12, 0.139, mat(BLANC, 0.7))


def cone(p, h=0.9, couleur=TARTAN):
    cylindre((p[0], p[1], 0.05), h * 0.42, 0.1, mat(couleur, 0.5), biseau=0.04)
    cylindre((p[0], p[1], 0.08 + h / 2), h * 0.3, h, mat(couleur, 0.5), r2=h * 0.07, biseau=0.02)
    cylindre((p[0], p[1], 0.08 + h * 0.5), h * 0.215, h * 0.2, mat(BLANC, 0.5), r2=h * 0.165, biseau=0.01)


def haie(p, rot, l=2.6, h=1.7, couleur=BLANC, barre=TARTAN):
    with Suivi() as s:
        m = mat(couleur, 0.4)
        for c in (-1, 1):
            tube([(c * l * 0.42, -0.9, 0.09), (c * l * 0.42, -0.1, 0.09), (c * l * 0.42, 0, 0.25), (c * l * 0.42, 0, h)], 0.075, m)
        boite((0, 0, h), (l, 0.13, 0.42), mat(couleur, 0.45), biseau=0.05)
        for i in range(-1, 2):
            boite((i * l * 0.32, -0.02, h), (l * 0.17, 0.13, 0.425), mat(barre, 0.45), biseau=0.03)
    groupe(s.objets, (*p, 0), (0, 0, rot))


def gourde(p, corps, bouchon, e=1.0, rot=(0, 0, 0)):
    with Suivi() as s:
        cylindre((0, 0, 0.95), 0.62, 1.9, mat(corps, 0.25, vernis=0.6), biseau=0.18)
        cylindre((0, 0, 1.15), 0.635, 0.5, mat(BLANC, 0.5), biseau=0.02)
        cylindre((0, 0, 2.02), 0.56, 0.32, mat(bouchon, 0.4), biseau=0.08)
        cylindre((0, 0, 2.32), 0.24, 0.42, mat(bouchon, 0.4), r2=0.17, biseau=0.05)
        cylindre((0, 0, 2.56), 0.14, 0.2, mat(BLANC, 0.4), biseau=0.05)
    groupe(s.objets, p, rot, e)


def kettlebell(p, e, couleur, rot=0.0):
    with Suivi() as s:
        fondu([sphere((0, 0, 0.9), 1.0, None, (1, 0.96, 0.92)), cylindre((0, 0, 0.1), 0.6, 0.2, None)], mat(couleur, 0.32, vernis=0.7), voxel=0.06)
        tube([(-0.55, 0, 1.55), (-0.68, 0, 2.0), (-0.4, 0, 2.35), (0.4, 0, 2.35), (0.68, 0, 2.0), (0.55, 0, 1.55)], 0.15, mat(couleur, 0.32, vernis=0.7), rayons=[1.25, 1, 1, 1, 1, 1.25])
        cylindre((0, -0.93, 0.95), 0.42, 0.1, mat(BLANC, 0.5), axe='y', biseau=0.03)
    groupe(s.objets, p, (0, 0, rot), e)


def touffes(a, zone, n, couleurs, r=(0.12, 0.32)):
    """Des galets ronds : la magnésie et les balles de massage qui traînent. Jamais sur la piste."""
    for _ in range(n):
        for _ in range(30):
            x, y = a.uniform(*zone[0]), a.uniform(*zone[1])
            if abs(x - piste_x(y)) > 1.9 and abs(x) < 4.4:
                t = a.uniform(*r)
                sphere((x, y, t * 0.7), t, mat(a.choice(couleurs), 0.5), (1, 1, 0.8))
                break


# Où poser les grands objets : le creux de la piste, à gauche puis à droite.
GAUCHE, DROITE = (-2.7, -3.6), (2.75, 3.7)


def echauffement():
    module('#FFB9A3', '#FF9A86', '#E9726B', 1)
    lumiere('#FFE2C0', 3.6, (-0.75, 0.3, -0.62), '#FFC9D6', 0.85)
    g = chaussure((0, 0, 0), 0, 0.0, COBALT)
    g.location, g.scale, g.rotation_euler = (-2.75, -2.6, 0.62), (4.1,) * 3, (0, 0, 0.75)
    cylindre((-2.75, -3.1, 0.3), 2.0, 0.6, mat('#FF8E7C', 0.6), biseau=0.12)
    gourde((3.3, 4.2, 0), '#FFF2E6', COBALT, 1.35)
    gourde((1.95, 2.9, 0.62), COBALT, FLUO, 0.95, (0, 1.571, 0.5))
    for p in ((4.2, -5.0), (4.25, -6.3), (-4.0, 0.7), (3.6, -0.4), (4.2, 0.5)):
        cone(p, 1.0, FLUO)
    # Une corde à sauter
    tube([(-4.2, 3.0, 0.1), (-3.0, 4.2, 0.1), (-4.0, 5.4, 0.1), (-2.6, 6.1, 0.1), (-3.6, 6.9, 0.1)], 0.07, mat(BLANC, 0.5))
    cylindre((-4.35, 2.55, 0.16), 0.15, 1.0, mat(TARTAN, 0.4), rot=(1.571, 0, -0.35))
    touffes(random.Random(3), ((-4.4, 4.4), (-7, 7)), 9, ['#FFD9CB', '#FF8E7C'])


def haies():
    module('#BFEBD6', '#93D9BF', '#57B7A0', 2)
    lumiere('#FFF3D6', 3.6, (-0.55, 0.4, -0.75), '#CFE9FF', 0.9)
    for i in range(3):
        haie((-2.9 + i * 0.32, -4.9 + i * 1.75), 0.18, 3.0, 1.55 + i * 0.35, BLANC, [TARTAN, COBALT, '#FF9AC2'][i])
    # Un sifflet géant
    with Suivi() as s:
        m = mat(COBALT, 0.25, vernis=0.9)
        cylindre((0, 0, 1.0), 1.0, 1.15, m, axe='y', biseau=0.16)
        boite((-1.25, 0, 1.62), (1.9, 1.0, 0.72), m, biseau=0.14)
        boite((-0.5, 0, 1.99), (0.42, 0.8, 0.12), mat(NUIT, 0.6), biseau=0.02)
        for c in (-1, 1):
            cylindre((0, c * 0.56, 1.0), 0.62, 0.12, mat(FLUO, 0.4), axe='y', biseau=0.04)
        tore((0.95, 0, 1.55), 0.26, 0.07, mat('#C9CEDA', 0.2, metal=1.0), (1.571, 0, 0))
        tube([(1.15, 0, 1.6), (1.9, 0.3, 0.9), (1.5, 1.2, 0.1), (-0.5, 1.9, 0.1), (-1.6, 1.5, 0.1)], 0.085, mat(TARTAN, 0.6))
    groupe(s.objets, (2.95, 3.3, 0), (0, 0, 0.35), 1.12)
    # Des blocs de départ
    for i, (x, y) in enumerate([(3.2, -1.5), (4.0, -0.7)]):
        boite((x, y, 0.12), (0.5, 1.7, 0.2), mat(NUIT, 0.5))
        boite((x, y + 0.2, 0.48), (0.55, 0.22, 0.75), mat(FLUO, 0.5), rot=(0.55, 0, 0))
    touffes(random.Random(5), ((-4.4, 4.4), (-7, 7)), 10, ['#E4FAEF', '#7FD1B5', '#FFD66B'])


def bassin():
    module('#FFE3A8', '#FFD07A', '#F0A94E', 3)
    lumiere('#FFF6E0', 3.9, (-0.4, 0.35, -0.85), '#BFE6FF', 0.95)
    eau = mat('#19B9E8', 0.08, vernis=1.0)
    for cx, cy, lx, ly in ((-3.1, -3.3, 3.0, 6.0), (3.0, 3.9, 3.0, 5.4)):
        with Suivi() as s:
            boite((0, 0, 0.14), (lx, ly, 0.42), mat(BLANC, 0.4), biseau=0.18)
            boite((0, 0, 0.3), (lx - 0.6, ly - 0.6, 0.16), eau, biseau=0.07)
            for k in range(1, 3):  # les lignes d'eau
                x = -lx / 2 + 0.3 + (lx - 0.6) * k / 3
                for j in range(15):
                    yb = -ly / 2 + 0.55 + (ly - 1.1) * j / 14
                    sphere((x, yb, 0.42), 0.13, mat([TARTAN, BLANC][j // 2 % 2], 0.4), (0.9, 1.25, 0.9))
        groupe(s.objets, (cx, cy, 0), (0, 0, -0.06 if cx < 0 else 0.05))
    # Le plongeoir et la bouée
    for c in (-1, 1):
        tube([(-3.1 + c * 0.42, 0.55, 0), (-3.1 + c * 0.42, 0.55, 2.0), (-3.1 + c * 0.42, 0.1, 2.45), (-3.1 + c * 0.42, -0.5, 2.3)], 0.07, mat('#DDE3EE', 0.2, metal=1.0))
    boite((-3.1, -0.75, 1.62), (0.8, 3.0, 0.13), mat(COBALT, 0.5), biseau=0.05)
    with Suivi() as s:
        for k in range(8):
            a = math.pi * 2 * k / 8
            pts = [(math.cos(a + d) * 0.72, math.sin(a + d) * 0.72, 0) for d in (0, 0.2, 0.39, 0.59, 0.785)]
            tube(pts, 0.3, mat([BLANC, TARTAN][k % 2], 0.35, vernis=0.5))
    groupe(s.objets, (3.05, 2.6, 0.62), (0.12, 0.1, 0.2))
    # Une planche et des lunettes
    boite((-3.95, 6.1, 0.22), (1.0, 1.5, 0.3), mat('#FF9AC2', 0.7), rot=(0, 0, 0.3), biseau=0.14)
    boite((3.5, -0.9, 0.22), (1.2, 1.8, 0.3), mat(COBALT, 0.7), rot=(0, 0, -0.5), biseau=0.14)
    touffes(random.Random(9), ((-4.4, 4.4), (-7, 7)), 7, ['#FFF1CF', '#FFC45C'], (0.12, 0.26))


def salle():
    module('#C9BEFF', '#A897FA', '#7763E0', 4)
    lumiere('#FFF0E6', 3.3, (-0.6, 0.35, -0.75), '#D6CCFF', 0.9)
    # Une pile de disques, comme un temple
    z = 0
    for r, e, c in ((1.75, 0.5, NUIT), (1.75, 0.5, TARTAN), (1.55, 0.45, COBALT), (1.3, 0.4, FLUO), (1.0, 0.35, BLANC)):
        disque((-2.95 + 0.06 * math.sin(z * 9), -3.4, z + e / 2), r, e, c)
        z += e
    haltere((-3.35, 0.25, 0.75), [(0.75, 0.26, COBALT), (0.75, 0.26, '#FF9AC2'), (0.55, 0.2, BLANC)], 0, 1.25).rotation_euler = (0, 0, 0.5)
    kettlebell((2.9, 3.2, 0), 1.35, NUIT, 0.25)
    kettlebell((4.0, 5.4, 0), 0.75, TARTAN, -0.3)
    kettlebell((1.75, 5.2, 0), 0.6, FLUO, 0.3)
    disque((3.7, -0.9, 0.9), 0.95, 0.36, TARTAN).rotation_euler = (1.2, 0.0, 0.5)
    disque((3.1, -1.9, 0.15), 0.65, 0.3, BLANC)
    boite((-3.85, 6.2, 0.3), (1.5, 1.0, 0.6), mat(NUIT, 0.6), rot=(0, 0, 0.2), biseau=0.16)
    boite((-3.85, 6.2, 0.72), (1.45, 0.95, 0.28), mat('#FF9AC2', 0.5), rot=(0, 0, 0.2), biseau=0.15)
    touffes(random.Random(12), ((-4.4, 4.4), (-7, 7)), 8, ['#E6DFFF', '#8E7AF5'])


def gradins():
    module('#FF8FB4', '#F2689A', '#B53A80', 5)
    lumiere('#FFC79A', 3.5, (-0.85, 0.2, -0.5), '#E3A8FF', 0.8, contre=('#7A5CFF', 1.2))
    couleurs = [COBALT, FLUO, BLANC, TARTAN, '#7B3FE4']
    a = random.Random(4)
    for cx, cy, l, rot in ((-3.1, -3.3, 5.2, math.pi / 2), (3.15, 3.8, 5.0, -math.pi / 2)):
        with Suivi() as s:
            for k in range(4):
                boite((0, k * 0.72 - 0.9, 0.3 + k * 0.32), (l, 0.76, 0.6 + k * 0.64), mat(BLANC if k % 2 else '#FFD3E2', 0.6), biseau=0.06)
                for j in range(7):
                    if a.random() < 0.82:  # les supporters : des quilles de toutes les couleurs
                        x, zz = -l / 2 + 0.45 + j * (l - 0.9) / 6, 0.6 + k * 0.64
                        c = a.choice(couleurs)
                        h = a.uniform(0.42, 0.62)
                        cylindre((x, k * 0.72 - 0.9, zz + h / 2), 0.21, h, mat(c, 0.5), r2=0.13, biseau=0.05)
                        sphere((x, k * 0.72 - 0.9, zz + h + 0.12), 0.17, mat(a.choice(['#FFE0C2', '#8A5A3C', '#F2B98C', '#4A2E22']), 0.5))
        groupe(s.objets, (cx, cy, 0), (0, 0, rot))
    # Un mégaphone géant
    with Suivi() as s:
        cylindre((0, 0, 0), 0.95, 2.0, mat(TARTAN, 0.35, vernis=0.6), axe='x', r2=0.3, biseau=0.05)
        tore((-1.0, 0, 0), 0.95, 0.09, mat(BLANC, 0.4), (0, 1.571, 0))
        cylindre((1.25, 0, 0), 0.36, 0.6, mat(BLANC, 0.4), axe='x', biseau=0.08)
        boite((0.75, 0, -0.62), (0.28, 0.26, 0.8), mat(NUIT, 0.5))
    groupe(s.objets, (3.55, -0.6, 0.85), (0, 0.25, 0.5), 0.75)
    for x, y, c in ((-4.1, 1.1, FLUO), (-4.1, 5.6, COBALT), (-3.7, 6.5, BLANC)):
        cylindre((x, y, 1.3), 0.05, 2.6, mat(BLANC, 0.4))
        dalle([(0, 0), (1.25, 0.38), (0, 0.76)], -0.03, 0.03, mat(c, 0.6), biseau=0.02).rotation_euler = (1.571, 0, 0)
        bpy.context.collection.objects[-1].location = (x + 0.04, y, 1.8)


def finale():
    module('#3A3390', '#2B2470', '#1B164D', 6)
    lumiere('#93A0FF', 1.1, (-0.5, 0.4, -0.75), '#5A55D8', 0.75, contre=('#FF6FB1', 1.6))
    # Les projecteurs du stade
    for x, y, h in ((-3.9, 1.2, 4.6), (4.0, 6.2, 4.2), (4.1, -1.8, 4.0)):
        cylindre((x, y, h / 2), 0.13, h, mat('#C9CEDA', 0.3, metal=0.8), r2=0.09)
        cylindre((x, y, 0.12), 0.4, 0.24, mat(NUIT, 0.5))
        c = -1 if x > 0 else 1
        with Suivi() as s:
            boite((0, 0, 0), (1.7, 0.24, 1.05), mat(NUIT, 0.5))
            for i in range(3):
                for j in range(2):
                    sphere((-0.52 + i * 0.52, -0.13, -0.24 + j * 0.48), 0.19, mat('#FFF3CF', 0.3, lumiere=9.0), (1, 0.45, 1))
        groupe(s.objets, (x, y, h), (0.35, 0, c * 0.45))
        panneau_lumineux((x + c * 0.3, y - 0.6, h), (x + c * 3.2, y - 3.4, 0), '#FFE3B0', 420, 1.4)
    # Le podium et la médaille
    for i, (x, h, c) in enumerate(((0, 1.35, COBALT), (-1.45, 0.95, '#6C5CF0'), (1.45, 0.65, '#6C5CF0'))):
        with Suivi() as s:
            boite((x, 0, h / 2), (1.4, 1.5, h), mat(c, 0.4), biseau=0.09)
            boite((x, 0, h), (1.42, 1.52, 0.12), mat(BLANC, 0.4), biseau=0.05)
        groupe(s.objets, (-2.75, -3.8, 0), (0, 0, 0.22), 0.98)
    or_ = mat('#FFC23A', 0.22, metal=1.0)
    with Suivi() as s:  # la coupe
        cylindre((0, 0, 0.16), 0.6, 0.32, mat(NUIT, 0.4), biseau=0.06)
        cylindre((0, 0, 0.62), 0.24, 0.7, or_, r2=0.14)
        fondu([sphere((0, 0, 1.5), 0.72, None, (1, 1, 0.95)), cylindre((0, 0, 1.85), 0.66, 0.7, None, r2=0.86)], or_, voxel=0.05)
        cylindre((0, 0, 2.22), 0.72, 0.05, mat('#8A5A08', 0.5), biseau=0.01)
        for c in (-1, 1):
            tube([(c * 0.72, 0, 2.05), (c * 1.25, 0, 2.0), (c * 1.12, 0, 1.4), (c * 0.62, 0, 1.2)], 0.085, or_)
    groupe(s.objets, (2.75, 2.9, 0.0), (0, 0, 0.15), 1.5)
    tore((2.75, 2.9, 0.05), 1.7, 0.08, mat('#FFC928', 0.4, lumiere=3.0))
    # Une guirlande au sol le long de l'île
    a = random.Random(8)
    for i in range(16):
        x, y = a.uniform(-4.3, 4.3), a.uniform(-7, 7)
        if abs(x - piste_x(y)) > 1.7:
            sphere((x, y, 0.12), 0.11, mat(a.choice(['#FFC928', '#FF7FB5', '#7FE3FF']), 0.4, lumiere=5.0))


MONDES = [('echauffement', echauffement), ('haies', haies), ('bassin', bassin), ('salle', salle), ('gradins', gradins), ('finale', finale)]


def rendre_monde(i):
    nom, faire = MONDES[i]
    vider()
    faire()
    # Le centre de l'image est décalé vers le haut : 4 unités au-dessus du module, 1,4 en dessous.
    dz = (4 - 1.4) / 2 / math.cos(math.radians(ELEVATION))
    rendre(f'monde-{i}', (0, 0, dz), 10, PX, ELEVATION)


if __name__ == '__main__':
    import sys
    for i in map(int, sys.argv[1:] or range(6)):
        rendre_monde(i)
