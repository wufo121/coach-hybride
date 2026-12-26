"""La boîte à outils du studio : matières, formes, caméra, lumière. Tout est fabriqué par le code, sans modèle importé."""
import math
import os

import bpy
from mathutils import Matrix, Vector

SORTIE = os.environ.get('SORTIE', '/tmp/studio/rendus')
QUALITE = int(os.environ.get('QUALITE', '64'))  # échantillons par pixel
ECHELLE = float(os.environ.get('ECHELLE', '1'))  # 0.4 pour un essai rapide

COBALT, TARTAN, BLANC, NUIT, CRAIE, FLUO = '#2B3BFF', '#F2542D', '#FFFFFF', '#15143A', '#F4F1EA', '#FFC928'
_matieres = {}


def rgb(hexa):
    c = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1,)


def mat(couleur, rugueux=0.5, vernis=0.0, metal=0.0, lumiere=0.0, grain=0.0, translucide=0.0):
    cle = (couleur, rugueux, vernis, metal, lumiere, grain, translucide)
    if cle in _matieres:
        return _matieres[cle]
    m = bpy.data.materials.new('m')
    m.use_nodes = True
    n = m.node_tree.nodes
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    e = b.inputs
    e['Base Color'].default_value = rgb(couleur)
    e['Roughness'].default_value = rugueux
    e['Metallic'].default_value = metal
    e['Coat Weight'].default_value = vernis
    e['Coat Roughness'].default_value = 0.06
    if translucide:
        e['Transmission Weight'].default_value = translucide
    if lumiere:
        e['Emission Color'].default_value = rgb(couleur)
        e['Emission Strength'].default_value = lumiere
    if grain:  # petit relief : gomme de piste, tissu éponge
        bruit = n.new('ShaderNodeTexNoise')
        bruit.inputs['Scale'].default_value = 38 if grain < 1 else 16
        bosse = n.new('ShaderNodeBump')
        bosse.inputs['Strength'].default_value = min(grain, 1) * 0.5
        bosse.inputs['Distance'].default_value = 0.05
        coord = n.new('ShaderNodeTexCoord')
        lien = m.node_tree.links.new
        lien(coord.outputs['Object'], bruit.inputs['Vector'])
        lien(bruit.outputs[0], bosse.inputs['Height'])
        lien(bosse.outputs['Normal'], e['Normal'])
    _matieres[cle] = m
    return m


def _poser(o, m, lisse=True, biseau=0.0, segments=4):
    if m:
        o.data.materials.clear()
        o.data.materials.append(m)
    if lisse and hasattr(o.data, 'polygons'):
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    if biseau:
        b = o.modifiers.new('b', 'BEVEL')
        b.width, b.segments, b.limit_method, b.angle_limit = biseau, segments, 'ANGLE', math.radians(40)
        b.harden_normals = True
    return o


def objet(sommets, faces, m, **k):
    me = bpy.data.meshes.new('o')
    me.from_pydata(sommets, [], faces)
    me.validate()
    o = bpy.data.objects.new('o', me)
    bpy.context.collection.objects.link(o)
    return _poser(o, m, **k)


def dalle(contour, z0, z1, m, biseau=0.1, segments=4):
    """Un contour (liste de x, y) épaissi de z0 à z1."""
    n = len(contour)
    v = [(x, y, z0) for x, y in contour] + [(x, y, z1) for x, y in contour]
    aire = sum(contour[i][0] * contour[(i + 1) % n][1] - contour[(i + 1) % n][0] * contour[i][1] for i in range(n))
    bas, haut = list(range(n))[::-1], list(range(n, 2 * n))
    f = [bas, haut] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    if aire < 0:
        f = [x[::-1] for x in f]
    return objet(v, f, m, biseau=biseau, segments=segments)


def boite(p, t, m, rot=(0, 0, 0), biseau=0.08):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot)
    o = bpy.context.object
    o.scale = t
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _poser(o, m, biseau=min(biseau, min(t) * 0.49))


def cylindre(p, r, h, m, axe='z', rot=None, biseau=0.05, r2=None, cotes=96):
    rot = rot or {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0)}[axe]
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=p, rotation=rot, vertices=cotes)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=p, rotation=rot, vertices=cotes)
    return _poser(bpy.context.object, m, biseau=min(biseau, h * 0.45))


def sphere(p, r, m, echelle=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, rotation=rot, segments=72, ring_count=40)
    o = bpy.context.object
    o.scale = echelle
    return _poser(o, m)


def tore(p, r, e, m, rot=(0, 0, 0), echelle=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(location=p, rotation=rot, major_radius=r, minor_radius=e, major_segments=96, minor_segments=24)
    o = bpy.context.object
    o.scale = echelle
    return _poser(o, m)


def tube(points, r, m, ferme=False, rayons=None):
    c = bpy.data.curves.new('t', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u, c.use_fill_caps = '3D', r, 8, 16, True
    s = c.splines.new('BEZIER')
    s.bezier_points.add(len(points) - 1)
    for i, (b, p) in enumerate(zip(s.bezier_points, points)):
        b.co, b.handle_left_type, b.handle_right_type = p, 'AUTO', 'AUTO'
        b.radius = rayons[i] if rayons else 1
    s.use_cyclic_u = ferme
    o = bpy.data.objects.new('t', c)
    bpy.context.collection.objects.link(o)
    c.materials.append(m)
    return o


def ruban(axe, largeur, decalage, z0, z1, m, biseau=0.0):
    """Une bande qui suit une ligne (liste de x, y), décalée sur le côté : la piste et ses lignes blanches."""
    g, d = [], []
    for i, (x, y) in enumerate(axe):
        a, b = axe[max(0, i - 1)], axe[min(len(axe) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        l = math.hypot(dx, dy)
        nx, ny = -dy / l, dx / l
        g.append((x + nx * (decalage + largeur / 2), y + ny * (decalage + largeur / 2)))
        d.append((x + nx * (decalage - largeur / 2), y + ny * (decalage - largeur / 2)))
    n = len(axe)
    v = [(*p, z) for z in (z0, z1) for p in g + d]
    f = []
    for i in range(n - 1):
        gb, db, gh, dh = i, n + i, 2 * n + i, 3 * n + i
        f += [[gh, dh, dh + 1, gh + 1], [gb, gb + 1, db + 1, db], [gb, gh, gh + 1, gb + 1], [db, db + 1, dh + 1, dh]]
    f += [[0, n, 3 * n, 2 * n], [n - 1, 3 * n - 1, 4 * n - 1, 2 * n - 1]]
    return objet(v, f, m, biseau=biseau, lisse=bool(biseau))


def fondu(objets, m, voxel=0.04, tours=12):
    """Fusionne des volumes en une seule forme lisse, comme de la pâte."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in objets:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objets[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    o = bpy.context.object
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    r = o.modifiers.new('r', 'REMESH')
    r.mode, r.voxel_size, r.use_smooth_shade = 'VOXEL', voxel, True
    l = o.modifiers.new('l', 'SMOOTH')
    l.iterations, l.factor = tours, 0.5
    return _poser(o, m)


def groupe(objets, p=(0, 0, 0), rot=(0, 0, 0), echelle=1.0):
    """Déplace un ensemble d'objets d'un bloc."""
    e = bpy.data.objects.new('g', None)
    bpy.context.collection.objects.link(e)
    for o in objets:
        if o.parent is None:
            o.parent = e
    e.location, e.rotation_euler, e.scale = p, rot, (echelle,) * 3
    return e


class Suivi:
    """`with Suivi() as s:` … `s.objets` contient tout ce qui a été créé dans le bloc."""
    def __enter__(self):
        self.avant = set(bpy.data.objects)
        return self

    def __exit__(self, *_):
        self.objets = [o for o in bpy.data.objects if o not in self.avant]


def vider():
    _matieres.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if not bpy.context.scene.world:
        bpy.context.scene.world = bpy.data.worlds.new('w')


def lumiere(soleil='#FFF1DC', force=3.4, direction=(-0.55, 0.35, -0.8), ciel='#BFD0FF', ambiance=0.9, douceur=9, contre=None):
    d = bpy.data.lights.new('s', 'SUN')
    d.energy, d.color, d.angle = force, rgb(soleil)[:3], math.radians(douceur)
    o = bpy.data.objects.new('s', d)
    o.rotation_euler = Vector(direction).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)
    if contre:  # une lumière de contour, colorée, venue de derrière
        d2 = bpy.data.lights.new('c', 'SUN')
        d2.energy, d2.color, d2.angle = contre[1], rgb(contre[0])[:3], math.radians(20)
        o2 = bpy.data.objects.new('c', d2)
        o2.rotation_euler = Vector((0.7, -0.75, -0.35)).to_track_quat('-Z', 'Y').to_euler()
        bpy.context.collection.objects.link(o2)
    # Le ciel éclaire plus en haut qu'en bas : les volumes se lisent, et les vernis ont quelque chose à refléter.
    w = bpy.context.scene.world
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links.new
    n.clear()
    sortie, fond, rampe, coord, sep = (n.new(t) for t in ('ShaderNodeOutputWorld', 'ShaderNodeBackground', 'ShaderNodeValToRGB', 'ShaderNodeTexCoord', 'ShaderNodeSeparateXYZ'))
    r, v, b, _ = rgb(ciel)
    rampe.color_ramp.elements[0].position, rampe.color_ramp.elements[0].color = 0.0, (r * 0.45, v * 0.4, b * 0.5, 1)
    rampe.color_ramp.elements[1].position, rampe.color_ramp.elements[1].color = 0.75, (min(1, r * 1.1 + 0.1), min(1, v * 1.1 + 0.1), min(1, b * 1.1 + 0.1), 1)
    l(coord.outputs['Generated'], sep.inputs[0])
    l(sep.outputs['Z'], rampe.inputs[0])
    l(rampe.outputs[0], fond.inputs[0])
    fond.inputs[1].default_value = ambiance
    l(fond.outputs[0], sortie.inputs[0])


def lampe(p, couleur, watts, rayon=0.3):
    d = bpy.data.lights.new('p', 'POINT')
    d.energy, d.color, d.shadow_soft_size = watts, rgb(couleur)[:3], rayon
    o = bpy.data.objects.new('p', d)
    o.location = p
    bpy.context.collection.objects.link(o)


def panneau_lumineux(p, vers, couleur, watts, taille=4):
    d = bpy.data.lights.new('a', 'AREA')
    d.energy, d.color, d.size = watts, rgb(couleur)[:3], taille
    o = bpy.data.objects.new('a', d)
    o.location = p
    o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)


def rendre(nom, vise, largeur, px, elevation, azimut=0, transparent=True):
    """Caméra sans perspective. `largeur` et `px` : (largeur, hauteur) en unités du monde et en pixels."""
    sc = bpy.context.scene
    c = bpy.data.cameras.new('c')
    c.type, c.ortho_scale, c.sensor_fit, c.clip_end = 'ORTHO', largeur, 'HORIZONTAL', 300
    o = bpy.data.objects.new('c', c)
    bpy.context.collection.objects.link(o)
    e, a = math.radians(elevation), math.radians(azimut)
    recul = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    o.location = Vector(vise) + recul * 80
    o.rotation_euler = (-recul).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = o
    sc.render.engine = 'CYCLES'
    cy = sc.cycles
    cy.device, cy.samples, cy.use_denoising, cy.denoiser = 'CPU', QUALITE, True, 'OPENIMAGEDENOISE'
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.adaptive_threshold = 6, 3, 3, 0.03
    sc.render.film_transparent = transparent
    sc.view_settings.view_transform = 'Khronos PBR Neutral'
    sc.render.resolution_x, sc.render.resolution_y = round(px[0] * ECHELLE), round(px[1] * ECHELLE)
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode = 'PNG', 'RGBA'
    sc.render.filepath = os.path.join(SORTIE, nom + '.png')
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(o)
