"""Convertit les rendus PNG en images légères pour l'app : assets/images/rendus/*.webp, et l'icône."""
import glob
import os

from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.environ.get('SORTIE', '/tmp/studio/rendus')
IMAGES = os.path.join(ICI, '../assets/images')

os.makedirs(f'{IMAGES}/rendus', exist_ok=True)
for f in sorted(glob.glob(f'{SOURCE}/*.png')):
    nom = os.path.basename(f)[:-4]
    if nom in ('icone', 'essai'):
        continue
    im = Image.open(f)
    if nom.startswith('fond-'):
        im = im.convert('RGB')
    im.save(f'{IMAGES}/rendus/{nom}.webp', quality=86, method=6)

icone = Image.open(f'{SOURCE}/icone.png').convert('RGB')
icone.save(f'{IMAGES}/icon.png')
icone.resize((64, 64), Image.LANCZOS).save(f'{IMAGES}/favicon.png')
kilo = Image.open(f'{SOURCE}/kilo-calme.png')
kilo.save(f'{IMAGES}/splash-icon.png')
# Android rogne l'icône en rond : Kilo reste au centre, dans les deux tiers du milieu.
avant = Image.new('RGBA', (1024, 1024))
k = kilo.resize((700, 700), Image.LANCZOS)
avant.paste(k, (162, 150), k)
avant.save(f'{IMAGES}/android-icon-foreground.png')
